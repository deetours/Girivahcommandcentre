"use client";

import React, { useEffect, useRef } from "react";
import { Icon } from "../icons";

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const firstFocusable = panel.querySelector<HTMLElement>(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]):not([data-sheet-close])'
      );
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        panel.focus();
      }
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (returnFocusRef.current && typeof returnFocusRef.current.focus === "function") {
        returnFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Scrim */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-pine-950/55 transition-opacity duration-normal"
        aria-hidden="true"
      />

      {/* Panel: bottom-sheet mobile -> right-drawer >=640px */}
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 flex max-h-[92vh] w-full flex-col rounded-t-sheet border-t hairline bg-paper shadow-deep sm:max-h-none sm:h-full sm:max-w-[480px] sm:rounded-none sm:border-l sm:border-t-0"
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b hairline bg-paper-light px-5 py-4 sm:rounded-none rounded-t-sheet">
          <div>
            <h2 className="font-hindi text-xl font-normal text-ink">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-ink-soft">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            data-sheet-close="true"
            onClick={onClose}
            aria-label="बंद करें"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-control text-ink-soft hover:bg-paper-deep hover:text-ink cursor-pointer"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
