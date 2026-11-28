import type { Word } from "../shared/types";

export interface RecognitionResult {
  type: "word" | "punctuation" | "entity";
  start_time: number;
  end_time: number;
  attaches_to?: "previous" | "next" | "both" | "none";
  alternatives?: Array<{ content: string; confidence?: number }>;
}

/** Converts Speechmatics json-v2 results into caption words with punctuation merged in. */
export function resultsToWords(results: RecognitionResult[]): Word[] {
  const words: Word[] = [];
  let pendingPrefix = "";

  for (const result of results) {
    const content = result.alternatives?.[0]?.content ?? "";
    if (!content) continue;

    if (result.type === "punctuation") {
      const attachesNext = result.attaches_to === "next";
      const prev = words[words.length - 1];
      if (attachesNext || !prev) pendingPrefix += content;
      else prev.text += content;
      continue;
    }
    if (result.type !== "word") continue;

    words.push({
      id: crypto.randomUUID().slice(0, 8),
      text: pendingPrefix + content,
      start: result.start_time,
      end: result.end_time,
    });
    pendingPrefix = "";
  }
  return words;
}
