"use client";

import React, { useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  bookDepartureSeat,
  createDemoDeparture,
  updateDepartureReadiness,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { Departure } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

type TrailoTab = "departures" | "experiences" | "operations" | "reports";

export function TrailoWorkspaceView() {
  const state = useCommandCentre();
  const [tab, setTab] = useState<TrailoTab>("departures");
  const [selected, setSelected] = useState<Departure | null>(null);
  const [guestInput, setGuestInput] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("Dalhousie");
  const [startDate, setStartDate] = useState("2027-01-20");
  const [endDate, setEndDate] = useState("2027-01-21");
  const [capacity, setCapacity] = useState(10);
  const [price, setPrice] = useState(2500);
  const [guideName, setGuideName] = useState("Nitin Katoch");

  const totalSeats = state.departures.reduce((s, d) => s + d.capacity, 0);
  const bookedSeats = state.departures.reduce((s, d) => s + d.seatsBooked, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Trailo · Experiences & Trek Operating System"
        subtitle="Departures, seat inventory, guest manifests, guide readiness, waivers, and conversion reports"
        actions={
          <div className="flex items-center gap-2">
            <DemoTag label="SAMPLE" />
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface cursor-pointer"
            >
              <CcIcon name="plus" className="w-3.5 h-3.5" />
              <span>New departure</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Upcoming departures" value={String(state.departures.length)} />
        <KpiCard label="Seats booked" value={`${bookedSeats}/${totalSeats}`} />
        <KpiCard label="Active operators" value="1" sub="Pir Panjal Trails" />
        <KpiCard
          label="Trailo bookings"
          value={String(state.bookings.filter((b) => b.category === "Trailo").length)}
        />
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        {(
          [
            { id: "departures", label: "Departures & Manifests" },
            { id: "experiences", label: "Experiences & Trips" },
            { id: "operations", label: "Guides, Waivers & Readiness" },
            { id: "reports", label: "Reports" },
          ] as { id: TrailoTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-[8px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              tab === t.id
                ? "bg-basalt text-surface"
                : "bg-surface border border-line text-muted hover:text-basalt"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "departures" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {state.departures.map((dep) => {
            const liveDep = state.departures.find((x) => x.id === dep.id) ?? dep;
            const seatsLeft = liveDep.capacity - liveDep.seatsBooked;
            return (
              <Card
                key={liveDep.id}
                title={liveDep.experienceTitle}
                subtitle={`${liveDep.destination} · ${liveDep.operatorName}`}
                action={<StatusBadge label={liveDep.readinessStatus} />}
              >
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-3 gap-2 rounded-[8px] border border-line bg-canvas p-3">
                    <div>
                      <p className="text-muted">Dates</p>
                      <p className="font-mono font-medium text-basalt">
                        {formatShortDate(liveDep.startDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted">Seats</p>
                      <p className="font-mono font-semibold text-basalt">
                        {liveDep.seatsBooked}/{liveDep.capacity} ({seatsLeft} left)
                      </p>
                    </div>
                    <div>
                      <p className="text-muted">Price</p>
                      <p className="font-mono font-semibold text-basalt">
                        {inr(liveDep.price)}
                      </p>
                    </div>
                  </div>
                  <p className="text-muted">
                    Guide: <span className="text-basalt">{liveDep.guideName}</span> · Meeting:{" "}
                    <span className="text-basalt">{liveDep.meetingPoint}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelected(liveDep)}
                    className="rounded-[8px] border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                  >
                    Open manifest & readiness
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "experiences" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {state.departures.map((d) => (
            <Card
              key={d.id}
              title={d.experienceTitle}
              subtitle={`${d.destination} · ${d.operatorName}`}
              action={<span className="font-mono text-xs font-semibold">{inr(d.price)}</span>}
            >
              <p className="text-xs text-muted">
                Meeting point: {d.meetingPoint} · Transport coordination:{" "}
                {d.transportRequired ? "Linked to Rido" : "Self-arrival"}
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === "operations" && (
        <Card title="Departure Readiness, Guides & Waivers">
          <div className="divide-y divide-line text-xs">
            {state.departures.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-basalt">{d.experienceTitle}</p>
                  <p className="text-muted">
                    Guide: {d.guideName} · {d.seatsBooked} guests on manifest
                  </p>
                </div>
                <select
                  aria-label={`Readiness for ${d.experienceTitle}`}
                  value={d.readinessStatus}
                  onChange={(e) =>
                    updateDepartureReadiness(
                      d.id,
                      e.target.value as Departure["readinessStatus"]
                    )
                  }
                  className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-xs"
                >
                  <option value="Ready">Ready</option>
                  <option value="Guide Pending">Guide Pending</option>
                  <option value="Waivers Pending">Waivers Pending</option>
                </select>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "reports" && (
        <Card title="Departure Seat Utilization (Sample)">
          <div className="space-y-2 text-xs">
            {state.departures.map((d) => (
              <div key={d.id} className="flex justify-between py-1.5 border-b border-line last:border-0">
                <span>{d.experienceTitle}</span>
                <span className="font-mono font-semibold">
                  {Math.round((d.seatsBooked / Math.max(1, d.capacity)) * 100)}% filled ({d.seatsBooked}/{d.capacity})
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.experienceTitle ?? "Departure"}
        subtitle={selected ? `Guide: ${selected.guideName}` : undefined}
      >
        {selected ? (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selected.readinessStatus} />
            <div>
              <p className="font-semibold text-basalt mb-2">Guest Manifest</p>
              <ul className="space-y-1.5 rounded-[8px] border border-line bg-canvas p-3">
                {(
                  state.departures.find((d) => d.id === selected.id)
                    ?.guestNames ?? selected.guestNames
                ).map((g, i) => (
                  <li key={i} className="text-basalt">
                    • {g}
                  </li>
                ))}
              </ul>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!guestInput.trim()) return;
                bookDepartureSeat(selected.id, guestInput);
                setGuestInput("");
              }}
              className="space-y-2 border-t border-line pt-3"
            >
              <label htmlFor="add-seat" className="block font-semibold text-basalt">
                Add Demo Guest to Departure
              </label>
              <div className="flex gap-2">
                <input
                  id="add-seat"
                  value={guestInput}
                  onChange={(e) => setGuestInput(e.target.value)}
                  placeholder="Guest name"
                  className="flex-1 rounded-[8px] border border-line bg-canvas px-3 py-2"
                />
                <button
                  type="submit"
                  className="rounded-[8px] bg-basalt px-3.5 py-2 text-surface cursor-pointer"
                >
                  Book Seat
                </button>
              </div>
            </form>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new departure"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            createDemoDeparture({
              experienceTitle: title,
              destination,
              startDate,
              endDate,
              capacity,
              price,
              guideName,
              meetingPoint: `${destination} Base`,
            });
            setTitle("");
            setCreateOpen(false);
          }}
          className="space-y-3 text-xs"
        >
          <div>
            <label htmlFor="dep-ttl" className="block font-medium mb-1">
              Experience Title *
            </label>
            <input
              id="dep-ttl"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Khajjiar Ridge Sunset Walk"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dep-ds" className="block font-medium mb-1">
                Destination
              </label>
              <input
                id="dep-ds"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
            <div>
              <label htmlFor="dep-gd" className="block font-medium mb-1">
                Guide
              </label>
              <input
                id="dep-gd"
                value={guideName}
                onChange={(e) => setGuideName(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dep-st" className="block font-medium mb-1">
                Start Date
              </label>
              <input
                id="dep-st"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="dep-en" className="block font-medium mb-1">
                End Date
              </label>
              <input
                id="dep-en"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dep-cp" className="block font-medium mb-1">
                Seat Capacity
              </label>
              <input
                id="dep-cp"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="dep-pr" className="block font-medium mb-1">
                Price (INR)
              </label>
              <input
                id="dep-pr"
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
            >
              Create Departure
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
