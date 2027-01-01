"use client";

import React, { useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  addTravellerSupportMessage,
  createDemoLead,
  setTravellerSection,
  toggleSavedListing,
  toggleTravellerTask,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { Booking, MarketplaceListing } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function TravellerWorkspaceView() {
  const state = useCommandCentre();
  const traveller = state.customers[0]; // Ananya Verma
  const myBookings = state.bookings.filter(
    (b) => b.customerId === traveller.id
  );
  const totalCost = myBookings.reduce((s, b) => s + b.value, 0);
  const openTasks = state.travellerTasks.filter((t) => !t.completed).length;

  const [supportDraft, setSupportDraft] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null);
  const [planDestination, setPlanDestination] = useState("Manali");
  const [planDates, setPlanDates] = useState("2027-02-14");

  const savedListings = state.listings.filter((l) =>
    state.savedListingIds.includes(l.id)
  );

  const supportMessages = state.travellerMessages ?? [];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Your upcoming trip · Dalhousie (3–5 Jan 2027)"
        subtitle={`Welcome, ${traveller.name} · Sample traveller companion (scoped to your bookings only)`}
        actions={<DemoTag label="TRAVELLER PREVIEW" />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label="Booked items"
          value={String(myBookings.length)}
          sub="Stay + Walk + Transfer"
          onClick={() => setTravellerSection("trips")}
        />
        <KpiCard
          label="Trip total"
          value={inr(totalCost)}
          onClick={() => setTravellerSection("payments")}
        />
        <KpiCard
          label="Tasks remaining"
          value={String(openTasks)}
          tone={openTasks > 0 ? "warn" : "default"}
          onClick={() => setTravellerSection("tasks-docs")}
        />
        <KpiCard
          label="Saved places"
          value={String(savedListings.length)}
          onClick={() => setTravellerSection("saved")}
        />
      </div>

      {/* 1. TODAY */}
      {state.travellerSection === "today" && (
        <div className="space-y-5">
          {openTasks > 0 && (
            <div className="rounded-[10px] border border-warn/40 bg-warn-soft p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-basalt">
                  Before you travel · {openTasks} item{openTasks === 1 ? "" : "s"} pending
                </p>
                <p className="text-xs text-muted">
                  Complete your ID check-in and arrival details before 3 January 2027
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTravellerSection("tasks-docs")}
                className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface hover:bg-basalt/90 cursor-pointer"
              >
                Open checklist
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card
              title="Your itinerary"
              subtitle="Connected stay, transfer, and guided experience for Dalhousie (3–5 Jan 2027)"
              className="lg:col-span-7"
            >
              <div className="space-y-3 text-xs">
                {myBookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBooking(b)}
                    className="w-full rounded-[8px] border border-line bg-canvas p-3.5 flex flex-wrap items-center justify-between gap-3 text-left hover:border-mineral cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-semibold text-basalt border border-line">
                          {b.category === "Nestyo"
                            ? "Check in to your stay"
                            : b.category === "Rido"
                            ? "Pathankot transfer"
                            : "Guided mountain experience"}
                        </span>
                        <StatusBadge label={b.fulfilmentStatus} />
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-basalt">
                        {b.productName}
                      </p>
                      <p className="text-muted">
                        {b.supplierName} · {formatShortDate(b.checkIn)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold tabular-nums text-basalt">
                        {inr(b.value)}
                      </p>
                      <p className="text-[11px] text-muted">{b.paymentStatus}</p>
                    </div>
                  </button>
                ))}
              </div>
            </Card>

            <div className="lg:col-span-5 space-y-4">
              <Card
                title="Before you travel"
                subtitle="Complete before 3 Jan 2027"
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

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTravellerSection("payments")}
                  className="rounded-[10px] border border-line bg-surface p-3 text-left text-xs hover:border-mineral cursor-pointer"
                >
                  <p className="font-semibold text-basalt">Payments</p>
                  <p className="text-muted mt-0.5">Receipts & balance</p>
                </button>
                <button
                  type="button"
                  onClick={() => setTravellerSection("messages-support")}
                  className="rounded-[10px] border border-line bg-surface p-3 text-left text-xs hover:border-mineral cursor-pointer"
                >
                  <p className="font-semibold text-basalt">Support</p>
                  <p className="text-muted mt-0.5">Message trip desk</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY TRIPS & BOOKINGS */}
      {state.travellerSection === "trips" && (
        <Card
          title="My Trips & Bookings"
          subtitle="Click any booking to inspect supplier confirmation & arrival instructions"
        >
          <div className="space-y-3 text-xs">
            {myBookings.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBooking(b)}
                className="w-full rounded-[8px] border border-line bg-canvas p-4 flex flex-wrap items-center justify-between gap-3 text-left hover:border-mineral cursor-pointer"
              >
                <div>
                  <p className="font-mono font-semibold text-basalt">
                    {b.reference} · {b.productName}
                  </p>
                  <p className="text-muted">
                    Supplier: {b.supplierName} · {formatShortDate(b.checkIn)} →{" "}
                    {formatShortDate(b.checkOut)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={b.supplierStatus} />
                  <StatusBadge label={b.paymentStatus} />
                  <span className="font-mono font-semibold">{inr(b.value)}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* 3. EXPLORE & PLAN */}
      {state.travellerSection === "explore" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {state.listings.map((lst) => {
              const saved = state.savedListingIds.includes(lst.id);
              return (
                <Card
                  key={lst.id}
                  title={lst.title}
                  subtitle={`${lst.category} · ${lst.destination}`}
                  action={<StatusBadge label={lst.availabilityStatus} />}
                >
                  <div className="space-y-3 text-xs">
                    <p className="font-mono text-base font-semibold text-basalt">
                      {inr(lst.price)}
                    </p>
                    <p className="text-muted">{lst.capacityLabel}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedListing(lst)}
                        className="flex-1 rounded-[8px] border border-line bg-canvas py-1.5 font-medium text-basalt cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSavedListing(lst.id)}
                        className={`flex-1 rounded-[8px] border py-1.5 font-medium cursor-pointer ${
                          saved
                            ? "border-basalt bg-basalt text-surface"
                            : "border-line bg-canvas text-basalt"
                        }`}
                      >
                        {saved ? "Saved ✓" : "Save"}
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card
            title="Plan a New Trip (Sends Demo Enquiry to Girivah Demand Desk)"
            subtitle="Creates a connected lead in HQ Demand Desk"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createDemoLead({
                  customerName: traveller.name,
                  destination: planDestination,
                  checkIn: planDates,
                  checkOut: planDates,
                  travellers: 2,
                  productInterest: `${planDestination} Weekend Plan`,
                  category: "Package",
                  source: "Website",
                  estimatedValue: 16000,
                  priority: "Warm",
                });
              }}
              className="flex flex-wrap items-end gap-3 text-xs"
            >
              <div>
                <label htmlFor="pl-dest" className="block font-medium mb-1">
                  Destination
                </label>
                <input
                  id="pl-dest"
                  value={planDestination}
                  onChange={(e) => setPlanDestination(e.target.value)}
                  className="rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <div>
                <label htmlFor="pl-dt" className="block font-medium mb-1">
                  Target Date
                </label>
                <input
                  id="pl-dt"
                  type="date"
                  value={planDates}
                  onChange={(e) => setPlanDates(e.target.value)}
                  className="rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="rounded-[8px] bg-basalt px-4 py-2 text-surface font-medium cursor-pointer"
              >
                Request Trip Quote (Demo)
              </button>
            </form>
          </Card>
        </div>
      )}

      {/* 4. TASKS & DOCUMENTS */}
      {state.travellerSection === "tasks-docs" && (
        <Card
          title="Tasks & Travel Documents"
          subtitle="ID verification, waivers, and pickup confirmation"
        >
          <div className="divide-y divide-line text-xs">
            {state.travellerTasks.map((t) => (
              <label
                key={t.id}
                className="flex items-center justify-between gap-3 py-3 cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTravellerTask(t.id)}
                    className="h-4 w-4 accent-basalt cursor-pointer"
                  />
                  <span className={t.completed ? "line-through text-muted" : "text-basalt"}>
                    {t.title}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-muted">{t.dueLabel}</span>
              </label>
            ))}
          </div>
        </Card>
      )}

      {/* 5. PAYMENTS & RECEIPTS */}
      {state.travellerSection === "payments" && (
        <Card
          title="Payments & Receipts"
          subtitle="Sample payment breakdown (no live payment gateway)"
        >
          <div className="divide-y divide-line text-xs">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-basalt">
                    {b.reference} · {b.productName}
                  </p>
                  <p className="text-muted">Supplier: {b.supplierName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge label={b.paymentStatus} />
                  <span className="font-mono font-semibold">{inr(b.value)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. MESSAGES & SUPPORT (Persistent in localStorage!) */}
      {state.travellerSection === "messages-support" && (
        <Card
          title="Messages & Trip Support"
          subtitle="Persistent local demo support thread linked to your Dalhousie trip"
        >
          <div className="space-y-3 text-xs">
            <div className="space-y-2 rounded-[8px] border border-line bg-canvas p-3">
              {supportMessages.map((msg) => (
                <div key={msg.id} className="rounded bg-surface p-2.5 border border-line">
                  <div className="flex justify-between text-[11px] text-muted mb-1">
                    <span className="font-semibold text-basalt">{msg.sender}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="text-basalt">{msg.body}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!supportDraft.trim()) return;
                addTravellerSupportMessage(traveller.name, supportDraft);
                setSupportDraft("");
              }}
              className="flex gap-2"
            >
              <input
                value={supportDraft}
                onChange={(e) => setSupportDraft(e.target.value)}
                placeholder="Ask your Girivah trip concierge..."
                className="flex-1 rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
              <button
                type="submit"
                className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
              >
                Send (Demo)
              </button>
            </form>
          </div>
        </Card>
      )}

      {/* 7. SAVED PLACES */}
      {state.travellerSection === "saved" && (
        <Card title="Saved Places & Trip Ideas">
          {savedListings.length === 0 ? (
            <p className="text-xs text-muted">
              No saved places yet. Explore listings to save them.
            </p>
          ) : (
            <div className="divide-y divide-line text-xs">
              {savedListings.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium text-basalt">{l.title}</p>
                    <p className="text-muted">
                      {l.destination} · {inr(l.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSavedListing(l.id)}
                    className="rounded border border-line bg-canvas px-2.5 py-1 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 8. PROFILE & PREFERENCES */}
      {state.travellerSection === "profile" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card
            title="Profile & Preferences"
            subtitle="Sample traveller account details"
          >
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div>
                <dt className="text-muted">Name</dt>
                <dd className="font-medium text-basalt">{traveller.name}</dd>
              </div>
              <div>
                <dt className="text-muted">Home City</dt>
                <dd className="font-medium text-basalt">{traveller.city}</dd>
              </div>
              <div>
                <dt className="text-muted">Sample Phone</dt>
                <dd className="font-mono text-basalt">{traveller.phone}</dd>
              </div>
              <div>
                <dt className="text-muted">Preferred Language</dt>
                <dd className="font-medium text-basalt">English</dd>
              </div>
            </dl>
          </Card>

          <Card
            title="Traveller Referrals & Rewards (Sample)"
            subtitle="Share Girivah trips with friends"
          >
            <div className="space-y-2 text-xs">
              <p className="text-muted">
                Your personal demo referral code:{" "}
                <span className="font-mono font-semibold text-basalt">
                  ANANYA-DAL10
                </span>
              </p>
              <p className="text-muted">
                1 friend referred · 0 pending reward credits (sample).
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Trip Detail Drawer */}
      <Drawer
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={
          selectedBooking
            ? `${selectedBooking.reference} · ${selectedBooking.productName}`
            : "Booking Detail"
        }
        subtitle={selectedBooking?.supplierName}
      >
        {selectedBooking ? (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selectedBooking.fulfilmentStatus} />
              <StatusBadge label={selectedBooking.supplierStatus} />
              <StatusBadge label={selectedBooking.paymentStatus} />
            </div>
            <p className="text-muted">
              Dates: {formatShortDate(selectedBooking.checkIn)} →{" "}
              {formatShortDate(selectedBooking.checkOut)}
            </p>
            <p className="font-mono text-base font-semibold text-basalt">
              Total: {inr(selectedBooking.value)}
            </p>
            <div className="rounded-[8px] border border-line bg-canvas p-3">
              <p className="font-semibold text-basalt">Next Step</p>
              <p className="mt-1 text-muted">{selectedBooking.nextAction}</p>
            </div>
          </div>
        ) : null}
      </Drawer>

      {/* Listing Detail Drawer */}
      <Drawer
        open={Boolean(selectedListing)}
        onClose={() => setSelectedListing(null)}
        title={selectedListing?.title ?? "Listing"}
        subtitle={
          selectedListing
            ? `${selectedListing.category} · ${selectedListing.destination}`
            : undefined
        }
      >
        {selectedListing ? (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selectedListing.availabilityStatus} />
            <p className="font-mono text-lg font-semibold text-basalt">
              {inr(selectedListing.price)}
            </p>
            <div>
              <p className="font-semibold text-basalt mb-1.5">Inclusions</p>
              <ul className="space-y-1 text-muted">
                {selectedListing.inclusions.map((inc) => (
                  <li key={inc}>• {inc}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                createDemoLead({
                  customerName: traveller.name,
                  destination: selectedListing.destination,
                  checkIn: "2027-02-01",
                  checkOut: "2027-02-03",
                  travellers: 2,
                  productInterest: selectedListing.title,
                  category:
                    selectedListing.category === "Stay"
                      ? "Nestyo"
                      : selectedListing.category === "Trek"
                      ? "Trailo"
                      : "Package",
                  source: "Website",
                  estimatedValue: selectedListing.price,
                  priority: "Hot",
                });
                setSelectedListing(null);
              }}
              className="w-full rounded-[8px] bg-basalt py-2 text-surface font-medium cursor-pointer"
            >
              Request Booking (Demo)
            </button>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
