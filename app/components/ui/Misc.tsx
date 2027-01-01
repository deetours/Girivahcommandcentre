import React from "react";
import { Icon, type IconName } from "../icons";
import { Button } from "./Button";

export function EmptyState({
  icon = "search",
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon?: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border hairline bg-paper-light px-6 py-12 text-center shadow-card">
      <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-paper-deep text-pine-800">
        <Icon name={icon} className="w-6 h-6" />
      </div>
      <h3 className="font-hindi text-lg font-normal text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{body}</p>
      {actionLabel && onAction ? (
        <div className="mt-4">
          <Button variant="subtle" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-card border p-4 shadow-card ${
        accent
          ? "border-pine-700/25 bg-pine-50"
          : "hairline bg-paper-light"
      }`}
    >
      <p className="text-xs font-medium text-ink-soft">{label}</p>
      <p
        className={`mt-1 font-display text-2xl font-semibold tabular-nums ${
          accent ? "text-pine-800" : "text-ink"
        }`}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[11px] text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  sub,
  inverse = false,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  inverse?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p
        className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
          inverse ? "text-gold-400" : "text-terra-700"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-2 font-hindi text-3xl sm:text-4xl font-normal leading-[1.3] ${
          inverse ? "text-paper" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {sub ? (
        <p
          className={`mt-3 font-hindi text-base sm:text-[17px] leading-[1.7] ${
            inverse ? "text-paper/80" : "text-ink-soft"
          }`}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}
