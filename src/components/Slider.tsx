interface Props {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}

export function Slider({ label, min, max, step, value, onChange, format }: Props) {
  const display = format ? format(value) : `${Math.round(((value - min) / (max - min)) * 100)}%`;
  return (
    <label className="field slider">
      <span>
        {label} <span className="muted">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
