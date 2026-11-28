import type { CaptionStyle } from "../../shared/types";
import { pageAt, type CaptionPage } from "./group";
import { layoutPage } from "./layout";
import { paintPage } from "./paint";
import { presetMeta } from "./presets";

/** Draws the captions visible at time `t` (seconds). Shared by preview and export. */
export function drawCaptions(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  pages: CaptionPage[],
  t: number,
  style: CaptionStyle,
): void {
  const page = pageAt(pages, t);
  if (!page) return;

  const meta = presetMeta(style.preset);
  const sizeBoost = style.preset === "single" ? 1.4 : 1;
  const fontPx = Math.min(width, height) * style.fontScale * sizeBoost;

  ctx.save();
  ctx.font = `${meta.fontWeight} ${fontPx}px "${style.fontFamily}", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";

  const layout = layoutPage(ctx, page, style, width, height, fontPx);
  paintPage({ ctx, style, fontPx, t, pageStart: page.start }, layout);
  ctx.restore();
}
