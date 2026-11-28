import { Hono, type Context } from "hono";
import {
  DEFAULT_STYLE,
  LANGUAGES,
  type CreateProjectInput,
  type UpdateProjectInput,
} from "../shared/types";
import type { AppEnv } from "./env";
import { deleteRow, getRow, insertRow, listRows, patchRow, toProject, type ProjectRow } from "./db";
import { refreshTranscription, startTranscription } from "./transcribe";
import { isValidStyle, isValidWords } from "./validate";

export const projects = new Hono<AppEnv>();

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

const respond = async (c: Context<AppEnv>, row: ProjectRow) =>
  c.json(await toProject(row, c.env.MEDIA_SIGNING_SECRET, new URL(c.req.url).origin));

async function loadRow(c: Context<AppEnv>): Promise<ProjectRow | null> {
  return getRow(c.env.DB, c.req.param("id") ?? "", c.get("owner"));
}

projects.get("/", async (c) => c.json(await listRows(c.env.DB, c.get("owner"))));

projects.post("/", async (c) => {
  const input = (await c.req.json()) as Partial<CreateProjectInput>;
  const language = LANGUAGES.some((l) => l.code === input.language) ? input.language ?? "auto" : "auto";
  const now = Date.now();
  const row: ProjectRow = {
    id: crypto.randomUUID(),
    owner: c.get("owner"),
    title: (input.title ?? "").trim().slice(0, 120) || "Untitled video",
    status: "created",
    language,
    video_key: null,
    content_type: null,
    job_id: null,
    words: "[]",
    style: JSON.stringify(DEFAULT_STYLE),
    error: null,
    created_at: now,
    updated_at: now,
  };
  await insertRow(c.env.DB, row);
  return respond(c, row);
});

projects.get("/:id", async (c) => {
  const row = await loadRow(c);
  if (!row) return c.json({ error: "not_found" }, 404);
  return respond(c, await refreshTranscription(c.env, row));
});

projects.patch("/:id", async (c) => {
  const row = await loadRow(c);
  if (!row) return c.json({ error: "not_found" }, 404);
  const input = (await c.req.json()) as UpdateProjectInput;
  const patch: Partial<ProjectRow> = {};
  if (typeof input.title === "string") patch.title = input.title.trim().slice(0, 120) || row.title;
  if (input.words !== undefined) {
    if (!isValidWords(input.words)) return c.json({ error: "invalid_words" }, 400);
    patch.words = JSON.stringify(input.words);
  }
  if (input.style !== undefined) {
    if (!isValidStyle(input.style)) return c.json({ error: "invalid_style" }, 400);
    patch.style = JSON.stringify(input.style);
  }
  return respond(c, await patchRow(c.env.DB, row, patch));
});

projects.delete("/:id", async (c) => {
  const row = await loadRow(c);
  if (!row) return c.json({ error: "not_found" }, 404);
  if (row.video_key) await c.env.MEDIA.delete(row.video_key);
  await deleteRow(c.env.DB, row.id);
  return c.json({ ok: true });
});

/** Uploads the raw video body to R2, then kicks off transcription. */
projects.put("/:id/video", async (c) => {
  const row = await loadRow(c);
  if (!row) return c.json({ error: "not_found" }, 404);
  const size = Number(c.req.header("content-length") ?? "0");
  if (!size || size > MAX_UPLOAD_BYTES) return c.json({ error: "file_too_large_or_empty" }, 413);
  const body = c.req.raw.body;
  if (!body) return c.json({ error: "empty_body" }, 400);

  const contentType = c.req.header("content-type") || "video/mp4";
  const key = `videos/${row.id}`;
  await c.env.MEDIA.put(key, body, { httpMetadata: { contentType } });
  const uploaded = await patchRow(c.env.DB, row, { video_key: key, content_type: contentType });
  return respond(c, await startTranscription(c.env, uploaded, new URL(c.req.url).origin));
});

/** Re-runs transcription (e.g. after an error or a language change). */
projects.post("/:id/transcribe", async (c) => {
  const row = await loadRow(c);
  if (!row?.video_key) return c.json({ error: "not_found" }, 404);
  const input = (await c.req.json().catch(() => ({}))) as { language?: string };
  const language = LANGUAGES.some((l) => l.code === input.language) ? input.language ?? row.language : row.language;
  const updated = await patchRow(c.env.DB, row, { language });
  return respond(c, await startTranscription(c.env, updated, new URL(c.req.url).origin));
});
