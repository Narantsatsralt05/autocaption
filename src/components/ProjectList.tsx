import type { ProjectStatus, ProjectSummary } from "../../shared/types";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  created: "No video",
  transcribing: "Transcribing",
  ready: "Ready",
  error: "Error",
};

interface Props {
  projects: ProjectSummary[];
  onDelete: (id: string) => void;
}

export function ProjectList({ projects, onDelete }: Props) {
  if (projects.length === 0) return <p className="muted">No projects yet. Upload a video to start.</p>;
  return (
    <ul className="project-list">
      {projects.map((p) => (
        <li key={p.id} className="project-row">
          <a href={`#/p/${p.id}`} className="project-link">
            <span className="project-title">{p.title}</span>
            <span className="muted small">{new Date(p.updatedAt).toLocaleString()}</span>
          </a>
          <span className={`badge badge-${p.status}`}>{STATUS_LABEL[p.status]}</span>
          <button className="btn ghost small" onClick={() => onDelete(p.id)} aria-label={`Delete ${p.title}`}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
