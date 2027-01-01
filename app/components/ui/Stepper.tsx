import React from "react";
import { Icon } from "../icons";

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  unit = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  unit?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold tracking-wide text-ink">{label}</span>
      <div className="inline-flex items-center justify-between rounded-control border hairline bg-paper-light p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`${label} घटाएँ`}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control text-ink hover:bg-paper-deep disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <span className="text-lg font-medium leading-none">−</span>
        </button>
        <span className="font-mono text-sm font-semibold tabular-nums text-ink px-3">
          {value}
          {unit ? ` ${unit}` : ""}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`${label} बढ़ाएँ`}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-control text-ink hover:bg-paper-deep disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
        >
          <Icon name="plus" className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
