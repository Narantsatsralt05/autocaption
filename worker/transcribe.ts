import type { Env } from "./env";
import { patchRow, type ProjectRow } from "./db";
import { createJob, getJobState, getTranscriptWords } from "./speechmatics";
import { signMediaUrl } from "./token";

const FETCH_TTL_SECONDS = 24 * 60 * 60;

/** Submits the project's video to Speechmatics and marks the project as transcribing. */
export async function startTranscription(env: Env, row: ProjectRow, origin: string): Promise<ProjectRow> {
  try {
    const mediaUrl = await signMediaUrl(env.MEDIA_SIGNING_SECRET, origin, row.id, FETCH_TTL_SECONDS);
    const jobId = await createJob(env.SPEECHMATICS_API_KEY, mediaUrl, row.language);
    return patchRow(env.DB, row, { status: "transcribing", job_id: jobId, error: null });
  } catch (err) {
    return patchRow(env.DB, row, { status: "error", error: errorMessage(err) });
  }
}

/** Checks a running Speechmatics job and stores the words once it is done. */
export async function refreshTranscription(env: Env, row: ProjectRow): Promise<ProjectRow> {
  if (row.status !== "transcribing" || !row.job_id) return row;
  try {
    const job = await getJobState(env.SPEECHMATICS_API_KEY, row.job_id);
    if (job.state === "running") return row;
    if (job.state === "failed") return patchRow(env.DB, row, { status: "error", error: job.message });
    const words = await getTranscriptWords(env.SPEECHMATICS_API_KEY, row.job_id);
    return patchRow(env.DB, row, { status: "ready", words: JSON.stringify(words), error: null });
  } catch (err) {
    return patchRow(env.DB, row, { status: "error", error: errorMessage(err) });
  }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
