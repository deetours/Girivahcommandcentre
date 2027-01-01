"use client";

import React from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  toggleTravellerTask,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function TravellerWorkspaceView() {
  const state = useCommandCentre();
  const traveller = state.customers[0]; // Ananya Verma
  const myBookings = state.bookings.filter(
    (b) => b.customerId === traveller.id
  );
  const totalCost = myBookings.reduce((s, b) => s + b.value, 0);
  const openTasks = state.travellerTasks.filter((t) => !t.completed).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Your upcoming trip · Dalhousie (3–5 Jan 2027)"
        subtitle={`Welcome, ${traveller.name} · Sample traveller journey (no internal network metrics)`}
        actions={<DemoTag label="TRAVELLER PREVIEW" />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Booked items" value={String(myBookings.length)} sub="Stay + Walk + Transfer" />
        <KpiCard label="Trip total" value={inr(totalCost)} />
        <KpiCard
          label="Tasks remaining"
          value={String(openTasks)}
          tone={openTasks > 0 ? "warn" : "default"}
        />
        <KpiCard label="Support status" value="Active" sub="Girivah Trip Concierge" />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="My Trip Itinerary (Stay · Experience · Transfer)"
          subtitle="All components linked to your Dalhousie Weekend booking"
          className="lg:col-span-7"
        >
          <div className="space-y-3 text-xs">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-[8px] border border-line bg-canvas p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-basalt">
                      {b.category}
                    </span>
                    <StatusBadge label={b.fulfilmentStatus} />
                  </div>
                  <p className="mt-1 text-sm font-medium text-basalt">
                    {b.productName}
                  </p>
                  <p className="text-muted">
                    Provided by {b.supplierName} · {formatShortDate(b.checkIn)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-semibold text-basalt">
                    {inr(b.value)}
                  </p>
                  <p className="text-[11px] text-muted">{b.paymentStatus}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Tasks & Documents"
          subtitle="Complete before arrival on 3 Jan"
          className="lg:col-span-5"
        >
          <div className="divide-y divide-line text-xs">
            {state.travellerTasks.map((t) => (
              <label
                key={t.id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={t.completed}
                  onChange={() => toggleTravellerTask(t.id)}
                  className="mt-0.5 h-4 w-4 accent-basalt cursor-pointer"
                />
                <div className="flex-1">
                  <p
                    className={`font-medium ${
                      t.completed ? "line-through text-muted" : "text-basalt"
                    }`}
                  >
                    {t.title}
                  </p>
                  <p className="text-[11px] text-muted">
                    {t.category} · {t.dueLabel}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
