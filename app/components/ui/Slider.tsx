import React from "react";

export function Slider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  onChange: (next: number) => void;
}) {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-ink">
          {label}
        </label>
        <span className="font-mono text-sm font-semibold tabular-nums text-terra-700">
          {displayValue}
        </span>
      </div>
      <div className="flex min-h-[40px] items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ "--fill": `${pct}%` } as React.CSSProperties}
          className="bh-slider"
        />
      </div>
    </div>
  );
}
