import { useEffect, useRef } from "react";
import type { CaptionStyle } from "../../shared/types";
import type { CaptionPage } from "../captions/group";
import { loadCaptionFont } from "../captions/presets";
import { drawCaptions } from "../captions/render";

interface Props {
  video: HTMLVideoElement | null;
  pages: CaptionPage[];
  style: CaptionStyle;
}

/** Transparent overlay that redraws captions every animation frame. */
export function CaptionCanvas({ video, pages, style }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    void loadCaptionFont(style);
  }, [style]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !video) return;
    let frame = 0;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      drawCaptions(ctx, w, h, pages, video.currentTime, style);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [video, pages, style]);

  return <canvas ref={canvasRef} className="caption-canvas" aria-hidden="true" />;
}
