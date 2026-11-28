import type { CaptionStyle, PresetId, Word } from "../shared/types";

const PRESETS: readonly PresetId[] = ["pop", "box", "karaoke", "single", "minimal", "neon"];
const COLOR = /^#[0-9a-fA-F]{6}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isValidWords(value: unknown): value is Word[] {
  if (!Array.isArray(value) || value.length > 20000) return false;
  return value.every(
    (w: unknown) =>
      isRecord(w) &&
      typeof w.id === "string" &&
      typeof w.text === "string" &&
      w.text.length <= 200 &&
      typeof w.start === "number" &&
      typeof w.end === "number",
  );
}

export function isValidStyle(value: unknown): value is CaptionStyle {
  if (!isRecord(value)) return false;
  return (
    PRESETS.includes(value.preset as PresetId) &&
    typeof value.fontScale === "number" &&
    typeof value.positionY === "number" &&
    typeof value.maxWordsPerPage === "number" &&
    typeof value.textColor === "string" &&
    COLOR.test(value.textColor) &&
    typeof value.highlightColor === "string" &&
    COLOR.test(value.highlightColor) &&
    typeof value.uppercase === "boolean" &&
    typeof value.fontFamily === "string"
  );
}
