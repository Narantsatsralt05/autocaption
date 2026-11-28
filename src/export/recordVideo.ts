import type { CaptionStyle } from "../../shared/types";
import type { CaptionPage } from "../captions/group";
import { loadCaptionFont } from "../captions/presets";
import { drawCaptions } from "../captions/render";
import { abortPromise, outputSize, pickRecorderMimeType, waitForEvent } from "./media.utils";

export interface RenderOptions {
  videoUrl: string;
  pages: CaptionPage[];
  style: CaptionStyle;
  onProgress: (fraction: number) => void;
  signal: AbortSignal;
}

export interface RenderedVideo {
  blob: Blob;
  extension: "mp4" | "webm";
}

/**
 * Burns captions into the video by playing it once in real time, drawing each frame
 * plus captions onto a canvas and recording canvas + original audio with MediaRecorder.
 */
export async function renderCaptionedVideo(opts: RenderOptions): Promise<RenderedVideo> {
  const { videoUrl, pages, style, onProgress, signal } = opts;
  const aborted = abortPromise(signal);
  aborted.catch(() => undefined);

  const video = document.createElement("video");
  video.src = videoUrl;
  video.playsInline = true;
  video.preload = "auto";
  await Promise.race([waitForEvent(video, "loadedmetadata"), aborted]);
  await loadCaptionFont(style);

  const { width, height } = outputSize(video.videoWidth, video.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");

  const audioCtx = new AudioContext();
  const destination = audioCtx.createMediaStreamDestination();
  audioCtx.createMediaElementSource(video).connect(destination);

  const stream = new MediaStream([
    ...canvas.captureStream(30).getVideoTracks(),
    ...destination.stream.getAudioTracks(),
  ]);
  const mimeType = pickRecorderMimeType();
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 10_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const stopped = waitForEvent(recorder, "stop");

  let running = true;
  const drawFrame = () => {
    ctx.drawImage(video, 0, 0, width, height);
    drawCaptions(ctx, width, height, pages, video.currentTime, style);
    onProgress(video.duration ? video.currentTime / video.duration : 0);
    if (running) requestAnimationFrame(drawFrame);
  };

  try {
    video.currentTime = 0;
    await audioCtx.resume();
    recorder.start(1000);
    await video.play();
    drawFrame();
    await Promise.race([waitForEvent(video, "ended"), aborted]);
  } finally {
    running = false;
    video.pause();
    if (recorder.state !== "inactive") {
      recorder.stop();
      await stopped;
    }
    stream.getTracks().forEach((t) => t.stop());
    await audioCtx.close();
    video.removeAttribute("src");
  }

  onProgress(1);
  return {
    blob: new Blob(chunks, { type: mimeType.split(";")[0] }),
    extension: mimeType.startsWith("video/mp4") ? "mp4" : "webm",
  };
}
