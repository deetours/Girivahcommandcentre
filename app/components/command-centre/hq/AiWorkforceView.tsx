"use client";

import React from "react";
import {
  pushToast,
  toggleAgentStatus,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { AiAgent } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";

export function AiWorkforceView() {
  const state = useCommandCentre();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI workforce"
        subtitle="Proposed operational agents with human-in-the-loop approval (no live LLM or provider integrations active)"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.agents.map((ag) => (
          <Card
            key={ag.id}
            title={ag.name}
            subtitle={`${ag.workspace} · Channel: ${ag.channel}`}
            action={
              <div className="flex items-center gap-1.5">
                <StatusBadge label={ag.status} />
                <DemoTag label="NOT LIVE" />
              </div>
            }
          >
            <div className="space-y-3 text-xs">
              <p className="text-muted">{ag.purpose}</p>
              <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-1">
                <p className="text-basalt">
                  <span className="text-muted">Human owner:</span> {ag.humanOwner}
                </p>
                <p className="text-basalt">
                  <span className="text-muted">Approval mode:</span> {ag.approvalMode}
                </p>
                <p className="text-basalt">
                  <span className="text-muted">Escalation:</span> {ag.escalationState}
                </p>
                <p className="font-mono text-[11px] text-muted pt-1">
                  Last simulated activity: {ag.lastActivity}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {ag.allowedActions.map((act) => (
                    <span
                      key={act}
                      className="rounded border border-line bg-canvas px-2 py-0.5 text-[10px] text-muted"
                    >
                      {act}
                    </span>
                  ))}
                </div>
                <select
                  aria-label={`Change ${ag.name} demo status`}
                  value={ag.status}
                  onChange={(e) => {
                    const next = e.target.value as AiAgent["status"];
                    toggleAgentStatus(ag.id, next);
                    pushToast(`${ag.name} demo state set to ${next}.`, "info");
                  }}
                  className="rounded-[6px] border border-line bg-canvas px-2 py-1 text-[11px]"
                >
                  <option value="Planned">Planned</option>
                  <option value="Prototype">Prototype</option>
                  <option value="Testing">Testing</option>
                  <option value="Paused">Paused</option>
                </select>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
