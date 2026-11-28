import type { CaptionStyle, Project, ProjectStatus, ProjectSummary, Word } from "../shared/types";
import { signMediaUrl } from "./token";

export interface ProjectRow {
  id: string;
  owner: string;
  title: string;
  status: ProjectStatus;
  language: string;
  video_key: string | null;
  content_type: string | null;
  job_id: string | null;
  words: string;
  style: string;
  error: string | null;
  created_at: number;
  updated_at: number;
}

const PLAYBACK_TTL_SECONDS = 6 * 60 * 60;

export async function getRow(db: D1Database, id: string, owner: string): Promise<ProjectRow | null> {
  return db.prepare("SELECT * FROM projects WHERE id = ? AND owner = ?").bind(id, owner).first<ProjectRow>();
}

export async function listRows(db: D1Database, owner: string): Promise<ProjectSummary[]> {
  const { results } = await db
    .prepare(
      "SELECT id, title, status, created_at, updated_at FROM projects WHERE owner = ? ORDER BY updated_at DESC LIMIT 100",
    )
    .bind(owner)
    .all<Pick<ProjectRow, "id" | "title" | "status" | "created_at" | "updated_at">>();
  return results.map((r) => ({
    id: r.id,
    title: r.title,
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function insertRow(db: D1Database, row: ProjectRow): Promise<void> {
  await db
    .prepare(
      `INSERT INTO projects (id, owner, title, status, language, video_key, content_type, job_id, words, style, error, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      row.id, row.owner, row.title, row.status, row.language, row.video_key, row.content_type,
      row.job_id, row.words, row.style, row.error, row.created_at, row.updated_at,
    )
    .run();
}

type Patch = Partial<Omit<ProjectRow, "id" | "owner" | "created_at">>;

/** Applies a partial update and returns the merged row. */
export async function patchRow(db: D1Database, row: ProjectRow, patch: Patch): Promise<ProjectRow> {
  const next: ProjectRow = { ...row, ...patch, updated_at: Date.now() };
  const keys = Object.keys(patch) as Array<keyof Patch>;
  const sets = [...keys.map((k) => `${k} = ?`), "updated_at = ?"].join(", ");
  const values = [...keys.map((k) => next[k]), next.updated_at];
  await db.prepare(`UPDATE projects SET ${sets} WHERE id = ?`).bind(...values, row.id).run();
  return next;
}

export async function deleteRow(db: D1Database, id: string): Promise<void> {
  await db.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
}

export async function toProject(row: ProjectRow, secret: string, origin: string): Promise<Project> {
  const videoUrl = row.video_key
    ? await signMediaUrl(secret, origin, row.id, PLAYBACK_TTL_SECONDS)
    : null;
  return {
    id: row.id,
    title: row.title,
    status: row.status,
    language: row.language,
    hasVideo: row.video_key !== null,
    videoUrl,
    words: JSON.parse(row.words) as Word[],
    style: JSON.parse(row.style) as CaptionStyle,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
