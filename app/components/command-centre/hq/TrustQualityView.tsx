"use client";

import React from "react";
import {
  updateTrustCaseStatus,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { TrustCase } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";

export function TrustQualityView() {
  const state = useCommandCentre();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Trust & quality"
        subtitle="Partner verification, expiring documents, disputes, and safety reviews (fictitious sample records)"
      />

      <div className="space-y-3">
        {state.trustCases.map((tc) => (
          <Card key={tc.id}>
            <div className="flex flex-wrap items-start justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-basalt">
                    {tc.reference}
                  </span>
                  <StatusBadge label={tc.severity} />
                  <StatusBadge label={tc.status} />
                  <DemoTag />
                </div>
                <p className="text-sm font-medium text-basalt">{tc.subject}</p>
                <p className="text-muted">
                  Category: {tc.category} · Owner: {tc.owner}
                </p>
                <p className="text-basalt pt-1">
                  Next: <span className="font-medium">{tc.nextAction}</span>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(["Open", "In Review", "Resolved"] as TrustCase["status"][]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateTrustCaseStatus(tc.id, st)}
                      className={`rounded-[6px] border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                        tc.status === st
                          ? "border-basalt bg-basalt text-surface"
                          : "border-line bg-canvas text-basalt"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
