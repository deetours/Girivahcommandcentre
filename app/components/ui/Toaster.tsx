"use client";

import React from "react";
import { dismissToast, useMounted, useStore } from "@/app/lib/store";
import { Icon } from "../icons";

export function Toaster() {
  const mounted = useMounted();
  const { toasts } = useStore();

  if (!mounted || toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {toasts.map((t) => {
        const isWarn = t.tone === "warn";
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-card border px-4 py-3 shadow-deep ${
              isWarn
                ? "border-terra-700/30 bg-terra-100 text-terra-700"
                : "border-pine-700 bg-pine-900 text-paper"
            }`}
          >
            <span className="text-sm font-medium">{t.message}</span>
            {t.actionLabel && t.onAction ? (
              <button
                type="button"
                onClick={() => {
                  t.onAction?.();
                  dismissToast(t.id);
                }}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-control px-2.5 py-1 text-xs font-semibold underline-offset-2 hover:underline cursor-pointer ${
                  isWarn
                    ? "bg-terra-600 text-paper-light"
                    : "bg-gold-400 text-pine-950"
                }`}
              >
                <Icon name="undo" className="w-3.5 h-3.5" />
                {t.actionLabel}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="सूचना बंद करें"
              className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-control opacity-75 hover:opacity-100 cursor-pointer"
            >
              <Icon name="x" className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
