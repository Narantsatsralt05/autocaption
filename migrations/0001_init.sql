CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  language TEXT NOT NULL,
  video_key TEXT,
  content_type TEXT,
  job_id TEXT,
  words TEXT NOT NULL DEFAULT '[]',
  style TEXT NOT NULL,
  error TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects (owner, updated_at DESC);
