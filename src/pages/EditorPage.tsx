import { useMemo, useState } from "react";
import type { CaptionStyle, Word } from "../../shared/types";
import { buildPages } from "../captions/group";
import { ExportPanel } from "../components/ExportPanel";
import { StatusBanner } from "../components/StatusBanner";
import { StylePanel } from "../components/StylePanel";
import { TranscriptPanel } from "../components/TranscriptPanel";
import { Timeline } from "../components/timeline/Timeline";
import { VideoStage } from "../components/VideoStage";
import { usePlaybackTime } from "../hooks/usePlaybackTime";
import { useProject } from "../hooks/useProject";
import { useVideoDuration } from "../hooks/useVideoDuration";

type Tab = "style" | "text" | "export";
const TABS: Array<{ id: Tab; label: string }> = [
  { id: "style", label: "Style" },
  { id: "text", label: "Transcript" },
  { id: "export", label: "Export" },
];

export function EditorPage({ id }: { id: string }) {
  const { project, error, saving, update, retry } = useProject(id);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [tab, setTab] = useState<Tab>("style");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const time = usePlaybackTime(video);
  const duration = useVideoDuration(video);

  const words = project?.words;
  const maxWords = project?.style.maxWordsPerPage ?? 3;
  const pages = useMemo(() => buildPages(words ?? [], maxWords), [words, maxWords]);

  if (error && !project) return <p className="error">{error}</p>;
  if (!project) return <p className="muted">Loading project…</p>;

  const setStyle = (style: CaptionStyle) => update({ style });
  const setWords = (next: Word[]) => update({ words: next });
  const seek = (t: number) => {
    if (video) video.currentTime = t;
  };

  return (
    <div className="editor">
      <div className="editor-head">
        <a href="#/" className="btn ghost small">
          ← Projects
        </a>
        <input
          className="title-input"
          value={project.title}
          onChange={(e) => update({ title: e.target.value })}
          aria-label="Project title"
        />
        <span className="muted small save-state">{saving ? "Saving…" : "Saved"}</span>
      </div>
      <StatusBanner project={project} onRetry={(lang) => void retry(lang)} />
      {error && <p className="error">{error}</p>}
      <div className="editor-grid">
        {project.videoUrl ? (
          <VideoStage videoUrl={project.videoUrl} pages={pages} style={project.style} video={video} onVideo={setVideo} />
        ) : (
          <div className="stage empty muted">No video uploaded.</div>
        )}
        <aside className="panel">
          <nav className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`tab${tab === t.id ? " active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div className="panel-body">
            {tab === "style" && <StylePanel style={project.style} onChange={setStyle} />}
            {tab === "text" && (
              <TranscriptPanel
                words={project.words}
                pages={pages}
                time={time}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onSeek={seek}
                onChange={setWords}
              />
            )}
            {tab === "export" && (
              <ExportPanel title={project.title} videoUrl={project.videoUrl} pages={pages} style={project.style} />
            )}
          </div>
        </aside>
      </div>
      {project.words.length > 0 && (
        <Timeline
          words={project.words}
          pages={pages}
          video={video}
          duration={duration}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChange={setWords}
          onSeek={seek}
        />
      )}
    </div>
  );
}
