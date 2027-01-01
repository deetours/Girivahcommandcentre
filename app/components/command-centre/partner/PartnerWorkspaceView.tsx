"use client";

import React, { useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  assignTripDriver,
  bookDepartureSeat,
  createDemoReferral,
  markTransactionReviewed,
  pushToast,
  setPartnerSection,
  updateBooking,
  updateLead,
  updatePartnerProfile,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { BookingStatus, ProductCategory } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { UnifiedCalendarView } from "../shared/UnifiedCalendarView";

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
  const scopedReferrals = state.referrals.filter(
    (r) => r.fromPartnerName === partner.name || r.toPartnerId === partner.id
  );
  const pendingPayout = scopedTxns
    .filter((t) => t.status !== "Settled")
    .reduce((s, t) => s + t.partnerAmount, 0);

  // Referral modal/form state
  const [refGuest, setRefGuest] = useState("");
  const [refToPartner, setRefToPartner] = useState("pt-chambacabs");
  const [refValue, setRefValue] = useState(4500);

  // Profile edit state
  const [bizName, setBizName] = useState(partner.name);
  const [bizArea, setBizArea] = useState(partner.serviceArea);
  const [bizOwner, setBizOwner] = useState(partner.contactOwner);

  // Local ops task state
  const [completedOps, setCompletedOps] = useState<string[]>([]);

  // Trek seat add
  const [seatGuest, setSeatGuest] = useState("");

  function toggleOpTask(taskLabel: string) {
    setCompletedOps((prev) =>
      prev.includes(taskLabel)
        ? prev.filter((x) => x !== taskLabel)
        : [...prev, taskLabel]
    );
  }

  const isToday = state.partnerSection === "today";
  const openLeads = scopedLeads.filter(
    (l) => l.status !== "Won" && l.status !== "Lost"
  );
  const arrivalsCount = scopedBookings.filter(
    (b) => b.fulfilmentStatus === "Confirmed" || b.fulfilmentStatus === "Awaiting supplier"
  ).length;
  const availableUnits =
    state.partnerPersona === "hotel"
      ? state.rooms.filter((r) => r.propertyId === "prop-offthetrail").length
      : state.partnerPersona === "trek"
      ? state.departures.reduce((s, d) => s + (d.capacity - d.seatsBooked), 0)
      : state.vehicles.filter((v) => v.inspectionStatus === "Passed").length;
  const ownerFirstName = partner.contactOwner.split(" ")[0] || partner.contactOwner;
  const isMoreSection = [
    "revenue-payouts",
    "referrals",
    "my-business",
    "ai-integrations",
  ].includes(state.partnerSection);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={
          isToday
            ? `Good morning, ${ownerFirstName}`
            : `${partner.name} · Partner Workspace`
        }
        subtitle={
          isToday
            ? `Saturday, 2 January · ${partner.name} · ${partner.destination}`
            : `${partner.category} (${partner.ecosystem}) · ${partner.destination} · Scoped demo view (not authentication)`
        }
        actions={
          <DemoTag label={`SCENARIO: ${state.partnerPersona.toUpperCase()}`} />
        }
      />

      {!isToday && (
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
      )}

      {/* 1. TODAY */}
      {state.partnerSection === "today" && (
        <div className="space-y-5">
          {/* Priority Banner */}
          <div className="rounded-[10px] border border-mineral/40 bg-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-mineral-soft text-xs font-semibold tabular-nums text-basalt">
                {openLeads.length}
              </span>
              <div>
                <p className="text-sm font-semibold text-basalt">
                  {openLeads.length > 0
                    ? `${openLeads.length} enquir${openLeads.length === 1 ? "y needs" : "ies need"} a reply`
                    : "All guest enquiries are up to date"}
                </p>
                <p className="text-xs text-muted">
                  Quick replies keep your {partner.avgResponseTime} response time and boost conversion
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPartnerSection("leads-inbox")}
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
            >
              Review enquiries
            </button>
          </div>

          {/* Your business today */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setPartnerSection("bookings")}
              className="rounded-[10px] border border-line bg-surface p-4 text-left hover:border-mineral cursor-pointer"
            >
              <p className="text-xs text-muted">
                {state.partnerPersona === "hotel"
                  ? "Arrivals & upcoming"
                  : state.partnerPersona === "trek"
                  ? "Active departures"
                  : "Scheduled trips"}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-basalt">
                {arrivalsCount}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setPartnerSection("calendar")}
              className="rounded-[10px] border border-line bg-surface p-4 text-left hover:border-mineral cursor-pointer"
            >
              <p className="text-xs text-muted">
                {state.partnerPersona === "hotel"
                  ? "Rooms available"
                  : state.partnerPersona === "trek"
                  ? "Seats open"
                  : "Vehicles active"}
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-basalt">
                {availableUnits}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setPartnerSection("revenue-payouts")}
              className="rounded-[10px] border border-line bg-surface p-4 text-left hover:border-mineral cursor-pointer"
            >
              <p className="text-xs text-muted">Pending payout</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-basalt">
                {inr(pendingPayout)}
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Upcoming Guests */}
            <Card
              title="Upcoming guests"
              subtitle="Confirmed & pending bookings for your business"
              className="lg:col-span-7"
            >
              <div className="divide-y divide-line text-xs">
                {scopedBookings.length === 0 ? (
                  <p className="py-4 text-muted">No upcoming bookings yet.</p>
                ) : (
                  scopedBookings.slice(0, 4).map((b) => {
                    const initials = b.customerName
                      .split(" ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase() ?? "")
                      .join("");
                    return (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mineral-soft text-[11px] font-semibold text-basalt">
                            {initials}
                          </span>
                          <div>
                            <p className="font-medium text-basalt">
                              {b.customerName}
                            </p>
                            <p className="text-muted">
                              {formatShortDate(b.checkIn)} · {b.productName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold tabular-nums text-basalt">
                            {inr(b.value)}
                          </span>
                          <StatusBadge label={b.fulfilmentStatus} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Right column: Checklist & Local Cross-sell */}
            <div className="lg:col-span-5 space-y-4">
              <Card
                title="Today's checklist"
                subtitle="Quick operational items"
              >
                <div className="space-y-2.5 text-xs">
                  {partner.outstandingTasks.map((t, i) => (
                    <div
                      key={i}
                      className="rounded-[8px] border border-warn/30 bg-warn-soft p-3 text-warn"
                    >
                      {t}
                    </div>
                  ))}
                  {scopedLeads.slice(0, 2).map((l) => (
                    <div
                      key={l.id}
                      className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-basalt">
                          {l.customerName} · {l.requestedDates}
                        </p>
                        <p className="text-muted">{l.productInterest}</p>
                      </div>
                      <StatusBadge label={l.status} />
                    </div>
                  ))}
                </div>
              </Card>

              <div className="rounded-[10px] border border-line bg-surface p-4 space-y-2">
                <p className="text-xs font-semibold text-basalt">
                  Earn more this month
                </p>
                <p className="text-xs text-muted">
                  Refer arriving guests for local Dalhousie walks or Pathankot
                  transfers and earn network referral commission.
                </p>
                <button
                  type="button"
                  onClick={() => setPartnerSection("referrals")}
                  className="mt-1 inline-flex rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/40 cursor-pointer"
                >
                  Open network referrals
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CALENDAR / AVAILABILITY MATRIX */}
      {state.partnerSection === "calendar" && <UnifiedCalendarView />}

      {/* MORE SECONDARY SUB-TABS */}
      {isMoreSection && (
        <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
          {[
            { id: "revenue-payouts" as const, label: "Earnings & Payouts" },
            { id: "referrals" as const, label: "Network Referrals" },
            { id: "my-business" as const, label: "Business Profile" },
            { id: "ai-integrations" as const, label: "AI & Channels" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPartnerSection(tab.id)}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
                state.partnerSection === tab.id
                  ? "bg-basalt text-surface"
                  : "border border-line bg-surface text-muted hover:text-basalt"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 2. LEADS & INBOX */}
      {state.partnerSection === "leads-inbox" && (
        <Card
          title="My Leads & Guest Conversations"
          subtitle={`Assigned opportunities and threads for ${partner.name}`}
        >
          <div className="divide-y divide-line text-xs">
            {scopedLeads.map((l) => (
              <div
                key={l.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-basalt">
                    {l.reference} · {l.customerName} ({l.source})
                  </p>
                  <p className="text-muted">
                    {l.productInterest} · {l.requestedDates} · {l.travellers} guests
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={l.status} />
                  <button
                    type="button"
                    onClick={() => {
                      updateLead(l.id, { status: "Quote Sent" });
                      pushToast(`Quote marked sent for ${l.reference}.`, "info");
                    }}
                    className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11px] cursor-pointer"
                  >
                    Mark Quote Sent
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 3. BOOKINGS */}
      {state.partnerSection === "bookings" && (
        <Card
          title="My Bookings"
          subtitle={`All reservations fulfilled by ${partner.name}`}
        >
          <div className="divide-y divide-line text-xs">
            {scopedBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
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
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={b.paymentStatus} />
                  <select
                    aria-label={`Update status for ${b.reference}`}
                    value={b.fulfilmentStatus}
                    onChange={(e) => {
                      updateBooking(b.id, {
                        fulfilmentStatus: e.target.value as BookingStatus,
                      });
                      pushToast(`${b.reference} updated.`, "info");
                    }}
                    className="rounded-[6px] border border-line bg-canvas px-2 py-1 text-[11px]"
                  >
                    {["Awaiting supplier", "Confirmed", "Deposit paid", "In progress", "Completed"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                  <span className="font-mono font-semibold">{inr(b.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4. AVAILABILITY (Persona-specific!) */}
      {state.partnerSection === "availability" && (
        <Card
          title={
            state.partnerPersona === "hotel"
              ? "Room Availability & Blocks"
              : state.partnerPersona === "trek"
              ? "Departure Seat Availability"
              : "Driver & Vehicle Availability"
          }
          subtitle="Persona-specific inventory view"
        >
          {state.partnerPersona === "hotel" && (
            <div className="space-y-3 text-xs">
              {state.rooms.map((rm) => (
                <div
                  key={rm.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-basalt">{rm.name}</p>
                    <p className="text-muted">
                      {rm.physicalRooms} units · {rm.capacity} guests · {inr(rm.baseRate)}/night
                    </p>
                  </div>
                  <StatusBadge label={rm.status} />
                </div>
              ))}
            </div>
          )}

          {state.partnerPersona === "trek" && (
            <div className="space-y-3 text-xs">
              {state.departures.map((dep) => (
                <div
                  key={dep.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-basalt">{dep.experienceTitle}</p>
                    <p className="text-muted">
                      {formatShortDate(dep.startDate)} · Guide: {dep.guideName} ·{" "}
                      {dep.seatsBooked}/{dep.capacity} seats booked
                    </p>
                  </div>
                  <StatusBadge label={dep.readinessStatus} />
                </div>
              ))}
            </div>
          )}

          {state.partnerPersona === "transport" && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
              {state.drivers.map((d) => (
                <div
                  key={d.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-basalt">{d.name}</p>
                    <p className="text-muted">{d.serviceArea}</p>
                  </div>
                  <StatusBadge label={d.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 5. DAILY OPS */}
      {state.partnerSection === "daily-ops" && (
        <Card
          title="Daily Operations & Checklists"
          subtitle={
            state.partnerPersona === "hotel"
              ? "Housekeeping, arrivals & guest requests"
              : state.partnerPersona === "trek"
              ? "Waivers, gear checks & guide briefings"
              : "Vehicle inspections & driver dispatch"
          }
        >
          <div className="divide-y divide-line text-xs">
            {[
              ...partner.outstandingTasks,
              state.partnerPersona === "hotel"
                ? "Prepare wood heater & early check-in for Pine Ridge Suite"
                : state.partnerPersona === "trek"
                ? "Verify first-aid kit & cold-weather briefing for Dainkund walk"
                : "Confirm Pathankot railway pickup timing for TRP-401",
            ].map((task) => {
              const done = completedOps.includes(task);
              return (
                <label
                  key={task}
                  className="flex items-center gap-3 py-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleOpTask(task)}
                    className="h-4 w-4 accent-basalt cursor-pointer"
                  />
                  <span className={done ? "line-through text-muted" : "text-basalt"}>
                    {task}
                  </span>
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {/* 6. REVENUE & PAYOUTS */}
      {state.partnerSection === "revenue-payouts" && (
        <Card
          title="Revenue & Payouts"
          subtitle={`Commission agreement: ${partner.commissionRate}% on eligible network-generated bookings`}
        >
          <div className="divide-y divide-line text-xs">
            {scopedTxns.length === 0 ? (
              <p className="py-4 text-muted">
                No sample settlement transactions recorded for this partner yet.
              </p>
            ) : (
              scopedTxns.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-mono font-semibold text-basalt">
                      {t.bookingRef} · {t.type}
                    </p>
                    <p className="text-muted">
                      Gross: {inr(t.grossAmount)} · Girivah: {inr(t.girivahAmount)} ·{" "}
                      Due: {t.dueDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge label={t.status} />
                    <span className="font-mono font-semibold text-ok">
                      Payout: {inr(t.partnerAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        markTransactionReviewed(t.id);
                        pushToast("Marked reviewed locally.", "info");
                      }}
                      className="rounded border border-line bg-canvas px-2 py-1 text-[11px] cursor-pointer"
                    >
                      {t.reviewedLocally ? "Reviewed" : "Mark Reviewed"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {/* 7. NETWORK REFERRALS */}
      {state.partnerSection === "referrals" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card
            title="Network Referrals"
            subtitle="Cross-sell opportunities shared with other Girivah partners"
            className="lg:col-span-7"
          >
            <div className="divide-y divide-line text-xs">
              {scopedReferrals.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium text-basalt">
                      {r.reference} · {r.customerName} → {r.toPartnerName}
                    </p>
                    <p className="text-muted">
                      {r.productType} · {r.destination} · {inr(r.estimatedValue)}
                    </p>
                  </div>
                  <StatusBadge label={r.status} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Send Demo Referral" className="lg:col-span-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!refGuest.trim()) return;
                const target = state.partners.find((p) => p.id === refToPartner);
                createDemoReferral({
                  fromPartnerName: partner.name,
                  toPartnerId: refToPartner,
                  customerName: refGuest,
                  destination: target?.destination ?? "Dalhousie",
                  productType: (target?.ecosystem === "Marketplace"
                    ? "Package"
                    : target?.ecosystem ?? "Rido") as ProductCategory,
                  estimatedValue: refValue,
                });
                setRefGuest("");
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label htmlFor="ref-guest" className="block font-medium mb-1">
                  Guest Name *
                </label>
                <input
                  id="ref-guest"
                  required
                  value={refGuest}
                  onChange={(e) => setRefGuest(e.target.value)}
                  placeholder="e.g. Meera Nair"
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="ref-to" className="block font-medium mb-1">
                  Refer To Partner
                </label>
                <select
                  id="ref-to"
                  value={refToPartner}
                  onChange={(e) => setRefToPartner(e.target.value)}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {state.partners
                    .filter((p) => p.id !== partner.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category})
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label htmlFor="ref-val" className="block font-medium mb-1">
                  Est. Value (INR)
                </label>
                <input
                  id="ref-val"
                  type="number"
                  value={refValue}
                  onChange={(e) => setRefValue(Number(e.target.value))}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-[8px] bg-basalt py-2 text-surface font-medium cursor-pointer"
              >
                Create Demo Referral
              </button>
            </form>
          </Card>
        </div>
      )}

      {/* 8. MY BUSINESS & SETTINGS */}
      {(state.partnerSection === "my-business" ||
        state.partnerSection === "settings") && (
        <Card
          title="My Business Profile"
          subtitle={`Verification: ${partner.verificationStatus} · Operating: ${partner.operatingStatus}`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updatePartnerProfile(partner.id, {
                name: bizName,
                serviceArea: bizArea,
                contactOwner: bizOwner,
              });
            }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs max-w-2xl"
          >
            <div>
              <label htmlFor="biz-nm" className="block font-medium mb-1">
                Business Name
              </label>
              <input
                id="biz-nm"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="biz-ow" className="block font-medium mb-1">
                Contact Owner
              </label>
              <input
                id="biz-ow"
                value={bizOwner}
                onChange={(e) => setBizOwner(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="biz-ar" className="block font-medium mb-1">
                Service Area
              </label>
              <input
                id="biz-ar"
                value={bizArea}
                onChange={(e) => setBizArea(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <button
                type="submit"
                className="rounded-[8px] bg-basalt px-4 py-2 text-surface font-medium cursor-pointer"
              >
                Save Demo Profile
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* 9. PRODUCTS & OFFERS / BUSINESS TOOLS */}
      {(state.partnerSection === "products-offers" ||
        state.partnerSection === "nestyo-workspace") && (
        <Card
          title={
            state.partnerPersona === "hotel"
              ? "Hotel Rooms & Rate Plans"
              : state.partnerPersona === "trek"
              ? "Trek Departures & Seat Manifest"
              : "Fleet Dispatch & Vehicles"
          }
          subtitle="Persona-specific business tools"
        >
          {state.partnerPersona === "hotel" && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
              {state.rooms.map((r) => (
                <div
                  key={r.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 space-y-1"
                >
                  <p className="font-medium text-basalt">{r.name}</p>
                  <p className="font-mono text-basalt">{inr(r.baseRate)}/night</p>
                  <p className="text-muted">{r.mealPlan}</p>
                </div>
              ))}
            </div>
          )}

          {state.partnerPersona === "trek" && (
            <div className="space-y-3 text-xs">
              {state.departures.map((d) => (
                <div
                  key={d.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-medium text-basalt">{d.experienceTitle}</p>
                    <p className="text-muted">
                      Seats: {d.seatsBooked}/{d.capacity} · {inr(d.price)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input
                      aria-label="Add guest to manifest"
                      value={seatGuest}
                      onChange={(e) => setSeatGuest(e.target.value)}
                      placeholder="Guest name"
                      className="rounded-[6px] border border-line bg-surface px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!seatGuest.trim()) return;
                        bookDepartureSeat(d.id, seatGuest);
                        setSeatGuest("");
                      }}
                      className="rounded-[6px] bg-basalt px-3 py-1 text-surface cursor-pointer"
                    >
                      Add Seat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.partnerPersona === "transport" && (
            <div className="space-y-3 text-xs">
              {state.trips.map((t) => (
                <div
                  key={t.id}
                  className="rounded-[8px] border border-line bg-canvas p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-medium text-basalt">
                      {t.reference} · {t.pickup} → {t.dropoff}
                    </p>
                    <p className="text-muted">
                      {t.dateTime} · Driver: {t.assignedDriverName ?? "Unassigned"}
                    </p>
                  </div>
                  {t.dispatchStatus === "Awaiting Dispatch" ? (
                    <button
                      type="button"
                      onClick={() =>
                        assignTripDriver(
                          t.id,
                          state.drivers[0].id,
                          state.vehicles[0].id
                        )
                      }
                      className="rounded-[6px] bg-basalt px-3 py-1 text-surface cursor-pointer"
                    >
                      Assign {state.drivers[0].name}
                    </button>
                  ) : (
                    <StatusBadge label={t.dispatchStatus} />
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 10. AI & INTEGRATIONS */}
      {state.partnerSection === "ai-integrations" && (
        <Card
          title="Partner AI & Channel Integrations"
          subtitle="All external channels and AI drafts are simulated or planned"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            {state.channels.map((ch) => (
              <div
                key={ch.id}
                className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-basalt">{ch.channel}</p>
                  <p className="text-muted">{ch.propertyMapping}</p>
                </div>
                <StatusBadge label={ch.connectionState} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
