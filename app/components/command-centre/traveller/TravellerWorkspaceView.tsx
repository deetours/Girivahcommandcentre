"use client";

import React, { useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  pushToast,
  setTravellerSection,
  toggleSavedListing,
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

  const [supportDraft, setSupportDraft] = useState("");
  const [supportLog, setSupportLog] = useState([
    {
      sender: "Girivah Trip Concierge",
      body: "Your stay at Off The Trail and Dainkund walk are confirmed. Please share your Pathankot train arrival time.",
      time: "10:15 AM",
    },
  ]);

  const savedListings = state.listings.filter((l) =>
    state.savedListingIds.includes(l.id)
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Your upcoming trip · Dalhousie (3–5 Jan 2027)"
        subtitle={`Welcome, ${traveller.name} · Sample traveller journey (scoped to your bookings only)`}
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
                      {b.supplierName} · {formatShortDate(b.checkIn)}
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
            title="Next Actions Before Arrival"
            subtitle="Complete before 3 Jan 2027"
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
      )}

      {/* 2. MY TRIPS & BOOKINGS */}
      {state.travellerSection === "trips" && (
        <Card
          title="My Trips & Bookings"
          subtitle="Supplier confirmation and payment status shown separately"
        >
          <div className="space-y-3 text-xs">
            {myBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-[8px] border border-line bg-canvas p-4 flex flex-wrap items-center justify-between gap-3"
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
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 3. EXPLORE & PLAN */}
      {state.travellerSection === "explore" && (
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
                  <button
                    type="button"
                    onClick={() => toggleSavedListing(lst.id)}
                    className={`w-full rounded-[8px] border py-1.5 font-medium cursor-pointer ${
                      saved
                        ? "border-basalt bg-basalt text-surface"
                        : "border-line bg-canvas text-basalt"
                    }`}
                  >
                    {saved ? "Saved ✓" : "Save Place"}
                  </button>
                </div>
              </Card>
            );
          })}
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

      {/* 6. MESSAGES & SUPPORT */}
      {state.travellerSection === "messages-support" && (
        <Card
          title="Messages & Trip Support"
          subtitle="Local demo support conversation linked to your Dalhousie trip"
        >
          <div className="space-y-3 text-xs">
            <div className="space-y-2 rounded-[8px] border border-line bg-canvas p-3">
              {supportLog.map((msg, i) => (
                <div key={i} className="rounded bg-surface p-2.5 border border-line">
                  <div className="flex justify-between text-[11px] text-muted mb-1">
                    <span className="font-semibold text-basalt">{msg.sender}</span>
                    <span>{msg.time}</span>
                  </div>
                  <p className="text-basalt">{msg.body}</p>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!supportDraft.trim()) return;
                setSupportLog((prev) => [
                  ...prev,
                  { sender: traveller.name, body: supportDraft.trim(), time: "Just now (Sim)" },
                ]);
                setSupportDraft("");
                pushToast("Support message recorded locally.", "info");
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
        <Card
          title="Profile & Preferences"
          subtitle="Sample traveller account details"
        >
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs max-w-xl">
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
      )}
    </div>
  );
}
