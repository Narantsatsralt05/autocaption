import { useEffect, useState } from "react";

export function useVideoDuration(video: HTMLVideoElement | null): number {
  const [duration, setDuration] = useState(0);
  useEffect(() => {
    if (!video) return;
    const sync = () => setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    sync();
    video.addEventListener("durationchange", sync);
    video.addEventListener("loadedmetadata", sync);
    return () => {
      video.removeEventListener("durationchange", sync);
      video.removeEventListener("loadedmetadata", sync);
    };
  }, [video]);
  return duration;
}
