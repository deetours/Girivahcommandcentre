import React from "react";
import { STATUS_LABELS, type EnquiryStatus } from "@/app/lib/store";

const STATUS_STYLE_MAP: Record<
  EnquiryStatus,
  { pill: string; dot: string }
> = {
  new: {
    pill: "bg-haze-500/15 text-haze-700 border-haze-600/25",
    dot: "bg-haze-600",
  },
  replied: {
    pill: "bg-gold-100 text-gold-700 border-gold-700/25",
    dot: "bg-gold-500",
  },
  followup: {
    pill: "bg-terra-100 text-terra-700 border-terra-700/25",
    dot: "bg-terra-600",
  },
  confirmed: {
    pill: "bg-pine-100 text-pine-800 border-pine-700/25",
    dot: "bg-pine-700",
  },
  lost: {
    pill: "bg-paper-deep text-ink-soft border-ink/15",
    dot: "bg-ink-soft",
  },
};

export function StatusPill({ status }: { status: EnquiryStatus }) {
  const styles = STATUS_STYLE_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${styles.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}

export function Chip({
  active = false,
  onClick,
  children,
  className = "",
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-fast cursor-pointer whitespace-nowrap ${
        active
          ? "bg-pine-800 text-paper border-pine-800"
          : "bg-paper-light text-ink-soft border-ink/15 hover:bg-paper-deep hover:text-ink"
      } ${className}`}
    >
      {children}
    </button>
  );
}
