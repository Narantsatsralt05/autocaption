import { useState, type CSSProperties } from "react";
import type { CaptionStyle } from "../../shared/types";
import type { CaptionPage } from "../captions/group";
import { CaptionCanvas } from "./CaptionCanvas";

interface Props {
  videoUrl: string;
  pages: CaptionPage[];
  style: CaptionStyle;
  video: HTMLVideoElement | null;
  onVideo: (el: HTMLVideoElement | null) => void;
}

export function VideoStage({ videoUrl, pages, style, video, onVideo }: Props) {
  const [aspect, setAspect] = useState(9 / 16);

  return (
    <div className="stage">
      <div className="stage-frame" style={{ "--ar": String(aspect) } as CSSProperties}>
        <video
          ref={onVideo}
          src={videoUrl}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) setAspect(v.videoWidth / v.videoHeight);
          }}
        />
        <CaptionCanvas video={video} pages={pages} style={style} />
      </div>
    </div>
  );
}
