/** A single transcribed word with timing in seconds. Punctuation is merged into `text`. */
export interface Word {
  id: string;
  text: string;
  start: number;
  end: number;
}

export type ProjectStatus = "created" | "transcribing" | "ready" | "error";

export type PresetId = "pop" | "box" | "karaoke" | "single" | "minimal" | "neon";

export interface CaptionStyle {
  preset: PresetId;
  /** Font size as a fraction of the video width. */
  fontScale: number;
  /** Vertical centre of the caption block, 0 (top) – 1 (bottom). */
  positionY: number;
  maxWordsPerPage: number;
  textColor: string;
  highlightColor: string;
  uppercase: boolean;
  fontFamily: string;
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  language: string;
  hasVideo: boolean;
  /** Short-lived signed URL for playback; null until a video is uploaded. */
  videoUrl: string | null;
  words: Word[];
  style: CaptionStyle;
  error: string | null;
  createdAt: number;
  updatedAt: number;
}

export type ProjectSummary = Pick<Project, "id" | "title" | "status" | "createdAt" | "updatedAt">;

export interface CreateProjectInput {
  title: string;
  language: string;
}

export interface UpdateProjectInput {
  title?: string;
  words?: Word[];
  style?: CaptionStyle;
}

export const DEFAULT_STYLE: CaptionStyle = {
  preset: "pop",
  fontScale: 0.075,
  positionY: 0.7,
  maxWordsPerPage: 3,
  textColor: "#ffffff",
  highlightColor: "#ffe500",
  uppercase: true,
  fontFamily: "Montserrat",
};

export const LANGUAGES: ReadonlyArray<{ code: string; label: string }> = [
  { code: "auto", label: "Auto-detect" },
  { code: "en", label: "English" },
  { code: "mn", label: "Mongolian" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Chinese (Mandarin)" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "tr", label: "Turkish" },
];
