import type { Word } from "../../shared/types";

export interface CaptionPage {
  words: Word[];
  start: number;
  end: number;
}

const MAX_GAP_SECONDS = 0.7;
const HOLD_SECONDS = 0.4;
const SENTENCE_END = /[.!?…。！？]$/;

/** Splits the word stream into short on-screen "pages" of captions. */
export function buildPages(words: Word[], maxWordsPerPage: number): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let current: Word[] = [];

  const flush = () => {
    if (current.length === 0) return;
    pages.push({ words: current, start: current[0].start, end: current[current.length - 1].end });
    current = [];
  };

  for (const word of words) {
    if (!word.text.trim()) continue;
    const prev = current[current.length - 1];
    if (prev && word.start - prev.end > MAX_GAP_SECONDS) flush();
    current.push(word);
    if (current.length >= maxWordsPerPage || SENTENCE_END.test(word.text)) flush();
  }
  flush();

  // Hold each page on screen a little longer, without overlapping the next one.
  for (let i = 0; i < pages.length; i++) {
    const nextStart = pages[i + 1]?.start ?? Number.POSITIVE_INFINITY;
    pages[i].end = Math.min(pages[i].end + HOLD_SECONDS, nextStart);
  }
  return pages;
}

/** Binary search for the page visible at time `t`. */
export function pageAt(pages: CaptionPage[], t: number): CaptionPage | null {
  let lo = 0;
  let hi = pages.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const page = pages[mid];
    if (t < page.start) hi = mid - 1;
    else if (t >= page.end) lo = mid + 1;
    else return page;
  }
  return null;
}
