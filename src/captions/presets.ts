import type { CaptionStyle, PresetId } from "../../shared/types";

export interface PresetMeta {
  id: PresetId;
  label: string;
  fontWeight: number;
  /** Values applied to the style when the preset is picked. */
  defaults: Partial<CaptionStyle>;
}

export const PRESETS: readonly PresetMeta[] = [
  {
    id: "pop",
    label: "Pop",
    fontWeight: 900,
    defaults: { maxWordsPerPage: 3, uppercase: true, textColor: "#ffffff", highlightColor: "#ffe500" },
  },
  {
    id: "box",
    label: "Box",
    fontWeight: 800,
    defaults: { maxWordsPerPage: 3, uppercase: true, textColor: "#ffffff", highlightColor: "#7c3aed" },
  },
  {
    id: "karaoke",
    label: "Karaoke",
    fontWeight: 900,
    defaults: { maxWordsPerPage: 5, uppercase: false, textColor: "#ffffff", highlightColor: "#22d3ee" },
  },
  {
    id: "single",
    label: "One word",
    fontWeight: 900,
    defaults: { maxWordsPerPage: 1, uppercase: true, textColor: "#ffffff", highlightColor: "#ffe500" },
  },
  {
    id: "minimal",
    label: "Minimal",
    fontWeight: 600,
    defaults: { maxWordsPerPage: 7, uppercase: false, textColor: "#ffffff", fontScale: 0.05 },
  },
  {
    id: "neon",
    label: "Neon",
    fontWeight: 800,
    defaults: { maxWordsPerPage: 3, uppercase: true, textColor: "#ffffff", highlightColor: "#ff2bd6" },
  },
];

export const FONTS: readonly string[] = ["Montserrat", "Rubik", "Inter", "Oswald"];

export function presetMeta(id: PresetId): PresetMeta {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

/** Ensures the caption fonts are loaded before drawing on a canvas. */
export async function loadCaptionFont(style: CaptionStyle): Promise<void> {
  const weight = presetMeta(style.preset).fontWeight;
  await document.fonts.load(`${weight} 48px "${style.fontFamily}"`);
}
