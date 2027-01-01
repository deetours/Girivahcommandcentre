"use client";

import React, { useMemo, useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import { useCommandCentre } from "@/app/lib/command-centre/repository";
import type { Customer } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, SectionHeader } from "../ui/KpiCard";
import { QuoteBuilderModal } from "../shared/QuoteBuilderModal";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function CustomersView() {
  const state = useCommandCentre();
  const [selectedId, setSelectedId] = useState<string>(
    state.customers[0]?.id ?? "cust-ananya"
  );
  const [search, setSearch] = useState("");
  const [quoteOpen, setQuoteOpen] = useState(false);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.customers;
    return state.customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [state.customers, search]);

  const selected: Customer | null =
    state.customers.find((c) => c.id === selectedId) ??
    filteredCustomers[0] ??
    null;

  const customerBookings = selected
    ? state.bookings.filter((b) => b.customerId === selected.id)
    : [];
  const customerLeads = selected
    ? state.leads.filter((l) => l.customerName === selected.name)
    : [];
  const customerQuotes = selected
    ? (state.quotes ?? []).filter((q) => q.customerName === selected.name)
    : [];
  const customerConvos = selected
    ? state.conversations.filter((c) => c.guestName === selected.name)
    : [];

  const openLeadsCount = customerLeads.filter(
    (l) => l.status !== "Won" && l.status !== "Lost"
  ).length;
  const lifetimeValue = Math.max(
    selected?.totalSpend ?? 0,
    customerBookings.reduce((s, b) => s + b.value, 0)
  );

  // Chronological 360° Customer History across Girivah ecosystem
  const timeline = useMemo(() => {
    if (!selected) return [];
    const items: Array<{
      id: string;
      channel: string;
      title: string;
      detail: string;
      tone: "mineral" | "ok" | "warn";
    }> = [];

    if (customerLeads[0]) {
      items.push({
        id: "tl-discover",
        channel: customerLeads[0].source,
        title: `Discovered Girivah via ${customerLeads[0].source}`,
        detail: `${customerLeads[0].destination} · ${customerLeads[0].productInterest}`,
        tone: "mineral",
      });
    }
    for (const conv of customerConvos) {
      items.push({
        id: `tl-conv-${conv.id}`,
        channel: conv.channel,
        title: `Enquired on ${conv.channel}`,
        detail: conv.requirements,
        tone: "mineral",
      });
    }
    for (const b of customerBookings) {
      items.push({
        id: `tl-bk-${b.id}`,
        channel: b.category,
        title:
          b.category === "Nestyo"
            ? `Booked a stay · ${b.supplierName}`
            : b.category === "Trailo"
            ? `Added guided experience · ${b.supplierName}`
            : `Arranged transport · ${b.supplierName}`,
        detail: `${b.productName} · ${formatShortDate(b.checkIn)} · ${inr(b.value)}`,
        tone: "ok",
      });
    }
    for (const qt of customerQuotes) {
      items.push({
        id: `tl-qt-${qt.id}`,
        channel: "Quote",
        title: `Proposal ${qt.reference} (${qt.status})`,
        detail: `${qt.items.length} item(s) · Total ${inr(qt.total)} · Valid until ${formatShortDate(qt.validUntil)}`,
        tone: qt.status === "Accepted" ? "ok" : "warn",
      });
    }
    return items;
  }, [selected, customerLeads, customerConvos, customerBookings, customerQuotes]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customers & 360° Profiles"
        subtitle="Unified traveller records connected across Nestyo, Trailo, and Rido (sample data)"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Customer Directory */}
        <div className="lg:col-span-4 rounded-[10px] border border-line bg-surface flex flex-col overflow-hidden">
          <div className="border-b border-line p-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest name, city, email..."
              aria-label="Search customers"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs text-basalt placeholder:text-muted"
            />
          </div>
          <div className="divide-y divide-line overflow-y-auto max-h-[620px]">
            {filteredCustomers.map((c) => {
              const active = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full p-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? "bg-mineral-soft/50" : "hover:bg-canvas"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-basalt text-xs font-semibold text-surface">
                      {getInitials(c.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-basalt truncate">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-muted truncate">
                        {c.city} · {c.totalBookings} bookings
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-basalt shrink-0">
                    {inr(c.totalSpend)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Customer 360° Profile */}
        <div className="lg:col-span-8 space-y-5">
          {selected ? (
            <>
              <div className="rounded-[10px] border border-line bg-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-basalt text-sm font-semibold text-surface">
                      {getInitials(selected.name)}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-basalt">
                          {selected.name}
                        </h2>
                        <DemoTag label="SAMPLE CUSTOMER" />
                        {selected.totalBookings >= 2 ? (
                          <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-[11px] font-medium text-ok">
                            Returning guest
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {selected.city} · {selected.phone} · {selected.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setQuoteOpen(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-4 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
                  >
                    Create Quote
                  </button>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
                  <div>
                    <p className="text-[11px] text-muted">Bookings</p>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums text-basalt">
                      {Math.max(selected.totalBookings, customerBookings.length)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Lifetime value</p>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums text-basalt">
                      {inr(lifetimeValue)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-muted">Open leads</p>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums text-basalt">
                      {openLeadsCount}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <Card
                  title="Customer History"
                  subtitle="Chronological activity across Girivah, Nestyo, Trailo, and Rido"
                  className="lg:col-span-7"
                >
                  {timeline.length === 0 ? (
                    <p className="text-xs text-muted">
                      No sample timeline events recorded yet.
                    </p>
                  ) : (
                    <ol className="space-y-4">
                      {timeline.map((item) => (
                        <li
                          key={item.id}
                          className="relative pl-5 border-l border-line"
                        >
                          <span
                            className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${
                              item.tone === "ok"
                                ? "bg-ok"
                                : item.tone === "warn"
                                ? "bg-warn"
                                : "bg-mineral"
                            }`}
                          />
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-canvas px-1.5 py-0.5 text-[10px] font-medium text-muted border border-line">
                              {item.channel}
                            </span>
                            <p className="text-xs font-semibold text-basalt">
                              {item.title}
                            </p>
                          </div>
                          <p className="mt-0.5 text-[11px] text-muted">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                </Card>

                <div className="lg:col-span-5 space-y-4">
                  <Card title="Preferences & Next Opportunity">
                    <div className="space-y-3 text-xs">
                      <p className="text-muted leading-relaxed">
                        {selected.notes}
                      </p>
                      <div className="rounded-[8px] border border-mineral/40 bg-mineral-soft/30 p-3">
                        <p className="text-[11px] font-semibold text-basalt">
                          Next opportunity
                        </p>
                        <p className="mt-1 text-[11px] text-muted">
                          Review travel preferences and offer a bundled stay +
                          guided experience quote before seasonal peaks.
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card title="Quotes">
                    {customerQuotes.length === 0 ? (
                      <p className="text-xs text-muted">
                        No quotes sent yet. Use Create Quote above to draft a
                        multi-item proposal.
                      </p>
                    ) : (
                      <div className="space-y-2 text-xs">
                        {customerQuotes.map((qt) => (
                          <div
                            key={qt.id}
                            className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="font-mono text-[11px] font-semibold text-basalt">
                                {qt.reference}
                              </p>
                              <p className="text-[11px] text-muted">
                                {qt.items.length} items · Exp{" "}
                                {formatShortDate(qt.validUntil)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold tabular-nums text-basalt">
                                {inr(qt.total)}
                              </p>
                              <StatusBadge label={qt.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-[10px] border border-line bg-surface p-8 text-center text-xs text-muted">
              Select a customer from the directory.
            </div>
          )}
        </div>
      </div>

      <QuoteBuilderModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialCustomerName={selected?.name}
        initialLeadId={customerLeads[0]?.id}
      />
    </div>
  );
}
