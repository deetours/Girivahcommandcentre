"use client";

import React from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  pushToast,
  setPartnerSection,
  updateLead,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function PartnerWorkspaceView() {
  const state = useCommandCentre();

  const partnerId =
    state.partnerPersona === "hotel"
      ? "pt-offthetrail"
      : state.partnerPersona === "trek"
      ? "pt-pirpanjal"
      : "pt-chambacabs";

  const partner =
    state.partners.find((p) => p.id === partnerId) ?? state.partners[0];

  const scopedLeads = state.leads.filter((l) => l.partnerId === partner.id);
  const scopedBookings = state.bookings.filter((b) => b.partnerId === partner.id);
  const scopedTxns = state.transactions.filter((t) => t.partnerId === partner.id);
  const pendingPayout = scopedTxns
    .filter((t) => t.status !== "Settled")
    .reduce((s, t) => s + t.partnerAmount, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`${partner.name} · Partner Workspace`}
        subtitle={`${partner.category} (${partner.ecosystem}) · ${partner.destination} · Scoped demo view (not auth)`}
        actions={<DemoTag label={`SCENARIO: ${state.partnerPersona.toUpperCase()}`} />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KpiCard
          label="My leads"
          value={String(scopedLeads.length)}
          onClick={() => setPartnerSection("leads-inbox")}
        />
        <KpiCard
          label="My bookings"
          value={String(scopedBookings.length)}
          onClick={() => setPartnerSection("bookings")}
        />
        <KpiCard
          label="Pending payout"
          value={inr(pendingPayout)}
          tone="accent"
          onClick={() => setPartnerSection("revenue-payouts")}
        />
        <KpiCard
          label="Open tasks"
          value={String(partner.outstandingTasks.length)}
          onClick={() => setPartnerSection("daily-ops")}
        />
        <KpiCard
          label="Avg response"
          value={partner.avgResponseTime}
          onClick={() => setPartnerSection("my-business")}
        />
      </div>

      {/* Partner Section Views */}
      {(state.partnerSection === "today" ||
        state.partnerSection === "leads-inbox") && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card
            title="My Leads & Opportunities"
            subtitle="Accept or decline opportunities routed to your business"
            className="lg:col-span-7"
          >
            <div className="divide-y divide-line text-xs">
              {scopedLeads.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-basalt">
                        {l.customerName}
                      </span>
                      <StatusBadge label={l.status} />
                    </div>
                    <p className="mt-0.5 text-muted">
                      {l.productInterest} · {l.requestedDates} · {inr(l.estimatedValue)}
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        updateLead(l.id, { status: "Matched" });
                        pushToast(`Accepted ${l.reference} in partner demo.`, "success");
                      }}
                      className="rounded-[6px] bg-ok px-2.5 py-1 text-[11px] font-medium text-white cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateLead(l.id, {
                          status: "Lost",
                          lostReason: "Supplier declined",
                        });
                        pushToast(`Declined ${l.reference}.`, "warn");
                      }}
                      className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11px] text-basalt cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Upcoming Arrivals & Tasks"
            subtitle="What needs attention today"
            className="lg:col-span-5"
          >
            <div className="space-y-3 text-xs">
              {scopedBookings.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-basalt">
                      {b.customerName} ({b.reference})
                    </p>
                    <p className="text-muted">
                      {formatShortDate(b.checkIn)} · {b.productName}
                    </p>
                  </div>
                  <StatusBadge label={b.fulfilmentStatus} />
                </div>
              ))}
              {partner.outstandingTasks.map((t, i) => (
                <div
                  key={i}
                  className="rounded-[8px] border border-warn/30 bg-warn-soft p-3 text-warn"
                >
                  Task: {t}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {state.partnerSection !== "today" &&
        state.partnerSection !== "leads-inbox" && (
          <Card
            title={`Partner Module · ${state.partnerSection}`}
            subtitle={`Scoped to ${partner.name} (${partner.category})`}
          >
            <div className="space-y-3 text-xs">
              {scopedBookings.map((b) => (
                <div
                  key={b.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-basalt">
                      {b.reference} · {b.customerName}
                    </p>
                    <p className="text-muted">
                      {b.productName} · {formatShortDate(b.checkIn)} →{" "}
                      {formatShortDate(b.checkOut)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={b.paymentStatus} />
                    <span className="font-mono font-semibold">{inr(b.value)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
    </div>
  );
}
