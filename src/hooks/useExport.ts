import { useCallback, useRef, useState } from "react";
import type { CaptionStyle } from "../../shared/types";
import type { CaptionPage } from "../captions/group";
import { renderCaptionedVideo, type RenderedVideo } from "../export/recordVideo";

export interface ExportState {
  running: boolean;
  progress: number;
  result: RenderedVideo | null;
  error: string | null;
  start: () => Promise<void>;
  cancel: () => void;
}

export function useExport(videoUrl: string | null, pages: CaptionPage[], style: CaptionStyle): ExportState {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<RenderedVideo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  const start = useCallback(async () => {
    if (!videoUrl) return;
    controller.current = new AbortController();
    setRunning(true);
    setError(null);
    setResult(null);
    setProgress(0);
    try {
      const rendered = await renderCaptionedVideo({
        videoUrl,
        pages,
        style,
        onProgress: setProgress,
        signal: controller.current.signal,
      });
      setResult(rendered);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setError(err instanceof Error ? err.message : String(err));
      }
    } finally {
      setRunning(false);
    }
  }, [videoUrl, pages, style]);

  const cancel = useCallback(() => controller.current?.abort(), []);

  return { running, progress, result, error, start, cancel };
}
