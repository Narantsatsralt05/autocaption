import type { Word } from "../../shared/types";

export const MIN_WORD_SECONDS = 0.05;
const newId = () => crypto.randomUUID().slice(0, 8);
const round = (t: number) => Math.round(t * 1000) / 1000;

/**
 * Sets a word's start/end. Overlapped neighbours are trimmed (never below the minimum
 * length), so words can be pushed into each other but never overlap or reorder.
 */
export function setWordTiming(words: Word[], id: string, start: number, end: number, maxEnd = Infinity): Word[] {
  const i = words.findIndex((w) => w.id === id);
  if (i === -1) return words;
  const prev = words[i - 1];
  const next = words[i + 1];
  const lo = prev ? prev.start + MIN_WORD_SECONDS : 0;
  const hi = Math.min(next ? next.end - MIN_WORD_SECONDS : Infinity, maxEnd);
  const s = round(Math.min(Math.max(start, lo), hi - MIN_WORD_SECONDS));
  const e = round(Math.max(Math.min(end, hi), s + MIN_WORD_SECONDS));
  return words.map((w, j) => {
    if (j === i) return { ...w, start: s, end: e };
    if (j === i - 1 && w.end > s) return { ...w, end: s };
    if (j === i + 1 && w.start < e) return { ...w, start: e };
    return w;
  });
}

/** Moves a word keeping its duration; neighbours it runs into are trimmed. */
export function moveWord(words: Word[], id: string, start: number, maxEnd = Infinity): Word[] {
  const i = words.findIndex((w) => w.id === id);
  if (i === -1) return words;
  const duration = words[i].end - words[i].start;
  const lo = words[i - 1] ? words[i - 1].start + MIN_WORD_SECONDS : 0;
  const hi = Math.min(words[i + 1] ? words[i + 1].end - MIN_WORD_SECONDS : Infinity, maxEnd);
  const s = Math.max(lo, Math.min(start, hi - duration));
  return setWordTiming(words, id, s, s + duration, maxEnd);
}

export function deleteWord(words: Word[], id: string): Word[] {
  return words.filter((w) => w.id !== id);
}

/** Splits a word in two at its midpoint (text split at the middle space, if any). */
export function splitWord(words: Word[], id: string): Word[] {
  const i = words.findIndex((w) => w.id === id);
  if (i === -1) return words;
  const w = words[i];
  const mid = round((w.start + w.end) / 2);
  const parts = w.text.split(/\s+/);
  const half = Math.ceil(parts.length / 2);
  const [a, b] = parts.length > 1 ? [parts.slice(0, half).join(" "), parts.slice(half).join(" ")] : [w.text, "…"];
  const first: Word = { ...w, text: a, end: mid };
  const second: Word = { id: newId(), text: b, start: mid, end: w.end };
  return [...words.slice(0, i), first, second, ...words.slice(i + 1)];
}

/** Joins a word with the next one into a single word spanning both. */
export function mergeWithNext(words: Word[], id: string): Word[] {
  const i = words.findIndex((w) => w.id === id);
  const next = words[i + 1];
  if (i === -1 || !next) return words;
  const merged: Word = { ...words[i], text: `${words[i].text} ${next.text}`, end: next.end };
  return [...words.slice(0, i), merged, ...words.slice(i + 2)];
}

/** Inserts a new word in the gap after `id` (or squeezes it into the word's second half). */
export function insertWordAfter(words: Word[], id: string): { words: Word[]; newId: string } {
  const i = words.findIndex((w) => w.id === id);
  const w = words[i];
  const id2 = newId();
  if (!w) return { words, newId: id2 };
  const gapEnd = words[i + 1]?.start ?? w.end + 0.5;
  const hasGap = gapEnd - w.end >= MIN_WORD_SECONDS * 2;
  const start = hasGap ? w.end : round((w.start + w.end) / 2);
  const end = hasGap ? Math.min(gapEnd, w.end + 0.4) : w.end;
  const before = hasGap ? w : { ...w, end: start };
  const inserted: Word = { id: id2, text: "new", start, end: round(end) };
  return { words: [...words.slice(0, i), before, inserted, ...words.slice(i + 1)], newId: id2 };
}

/**
 * Replaces the text of a group of consecutive words (one caption line). Keeps timings
 * when the word count is unchanged, otherwise spreads new words evenly over the span.
 */
export function replaceLineText(words: Word[], lineIds: string[], text: string): Word[] {
  const first = words.findIndex((w) => w.id === lineIds[0]);
  if (first === -1) return words;
  const old = words.slice(first, first + lineIds.length);
  const parts = text.trim().split(/\s+/).filter(Boolean);
  const span = { start: old[0].start, end: old[old.length - 1].end };
  const slice = (span.end - span.start) / Math.max(1, parts.length);

  const next: Word[] =
    parts.length === old.length
      ? old.map((w, i) => ({ ...w, text: parts[i] }))
      : parts.map((p, i) => ({
          id: old[i]?.id ?? newId(),
          text: p,
          start: round(span.start + slice * i),
          end: round(span.start + slice * (i + 1)),
        }));
  return [...words.slice(0, first), ...next, ...words.slice(first + old.length)];
}
