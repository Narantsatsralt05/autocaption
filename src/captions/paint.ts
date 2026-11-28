import type { CaptionStyle } from "../../shared/types";
import type { CaptionLayout, PlacedWord } from "./layout";

export interface PaintContext {
  ctx: CanvasRenderingContext2D;
  style: CaptionStyle;
  fontPx: number;
  t: number;
  pageStart: number;
}

interface WordState {
  active: boolean;
  spoken: boolean;
  /** 0 → 1 over the first moments after the word starts. */
  pop: number;
}

const easeOut = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

function wordStates(layout: CaptionLayout, t: number): WordState[] {
  let activeIndex = -1;
  layout.words.forEach((p, i) => {
    if (p.word.start <= t) activeIndex = i;
  });
  return layout.words.map((p, i) => ({
    active: i === activeIndex,
    spoken: p.word.start <= t,
    pop: easeOut((t - p.word.start) / 0.12),
  }));
}

function scaled(ctx: CanvasRenderingContext2D, p: PlacedWord, scale: number, draw: () => void): void {
  ctx.save();
  const cx = p.x + p.width / 2;
  ctx.translate(cx, p.y);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -p.y);
  draw();
  ctx.restore();
}

function strokeFill(pc: PaintContext, p: PlacedWord, fill: string, strokeRatio: number): void {
  const { ctx, fontPx } = pc;
  if (strokeRatio > 0) {
    ctx.lineWidth = fontPx * strokeRatio;
    ctx.strokeStyle = "#000000";
    ctx.strokeText(p.text, p.x, p.y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(p.text, p.x, p.y);
}

function drawBar(pc: PaintContext, layout: CaptionLayout): void {
  const { ctx, fontPx } = pc;
  const pad = fontPx * 0.45;
  const { x, y, width, height } = layout.bounds;
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.beginPath();
  ctx.roundRect(x - pad, y - pad * 0.4, width + pad * 2, height + pad * 0.8, fontPx * 0.3);
  ctx.fill();
}

/** Paints one caption page using the selected preset's look. */
export function paintPage(pc: PaintContext, layout: CaptionLayout): void {
  const { ctx, style, fontPx, t } = pc;
  const states = wordStates(layout, t);
  const enter = easeOut((t - pc.pageStart) / 0.1);
  ctx.globalAlpha = enter;

  if (style.preset === "minimal") drawBar(pc, layout);
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = fontPx * 0.12;
  ctx.shadowOffsetY = fontPx * 0.05;

  layout.words.forEach((p, i) => {
    const s = states[i];
    switch (style.preset) {
      case "pop":
        scaled(ctx, p, s.active ? 1 + 0.12 * s.pop : 1, () =>
          strokeFill(pc, p, s.active ? style.highlightColor : style.textColor, 0.18),
        );
        break;
      case "box":
        if (s.active) {
          const pad = fontPx * 0.18;
          ctx.fillStyle = style.highlightColor;
          ctx.beginPath();
          ctx.roundRect(p.x - pad, p.y - fontPx * 0.62, p.width + pad * 2, fontPx * 1.24, fontPx * 0.22);
          ctx.fill();
        }
        strokeFill(pc, p, style.textColor, s.active ? 0 : 0.12);
        break;
      case "karaoke":
        strokeFill(pc, p, s.spoken ? style.highlightColor : style.textColor, 0.16);
        break;
      case "single":
        scaled(ctx, p, 0.75 + 0.25 * enter, () => strokeFill(pc, p, style.textColor, 0.2));
        break;
      case "minimal":
        ctx.globalAlpha = enter * (s.spoken ? 1 : 0.6);
        strokeFill(pc, p, style.textColor, 0);
        break;
      case "neon":
        ctx.shadowColor = style.highlightColor;
        ctx.shadowBlur = fontPx * (s.active ? 0.7 : 0.35);
        ctx.shadowOffsetY = 0;
        strokeFill(pc, p, s.active ? style.highlightColor : style.textColor, 0);
        strokeFill(pc, p, s.active ? style.highlightColor : style.textColor, 0);
        break;
    }
  });
}
