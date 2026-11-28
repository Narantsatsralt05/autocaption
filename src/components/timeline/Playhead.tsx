import { useEffect, useRef, type RefObject } from "react";

interface Props {
  video: HTMLVideoElement | null;
  pxPerSec: number;
  scrollRef: RefObject<HTMLDivElement | null>;
}

/** Playhead line updated every frame without re-rendering React; follows playback. */
export function Playhead({ video, pxPerSec, scrollRef }: Props) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!video) return;
    let frame = 0;
    const tick = () => {
      const x = video.currentTime * pxPerSec;
      if (lineRef.current) lineRef.current.style.transform = `translateX(${x}px)`;
      const scroller = scrollRef.current;
      if (scroller && !video.paused) {
        const right = scroller.scrollLeft + scroller.clientWidth;
        if (x > right - 60 || x < scroller.scrollLeft) scroller.scrollLeft = Math.max(0, x - 60);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [video, pxPerSec, scrollRef]);

  return <div ref={lineRef} className="tl-playhead" aria-hidden="true" />;
}
