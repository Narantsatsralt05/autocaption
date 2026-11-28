import { formatTime } from "../../captions/editWords";

function tickStep(pxPerSec: number): number {
  if (pxPerSec >= 240) return 0.5;
  if (pxPerSec >= 90) return 1;
  if (pxPerSec >= 45) return 2;
  return 5;
}

export function Ruler({ duration, pxPerSec }: { duration: number; pxPerSec: number }) {
  const step = tickStep(pxPerSec);
  const ticks: number[] = [];
  for (let t = 0; t <= duration; t += step) ticks.push(Math.round(t * 100) / 100);
  return (
    <div className="tl-ruler">
      {ticks.map((t) => (
        <span key={t} className={`tl-tick${t % 1 === 0 ? " major" : ""}`} style={{ left: t * pxPerSec }}>
          {t % 1 === 0 ? formatTime(t) : ""}
        </span>
      ))}
    </div>
  );
}
