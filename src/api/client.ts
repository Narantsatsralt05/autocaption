import type {
  CreateProjectInput,
  Project,
  ProjectSummary,
  UpdateProjectInput,
} from "../../shared/types";
import { authHeaders, notifyPasscodeRequired } from "./identity";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...authHeaders(), ...init.headers },
  });
  if (res.status === 401) notifyPasscodeRequired();
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new ApiError(body.error ?? `Request failed (${res.status})`, res.status);
  }
  return (await res.json()) as T;
}

export const listProjects = () => api<ProjectSummary[]>("/projects");

export const getProject = (id: string) => api<Project>(`/projects/${id}`);

export const createProject = (input: CreateProjectInput) =>
  api<Project>("/projects", { method: "POST", body: JSON.stringify(input) });

export const updateProject = (id: string, input: UpdateProjectInput) =>
  api<Project>(`/projects/${id}`, { method: "PATCH", body: JSON.stringify(input) });

export const deleteProject = (id: string) => api<{ ok: boolean }>(`/projects/${id}`, { method: "DELETE" });

export const retranscribe = (id: string, language: string) =>
  api<Project>(`/projects/${id}/transcribe`, { method: "POST", body: JSON.stringify({ language }) });

/** Uploads the video with progress reporting (fetch has no upload progress). */
export function uploadVideo(id: string, file: File, onProgress: (fraction: number) => void): Promise<Project> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", `/api/projects/${id}/video`);
    xhr.setRequestHeader("content-type", file.type || "video/mp4");
    for (const [key, value] of Object.entries(authHeaders())) xhr.setRequestHeader(key, value);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status === 401) notifyPasscodeRequired();
      if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText) as Project);
      else reject(new ApiError(`Upload failed (${xhr.status})`, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError("Network error during upload", 0));
    xhr.send(file);
  });
}
