# AutoCaption

Upload a video, get word-by-word animated captions (Speechmatics), style them, and export
a captioned video (rendered in the browser) or an `.srt` file.

**Stack:** React + Vite SPA and a Hono API on one Cloudflare Worker · D1 (projects) · R2 (videos) · Speechmatics batch STT.

## How it works
1. `POST /api/projects` creates a project row in D1.
2. `PUT /api/projects/:id/video` streams the file into R2, then creates a Speechmatics job using
   `fetch_data` pointing at a signed, expiring `/api/media/:id` URL.
3. The editor polls `GET /api/projects/:id`; the Worker checks the job and stores `json-v2` words in D1.
4. Captions are drawn on a canvas overlay (`src/captions/*`). Export replays the video into a canvas
   and records it with `MediaRecorder` (MP4 where supported, otherwise WebM).

## Setup
```sh
npm install
npx wrangler secret put SPEECHMATICS_API_KEY
npx wrangler secret put MEDIA_SIGNING_SECRET   # any long random string
npx wrangler secret put APP_PASSCODE           # optional, makes the app private
npm run db:migrate
npm run deploy
```
Local dev: copy `.dev.vars.example` to `.dev.vars`, run `npm run db:migrate:local && npm run dev`.
Speechmatics must reach the media URL, so transcription only works on the deployed Worker (or via a tunnel).

Limits: uploads up to 100 MB (Workers request body limit on the free plan).
