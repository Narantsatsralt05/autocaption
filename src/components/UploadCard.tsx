import { useState, type DragEvent, type FormEvent } from "react";
import { LANGUAGES } from "../../shared/types";
import { createProject, uploadVideo } from "../api/client";
import { navigate } from "../hooks/useHashRoute";

const MAX_BYTES = 100 * 1024 * 1024;

export function UploadCard() {
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState("auto");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const pick = (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (!f.type.startsWith("video/") && !f.type.startsWith("audio/")) return setError("Please choose a video file.");
    if (f.size > MAX_BYTES) return setError("Videos up to 100 MB are supported.");
    setFile(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pick(e.dataTransfer.files[0]);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setProgress(0);
    setError(null);
    try {
      const title = file.name.replace(/\.[^.]+$/, "");
      const project = await createProject({ title, language });
      await uploadVideo(project.id, file, setProgress);
      navigate(`/p/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setProgress(null);
    }
  };

  const uploading = progress !== null;
  return (
    <form className="card upload" onSubmit={submit}>
      <label
        className={`dropzone${dragging ? " dragging" : ""}${file ? " has-file" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <input
          type="file"
          accept="video/*,audio/*"
          hidden
          disabled={uploading}
          onChange={(e) => pick(e.target.files?.[0])}
        />
        <span className="drop-icon" aria-hidden="true">↑</span>
        <strong>{file ? file.name : "Drop a video or click to browse"}</strong>
        <span className="muted small">
          {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : "MP4, MOV, WebM · up to 100 MB"}
        </span>
      </label>
      <div className="upload-row">
        <label className="field">
          <span>Spoken language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} disabled={uploading}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
        <button className="btn primary" type="submit" disabled={!file || uploading}>
          {uploading ? `Uploading ${Math.round((progress ?? 0) * 100)}%` : "Generate captions"}
        </button>
      </div>
      {uploading && (
        <div className="progress">
          <div style={{ width: `${(progress ?? 0) * 100}%` }} />
        </div>
      )}
      {error && <p className="error">{error}</p>}
    </form>
  );
}
