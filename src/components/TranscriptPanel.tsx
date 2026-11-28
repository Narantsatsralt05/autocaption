import type { Word } from "../../shared/types";
import { replaceWordText, shiftWords } from "../captions/editWords";
import type { CaptionPage } from "../captions/group";
import { replaceLineText } from "../captions/timing";
import { TranscriptLine } from "./TranscriptLine";

interface Props {
  words: Word[];
  pages: CaptionPage[];
  time: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onSeek: (t: number) => void;
  onChange: (words: Word[]) => void;
}

export function TranscriptPanel({ words, pages, time, selectedId, onSelect, onSeek, onChange }: Props) {
  if (words.length === 0) return <p className="muted">The transcript will appear here once it is ready.</p>;

  return (
    <div className="transcript">
      <div className="transcript-tools">
        <span className="muted small">Click a word to select · double-click to edit · ✎ edits a line</span>
        <span className="sync" title="Shift all captions earlier or later">
          <button className="btn small ghost" onClick={() => onChange(shiftWords(words, -0.1))}>
            −0.1s
          </button>
          <button className="btn small ghost" onClick={() => onChange(shiftWords(words, 0.1))}>
            +0.1s
          </button>
        </span>
      </div>
      {pages.map((page) => (
        <TranscriptLine
          key={page.words[0].id}
          page={page}
          time={time}
          selectedId={selectedId}
          onSelect={onSelect}
          onSeek={onSeek}
          onWordText={(id, text) => onChange(replaceWordText(words, id, text))}
          onLineText={(ids, text) => onChange(replaceLineText(words, ids, text))}
        />
      ))}
    </div>
  );
}
