import type { PointerEvent as ReactPointerEvent } from "react";
import type { Word } from "../../../shared/types";
import { moveWord, setWordTiming } from "../../captions/timing";

export type DragMode = "move" | "start" | "end";

export interface DragContext {
  words: Word[];
  pxPerSec: number;
  maxEnd: number;
  onChange: (words: Word[]) => void;
  onSelect: (id: string) => void;
  onSeek: (t: number) => void;
}

const CLICK_TOLERANCE_PX = 3;

/** Starts a pointer drag that moves a word or trims one of its edges. A plain click seeks. */
export function beginWordDrag(e: ReactPointerEvent<HTMLElement>, word: Word, mode: DragMode, ctx: DragContext): void {
  if (e.button !== 0) return;
  e.stopPropagation();
  e.preventDefault();
  ctx.onSelect(word.id);

  const target = e.currentTarget;
  const startX = e.clientX;
  const base = ctx.words;
  let moved = false;
  target.setPointerCapture(e.pointerId);

  const onMove = (ev: PointerEvent) => {
    const dx = ev.clientX - startX;
    if (!moved && Math.abs(dx) < CLICK_TOLERANCE_PX) return;
    moved = true;
    const dt = dx / ctx.pxPerSec;
    if (mode === "move") ctx.onChange(moveWord(base, word.id, word.start + dt, ctx.maxEnd));
    else if (mode === "start") ctx.onChange(setWordTiming(base, word.id, word.start + dt, word.end, ctx.maxEnd));
    else ctx.onChange(setWordTiming(base, word.id, word.start, word.end + dt, ctx.maxEnd));
  };

  const onEnd = () => {
    target.removeEventListener("pointermove", onMove);
    target.removeEventListener("pointerup", onEnd);
    target.removeEventListener("pointercancel", onEnd);
    if (!moved) ctx.onSeek(word.start);
  };

  target.addEventListener("pointermove", onMove);
  target.addEventListener("pointerup", onEnd);
  target.addEventListener("pointercancel", onEnd);
}
