"use client";

import React, { useMemo, useState } from "react";
import { DEMO_DATE_LABEL, PERIOD_SERIES } from "@/app/lib/command-centre/fixtures";
import { exportCsv, formatShortDate, inr, inrCompact } from "@/app/lib/command-centre/format";
import {
  pushToast,
  setHqSection,
  setPeriod,
  toggleActionItem,
  useCommandCentre,
  useMounted,
} from "@/app/lib/command-centre/repository";
import type { ActionQueueItem, Booking, PeriodKey } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function NetworkOverviewView() {
  const mounted = useMounted();
  const state = useCommandCentre();
  const [selectedAction, setSelectedAction] = useState<ActionQueueItem | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);

  const periodData = PERIOD_SERIES[state.period];

  const metrics = useMemo(() => {
    const activeBookings = state.bookings.filter(
      (b) => b.fulfilmentStatus !== "Cancelled"
    );
    const totalBookingValue = activeBookings.reduce((s, b) => s + b.value, 0);
    const girivahRevenue = state.transactions
      .filter((t) => t.type === "Commission" || t.type === "Subscription")
      .reduce((s, t) => s + t.girivahAmount, 0);

    const qualifiedCount = state.leads.filter(
      (l) => l.status !== "Lost" && l.status !== "New"
    ).length;
    const wonCount = state.leads.filter((l) => l.status === "Won").length;
    const conversionPct =
      state.leads.length > 0
        ? Math.round((wonCount / state.leads.length) * 100)
        : 0;

    // Scale display slightly by period while keeping underlying records transparent
    const multiplier = state.period === "7d" ? 1 : state.period === "30d" ? 3 : 7;

    return {
      gbv:
        state.period === "30d"
          ? periodData.currentTotal
          : state.period === "7d"
          ? periodData.currentTotal
          : periodData.currentTotal,
      liveSampleBookingsValue: totalBookingValue,
      girivahRevenue: girivahRevenue * multiplier,
      qualifiedEnquiries: qualifiedCount * multiplier,
      bookingsCount: activeBookings.length * multiplier,
      conversionPct,
    };
  }, [state.bookings, state.leads, state.transactions, state.period, periodData]);

  const demandSources = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of state.leads) {
      counts.set(l.source, (counts.get(l.source) ?? 0) + 1);
    }
    const allSources = [
      "Instagram",
      "WhatsApp",
      "Website",
      "Airbnb",
      "Booking.com",
      "Network Referral",
      "Google",
    ];
    return allSources.map((src) => ({
      source: src,
      count:
        counts.get(src) ??
        (src === "Airbnb" ? 1 : src === "Booking.com" ? 1 : 0),
    }));
  }, [state.leads]);

  const bookingCols: ColumnDef<Booking>[] = [
    {
      key: "guest",
      header: "Guest",
      render: (b) => (
        <div>
          <p className="font-medium text-basalt">{b.customerName}</p>
          <p className="text-[11px] text-muted">{b.supplierName}</p>
        </div>
      ),
    },
    {
      key: "ref",
      header: "Reference",
      render: (b) => <span className="font-mono text-xs">{b.reference}</span>,
    },
    {
      key: "product",
      header: "Product",
      render: (b) => (
        <div>
          <p className="text-basalt">{b.productName}</p>
          <p className="text-[11px] text-muted">{b.category}</p>
        </div>
      ),
    },
    {
      key: "value",
      header: "Value",
      align: "right",
      render: (b) => (
        <span className="font-mono font-semibold tabular-nums text-basalt">
          {inr(b.value)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (b) => <StatusBadge label={b.fulfilmentStatus} />,
    },
  ];

  function handleExportOverview() {
    exportCsv(
      `girivah-overview-${state.period}.csv`,
      ["Reference", "Guest", "Category", "Supplier", "Value (INR)", "Status"],
      state.bookings.map((b) => [
        b.reference,
        b.customerName,
        b.category,
        b.supplierName,
        b.value,
        b.fulfilmentStatus,
      ])
    );
    pushToast("Sample bookings overview exported as CSV.", "success");
  }

  if (!mounted) {
    return <div className="h-96 rounded-[10px] bg-surface animate-pulse" />;
  }

  const maxChartVal = Math.max(
    1,
    ...periodData.points.map((p) => Math.max(p.current, p.previous))
  );

  const nestyoBookings = state.bookings.filter((b) => b.category === "Nestyo");
  const trailoBookings = state.bookings.filter((b) => b.category === "Trailo");
  const ridoBookings = state.bookings.filter((b) => b.category === "Rido");

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Network overview"
        subtitle={`${DEMO_DATE_LABEL} · Sample network telemetry`}
        actions={
          <>
            <select
              aria-label="Reporting period"
              value={state.period}
              onChange={(e) => setPeriod(e.target.value as PeriodKey)}
              className="min-h-[36px] rounded-[8px] border border-line bg-surface px-3 py-1.5 text-xs font-medium text-basalt cursor-pointer"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>

            <button
              type="button"
              onClick={handleExportOverview}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-line bg-surface px-3 py-1.5 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
            >
              <CcIcon name="download" className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCreateMenuOpen((v) => !v)}
                aria-expanded={createMenuOpen}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
              >
                <CcIcon name="plus" className="w-3.5 h-3.5" />
                <span>Create</span>
              </button>
              {createMenuOpen ? (
                <div className="absolute right-0 mt-1.5 w-48 rounded-[10px] border border-line bg-surface p-1.5 shadow-lg z-20">
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      setHqSection("demand-desk");
                    }}
                    className="flex w-full items-center rounded-[6px] px-3 py-2 text-left text-xs text-basalt hover:bg-canvas cursor-pointer"
                  >
                    New Lead (Demand Desk)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      setHqSection("booking-operations");
                    }}
                    className="flex w-full items-center rounded-[6px] px-3 py-2 text-left text-xs text-basalt hover:bg-canvas cursor-pointer"
                  >
                    New Booking
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateMenuOpen(false);
                      setHqSection("supply-desk");
                    }}
                    className="flex w-full items-center rounded-[6px] px-3 py-2 text-left text-xs text-basalt hover:bg-canvas cursor-pointer"
                  >
                    Register Partner
                  </button>
                </div>
              ) : null}
            </div>
          </>
        }
      />

      {/* 5 Primary KPIs (GBV != Girivah Revenue) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Gross booking value"
          value={inrCompact(metrics.gbv)}
          sub={`Active sample ledger: ${inr(metrics.liveSampleBookingsValue)}`}
          onClick={() => setHqSection("finance")}
        />
        <KpiCard
          label="Girivah revenue"
          value={inr(metrics.girivahRevenue)}
          sub="Commission + subscriptions (not GBV)"
          tone="accent"
          onClick={() => setHqSection("finance")}
        />
        <KpiCard
          label="Qualified enquiries"
          value={String(metrics.qualifiedEnquiries)}
          sub={`${state.leads.filter((l) => l.owner === "Unassigned").length} unassigned`}
          onClick={() => setHqSection("demand-desk")}
        />
        <KpiCard
          label="Bookings"
          value={String(metrics.bookingsCount)}
          sub={`${periodData.label} · sample`}
          onClick={() => setHqSection("booking-operations")}
        />
        <KpiCard
          label="Lead conversion"
          value={`${metrics.conversionPct}%`}
          sub="Won / total sample leads"
          onClick={() => setHqSection("intelligence")}
        />
      </div>

      {/* Revenue Performance Chart + Action Required Queue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card
          title="Revenue performance (Gross Booking Value)"
          subtitle={`${periodData.label}: ${inr(periodData.currentTotal)} vs ${inr(
            periodData.previousTotal
          )} prior · ${periodData.deltaLabel}`}
          action={
            <button
              type="button"
              onClick={() => setHqSection("finance")}
              className="text-xs font-medium text-mineral-dark hover:underline cursor-pointer"
            >
              View commercial →
            </button>
          }
          className="lg:col-span-7"
        >
          <div className="mb-3 flex items-center gap-4 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-basalt" />
              Current period (sample)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-mineral/60" />
              Previous period
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[420px]">
              <svg
                viewBox="0 0 560 190"
                className="w-full h-auto"
                role="img"
                aria-label="Gross booking value comparison chart"
              >
                <line x1="36" y1="156" x2="544" y2="156" stroke="#E4E6E3" />
                {periodData.points.map((pt, idx) => {
                  const slotW = 500 / periodData.points.length;
                  const baseX = 44 + idx * slotW + slotW * 0.18;
                  const hCurr = (pt.current / maxChartVal) * 130;
                  const hPrev = (pt.previous / maxChartVal) * 130;
                  return (
                    <g key={pt.label}>
                      <title>{`${pt.label}: Current ${inr(pt.current)} · Prior ${inr(
                        pt.previous
                      )}`}</title>
                      <rect
                        x={baseX}
                        y={156 - hCurr}
                        width="18"
                        height={Math.max(2, hCurr)}
                        rx="3"
                        fill="#191C24"
                      />
                      <rect
                        x={baseX + 21}
                        y={156 - hPrev}
                        width="18"
                        height={Math.max(2, hPrev)}
                        rx="3"
                        fill="#82AFC4"
                        fillOpacity="0.6"
                      />
                      <text
                        x={baseX + 19}
                        y="174"
                        textAnchor="middle"
                        fill="#69717D"
                        fontSize="10"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </Card>

        <Card
          title="Action required"
          subtitle="Prioritised operational items (demo task state)"
          action={
            <button
              type="button"
              onClick={() => setHqSection("action-queue")}
              className="text-xs font-medium text-mineral-dark hover:underline cursor-pointer"
            >
              All actions →
            </button>
          }
          className="lg:col-span-5"
        >
          <div className="divide-y divide-line">
            {state.actionQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <button
                  type="button"
                  onClick={() => setSelectedAction(item)}
                  className="min-w-0 flex-1 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <StatusBadge label={item.priority} />
                    <span className="font-mono text-[10px] text-muted">
                      {item.owner}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs font-medium group-hover:underline ${
                      item.completed ? "line-through text-muted" : "text-basalt"
                    }`}
                  >
                    {item.title}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleActionItem(item.id)}
                  className="shrink-0 rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-basalt hover:bg-line/50 cursor-pointer"
                >
                  {item.completed ? "Reopen" : "Mark demo done"}
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Ecosystem Performance: Nestyo, Trailo, Rido */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => setHqSection("nestyo")}
          className="rounded-[10px] border border-line bg-surface p-5 text-left shadow-sm hover:border-mineral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              NESTYO · Stays & OTA
            </span>
            <DemoTag />
          </div>
          <p className="mt-2 text-xl font-semibold text-basalt tabular-nums">
            {inr(nestyoBookings.reduce((s, b) => s + b.value, 0))}
          </p>
          <p className="mt-1 text-xs text-muted">
            {state.properties.length} properties · 7 room nights · 1 sync delayed
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHqSection("trailo")}
          className="rounded-[10px] border border-line bg-surface p-5 text-left shadow-sm hover:border-mineral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              TRAILO · Experiences & Treks
            </span>
            <DemoTag />
          </div>
          <p className="mt-2 text-xl font-semibold text-basalt tabular-nums">
            {inr(trailoBookings.reduce((s, b) => s + b.value, 0))}
          </p>
          <p className="mt-1 text-xs text-muted">
            {state.departures.length} departures ·{" "}
            {state.departures.reduce((s, d) => s + d.seatsBooked, 0)} seats booked
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHqSection("rido")}
          className="rounded-[10px] border border-line bg-surface p-5 text-left shadow-sm hover:border-mineral transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">
              RIDO · Transport & Dispatch
            </span>
            <DemoTag />
          </div>
          <p className="mt-2 text-xl font-semibold text-basalt tabular-nums">
            {inr(ridoBookings.reduce((s, b) => s + b.value, 0))}
          </p>
          <p className="mt-1 text-xs text-muted">
            {state.trips.length} trips ·{" "}
            {state.trips.filter((t) => t.dispatchStatus === "Awaiting Dispatch").length}{" "}
            awaiting dispatch
          </p>
        </button>
      </div>

      {/* Recent Bookings + Demand Sources */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-basalt">
              Recent bookings
            </h2>
            <button
              type="button"
              onClick={() => setHqSection("booking-operations")}
              className="text-xs font-medium text-mineral-dark hover:underline cursor-pointer"
            >
              Booking operations →
            </button>
          </div>
          <DataTable
            rows={state.bookings.slice(0, 5)}
            columns={bookingCols}
            onRowClick={(b) => setSelectedBooking(b)}
            selectedId={selectedBooking?.id}
          />
        </div>

        <Card
          title="Demand sources"
          subtitle="Qualified enquiry attribution (sample)"
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {demandSources.map((ds) => {
              const pct = Math.min(100, ds.count * 25);
              return (
                <div key={ds.source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-basalt">{ds.source}</span>
                    <span className="font-mono text-muted">{ds.count}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-mineral-dark"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Action Detail Drawer */}
      <Drawer
        open={Boolean(selectedAction)}
        onClose={() => setSelectedAction(null)}
        title={selectedAction?.title ?? "Action detail"}
        subtitle={selectedAction ? `Owner: ${selectedAction.owner}` : undefined}
      >
        {selectedAction ? (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedAction.priority} />
              <DemoTag label="DEMO TASK" />
            </div>
            <p className="text-sm text-basalt leading-relaxed">
              {selectedAction.context}
            </p>
            <div className="rounded-[8px] border border-line bg-canvas p-3">
              <p className="font-mono text-[10px] uppercase text-muted">
                Next Action
              </p>
              <p className="mt-1 font-medium text-basalt">
                {selectedAction.nextAction}
              </p>
            </div>
            <p className="text-[11px] text-muted">
              Note: Marking a demo task complete updates the queue count locally and does not resolve underlying supplier or payout records.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = selectedAction.targetSection;
                  setSelectedAction(null);
                  setHqSection(target);
                }}
                className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
              >
                Open related workspace
              </button>
              <button
                type="button"
                onClick={() => {
                  toggleActionItem(selectedAction.id);
                  setSelectedAction(null);
                }}
                className="rounded-[8px] border border-line bg-surface px-4 py-2 text-xs font-medium text-basalt hover:bg-canvas cursor-pointer"
              >
                {selectedAction.completed ? "Reopen task" : "Mark demo task complete"}
              </button>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Booking Detail Drawer */}
      <Drawer
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={selectedBooking ? `${selectedBooking.reference} · ${selectedBooking.customerName}` : "Booking"}
        subtitle={selectedBooking?.productName}
      >
        {selectedBooking ? (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selectedBooking.fulfilmentStatus} />
              <StatusBadge label={selectedBooking.paymentStatus} />
              <StatusBadge label={selectedBooking.supplierStatus} />
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-[8px] border border-line bg-canvas p-3.5">
              <div>
                <dt className="text-muted">Supplier</dt>
                <dd className="mt-0.5 font-medium text-basalt">
                  {selectedBooking.supplierName}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Value</dt>
                <dd className="mt-0.5 font-mono font-semibold text-basalt">
                  {inr(selectedBooking.value)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Dates</dt>
                <dd className="mt-0.5 text-basalt">
                  {formatShortDate(selectedBooking.checkIn)} →{" "}
                  {formatShortDate(selectedBooking.checkOut)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Source</dt>
                <dd className="mt-0.5 text-basalt">{selectedBooking.source}</dd>
              </div>
            </dl>
            <p className="text-muted">
              Next action: <span className="text-basalt">{selectedBooking.nextAction}</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedBooking(null);
                setHqSection("booking-operations");
              }}
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
            >
              Open in Booking Operations
            </button>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
