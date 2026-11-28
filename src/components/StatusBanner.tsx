import { useState } from "react";
import { LANGUAGES, type Project } from "../../shared/types";

interface Props {
  project: Project;
  onRetry: (language: string) => void;
}

export function StatusBanner({ project, onRetry }: Props) {
  const [language, setLanguage] = useState(project.language);

  if (project.status === "transcribing") {
    return (
      <div className="banner">
        <span className="spinner" aria-hidden="true" />
        Transcribing with Speechmatics… this usually takes under a minute per minute of video.
      </div>
    );
  }
  if (project.status === "ready" && project.words.length > 0) return null;

  const message =
    project.status === "error"
      ? `Transcription failed: ${project.error ?? "unknown error"}`
      : project.status === "ready"
        ? "No speech was detected. Try a different language."
        : "Transcription has not started.";

  return (
    <div className={`banner${project.status === "error" ? " banner-error" : ""}`}>
      <span>{message}</span>
      {project.hasVideo && (
        <span className="banner-actions">
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button className="btn small" onClick={() => onRetry(language)}>
            Transcribe again
          </button>
        </span>
      )}
    </div>
  );
}
