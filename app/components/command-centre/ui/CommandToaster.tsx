"use client";

import React from "react";
import {
  dismissToast,
  useCommandCentre,
  useMounted,
} from "@/app/lib/command-centre/repository";
import { CcIcon } from "./CommandIcons";

export function CommandToaster() {
  const mounted = useMounted();
  const { toasts } = useCommandCentre();

  if (!mounted || toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
    >
      {toasts.map((t) => {
        const toneCls =
          t.tone === "error"
            ? "border-oxidised/40 bg-oxidised-soft text-oxidised"
            : t.tone === "warn"
            ? "border-warn/40 bg-warn-soft text-warn"
            : t.tone === "success"
            ? "border-ok/40 bg-ok-soft text-ok"
            : "border-basalt bg-basalt text-surface";

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-xs font-medium shadow-lg ${toneCls}`}
          >
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 cursor-pointer"
            >
              <CcIcon name="x" className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
