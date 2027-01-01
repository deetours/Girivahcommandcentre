"use client";

import React from "react";
import Link from "next/link";
import { SITE } from "@/app/lib/config";
import { useMounted, useStore } from "@/app/lib/store";
import { BirdMark } from "../icons";

export function StudioPill({ inline = false }: { inline?: boolean }) {
  const mounted = useMounted();
  const { enquiries } = useStore();
  const newCount = mounted ? enquiries.filter((e) => e.status === "new").length : 0;

  return (
    <Link
      href="/studio"
      aria-label={`${SITE.studioName} डेमो खोलें (${newCount} नई पूछताछ)`}
      className={
        inline
          ? "inline-flex min-h-[40px] items-center gap-2 rounded-full border border-gold-400/40 bg-pine-900 px-3.5 py-1.5 text-xs font-medium text-paper shadow-card hover:bg-pine-800 transition-colors duration-fast"
          : "fixed bottom-24 left-4 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold-400/45 bg-pine-900 px-4 py-2 text-xs font-medium text-paper shadow-deep hover:bg-pine-800 transition-colors duration-fast sm:bottom-6 sm:left-6"
      }
    >
      <BirdMark className="h-4 w-4 text-gold-400" />
      <span>{SITE.studioName}</span>
      {mounted ? (
        <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-terra-600 px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-paper-light">
          {newCount}
        </span>
      ) : null}
    </Link>
  );
}
