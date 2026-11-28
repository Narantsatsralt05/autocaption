import { useCallback, useEffect, useRef, useState } from "react";
import type { Project, UpdateProjectInput } from "../../shared/types";
import { getProject, retranscribe, updateProject } from "../api/client";

const POLL_MS = 4000;
const SAVE_DEBOUNCE_MS = 700;

export interface UseProject {
  project: Project | null;
  error: string | null;
  saving: boolean;
  update: (patch: UpdateProjectInput) => void;
  retry: (language: string) => Promise<void>;
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Loads a project, polls while transcribing and debounce-saves local edits. */
export function useProject(id: string): UseProject {
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const pending = useRef<UpdateProjectInput>({});
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    getProject(id)
      .then((p) => !cancelled && setProject(p))
      .catch((err: unknown) => !cancelled && setError(message(err)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const status = project?.status;
  useEffect(() => {
    if (status !== "transcribing") return;
    const handle = window.setInterval(() => {
      getProject(id)
        .then(setProject)
        .catch((err: unknown) => setError(message(err)));
    }, POLL_MS);
    return () => window.clearInterval(handle);
  }, [id, status]);

  const flush = useCallback(async () => {
    const patch = pending.current;
    pending.current = {};
    if (Object.keys(patch).length === 0) return;
    setSaving(true);
    try {
      await updateProject(id, patch);
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  }, [id]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      void flush();
    },
    [flush],
  );

  const update = useCallback(
    (patch: UpdateProjectInput) => {
      setProject((p) => (p ? { ...p, ...patch } : p));
      pending.current = { ...pending.current, ...patch };
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void flush(), SAVE_DEBOUNCE_MS);
    },
    [flush],
  );

  const retry = useCallback(
    async (language: string) => {
      setError(null);
      try {
        setProject(await retranscribe(id, language));
      } catch (err) {
        setError(message(err));
      }
    },
    [id],
  );

  return { project, error, saving, update, retry };
}
