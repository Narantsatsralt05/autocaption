import type { Word } from "../shared/types";
import { resultsToWords, type RecognitionResult } from "./transcript";

const BASE_URL = "https://asr.api.speechmatics.com/v2";

interface CreateJobResponse {
  id?: string;
}

interface JobDetailsResponse {
  job?: {
    status?: string;
    errors?: Array<{ message?: string }>;
  };
}

interface TranscriptResponse {
  results?: RecognitionResult[];
}

export type JobState = { state: "running" } | { state: "done" } | { state: "failed"; message: string };

async function request(apiKey: string, path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${apiKey}`, ...init.headers },
  });
  if (!res.ok) {
    const text = (await res.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const hint = res.status === 401 ? " (check SPEECHMATICS_API_KEY)" : "";
    throw new Error(`Speechmatics ${res.status}${hint}: ${text.slice(0, 200)}`);
  }
  return res;
}

/** Creates a batch transcription job that fetches the media from `mediaUrl`. */
export async function createJob(apiKey: string, mediaUrl: string, language: string): Promise<string> {
  const config = {
    type: "transcription",
    transcription_config: { language, model: "enhanced" },
    fetch_data: { url: mediaUrl },
  };
  const form = new FormData();
  form.append("config", JSON.stringify(config));
  const res = await request(apiKey, "/jobs", { method: "POST", body: form });
  const body = (await res.json()) as CreateJobResponse;
  if (!body.id) throw new Error("Speechmatics did not return a job id");
  return body.id;
}

export async function getJobState(apiKey: string, jobId: string): Promise<JobState> {
  const res = await request(apiKey, `/jobs/${jobId}`);
  const body = (await res.json()) as JobDetailsResponse;
  const status = body.job?.status;
  if (status === "running") return { state: "running" };
  if (status === "done") return { state: "done" };
  const message = body.job?.errors?.map((e) => e.message).join("; ") || `Job ${status ?? "unknown"}`;
  return { state: "failed", message };
}

export async function getTranscriptWords(apiKey: string, jobId: string): Promise<Word[]> {
  const res = await request(apiKey, `/jobs/${jobId}/transcript?format=json-v2`, {
    headers: { Accept: "application/json" },
  });
  const body = (await res.json()) as TranscriptResponse;
  return resultsToWords(body.results ?? []);
}
