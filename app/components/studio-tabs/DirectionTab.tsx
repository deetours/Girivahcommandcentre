"use client";

import React from "react";
import { PHOTO_SLOTS, SITE } from "@/app/lib/config";
import { DIRECTION_DATA } from "@/app/lib/content";
import { copyText } from "@/app/lib/format";
import { pushToast } from "@/app/lib/store";
import { Icon } from "../icons";

const SWATCH_BG_MAP: Record<string, string> = {
  paper: "bg-paper border hairline",
  "paper-light": "bg-paper-light border hairline",
  "pine-800": "bg-pine-800",
  "pine-950": "bg-pine-950",
  "terra-600": "bg-terra-600",
  "terra-700": "bg-terra-700",
  "gold-400": "bg-gold-400",
  ink: "bg-ink",
};

export function DirectionTab() {
  async function handleCopyHex(hex: string, name: string) {
    const ok = await copyText(hex);
    pushToast({
      tone: ok ? "ok" : "warn",
      message: ok ? `${name} (${hex}) कॉपी हो गया।` : "कॉपी नहीं हो सका।",
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
          ART DIRECTION · ब्रांड नियम
        </p>
        <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
          {DIRECTION_DATA.conceptTitle}
        </h1>
        <p className="mt-1.5 font-hindi text-base text-ink-soft">
          {DIRECTION_DATA.conceptSub}
        </p>
      </div>

      {/* 8 Palette Chips */}
      <section className="space-y-3">
        <h2 className="font-hindi text-lg font-normal text-ink">
          रंग प्रणाली (क्लिक करके Hex कॉपी करें)
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DIRECTION_DATA.palette.map((c) => (
            <button
              key={c.token}
              type="button"
              onClick={() => handleCopyHex(c.hex, c.name)}
              className="flex flex-col overflow-hidden rounded-card border hairline bg-paper-light text-left shadow-card hover:shadow-lift transition-shadow cursor-pointer"
            >
              <div className={`h-14 w-full ${SWATCH_BG_MAP[c.token] ?? "bg-paper"}`} />
              <div className="p-3">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-ink">{c.name}</span>
                  <Icon name="copy" className="w-3.5 h-3.5 text-ink-soft" />
                </div>
                <p className="font-mono text-[11px] text-terra-700">{c.hex}</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">{c.role}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Typography Specimens */}
      <section className="rounded-card border hairline bg-paper-light p-5 shadow-card space-y-4">
        <h2 className="font-hindi text-lg font-normal text-ink">अक्षर व टाइप प्रणाली</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-control border hairline bg-paper p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
              Fraunces · Display & Numbers
            </p>
            <p className="mt-1 font-display text-3xl font-semibold text-pine-800">
              12 रातें · ₹20,000
            </p>
          </div>
          <div className="rounded-control border hairline bg-paper p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-soft">
              Tiro Devanagari Hindi 400 · Prose
            </p>
            <p className="mt-1 font-hindi text-xl text-ink">
              देवदारों के पार, एक पहाड़ी घर।
            </p>
          </div>
        </div>
      </section>

      {/* Principles & Anti-references */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-card border hairline bg-paper-light p-5 shadow-card">
          <h2 className="font-hindi text-lg font-normal text-pine-800">
            7 मुख्य सिद्धांत
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {DIRECTION_DATA.principles.map((p, i) => (
              <li key={i} className="flex items-start gap-2 font-hindi">
                <span className="font-mono text-xs text-terra-700 mt-0.5">
                  0{i + 1}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border hairline bg-paper-light p-5 shadow-card">
          <h2 className="font-hindi text-lg font-normal text-terra-700">
            क्या बिल्कुल नहीं करना है (Anti-Slop)
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {DIRECTION_DATA.antiRefs.map((a, i) => (
              <li key={i} className="flex items-start gap-2 font-hindi">
                <Icon name="x" className="w-4 h-4 text-terra-700 shrink-0 mt-0.5" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Photo Swap Protocol */}
      <section className="rounded-card border hairline bg-paper-light p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-hindi text-lg font-normal text-ink">
            असली फ़ोटो बदलने की विधि (Photo-Swap Table)
          </h2>
          <span className="font-mono text-xs text-ink-soft">
            photosEnabled: {String(SITE.photosEnabled)}
          </span>
        </div>
        <p className="mt-1 text-xs text-ink-soft">
          <code>public/photos/</code> में 6 JPG डालकर <code>app/lib/config.ts</code> में{" "}
          <code>photosEnabled: true</code> करें।
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b hairline text-ink-soft">
                <th className="py-2 pr-3 font-mono">फ़ाइल नाम</th>
                <th className="py-2 pr-3">स्थान / विवरण</th>
                <th className="py-2 font-mono">फ़ॉलबैक प्लेट</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline">
              {PHOTO_SLOTS.map((s) => (
                <tr key={s.slot}>
                  <td className="py-2 pr-3 font-mono text-terra-700">{s.slot}</td>
                  <td className="py-2 pr-3 font-hindi text-ink">{s.label}</td>
                  <td className="py-2 font-mono text-ink-soft">{s.plate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
