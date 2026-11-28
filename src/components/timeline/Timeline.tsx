import { useRef, useState, type PointerEvent } from "react";
import type { Word } from "../../../shared/types";
import type { CaptionPage } from "../../captions/group";
import type { DragContext } from "./drag";
import { Playhead } from "./Playhead";
import { Ruler } from "./Ruler";
import { TimelineWord } from "./TimelineWord";
import { WordInspector } from "./WordInspector";

interface Props {
  words: Word[];
  pages: CaptionPage[];
  video: HTMLVideoElement | null;
  duration: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (words: Word[]) => void;
  onSeek: (t: number) => void;
}

export function Timeline({ words, pages, video, duration, selectedId, onSelect, onChange, onSeek }: Props) {
  const [pxPerSec, setPxPerSec] = useState(120);
  const scrollRef = useRef<HTMLDivElement>(null);
  const total = Math.max(duration, words[words.length - 1]?.end ?? 0) + 0.5;
  const ctx: DragContext = { words, pxPerSec, maxEnd: total, onChange, onSelect, onSeek };
  const selected = words.find((w) => w.id === selectedId) ?? null;

  const seekFromTrack = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onSeek(Math.max(0, (e.clientX - rect.left) / pxPerSec));
    onSelect(null);
  };

  return (
    <section className="timeline card">
      <div className="timeline-bar">
        <WordInspector words={words} word={selected} maxEnd={total} onChange={onChange} onSelect={onSelect} onSeek={onSeek} />
        <label className="tl-zoom">
          <span className="muted small">Zoom</span>
          <input type="range" min={30} max={400} value={pxPerSec} onChange={(e) => setPxPerSec(Number(e.target.value))} />
        </label>
      </div>
      <div className="timeline-scroll" ref={scrollRef}>
        <div className="timeline-inner" style={{ width: total * pxPerSec }} onPointerDown={seekFromTrack}>
          <Ruler duration={total} pxPerSec={pxPerSec} />
          <div className="tl-row tl-pages">
            {pages.map((p) => (
              <div
                key={p.words[0].id}
                className="tl-page"
                style={{ left: p.start * pxPerSec, width: (p.end - p.start) * pxPerSec }}
              />
            ))}
          </div>
          <div className="tl-row tl-words">
            {words.map((w) => (
              <TimelineWord key={w.id} word={w} pxPerSec={pxPerSec} selected={w.id === selectedId} ctx={ctx} />
            ))}
          </div>
          <Playhead video={video} pxPerSec={pxPerSec} scrollRef={scrollRef} />
        </div>
      </div>
    </section>
  );
}
