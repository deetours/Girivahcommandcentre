"use client";

import React from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  setHqSection,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag } from "../ui/Badge";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function IntelligenceView() {
  const state = useCommandCentre();
  const unassigned = state.leads.filter((l) => l.owner === "Unassigned").length;
  const lost = state.leads.filter((l) => l.status === "Lost");
  const lostValue = lost.reduce((s, l) => s + l.estimatedValue, 0);
  const openTrips = state.trips.filter(
    (t) => t.dispatchStatus === "Awaiting Dispatch"
  ).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Intelligence & recommendations"
        subtitle="Live demo indicators + illustrative regional demand insights"
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Unassigned leads"
          value={String(unassigned)}
          tone={unassigned > 0 ? "warn" : "default"}
          onClick={() => setHqSection("demand-desk")}
        />
        <KpiCard
          label="Lost pipeline value"
          value={inr(lostValue)}
          sub={`${lost.length} lost leads`}
          onClick={() => setHqSection("demand-desk")}
        />
        <KpiCard
          label="Transfers awaiting dispatch"
          value={String(openTrips)}
          onClick={() => setHqSection("rido")}
        />
        <KpiCard
          label="Partners pending docs"
          value={String(
            state.partners.filter((p) => p.verificationStatus !== "Verified").length
          )}
          onClick={() => setHqSection("supply-desk")}
        />
      </div>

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
