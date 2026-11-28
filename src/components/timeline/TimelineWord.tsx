import type { Word } from "../../../shared/types";
import { beginWordDrag, type DragContext } from "./drag";

interface Props {
  word: Word;
  pxPerSec: number;
  selected: boolean;
  ctx: DragContext;
}

export function TimelineWord({ word, pxPerSec, selected, ctx }: Props) {
  return (
    <div
      className={`tl-word${selected ? " selected" : ""}`}
      style={{ left: word.start * pxPerSec, width: Math.max(4, (word.end - word.start) * pxPerSec) }}
      onPointerDown={(e) => beginWordDrag(e, word, "move", ctx)}
      title={`${word.text} · ${word.start.toFixed(2)}s – ${word.end.toFixed(2)}s`}
    >
      <span className="tl-handle left" onPointerDown={(e) => beginWordDrag(e, word, "start", ctx)} />
      <span className="tl-word-text">{word.text}</span>
      <span className="tl-handle right" onPointerDown={(e) => beginWordDrag(e, word, "end", ctx)} />
    </div>
  );
}
