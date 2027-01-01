"use client";

import React from "react";
import {
  setHqSection,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";

export function IntelligenceView() {
  const state = useCommandCentre();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Intelligence & recommendations"
        subtitle="Illustrative operational insights — unmet demand, response SLA gaps, and cross-sell opportunities"
      />

      <div className="grid grid-cols-1 gap-4">
        {state.insights.map((ins) => (
          <Card
            key={ins.id}
            title={ins.title}
            subtitle={`Owner: ${ins.owner} · Estimated impact: ${ins.estimatedImpact}`}
            action={<DemoTag label="ILLUSTRATIVE" />}
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              <div className="rounded-[8px] border border-line bg-canvas p-3">
                <p className="font-semibold text-basalt">What happened</p>
                <p className="mt-1 text-muted">{ins.whatHappened}</p>
              </div>
              <div className="rounded-[8px] border border-line bg-canvas p-3">
                <p className="font-semibold text-basalt">Why it matters</p>
                <p className="mt-1 text-muted">{ins.whyItMatters}</p>
              </div>
              <div className="rounded-[8px] border border-line bg-canvas p-3">
                <p className="font-semibold text-basalt">Evidence & next action</p>
                <p className="mt-1 text-muted">{ins.evidence}</p>
                <p className="mt-1 font-medium text-basalt">{ins.nextAction}</p>
              </div>
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setHqSection(ins.targetSection)}
                className="rounded-[8px] border border-line bg-surface px-3 py-1.5 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
              >
                Open {ins.targetSection} →
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
