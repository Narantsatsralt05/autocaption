import type { CaptionPage } from "./group";

function timestamp(seconds: number): string {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const pad = (n: number, width = 2) => String(n).padStart(width, "0");
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms % 1000, 3)}`;
}

export function toSrt(pages: CaptionPage[]): string {
  return pages
    .map((page, i) => {
      const text = page.words.map((w) => w.text).join(" ");
      return `${i + 1}\n${timestamp(page.start)} --> ${timestamp(page.end)}\n${text}\n`;
    })
    .join("\n");
}
