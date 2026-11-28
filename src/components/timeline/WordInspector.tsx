import type { Word } from "../../../shared/types";
import { replaceWordText } from "../../captions/editWords";
import { deleteWord, insertWordAfter, mergeWithNext, setWordTiming, splitWord } from "../../captions/timing";
import { CommitInput } from "../CommitInput";

interface Props {
  words: Word[];
  word: Word | null;
  maxEnd: number;
  onChange: (words: Word[]) => void;
  onSelect: (id: string | null) => void;
  onSeek: (t: number) => void;
}

const parseTime = (text: string): number | null => {
  const n = Number(text.replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** Edits the selected word: text, exact start/end and structural actions. */
export function WordInspector({ words, word, maxEnd, onChange, onSelect, onSeek }: Props) {
  if (!word) {
    return <span className="muted small">Select a word to edit. Drag blocks to move, drag edges to trim.</span>;
  }

  const setTime = (field: "start" | "end", text: string) => {
    const t = parseTime(text);
    if (t === null) return;
    const start = field === "start" ? t : word.start;
    const end = field === "end" ? t : word.end;
    onChange(setWordTiming(words, word.id, start, end, maxEnd));
  };

  const index = words.findIndex((w) => w.id === word.id);
  return (
    <div className="inspector">
      <CommitInput
        key={`t-${word.id}-${word.text}`}
        className="insp-text"
        value={word.text}
        onCommit={(text) => onChange(replaceWordText(words, word.id, text))}
        aria-label="Word text"
      />
      <label className="insp-time">
        <span className="muted small">Start</span>
        <CommitInput key={`s-${word.start}`} value={word.start.toFixed(2)} onCommit={(v) => setTime("start", v)} inputMode="decimal" />
      </label>
      <label className="insp-time">
        <span className="muted small">End</span>
        <CommitInput key={`e-${word.end}`} value={word.end.toFixed(2)} onCommit={(v) => setTime("end", v)} inputMode="decimal" />
      </label>
      <div className="insp-actions">
        <button className="btn small ghost" onClick={() => onSeek(word.start)} title="Play from this word">▶</button>
        <button className="btn small ghost" onClick={() => onChange(splitWord(words, word.id))}>Split</button>
        <button className="btn small ghost" disabled={index >= words.length - 1} onClick={() => onChange(mergeWithNext(words, word.id))}>
          Merge →
        </button>
        <button
          className="btn small ghost"
          onClick={() => {
            const result = insertWordAfter(words, word.id);
            onChange(result.words);
            onSelect(result.newId);
          }}
        >
          + Word
        </button>
        <button
          className="btn small ghost danger"
          onClick={() => {
            onChange(deleteWord(words, word.id));
            onSelect(words[index + 1]?.id ?? words[index - 1]?.id ?? null);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
