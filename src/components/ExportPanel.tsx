import type { CaptionStyle } from "../../shared/types";
import type { CaptionPage } from "../captions/group";
import { toSrt } from "../captions/srt";
import { downloadBlob } from "../export/media.utils";
import { useExport } from "../hooks/useExport";

interface Props {
  title: string;
  videoUrl: string | null;
  pages: CaptionPage[];
  style: CaptionStyle;
}

const safeName = (title: string) => title.replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 60) || "captions";

export function ExportPanel({ title, videoUrl, pages, style }: Props) {
  const exporter = useExport(videoUrl, pages, style);
  const name = safeName(title);
  const ready = pages.length > 0 && videoUrl !== null;

  return (
    <div className="export-panel">
      <section>
        <h3>Captioned video</h3>
        <p className="muted small">
          Renders in your browser in real time — keep this tab visible until it finishes.
        </p>
        {exporter.running ? (
          <>
            <div className="progress">
              <div style={{ width: `${exporter.progress * 100}%` }} />
            </div>
            <button className="btn" onClick={exporter.cancel}>
              Cancel ({Math.round(exporter.progress * 100)}%)
            </button>
          </>
        ) : (
          <button className="btn primary" disabled={!ready} onClick={() => void exporter.start()}>
            Export video
          </button>
        )}
        {exporter.result && (
          <button
            className="btn"
            onClick={() => exporter.result && downloadBlob(exporter.result.blob, `${name}.${exporter.result.extension}`)}
          >
            Download {exporter.result.extension.toUpperCase()} ({(exporter.result.blob.size / 1024 / 1024).toFixed(1)} MB)
          </button>
        )}
        {exporter.error && <p className="error">{exporter.error}</p>}
      </section>
      <section>
        <h3>Subtitles</h3>
        <p className="muted small">Standard .srt file for YouTube, Premiere, CapCut and others.</p>
        <button
          className="btn"
          disabled={pages.length === 0}
          onClick={() => downloadBlob(new Blob([toSrt(pages)], { type: "text/plain" }), `${name}.srt`)}
        >
          Download SRT
        </button>
      </section>
    </div>
  );
}
