"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SITE } from "@/app/lib/config";
import { GOOGLE_CHECKLIST_ITEMS, GOOGLE_HONESTY } from "@/app/lib/content";
import { pushToast, useMounted } from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";

const GBP_STORAGE_KEY = "bh_gbp_checklist_v1";

export function GoogleTab() {
  const mounted = useMounted();
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [showReviews, setShowReviews] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    try {
      const raw = window.localStorage.getItem(GBP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCheckedIds(parsed);
      }
    } catch {
      // Ignore
    }
  }, [mounted]);

  function toggleItem(id: string) {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(GBP_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }

  const completedCount = checkedIds.length;
  const totalCount = GOOGLE_CHECKLIST_ITEMS.length;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
          GOOGLE BUSINESS PROFILE · {SITE.sampleTag}
        </p>
        <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
          Google पर दिखने का रास्ता
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Phone-frame GBP Mock (5 cols) */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-[340px] rounded-[28px] border-4 border-pine-950 bg-paper-light p-4 shadow-deep">
            {/* Search bar */}
            <div className="flex items-center gap-2 rounded-full border hairline bg-paper px-3.5 py-2 text-xs text-ink-soft">
              <Icon name="search" className="w-4 h-4 text-pine-800 shrink-0" />
              <span className="truncate font-sans">Sainj Valley homestay</span>
            </div>

            {/* Map strip */}
            <div className="mt-3 relative h-24 overflow-hidden rounded-card border hairline bg-pine-100">
              <svg viewBox="0 0 300 100" className="h-full w-full" aria-hidden="true">
                <rect width="300" height="100" fill="#DCE7DC" />
                <path d="M0 70 Q90 30 180 55 T300 35" fill="none" stroke="#F6F1E6" strokeWidth="8" />
                <circle cx="170" cy="52" r="9" fill="#B34E22" stroke="#FBF8F0" strokeWidth="2.5" />
              </svg>
              <span className="absolute bottom-2 left-2 rounded-full bg-paper-light/95 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-terra-700 border hairline">
                {SITE.sampleTag}
              </span>
            </div>

            {/* Listing info */}
            <div className="mt-3.5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-ink">
                  {SITE.name}
                </h2>
                <span className="rounded-full bg-gold-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-gold-700">
                  4.8 ★ SAMPLE
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-soft">
                Homestay · Sainj Valley, Shangarh Road
              </p>

              {/* Action buttons */}
              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      tone: "ok",
                      message: "लाइव प्रोफ़ाइल पर यह बटन सीधे मालिक का फ़ोन लगाएगा।",
                    })
                  }
                  className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-control border hairline bg-paper p-1.5 text-[11px] font-medium text-ink hover:bg-paper-deep cursor-pointer"
                >
                  <Icon name="phone" className="w-4 h-4 text-pine-800" />
                  <span>कॉल</span>
                </button>

                <Link
                  href="/"
                  className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-control border border-pine-800 bg-pine-800 p-1.5 text-[11px] font-medium text-paper hover:bg-pine-700"
                >
                  <Icon name="external" className="w-4 h-4" />
                  <span>वेबसाइट</span>
                </Link>

                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      tone: "ok",
                      message: "लाइव प्रोफ़ाइल पर यह बटन Google Maps रास्ता खोलेगा।",
                    })
                  }
                  className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-control border hairline bg-paper p-1.5 text-[11px] font-medium text-ink hover:bg-paper-deep cursor-pointer"
                >
                  <Icon name="pin" className="w-4 h-4 text-pine-800" />
                  <span>रास्ता</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      tone: "ok",
                      message: "लाइव प्रोफ़ाइल का शेयर लिंक तैयार होगा।",
                    })
                  }
                  className="flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-control border hairline bg-paper p-1.5 text-[11px] font-medium text-ink hover:bg-paper-deep cursor-pointer"
                >
                  <Icon name="share" className="w-4 h-4 text-pine-800" />
                  <span>शेयर</span>
                </button>
              </div>

              {/* Expandable Sample Reviews */}
              <div className="mt-4 border-t hairline pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onClick={() => setShowReviews((v) => !v)}
                >
                  <span>
                    {showReviews ? "नमूना समीक्षाएँ छिपाएँ" : "नमूना समीक्षाएँ देखें (2)"}
                  </span>
                  <Icon
                    name={showReviews ? "chevron-up" : "chevron-down"}
                    className="w-4 h-4"
                  />
                </Button>
                {showReviews ? (
                  <div className="mt-3 space-y-2.5">
                    {GOOGLE_HONESTY.sampleReviews.map((rev, i) => (
                      <div
                        key={i}
                        className="rounded-control border hairline bg-paper p-3 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-ink">{rev.author}</span>
                          <span className="font-mono text-[10px] text-gold-700">
                            {rev.rating} · {rev.tag}
                          </span>
                        </div>
                        <p className="mt-1 font-hindi text-ink-soft">{rev.text}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Checklist + Honesty Panel (7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-card border hairline bg-paper-light p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-hindi text-lg font-normal text-ink">
                10-चरणीय Google सेटअप सूची
              </h2>
              <span className="font-mono text-xs font-semibold text-pine-800">
                {completedCount}/{totalCount} ({pct}%)
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper-3">
              <div
                className="h-full bg-pine-800 transition-all duration-normal"
                style={{ width: `${pct}%` }}
              />
            </div>

            <ul className="mt-4 divide-y hairline">
              {GOOGLE_CHECKLIST_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <li key={item.id} className="py-2">
                    <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item.id)}
                        className="h-4 w-4 shrink-0 accent-pine-800 cursor-pointer"
                      />
                      <span
                        className={`font-hindi ${
                          checked ? "line-through text-ink-soft" : "text-ink"
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-card border border-terra-700/25 bg-terra-100/50 p-5">
            <div className="flex items-start gap-3">
              <Icon name="shield" className="w-5 h-5 text-terra-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-hindi text-base font-normal text-terra-700">
                  {GOOGLE_HONESTY.title}
                </h3>
                <p className="mt-1.5 font-hindi text-sm leading-relaxed text-ink-soft">
                  {GOOGLE_HONESTY.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
