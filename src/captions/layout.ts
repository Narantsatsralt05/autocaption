import type { CaptionStyle, Word } from "../../shared/types";
import type { CaptionPage } from "./group";

export interface PlacedWord {
  word: Word;
  text: string;
  x: number;
  y: number;
  width: number;
}

export interface CaptionLayout {
  words: PlacedWord[];
  lineHeight: number;
  bounds: { x: number; y: number; width: number; height: number };
}

/** Wraps a page's words into centred lines. `ctx.font` must already be set. */
export function layoutPage(
  ctx: CanvasRenderingContext2D,
  page: CaptionPage,
  style: CaptionStyle,
  width: number,
  height: number,
  fontPx: number,
): CaptionLayout {
  const maxWidth = width * 0.86;
  const gap = ctx.measureText(" ").width * 1.15;
  const lines: Array<Array<Omit<PlacedWord, "x" | "y">>> = [[]];
  let lineWidth = 0;

  for (const word of page.words) {
    const text = style.uppercase ? word.text.toLocaleUpperCase() : word.text;
    const w = ctx.measureText(text).width;
    const line = lines[lines.length - 1];
    const needed = line.length ? lineWidth + gap + w : w;
    if (line.length && needed > maxWidth) {
      lines.push([{ word, text, width: w }]);
      lineWidth = w;
    } else {
      line.push({ word, text, width: w });
      lineWidth = needed;
    }
  }

  const lineHeight = fontPx * 1.22;
  const blockHeight = lines.length * lineHeight;
  const centerY = height * style.positionY;
  const top = Math.min(Math.max(centerY - blockHeight / 2, lineHeight * 0.3), height - blockHeight - lineHeight * 0.3);

  const placed: PlacedWord[] = [];
  let minX = width;
  let maxX = 0;
  lines.forEach((line, i) => {
    const total = line.reduce((sum, w) => sum + w.width, 0) + gap * Math.max(0, line.length - 1);
    let x = (width - total) / 2;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x + total);
    const y = top + i * lineHeight + lineHeight / 2;
    for (const item of line) {
      placed.push({ ...item, x, y });
      x += item.width + gap;
    }
  });

  return {
    words: placed,
    lineHeight,
    bounds: { x: minX, y: top, width: maxX - minX, height: blockHeight },
  };
}
