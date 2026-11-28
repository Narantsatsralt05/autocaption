import type { Word } from "../../shared/types";

const newId = () => crypto.randomUUID().slice(0, 8);

/**
 * Replaces one word's text. Empty text deletes the word; text with spaces is split
 * into several words sharing the original time span evenly.
 */
export function replaceWordText(words: Word[], id: string, nextText: string): Word[] {
  const index = words.findIndex((w) => w.id === id);
  if (index === -1) return words;
  const original = words[index];
  const parts = nextText.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return words.filter((w) => w.id !== id);
  if (parts.length === 1) {
    return words.map((w) => (w.id === id ? { ...w, text: parts[0] } : w));
  }

  const slice = (original.end - original.start) / parts.length;
  const replacement: Word[] = parts.map((text, i) => ({
    id: i === 0 ? original.id : newId(),
    text,
    start: original.start + slice * i,
    end: original.start + slice * (i + 1),
  }));
  return [...words.slice(0, index), ...replacement, ...words.slice(index + 1)];
}

/** Shifts every word by `delta` seconds (to fix a constant sync offset). */
export function shiftWords(words: Word[], delta: number): Word[] {
  return words.map((w) => ({
    ...w,
    start: Math.max(0, w.start + delta),
    end: Math.max(0, w.end + delta),
  }));
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
