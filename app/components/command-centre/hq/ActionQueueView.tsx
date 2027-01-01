"use client";

import React, { useState } from "react";
import {
  setHqSection,
  toggleActionItem,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";

export function ActionQueueView() {
  const state = useCommandCentre();
  const [filter, setFilter] = useState<"open" | "completed" | "all">("open");

  const items = state.actionQueue.filter((a) =>
    filter === "open" ? !a.completed : filter === "completed" ? a.completed : true
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Action queue"
        subtitle="Prioritised operational issues across Demand, Supply, Rido, and Finance (demo task state)"
        actions={
          <div className="flex gap-1.5">
            {(["open", "completed", "all"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-[8px] border px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                  filter === f
                    ? "border-basalt bg-basalt text-surface"
                    : "border-line bg-surface text-muted hover:text-basalt"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      <Card>
        <div className="divide-y divide-line">
          {items.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">
              No action items in this filter.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <StatusBadge label={item.priority} />
                    <DemoTag label="DEMO TASK" />
                    <span className="font-mono text-[11px] text-muted">
                      {item.owner}
                    </span>
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      item.completed ? "line-through text-muted" : "text-basalt"
                    }`}
                  >
                    {item.title}
                  </p>
                  <p className="text-xs text-muted">{item.context}</p>
                  <p className="text-xs text-basalt">
                    Next: <span className="font-medium">{item.nextAction}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHqSection(item.targetSection)}
                    className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                  >
                    Open workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActionItem(item.id)}
                    className="rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
                  >
                    {item.completed ? "Reopen" : "Complete"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
