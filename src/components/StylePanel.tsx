import type { CSSProperties } from "react";
import type { CaptionStyle } from "../../shared/types";
import { FONTS, PRESETS } from "../captions/presets";
import { Slider } from "./Slider";

interface Props {
  style: CaptionStyle;
  onChange: (style: CaptionStyle) => void;
}

export function StylePanel({ style, onChange }: Props) {
  const set = <K extends keyof CaptionStyle>(key: K, value: CaptionStyle[K]) => onChange({ ...style, [key]: value });

  return (
    <div className="style-panel">
      <div className="preset-grid">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            className={`preset preset-${p.id}${style.preset === p.id ? " active" : ""}`}
            style={{ "--hl": p.defaults.highlightColor ?? style.highlightColor } as CSSProperties}
            onClick={() => onChange({ ...style, ...p.defaults, preset: p.id })}
          >
            <span className="preset-sample">
              {p.id === "single" ? "WOW" : <>THE <em>BEST</em> PART</>}
            </span>
            <span className="preset-label">{p.label}</span>
          </button>
        ))}
      </div>

      <label className="field">
        <span>Font</span>
        <select value={style.fontFamily} onChange={(e) => set("fontFamily", e.target.value)}>
          {FONTS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <Slider label="Size" min={0.03} max={0.13} step={0.005} value={style.fontScale} onChange={(v) => set("fontScale", v)} />
      <Slider
        label="Position"
        min={0.1}
        max={0.92}
        step={0.01}
        value={style.positionY}
        onChange={(v) => set("positionY", v)}
        format={(v) => `${Math.round(v * 100)}%`}
      />
      <Slider
        label="Words per caption"
        min={1}
        max={10}
        step={1}
        value={style.maxWordsPerPage}
        onChange={(v) => set("maxWordsPerPage", v)}
        format={(v) => String(v)}
      />
      <div className="color-row">
        <label className="field color">
          <span>Text</span>
          <input type="color" value={style.textColor} onChange={(e) => set("textColor", e.target.value)} />
        </label>
        <label className="field color">
          <span>Highlight</span>
          <input type="color" value={style.highlightColor} onChange={(e) => set("highlightColor", e.target.value)} />
        </label>
        <label className="field toggle">
          <input type="checkbox" checked={style.uppercase} onChange={(e) => set("uppercase", e.target.checked)} />
          <span>UPPERCASE</span>
        </label>
      </div>
    </div>
  );
}
