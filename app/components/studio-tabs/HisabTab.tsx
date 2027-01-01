"use client";

import React, { useMemo, useState } from "react";
import { PACKAGES } from "@/app/lib/config";
import { HISAB_COPY } from "@/app/lib/content";
import { buildHisabSummary, copyText, inr, inrCompact } from "@/app/lib/format";
import { pushToast } from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Slider } from "../ui/Slider";

const DEFAULTS = {
  rate: 2200,
  cost: 500,
  commission: 18,
  perMonth: 4,
  packageId: "20k" as "15k" | "20k",
  includeMaintenance: false,
};

export function HisabTab() {
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [cost, setCost] = useState(DEFAULTS.cost);
  const [commission, setCommission] = useState(DEFAULTS.commission);
  const [perMonth, setPerMonth] = useState(DEFAULTS.perMonth);
  const [packageId, setPackageId] = useState<"15k" | "20k">(DEFAULTS.packageId);
  const [includeMaintenance, setIncludeMaintenance] = useState(
    DEFAULTS.includeMaintenance
  );

  const selectedPkg =
    PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[1];

  const calc = useMemo(() => {
    const margin = rate - cost;
    const validMargin = margin > 0;
    const breakevenNights = validMargin
      ? Math.ceil(selectedPkg.price / margin)
      : null;
    const paybackMonths =
      breakevenNights !== null && perMonth > 0
        ? Math.ceil(breakevenNights / perMonth)
        : null;
    const annualLeakage = Math.round(
      perMonth * 12 * rate * (commission / 100)
    );
    const leakageMatchesPrice =
      annualLeakage >= selectedPkg.price * 0.75;

    const monthlyMaint = includeMaintenance ? 5000 : 0;
    const months = Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const directSavings = Math.max(
        0,
        m * perMonth * Math.max(0, margin) - m * monthlyMaint
      );
      const otaLeakage = Math.round(m * perMonth * rate * (commission / 100));
      return { month: m, directSavings, otaLeakage };
    });

    const maxSeries = Math.max(
      selectedPkg.price,
      ...months.map((x) => Math.max(x.directSavings, x.otaLeakage))
    );
    const maxY = Math.max(selectedPkg.price, maxSeries);

    return {
      margin,
      breakevenNights,
      paybackMonths,
      annualLeakage,
      leakageMatchesPrice,
      months,
      maxY,
    };
  }, [rate, cost, commission, perMonth, selectedPkg.price, includeMaintenance]);

  function handleReset() {
    setRate(DEFAULTS.rate);
    setCost(DEFAULTS.cost);
    setCommission(DEFAULTS.commission);
    setPerMonth(DEFAULTS.perMonth);
    setPackageId(DEFAULTS.packageId);
    setIncludeMaintenance(DEFAULTS.includeMaintenance);
  }

  async function handleCopySummary() {
    const summary = buildHisabSummary({
      rate,
      cost,
      commission,
      perMonth,
      packagePrice: selectedPkg.price,
      breakevenNights: calc.breakevenNights,
      paybackMonths: calc.paybackMonths,
      annualLeakage: calc.annualLeakage,
    });
    const ok = await copyText(summary);
    pushToast({
      tone: ok ? "ok" : "warn",
      message: ok ? "हिसाब का सारांश कॉपी हो गया।" : "कॉपी नहीं हो सका।",
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            {HISAB_COPY.eyebrow}
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            {HISAB_COPY.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="subtle" size="sm" onClick={handleReset}>
            <Icon name="refresh" className="w-3.5 h-3.5" />
            डिफ़ॉल्ट
          </Button>
          <Button variant="primary" size="sm" onClick={handleCopySummary}>
            <Icon name="copy" className="w-3.5 h-3.5" />
            सारांश कॉपी करें
          </Button>
        </div>
      </div>

      {/* Top Grid: Controls + Hero Numbers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls (7 cols) */}
        <div className="space-y-4 rounded-card border hairline bg-paper-light p-5 shadow-card lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Slider
              id="hisab-rate"
              label="कमरे का औसत किराया / रात"
              value={rate}
              min={800}
              max={5000}
              step={100}
              displayValue={inr(rate)}
              onChange={setRate}
            />
            <Slider
              id="hisab-cost"
              label="नाश्ता / बिजली / सफ़ाई खर्च"
              value={cost}
              min={0}
              max={2000}
              step={100}
              displayValue={inr(cost)}
              onChange={setCost}
            />
            <Slider
              id="hisab-comm"
              label="OTA / एजेंट कमीशन"
              value={commission}
              min={10}
              max={25}
              step={1}
              displayValue={`${commission}%`}
              onChange={setCommission}
            />
            <Slider
              id="hisab-bookings"
              label="महीने की अतिरिक्त सीधी बुकिंग"
              value={perMonth}
              min={0}
              max={15}
              step={1}
              displayValue={`${perMonth} रातें`}
              onChange={setPerMonth}
            />
          </div>

          <div className="border-t hairline pt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {PACKAGES.map((pkg) => (
                <Chip
                  key={pkg.id}
                  active={packageId === pkg.id}
                  onClick={() => setPackageId(pkg.id)}
                >
                  {pkg.label}
                </Chip>
              ))}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={includeMaintenance}
              onClick={() => setIncludeMaintenance((v) => !v)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-control border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                includeMaintenance
                  ? "border-terra-700/30 bg-terra-100 text-terra-700"
                  : "hairline bg-paper text-ink-soft"
              }`}
            >
              <span>मासिक देखरेख (+₹5,000/माह)</span>
              <span className="font-mono font-semibold">
                {includeMaintenance ? "चालू" : "बंद"}
              </span>
            </button>
          </div>
        </div>

        {/* Hero Result Cards (5 cols) */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-card border hairline bg-paper-light p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
              {HISAB_COPY.breakevenTitle}
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-5xl font-semibold tabular-nums text-terra-700">
                {calc.breakevenNights !== null ? `${calc.breakevenNights} रातें` : "—"}
              </span>
              {calc.paybackMonths !== null ? (
                <span className="font-mono text-sm text-pine-800">
                  (~{calc.paybackMonths} माह)
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs text-ink-soft">
              {calc.breakevenNights === null
                ? HISAB_COPY.zeroHint
                : calc.paybackMonths === null
                ? HISAB_COPY.zeroBookingsHint
                : `${HISAB_COPY.breakevenSub} (शुद्ध बचत ${inr(calc.margin)}/रात)`}
            </p>
          </div>

          <div className="rounded-card border border-gold-700/25 bg-gold-100 p-5 shadow-card">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-700">
              सालाना OTA कमीशन रिसाव
            </p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-ink">
              {inr(calc.annualLeakage)}
              <span className="ml-1.5 text-sm font-normal text-ink-soft">/ वर्ष</span>
            </p>
            {calc.leakageMatchesPrice ? (
              <p className="mt-1.5 font-hindi text-sm text-terra-700">
                एक साल का कमीशन ≈ इस पूरे सिस्टम की कीमत।
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* 12-Month Cumulative Chart */}
      <div className="rounded-card border hairline bg-paper-light p-5 shadow-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-hindi text-lg font-normal text-ink">
              {HISAB_COPY.chartTitle}
            </h2>
            {includeMaintenance ? (
              <span className="rounded-full bg-terra-100 px-2.5 py-0.5 text-[11px] font-medium text-terra-700">
                {HISAB_COPY.chartMaintLabel}
              </span>
            ) : null}
          </div>

          {/* Legend with exact SVG pattern swatch */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm bg-pine-800" aria-hidden="true" />
              सीधी बचत
            </span>
            <span className="inline-flex items-center gap-1.5">
              <svg width="12" height="12" className="rounded-sm" aria-hidden="true">
                <defs>
                  <pattern id="legend-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="4" height="4" fill="#F6EAD2" />
                    <line x1="0" y1="0" x2="0" y2="4" stroke="#D9A441" strokeWidth="2" />
                  </pattern>
                </defs>
                <rect width="12" height="12" fill="url(#legend-hatch)" stroke="#8A6414" strokeWidth="1" />
              </svg>
              OTA कमीशन नुकसान
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-terra-600" aria-hidden="true" />
              सिस्टम कीमत ({inr(selectedPkg.price)})
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[560px]">
            <svg
              viewBox="0 0 640 220"
              className="w-full h-auto"
              role="img"
              aria-label="12 महीने की संचयी बचत बनाम OTA कमीशन"
            >
              <defs>
                <pattern
                  id="ota-hatch"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width="6" height="6" fill="#F6EAD2" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#D9A441" strokeWidth="2.2" />
                </pattern>
              </defs>

              {/* Baseline */}
              <line x1="48" y1="184" x2="624" y2="184" stroke="#20261F" strokeOpacity="0.2" />

              {/* Package cost dashed line */}
              {(() => {
                const costY = 184 - (selectedPkg.price / calc.maxY) * 146;
                return (
                  <g>
                    <line
                      x1="48"
                      y1={costY}
                      x2="624"
                      y2={costY}
                      stroke="#B34E22"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                    />
                    <text
                      x="44"
                      y={costY + 4}
                      textAnchor="end"
                      fill="#9C431D"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {inrCompact(selectedPkg.price)}
                    </text>
                  </g>
                );
              })()}

              {/* Bars for M1..M12 */}
              {calc.months.map((pt, i) => {
                const groupX = 58 + i * 47;
                const hDirect = (pt.directSavings / calc.maxY) * 146;
                const hOta = (pt.otaLeakage / calc.maxY) * 146;
                const isHighlight = pt.month === 6 || pt.month === 12;

                return (
                  <g key={pt.month}>
                    <rect
                      x={groupX}
                      y={184 - hDirect}
                      width="15"
                      height={Math.max(0, hDirect)}
                      rx="2"
                      fill="#1F3D2B"
                    />
                    <rect
                      x={groupX + 17}
                      y={184 - hOta}
                      width="15"
                      height={Math.max(0, hOta)}
                      rx="2"
                      fill="url(#ota-hatch)"
                      stroke="#8A6414"
                      strokeWidth="0.75"
                    />
                    <text
                      x={groupX + 16}
                      y="202"
                      textAnchor="middle"
                      fill="#4A5244"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      M{pt.month}
                    </text>
                    {isHighlight ? (
                      <text
                        x={groupX + 8}
                        y={Math.max(14, 178 - Math.max(hDirect, hOta))}
                        textAnchor="middle"
                        fill="#1F3D2B"
                        fontSize="10"
                        fontWeight="600"
                        fontFamily="monospace"
                      >
                        {inrCompact(pt.directSavings)}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* 50 / 30 / 20 Milestone Bar */}
      <div className="rounded-card border hairline bg-paper-light p-5 shadow-card">
        <h2 className="font-hindi text-lg font-normal text-ink">
          {HISAB_COPY.milestonesTitle}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {selectedPkg.milestones.map((amt, idx) => (
            <div
              key={idx}
              className="rounded-control border hairline bg-paper p-3.5"
            >
              <p className="text-xs text-ink-soft">
                {HISAB_COPY.milestoneLabels[idx]}
              </p>
              <p className="mt-1 font-display text-xl font-semibold tabular-nums text-ink">
                {inr(amt)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 font-mono text-[11px] text-terra-700">
          * {HISAB_COPY.disclaimer}
        </p>
      </div>
    </div>
  );
}
