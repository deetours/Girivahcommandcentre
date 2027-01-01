import React from "react";

export type BadgeTone = "green" | "amber" | "red" | "blue" | "grey";

const TONE_CLASSES: Record<BadgeTone, string> = {
  green: "bg-ok-soft text-ok border-ok/25",
  amber: "bg-warn-soft text-warn border-warn/25",
  red: "bg-oxidised-soft text-oxidised border-oxidised/25",
  blue: "bg-mineral-soft text-basalt border-mineral/40",
  grey: "bg-canvas text-muted border-line",
};

export function inferTone(label: string): BadgeTone {
  const s = label.toLowerCase();
  if (
    s.includes("confirmed") ||
    s.includes("active") ||
    s.includes("verified") ||
    s.includes("completed") ||
    s.includes("settled") ||
    s.includes("paid in full") ||
    s.includes("won") ||
    s.includes("ready") ||
    s.includes("passed") ||
    s.includes("resolved") ||
    s.includes("published") ||
    s.includes("connected") ||
    s.includes("driver assigned")
  ) {
    return "green";
  }
  if (
    s.includes("urgent") ||
    s.includes("error") ||
    s.includes("lost") ||
    s.includes("cancelled") ||
    s.includes("declined") ||
    s.includes("rejected") ||
    s.includes("high") ||
    s.includes("unpaid") ||
    s.includes("on hold")
  ) {
    return "red";
  }
  if (
    s.includes("pending") ||
    s.includes("awaiting") ||
    s.includes("review") ||
    s.includes("delay") ||
    s.includes("due") ||
    s.includes("follow") ||
    s.includes("deposit") ||
    s.includes("warm") ||
    s.includes("limited") ||
    s.includes("prototype") ||
    s.includes("documents")
  ) {
    return "amber";
  }
  if (
    s.includes("new") ||
    s.includes("qualified") ||
    s.includes("quote") ||
    s.includes("matched") ||
    s.includes("hot") ||
    s.includes("scheduled") ||
    s.includes("testing") ||
    s.includes("handoff") ||
    s.includes("open")
  ) {
    return "blue";
  }
  return "grey";
}

export function StatusBadge({
  label,
  tone,
  className = "",
}: {
  label: string;
  tone?: BadgeTone;
  className?: string;
}) {
  const resolved = tone ?? inferTone(label);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${TONE_CLASSES[resolved]} ${className}`}
    >
      {label}
    </span>
  );
}

export function DemoTag({ label = "SAMPLE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted">
      {label}
    </span>
  );
}
