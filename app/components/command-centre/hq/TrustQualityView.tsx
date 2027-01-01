"use client";

import React from "react";
import { useCommandCentre } from "@/app/lib/command-centre/repository";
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
              </div>
              <div className="rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs">
                <span className="text-muted">Next: </span>
                <span className="font-medium text-basalt">{tc.nextAction}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
