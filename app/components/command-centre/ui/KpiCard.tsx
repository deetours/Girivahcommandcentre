import React from "react";
import { DemoTag } from "./Badge";

export function KpiCard({
  label,
  value,
  sub,
  onClick,
  sample = true,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  onClick?: () => void;
  sample?: boolean;
  tone?: "default" | "accent" | "warn";
}) {
  const borderClass =
    tone === "accent"
      ? "border-mineral/60 bg-surface"
      : tone === "warn"
      ? "border-warn/30 bg-surface"
      : "border-line bg-surface";

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {sample ? <DemoTag /> : null}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-basalt">
        {value}
      </p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full rounded-[10px] border p-4 text-left shadow-sm transition-colors duration-150 hover:border-mineral hover:bg-mineral-soft/30 cursor-pointer ${borderClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`rounded-[10px] border p-4 shadow-sm ${borderClass}`}>
      {content}
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
      <div>
        <h1 className="text-[26px] sm:text-[28px] font-semibold tracking-tight text-basalt leading-tight">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[10px] border border-line bg-surface p-5 shadow-sm ${className}`}
    >
      {title || action ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title ? (
              <h2 className="text-[15px] font-semibold text-basalt">{title}</h2>
            ) : null}
            {subtitle ? (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
