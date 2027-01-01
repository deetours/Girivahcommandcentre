"use client";

import React from "react";
import { inr } from "@/app/lib/command-centre/format";
import { useCommandCentre } from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";

export function GrowthDistributionView() {
  const state = useCommandCentre();

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Growth & distribution"
        subtitle="Campaigns, network referrals, corporate pipeline, and creator attribution (sample data)"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.campaigns.map((c) => (
          <Card
            key={c.id}
            title={c.name}
            subtitle={`${c.destination} · ${c.product} · ${c.channel}`}
            action={<StatusBadge label={c.status} />}
          >
            <div className="grid grid-cols-4 gap-2 rounded-[8px] border border-line bg-canvas p-3 text-xs">
              <div>
                <p className="text-muted">Leads</p>
                <p className="font-mono font-semibold text-basalt">{c.leads}</p>
              </div>
              <div>
                <p className="text-muted">Qualified</p>
                <p className="font-mono font-semibold text-basalt">
                  {c.qualifiedLeads}
                </p>
              </div>
              <div>
                <p className="text-muted">Bookings</p>
                <p className="font-mono font-semibold text-basalt">{c.bookings}</p>
              </div>
              <div>
                <p className="text-muted">Value</p>
                <p className="font-mono font-semibold text-basalt">
                  {inr(c.bookingValue)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              Owner: <span className="text-basalt">{c.owner}</span> · Next:{" "}
              <span className="text-basalt">{c.nextAction}</span>
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card
          title="Corporate offsite pipeline"
          subtitle="Sample institutional enquiries"
          action={<DemoTag />}
        >
          <div className="space-y-2 text-xs">
            <div className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-basalt">
                  Chandigarh FinTech Team (18 pax)
                </p>
                <p className="text-muted">Dalhousie · 22–24 Jan 2027 · Proposal Sent</p>
              </div>
              <span className="font-mono font-semibold">{inr(84000)}</span>
            </div>
          </div>
        </Card>

        <Card
          title="Creator & community referrals"
          subtitle="Attribution codes & eligible bookings"
          action={<DemoTag />}
        >
          <div className="space-y-2 text-xs">
            <div className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-basalt">@himachal.frames</p>
                <p className="text-muted">
                  Code: <span className="font-mono">GIRIVAH-DAL10</span> · 4 leads · 2 bookings
                </p>
              </div>
              <StatusBadge label="Active" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
