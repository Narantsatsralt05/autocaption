import { useState } from "react";
import { formatTime } from "../captions/editWords";
import type { CaptionPage } from "../captions/group";
import { WordChip } from "./WordChip";

interface Props {
  page: CaptionPage;
  time: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSeek: (t: number) => void;
  onWordText: (id: string, text: string) => void;
  onLineText: (ids: string[], text: string) => void;
}

/** One caption line: click a word to select, double-click to edit it, or edit the whole line. */
export function TranscriptLine({ page, time, selectedId, onSelect, onSeek, onWordText, onLineText }: Props) {
  const [editingLine, setEditingLine] = useState(false);
  const [editingWord, setEditingWord] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const current = time >= page.start && time < page.end;
  const lineText = page.words.map((w) => w.text).join(" ");

  const commitLine = () => {
    setEditingLine(false);
    if (draft.trim() !== lineText) onLineText(page.words.map((w) => w.id), draft);
  };

  return (
    <div className={`t-page${current ? " current" : ""}`}>
      <button className="t-time" onClick={() => onSeek(page.start)}>
        {formatTime(page.start)}
      </button>
      {editingLine ? (
        <textarea
          className="line-input"
          value={draft}
          autoFocus
          rows={2}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitLine}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              commitLine();
            }
            if (e.key === "Escape") setEditingLine(false);
          }}
        />
      ) : (
        <div className="t-words">
          {page.words.map((w) => (
            <WordChip
              key={w.id}
              word={w}
              active={current && time >= w.start}
              selected={w.id === selectedId}
              editing={editingWord === w.id}
              onSeek={() => {
                onSelect(w.id);
                onSeek(w.start);
              }}
              onEdit={() => setEditingWord(w.id)}
              onCommit={(text) => {
                setEditingWord(null);
                onWordText(w.id, text);
              }}
              onCancel={() => setEditingWord(null)}
            />
          ))}
        </div>
      )}
      {!editingLine && (
        <button
          className="t-edit"
          title="Edit line text"
          onClick={() => {
            setDraft(lineText);
            setEditingLine(true);
          }}
        >
          ✎
        </button>
      )}
    </div>
  );
}
