import { useEffect, useState } from "react";
import type { ProjectSummary } from "../../shared/types";
import { deleteProject, listProjects } from "../api/client";
import { ProjectList } from "../components/ProjectList";
import { UploadCard } from "../components/UploadCard";

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listProjects()
      .then(setProjects)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  const remove = async (id: string) => {
    if (!window.confirm("Delete this project and its video?")) return;
    await deleteProject(id);
    setProjects((list) => list?.filter((p) => p.id !== id) ?? null);
  };

  return (
    <div className="home">
      <section className="hero">
        <h1>
          Animated captions,
          <br />
          <span className="accent">in one upload.</span>
        </h1>
        <p className="muted">
          Drop a video, get word-by-word captions with timing, style them, and export a captioned video or SRT.
        </p>
      </section>
      <UploadCard />
      <section>
        <h2 className="section-title">Your projects</h2>
        {error && <p className="error">{error}</p>}
        {projects === null && !error ? <p className="muted">Loading…</p> : null}
        {projects && <ProjectList projects={projects} onDelete={remove} />}
      </section>
    </div>
  );
}
