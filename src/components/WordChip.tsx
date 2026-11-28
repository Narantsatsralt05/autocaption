import { useState } from "react";
import type { Word } from "../../shared/types";

interface Props {
  word: Word;
  active: boolean;
  selected: boolean;
  editing: boolean;
  onSeek: () => void;
  onEdit: () => void;
  onCommit: (text: string) => void;
  onCancel: () => void;
}

export function WordChip({ word, active, selected, editing, onSeek, onEdit, onCommit, onCancel }: Props) {
  const [draft, setDraft] = useState(word.text);

  if (editing) {
    return (
      <input
        className="word-input"
        value={draft}
        size={Math.max(3, draft.length + 1)}
        autoFocus
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => onCommit(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onCommit(draft);
          if (e.key === "Escape") {
            setDraft(word.text);
            onCancel();
          }
        }}
      />
    );
  }

  return (
    <button
      className={`word${active ? " active" : ""}${selected ? " selected" : ""}`}
      onClick={onSeek}
      onDoubleClick={() => {
        setDraft(word.text);
        onEdit();
      }}
      title={`${word.start.toFixed(2)}s – ${word.end.toFixed(2)}s`}
    >
      {word.text}
    </button>
  );
}
