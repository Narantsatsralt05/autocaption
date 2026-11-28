import { useEffect, useState } from "react";

/** Current video time, updated on timeupdate/seek (a few times per second). */
export function usePlaybackTime(video: HTMLVideoElement | null): number {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!video) return;
    const sync = () => setTime(video.currentTime);
    const events = ["timeupdate", "seeked", "loadedmetadata"] as const;
    events.forEach((e) => video.addEventListener(e, sync));
    return () => events.forEach((e) => video.removeEventListener(e, sync));
  }, [video]);
  return time;
}
