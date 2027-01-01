"use client";

import React, { useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  bookDepartureSeat,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { Departure } from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { Drawer } from "../ui/Drawer";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";

export function TrailoWorkspaceView() {
  const state = useCommandCentre();
  const [selected, setSelected] = useState<Departure | null>(null);
  const [guestInput, setGuestInput] = useState("");

  const totalSeats = state.departures.reduce((s, d) => s + d.capacity, 0);
  const bookedSeats = state.departures.reduce((s, d) => s + d.seatsBooked, 0);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Trailo · Experiences & Trek Departures"
        subtitle="Departures, seat inventory, guide assignments, waivers, and guest manifests"
        actions={<DemoTag label="SAMPLE" />}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Upcoming departures" value={String(state.departures.length)} />
        <KpiCard
          label="Seats booked"
          value={`${bookedSeats}/${totalSeats}`}
        />
        <KpiCard label="Active operators" value="1" sub="Pir Panjal Trails" />
        <KpiCard
          label="Trailo bookings"
          value={String(state.bookings.filter((b) => b.category === "Trailo").length)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {state.departures.map((dep) => {
          const liveDep =
            state.departures.find((x) => x.id === dep.id) ?? dep;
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
                  Open guest manifest & seats
                </button>
              </div>
            </Card>
          );
        })}
      </div>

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
    </div>
  );
}
