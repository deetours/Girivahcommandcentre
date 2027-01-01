"use client";

import React, { useMemo, useState } from "react";
import { inr } from "@/app/lib/command-centre/format";
import {
  convertLeadToBooking,
  createDemoLead,
  pushToast,
  setHqSection,
  updateLead,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type {
  ChannelName,
  Lead,
  LeadPriority,
  LeadStatus,
  LostReason,
  ProductCategory,
} from "@/app/lib/command-centre/types";
import { StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";
import { QuoteBuilderModal } from "../shared/QuoteBuilderModal";

const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Matched",
  "Quote Sent",
  "Follow-up",
  "Won",
  "Lost",
];

const LOST_REASONS: LostReason[] = [
  "No availability",
  "Price too high",
  "Customer did not respond",
  "Slow response",
  "Destination changed",
  "Competitor selected",
  "Supplier declined",
  "Service mismatch",
  "Dates changed",
  "Duplicate or invalid enquiry",
  "Other",
];

export function DemandDeskView() {
  const state = useCommandCentre();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const [lostModalLead, setLostModalLead] = useState<Lead | null>(null);
  const [lostReason, setLostReason] = useState<LostReason>("No availability");

  const [customerName, setCustomerName] = useState("");
  const [destination, setDestination] = useState("Dalhousie");
  const [checkIn, setCheckIn] = useState("2027-01-15");
  const [checkOut, setCheckOut] = useState("2027-01-17");
  const [travellers, setTravellers] = useState(2);
  const [productInterest, setProductInterest] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Nestyo");
  const [source, setSource] = useState<ChannelName>("WhatsApp");
  const [estimatedValue, setEstimatedValue] = useState(12000);
  const [priority, setPriority] = useState<LeadPriority>("Warm");

  const selectedLead = useMemo(
    () => state.leads.find((l) => l.id === selectedLeadId) ?? null,
    [state.leads, selectedLeadId]
  );

  const eligiblePartners = useMemo(() => {
    if (!selectedLead) return [];
    const dest = selectedLead.destination.toLowerCase();
    return state.partners.filter(
      (p) =>
        p.destination.toLowerCase().includes(dest) ||
        p.serviceArea.toLowerCase().includes(dest)
    );
  }, [selectedLead, state.partners]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (sourceFilter !== "all" && l.source !== sourceFilter) return false;
      if (q) {
        const hay = `${l.reference} ${l.customerName} ${l.destination} ${l.productInterest}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.leads, search, statusFilter, sourceFilter]);

  const lostLeads = state.leads.filter((l) => l.status === "Lost");
  const openPipeline = state.leads
    .filter((l) => l.status !== "Won" && l.status !== "Lost")
    .reduce((s, l) => s + l.estimatedValue, 0);
  const unassignedCount = state.leads.filter((l) => l.owner === "Unassigned").length;

  const cols: ColumnDef<Lead>[] = [
    {
      key: "lead",
      header: "Lead / Ref",
      render: (l) => (
        <div>
          <p className="font-medium text-basalt">{l.customerName}</p>
          <p className="font-mono text-[11px] text-muted">{l.reference}</p>
        </div>
      ),
    },
    {
      key: "dest",
      header: "Destination & Dates",
      render: (l) => (
        <div>
          <p className="text-basalt">{l.destination}</p>
          <p className="text-[11px] text-muted">
            {l.requestedDates} · {l.travellers} pax
          </p>
        </div>
      ),
    },
    {
      key: "source",
      header: "Source",
      render: (l) => <span className="text-xs text-basalt">{l.source}</span>,
    },
    {
      key: "priority",
      header: "Signal",
      render: (l) => <StatusBadge label={l.priority} />,
    },
    {
      key: "status",
      header: "Lifecycle",
      render: (l) => <StatusBadge label={l.status} />,
    },
    {
      key: "owner",
      header: "Owner / Partner",
      render: (l) => (
        <div>
          <p className="text-basalt">{l.owner}</p>
          <p className="text-[11px] text-muted">{l.partnerName ?? "No partner"}</p>
        </div>
      ),
    },
    {
      key: "value",
      header: "Est. Value",
      align: "right",
      render: (l) => (
        <span className="font-mono font-semibold text-basalt">
          {inr(l.estimatedValue)}
        </span>
      ),
    },
  ];

  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !productInterest.trim()) {
      pushToast("Customer name and product interest are required.", "error");
      return;
    }
    createDemoLead({
      customerName,
      destination,
      checkIn,
      checkOut,
      travellers,
      productInterest,
      category,
      source,
      estimatedValue,
      priority,
    });
    setCustomerName("");
    setProductInterest("");
    setCreateOpen(false);
  }

  function handleStatusSelect(lead: Lead, nextStatus: LeadStatus) {
    if (nextStatus === "Lost") {
      setLostModalLead(lead);
      setLostReason(lead.lostReason ?? "No availability");
      return;
    }
    updateLead(lead.id, { status: nextStatus, lostReason: undefined });
    pushToast(`${lead.reference} moved to ${nextStatus}.`, "info");
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Demand desk"
        subtitle="Enquiry pipeline, eligible partner matching, quotes, and lost-lead tracking"
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
          >
            <CcIcon name="plus" className="w-3.5 h-3.5" />
            <span>New demo lead</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Open pipeline value" value={inr(openPipeline)} />
        <KpiCard
          label="Unassigned leads"
          value={String(unassignedCount)}
          tone={unassignedCount > 0 ? "warn" : "default"}
        />
        <KpiCard
          label="Qualified / Quoted"
          value={String(
            state.leads.filter((l) =>
              ["Qualified", "Matched", "Quote Sent"].includes(l.status)
            ).length
          )}
        />
        <KpiCard
          label="Lost leads value"
          value={inr(lostLeads.reduce((s, l) => s + l.estimatedValue, 0))}
          sub={`${lostLeads.length} lost enquiries`}
        />
      </div>

      {/* P6C: Revenue Leakage & Follow-ups */}
      <Card
        title="Where you're losing business"
        subtitle="Click any metric to filter the matching leads below (opportunity value is potential revenue, not confirmed earnings)"
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setStatusFilter("New")}
            className="rounded-[8px] border border-line bg-canvas p-3 text-left hover:border-mineral cursor-pointer"
          >
            <p className="text-[11px] text-muted">Unanswered enquiries</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-basalt">
              {state.leads.filter((l) => l.status === "New").length}
            </p>
            <p className="text-[10px] text-muted mt-0.5">Filter: New</p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Follow-up")}
            className="rounded-[8px] border border-line bg-canvas p-3 text-left hover:border-mineral cursor-pointer"
          >
            <p className="text-[11px] text-muted">Follow-ups due</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-warn">
              {
                state.leads.filter(
                  (l) => l.status === "Follow-up" || l.status === "Contacted"
                ).length
              }
            </p>
            <p className="text-[10px] text-muted mt-0.5">Filter: Follow-up</p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Quote Sent")}
            className="rounded-[8px] border border-line bg-canvas p-3 text-left hover:border-mineral cursor-pointer"
          >
            <p className="text-[11px] text-muted">Quotes awaiting response</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-basalt">
              {state.leads.filter((l) => l.status === "Quote Sent").length}
            </p>
            <p className="text-[10px] text-muted mt-0.5">Filter: Quote Sent</p>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("Lost")}
            className="rounded-[8px] border border-line bg-canvas p-3 text-left hover:border-mineral cursor-pointer"
          >
            <p className="text-[11px] text-muted">Lost opportunities</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-oxidised">
              {lostLeads.length}
            </p>
            <p className="text-[10px] text-muted mt-0.5">
              Top reason: {lostLeads[0]?.lostReason ?? "No availability"}
            </p>
          </button>
        </div>
      </Card>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-line bg-surface p-3">
        <div className="relative flex-1 min-w-[200px]">
          <CcIcon
            name="search"
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2"
          />
          <input
            type="search"
            aria-label="Search leads"
            placeholder="Search name, ref, destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-[8px] border border-line bg-canvas pl-9 pr-3 py-1.5 text-xs text-basalt"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs text-basalt cursor-pointer"
        >
          <option value="all">All statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs text-basalt cursor-pointer"
        >
          <option value="all">All sources</option>
          {["Instagram", "WhatsApp", "Website", "Google", "Network Referral"].map(
            (src) => (
              <option key={src} value={src}>
                {src}
              </option>
            )
          )}
        </select>
      </div>

      <DataTable
        rows={filtered}
        columns={cols}
        onRowClick={(l) => setSelectedLeadId(l.id)}
        selectedId={selectedLeadId}
      />

      {/* Lost-Lead Analysis Summary */}
      {lostLeads.length > 0 ? (
        <Card
          title="Lost-lead analysis"
          subtitle="Reasons why enquiries did not convert (derived from Demand Desk)"
        >
          <div className="divide-y divide-line text-xs">
            {lostLeads.map((l) => (
              <div
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div>
                  <span className="font-mono font-semibold text-basalt">
                    {l.reference}
                  </span>{" "}
                  · {l.customerName} ({l.destination} · {l.source})
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={l.lostReason ?? "Other"} tone="red" />
                  <span className="font-mono font-semibold text-basalt">
                    {inr(l.estimatedValue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Lead Detail Drawer */}
      <Drawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLeadId(null)}
        title={
          selectedLead
            ? `${selectedLead.reference} · ${selectedLead.customerName}`
            : "Lead"
        }
        subtitle={selectedLead?.productInterest}
      >
        {selectedLead ? (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <StatusBadge label={selectedLead.status} />
                <StatusBadge label={selectedLead.priority} />
                {selectedLead.lostReason ? (
                  <StatusBadge label={`Lost: ${selectedLead.lostReason}`} tone="red" />
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="rounded-[8px] bg-basalt px-3 py-1.5 text-[11px] font-medium text-surface hover:bg-basalt/90 cursor-pointer"
              >
                Create Quote
              </button>
            </div>

            <div className="space-y-2">
              <label className="block font-semibold text-basalt">
                Lead Lifecycle Stage
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LEAD_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusSelect(selectedLead, st)}
                    className={`rounded-[6px] border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      selectedLead.status === st
                        ? "border-basalt bg-basalt text-surface"
                        : "border-line bg-canvas text-basalt hover:bg-line/50"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Eligible Partner Matching */}
            <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-2">
              <p className="font-semibold text-basalt">
                Eligible Partners for {selectedLead.destination}
              </p>
              {eligiblePartners.length === 0 ? (
                <p className="text-muted">
                  No destination-matched partners found in directory.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {eligiblePartners.map((ep) => (
                    <div
                      key={ep.id}
                      className="flex items-center justify-between gap-2 rounded bg-surface px-2.5 py-1.5 border border-line"
                    >
                      <div>
                        <p className="font-medium text-basalt">{ep.name}</p>
                        <p className="text-[10px] text-muted">
                          {ep.category} · {ep.verificationStatus}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateLead(selectedLead.id, {
                            partnerId: ep.id,
                            partnerName: ep.name,
                            status: "Matched",
                          });
                          pushToast(`Matched ${selectedLead.reference} with ${ep.name}.`, "success");
                        }}
                        className="rounded border border-line bg-canvas px-2 py-1 text-[11px] font-medium hover:bg-line/50 cursor-pointer"
                      >
                        Match
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="lead-owner"
                  className="block font-semibold text-basalt mb-1"
                >
                  Assigned Owner
                </label>
                <select
                  id="lead-owner"
                  value={selectedLead.owner}
                  onChange={(e) =>
                    updateLead(selectedLead.id, { owner: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-line bg-canvas px-2.5 py-2 text-xs text-basalt"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Aarav (HQ)">Aarav (HQ)</option>
                  <option value="Priya (HQ)">Priya (HQ)</option>
                  <option value="Vikram (Partner)">Vikram (Partner)</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="lead-partner"
                  className="block font-semibold text-basalt mb-1"
                >
                  Matched Partner
                </label>
                <select
                  id="lead-partner"
                  value={selectedLead.partnerId ?? ""}
                  onChange={(e) => {
                    const pt = state.partners.find((p) => p.id === e.target.value);
                    updateLead(selectedLead.id, {
                      partnerId: pt?.id,
                      partnerName: pt?.name,
                    });
                  }}
                  className="w-full rounded-[8px] border border-line bg-canvas px-2.5 py-2 text-xs text-basalt"
                >
                  <option value="">None matched</option>
                  {state.partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.destination})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedLead.status !== "Won" && selectedLead.status !== "Lost" ? (
              <div className="pt-2 border-t border-line flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    convertLeadToBooking(selectedLead.id);
                    setSelectedLeadId(null);
                    setHqSection("booking-operations");
                  }}
                  className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
                >
                  Convert to Booking →
                </button>
              </div>
            ) : null}

            <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-1">
              <p className="font-semibold text-basalt">Notes & Activity</p>
              <p className="text-muted">{selectedLead.notes || "No notes."}</p>
              <p className="font-mono text-[10px] text-muted pt-1">
                Last activity: {selectedLead.lastActivity}
              </p>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Lost Reason Modal */}
      <Modal
        open={Boolean(lostModalLead)}
        onClose={() => setLostModalLead(null)}
        title="Capture lost-lead reason"
        subtitle={
          lostModalLead
            ? `${lostModalLead.reference} · ${lostModalLead.customerName}`
            : undefined
        }
      >
        <div className="space-y-4 text-xs">
          <label htmlFor="lost-reason-select" className="block font-medium text-basalt">
            Why was this enquiry lost?
          </label>
          <select
            id="lost-reason-select"
            value={lostReason}
            onChange={(e) => setLostReason(e.target.value as LostReason)}
            className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs text-basalt"
          >
            {LOST_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLostModalLead(null)}
              className="rounded-[8px] border border-line px-3.5 py-2 text-xs font-medium text-basalt cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (lostModalLead) {
                  updateLead(lostModalLead.id, {
                    status: "Lost",
                    lostReason,
                  });
                  pushToast(`Lead marked Lost (${lostReason}).`, "warn");
                  setLostModalLead(null);
                }
              }}
              className="rounded-[8px] bg-oxidised px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Save Lost Reason
            </button>
          </div>
        </div>
      </Modal>

      {/* Create Lead Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create demo lead"
        subtitle="Adds a new enquiry to Demand Desk in local demo state."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
          <div>
            <label htmlFor="nl-name" className="block font-medium text-basalt mb-1">
              Guest Name *
            </label>
            <input
              id="nl-name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Siddharth Verma"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nl-dest" className="block font-medium text-basalt mb-1">
                Destination
              </label>
              <input
                id="nl-dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="nl-source" className="block font-medium text-basalt mb-1">
                Source
              </label>
              <select
                id="nl-source"
                value={source}
                onChange={(e) => setSource(e.target.value as ChannelName)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Instagram">Instagram</option>
                <option value="Website">Website</option>
                <option value="Google">Google</option>
                <option value="Network Referral">Network Referral</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="nl-prod" className="block font-medium text-basalt mb-1">
              Product / Requirement *
            </label>
            <input
              id="nl-prod"
              required
              value={productInterest}
              onChange={(e) => setProductInterest(e.target.value)}
              placeholder="e.g. 2N Homestay + Local Transfer"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="nl-cat" className="block font-medium text-basalt mb-1">
                Category
              </label>
              <select
                id="nl-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                <option value="Nestyo">Nestyo</option>
                <option value="Trailo">Trailo</option>
                <option value="Rido">Rido</option>
                <option value="Package">Package</option>
              </select>
            </div>
            <div>
              <label htmlFor="nl-prio" className="block font-medium text-basalt mb-1">
                Signal
              </label>
              <select
                id="nl-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                <option value="Hot">Hot</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
              </select>
            </div>
            <div>
              <label htmlFor="nl-val" className="block font-medium text-basalt mb-1">
                Est. INR
              </label>
              <input
                id="nl-val"
                type="number"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="nl-in" className="block font-medium text-basalt mb-1">
                Check-in
              </label>
              <input
                id="nl-in"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="nl-out" className="block font-medium text-basalt mb-1">
                Check-out
              </label>
              <input
                id="nl-out"
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 text-xs font-medium text-basalt cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
            >
              Create Lead
            </button>
          </div>
        </form>
      </Modal>
      <QuoteBuilderModal
        open={quoteOpen}
        onClose={() => setQuoteOpen(false)}
        initialCustomerName={selectedLead?.customerName}
        initialLeadId={selectedLead?.id}
      />
    </div>
  );
}
