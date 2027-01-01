"use client";

import React, { useMemo, useState } from "react";
import { getRoomDateStatus } from "@/app/lib/command-centre/availability";
import {
  addDaysFromDemoBase,
  formatShortDate,
  inr,
} from "@/app/lib/command-centre/format";
import {
  addBlockedDate,
  pushToast,
  removeBlockedDate,
  updateBooking,
  updateGuestRequestStatus,
  updateHousekeepingStatus,
  upsertRoomType,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type {
  GuestServiceRequest,
  HousekeepingUnit,
  RoomType,
} from "@/app/lib/command-centre/types";
import { DemoTag, StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { Card, KpiCard, SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

type NestyoTab =
  | "overview"
  | "rooms"
  | "availability"
  | "front-desk"
  | "channels"
  | "agent"
  | "revenue";

export function NestyoWorkspaceView() {
  const state = useCommandCentre();
  const [tab, setTab] = useState<NestyoTab>("overview");
  const [cmSubTab, setCmSubTab] = useState<"connections" | "mapping" | "sync">("connections");
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomType | null>(null);

  const [rmName, setRmName] = useState("");
  const [rmCode, setRmCode] = useState("");
  const [rmRate, setRmRate] = useState(4500);
  const [rmCap, setRmCap] = useState(2);
  const [rmMeal, setRmMeal] = useState("Breakfast Included");

  const [blockOpen, setBlockOpen] = useState(false);
  const [blockRoomId, setBlockRoomId] = useState(state.rooms[0]?.id ?? "");
  const [blockStart, setBlockStart] = useState("2027-01-06");
  const [blockEnd, setBlockEnd] = useState("2027-01-08");
  const [blockReason, setBlockReason] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);

  const [agentDraft, setAgentDraft] = useState(
    "Hi Elena, Upper Bakrota Road is clear right now, though light snow is forecast next week. Our partner can arrange a hill-ready SUV from Pathankot if needed."
  );
  const [agentApproved, setAgentApproved] = useState(false);
  const [folioExtras, setFolioExtras] = useState<
    Record<string, Array<{ label: string; amount: number }>>
  >({});

  function addFolioExtra(bookingId: string, label: string, amount: number) {
    setFolioExtras((prev) => ({
      ...prev,
      [bookingId]: [...(prev[bookingId] ?? []), { label, amount }],
    }));
    pushToast(`Added ${label} (${inr(amount)}) to guest folio.`, "info");
  }

  const days = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDaysFromDemoBase(i)),
    []
  );

  const activeProp = state.properties[0];
  const nestyoBookings = state.bookings.filter((b) => b.category === "Nestyo");

  function openRoomEditor(r?: RoomType) {
    if (r) {
      setEditingRoom(r);
      setRmName(r.name);
      setRmCode(r.code);
      setRmRate(r.baseRate);
      setRmCap(r.capacity);
      setRmMeal(r.mealPlan);
    } else {
      setEditingRoom(null);
      setRmName("");
      setRmCode("");
      setRmRate(4500);
      setRmCap(2);
      setRmMeal("Breakfast Included");
    }
    setRoomModalOpen(true);
  }

  function handleSaveRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!rmName.trim()) return;
    upsertRoomType({
      id: editingRoom?.id ?? `rm-${Date.now().toString(36)}`,
      propertyId: activeProp?.id ?? "prop-ott",
      name: rmName.trim(),
      code: rmCode.trim() || "NEW-RM",
      physicalRooms: editingRoom?.physicalRooms ?? 1,
      capacity: rmCap,
      baseRate: rmRate,
      mealPlan: rmMeal,
      status: editingRoom?.status ?? "Active",
      channelMapping: editingRoom?.channelMapping ?? ["Direct Website"],
    });
    setRoomModalOpen(false);
  }

  function handleBlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBlockError(null);
    const res = addBlockedDate({
      propertyId: activeProp?.id ?? "prop-ott",
      roomId: blockRoomId,
      startDate: blockStart,
      endDate: blockEnd,
      reason: blockReason || "Manual block",
    });
    if (!res.ok) {
      setBlockError(res.error ?? "Conflict with existing booking.");
      return;
    }
    setBlockOpen(false);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Nestyo · Hospitality Operating System"
        subtitle="Properties, rooms & rates, front desk, housekeeping, guest requests, simulated channel manager, and OTA agent"
        actions={<DemoTag label="SIMULATED OTA" />}
      />

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-line pb-3">
        {(
          [
            { id: "overview", label: "Overview & Properties" },
            { id: "rooms", label: "Rooms & Rate Plans" },
            { id: "availability", label: "Availability Calendar" },
            { id: "front-desk", label: "Front Desk & Housekeeping" },
            { id: "channels", label: "Channel Manager" },
            { id: "agent", label: "OTA Revenue Agent" },
            { id: "revenue", label: "Revenue & Reviews" },
          ] as { id: NestyoTab; label: string }[]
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

      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard label="Active properties" value={String(state.properties.length)} />
            <KpiCard label="Room types" value={String(state.rooms.length)} />
            <KpiCard label="Stay bookings" value={String(nestyoBookings.length)} />
            <KpiCard
              label="Stay GBV (sample)"
              value={inr(nestyoBookings.reduce((s, b) => s + b.value, 0))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {state.properties.map((prop) => (
              <Card
                key={prop.id}
                title={prop.name}
                subtitle={prop.location}
                action={<StatusBadge label="Active" />}
              >
                <div className="space-y-2 text-xs text-muted">
                  <p>
                    Check-in: <span className="text-basalt">{prop.checkInTime}</span> · Check-out:{" "}
                    <span className="text-basalt">{prop.checkOutTime}</span>
                  </p>
                  <p>{prop.policies}</p>
                  <p>Parking: {prop.parking}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {prop.amenities.map((am) => (
                      <span
                        key={am}
                        className="rounded border border-line bg-canvas px-2 py-0.5 text-[11px] text-basalt"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "rooms" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted">
              Flexible room identifiers, rate plans, and channel mapping.
            </p>
            <button
              type="button"
              onClick={() => openRoomEditor()}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface cursor-pointer"
            >
              <CcIcon name="plus" className="w-3.5 h-3.5" />
              <span>Add room type</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {state.rooms.map((rm) => (
              <Card
                key={rm.id}
                title={rm.name}
                subtitle={`Code: ${rm.code} · Cap: ${rm.capacity} guests`}
                action={<StatusBadge label={rm.status} />}
              >
                <div className="space-y-3 text-xs">
                  <p className="font-mono text-lg font-semibold text-basalt">
                    {inr(rm.baseRate)}
                    <span className="text-xs font-normal text-muted"> / night (Standard)</span>
                  </p>
                  <p className="text-muted">
                    Weekend rate: {inr(Math.round(rm.baseRate * 1.15))} · Meal: {rm.mealPlan}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {rm.channelMapping.map((ch) => (
                      <span
                        key={ch}
                        className="rounded border border-line bg-canvas px-2 py-0.5 text-[10px]"
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openRoomEditor(rm)}
                    className="w-full rounded-[8px] border border-line bg-canvas py-1.5 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                  >
                    Edit room & rates
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "availability" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted">
              14-day grid starting 1 Jan 2027 · Enforces half-open [checkIn, checkOut) overlap check.
            </p>
            <button
              type="button"
              onClick={() => {
                setBlockError(null);
                setBlockOpen(true);
              }}
              className="rounded-[8px] bg-basalt px-3 py-1.5 text-xs font-medium text-surface cursor-pointer"
            >
              Block dates
            </button>
          </div>

          <div className="overflow-x-auto rounded-[10px] border border-line bg-surface">
            <table className="w-full min-w-[820px] border-collapse text-xs">
              <thead>
                <tr className="border-b border-line bg-canvas">
                  <th className="px-3 py-2.5 text-left font-semibold text-basalt">
                    Room Type
                  </th>
                  {days.map((d) => (
                    <th
                      key={d}
                      className="px-1.5 py-2.5 text-center font-mono text-[10px] text-muted"
                    >
                      {formatShortDate(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.rooms.map((rm) => (
                  <tr key={rm.id}>
                    <td className="px-3 py-3 font-medium text-basalt border-r border-line">
                      {rm.name}
                    </td>
                    {days.map((d) => {
                      const st = getRoomDateStatus({
                        propertyId: rm.propertyId,
                        roomId: rm.id,
                        date: d,
                        bookings: state.bookings,
                        blockedDates: state.blockedDates,
                      });
                      const cellCls =
                        st.status === "occupied"
                          ? "bg-basalt text-surface"
                          : st.status === "blocked"
                          ? "bg-oxidised-soft text-oxidised border border-oxidised/30"
                          : "bg-ok-soft/60 text-ok";
                      return (
                        <td key={d} className="p-1 text-center">
                          <span
                            title={st.label}
                            className={`block rounded px-1 py-1.5 text-[10px] font-medium truncate ${cellCls}`}
                          >
                            {st.status === "occupied"
                              ? st.label.split(" ")[0]
                              : st.status === "blocked"
                              ? "Block"
                              : "Open"}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {state.blockedDates.length > 0 ? (
            <Card title="Active Date Blocks">
              <div className="divide-y divide-line text-xs">
                {state.blockedDates.map((blk) => (
                  <div
                    key={blk.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <span className="font-mono font-semibold text-basalt">
                        {blk.startDate} → {blk.endDate}
                      </span>
                      <span className="ml-2 text-muted">{blk.reason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(blk.id)}
                      className="rounded border border-line px-2.5 py-1 text-[11px] hover:bg-canvas cursor-pointer"
                    >
                      Remove block
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      )}

      {tab === "front-desk" && (
        <div className="space-y-5">
          {/* P6C: Front Desk Check-In / Checkout & Guest Folios */}
          <Card
            title="Front Desk & Guest Folios"
            subtitle="Check-in, checkout, extra room/meal charges, and folio balance verification"
          >
            <div className="divide-y divide-line text-xs">
              {nestyoBookings.map((b) => {
                const extras = folioExtras[b.id] ?? [];
                const extrasTotal = extras.reduce((s, e) => s + e.amount, 0);
                const folioTotal = b.value + extrasTotal;
                const paidAmount =
                  b.paymentStatus === "Paid in Full"
                    ? folioTotal
                    : b.paymentStatus === "Deposit Paid"
                    ? Math.round(b.value * 0.4)
                    : 0;
                const balanceDue = Math.max(0, folioTotal - paidAmount);

                return (
                  <div
                    key={b.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-basalt">
                          {b.reference}
                        </span>
                        <span className="font-medium text-basalt">
                          {b.customerName}
                        </span>
                        <StatusBadge label={b.fulfilmentStatus} />
                        <StatusBadge label={b.paymentStatus} />
                      </div>
                      <p className="text-muted mt-1">
                        {b.productName} · {formatShortDate(b.checkIn)} →{" "}
                        {formatShortDate(b.checkOut)}
                      </p>
                      <p className="text-muted mt-0.5 tabular-nums">
                        Room: {inr(b.value)}
                        {extrasTotal > 0 ? ` + Extras: ${inr(extrasTotal)}` : ""} ·
                        Total Folio:{" "}
                        <strong className="text-basalt">{inr(folioTotal)}</strong> ·
                        Balance Due:{" "}
                        <strong
                          className={
                            balanceDue > 0 ? "text-warn" : "text-ok"
                          }
                        >
                          {inr(balanceDue)}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          addFolioExtra(b.id, "Fireplace & Heater", 850)
                        }
                        className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-basalt hover:bg-line/50 cursor-pointer"
                      >
                        + ₹850 Heater
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addFolioExtra(b.id, "Dinner & Breakfast", 1200)
                        }
                        className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-basalt hover:bg-line/50 cursor-pointer"
                      >
                        + ₹1,200 Meals
                      </button>
                      {b.fulfilmentStatus !== "In progress" &&
                      b.fulfilmentStatus !== "Completed" ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateBooking(b.id, {
                              fulfilmentStatus: "In progress",
                              nextAction: "Guest checked in",
                            });
                            pushToast(`${b.customerName} checked in.`, "success");
                          }}
                          className="rounded-[6px] bg-basalt px-2.5 py-1 text-[11px] font-medium text-surface cursor-pointer"
                        >
                          Check In
                        </button>
                      ) : b.fulfilmentStatus === "In progress" ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateBooking(b.id, {
                              fulfilmentStatus: "Completed",
                              nextAction: "Checked out",
                            });
                            pushToast(`${b.customerName} checked out.`, "success");
                          }}
                          className="rounded-[6px] bg-ok px-2.5 py-1 text-[11px] font-medium text-white cursor-pointer"
                        >
                          Check Out
                        </button>
                      ) : null}
                      {balanceDue > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            updateBooking(b.id, {
                              paymentStatus: "Paid in Full",
                            });
                            pushToast(
                              `Folio ${b.reference} marked Paid in Full.`,
                              "success"
                            );
                          }}
                          className="rounded-[6px] border border-ok/40 bg-ok-soft px-2.5 py-1 text-[11px] font-medium text-ok cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card
            title="Housekeeping Board"
            subtitle="Clean, Dirty, Inspected, and Maintenance states"
          >
            <div className="divide-y divide-line text-xs">
              {(state.housekeeping ?? []).map((unit) => (
                <div
                  key={unit.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium text-basalt">{unit.roomNumber}</p>
                    <p className="text-[11px] text-muted">
                      {unit.roomTypeName} · Staff: {unit.assignedTo}
                    </p>
                  </div>
                  <select
                    aria-label={`Housekeeping status for ${unit.roomNumber}`}
                    value={unit.status}
                    onChange={(e) =>
                      updateHousekeepingStatus(
                        unit.id,
                        e.target.value as HousekeepingUnit["status"]
                      )
                    }
                    className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-xs"
                  >
                    <option value="Clean">Clean</option>
                    <option value="Dirty">Dirty</option>
                    <option value="Inspected">Inspected</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Guest Service Requests"
            subtitle="Pre-arrival and in-stay requests"
          >
            <div className="divide-y divide-line text-xs">
              {(state.guestRequests ?? []).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-basalt">
                        {req.guestName} ({req.roomNumber})
                      </span>
                      <StatusBadge label={req.urgency} />
                    </div>
                    <p className="text-muted mt-0.5">{req.requestType}</p>
                  </div>
                  <select
                    aria-label={`Request status for ${req.guestName}`}
                    value={req.status}
                    onChange={(e) =>
                      updateGuestRequestStatus(
                        req.id,
                        e.target.value as GuestServiceRequest["status"]
                      )
                    }
                    className="rounded-[6px] border border-line bg-canvas px-2.5 py-1 text-xs"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              ))}
            </div>
          </Card>
          </div>
        </div>
      )}

      {tab === "channels" && (
        <div className="space-y-4">
          <div className="rounded-[8px] border border-warn/30 bg-warn-soft px-4 py-3 text-xs text-warn">
            <strong>Simulated Channel Manager:</strong> Live Airbnb & Booking.com connectivity requires approved partner agreements and channel manager credentials (planned).
          </div>

          <div className="flex gap-2">
            {(
              [
                { id: "connections", label: "Connected Channels" },
                { id: "mapping", label: "Room & Rate Mapping" },
                { id: "sync", label: "Sync History & Errors" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setCmSubTab(st.id)}
                className={`rounded-[6px] border px-3 py-1 text-xs font-medium cursor-pointer ${
                  cmSubTab === st.id
                    ? "border-basalt bg-basalt text-surface"
                    : "border-line bg-surface text-muted"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {cmSubTab === "connections" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {state.channels.map((ch) => (
                <Card
                  key={ch.id}
                  title={ch.channel}
                  subtitle={ch.propertyMapping}
                  action={<StatusBadge label={ch.connectionState} />}
                >
                  <div className="space-y-1.5 text-xs text-muted">
                    <p>Rooms: {ch.roomMapping}</p>
                    <p>Rates: {ch.ratePlanMapping}</p>
                    <p>Last sync: {ch.lastSuccessfulSync}</p>
                    {ch.errorNote ? (
                      <p className="text-oxidised font-medium">{ch.errorNote}</p>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {cmSubTab === "mapping" && (
            <Card title="Room & Rate Plan Mapping (Simulated)">
              <div className="divide-y divide-line text-xs">
                {state.rooms.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <span className="font-medium text-basalt">
                      {r.name} ({r.code})
                    </span>
                    <span className="text-muted">
                      Mapped to: {r.channelMapping.join(", ")} · {inr(r.baseRate)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {cmSubTab === "sync" && (
            <Card title="Sync Events & Reconciliation Queue">
              <div className="space-y-2 text-xs">
                <div className="rounded-[8px] border border-oxidised/30 bg-oxidised-soft p-3 text-oxidised">
                  <strong>Booking.com · Sync Delayed:</strong> 2 rate-plan updates pending partner connectivity approval.
                </div>
                <div className="rounded-[8px] border border-line bg-canvas p-3 text-muted">
                  <strong>Airbnb (Demo):</strong> Simulated reservation #8841 synced at 11:30.
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "agent" && (
        <Card
          title="Airbnb & Booking.com Messaging Agent (Simulated Approval)"
          subtitle="Property knowledge -> Draft reply -> Human review (no real external messages sent)"
          action={
            <StatusBadge
              label={agentApproved ? "Approved Locally" : "Approval Required"}
            />
          }
        >
          <div className="space-y-3 text-xs">
            <div className="rounded-[8px] border border-line bg-canvas p-3">
              <p className="font-semibold text-basalt">
                Inbound (Airbnb · Elena Rostova)
              </p>
              <p className="mt-1 text-muted">
                “Hi, will we need snow chains to reach Upper Bakrota Road next week?”
              </p>
            </div>
            <div>
              <label
                htmlFor="agent-draft-box"
                className="block font-semibold text-basalt mb-1"
              >
                Suggested Agent Reply (Edit before approving)
              </label>
              <textarea
                id="agent-draft-box"
                rows={3}
                value={agentDraft}
                onChange={(e) => setAgentDraft(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas p-3 text-xs text-basalt"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setAgentApproved(true);
                pushToast(
                  "Draft approved in local demo log (no external OTA message sent).",
                  "info"
                );
              }}
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
            >
              Approve Demo Reply
            </button>
          </div>
        </Card>
      )}

      {tab === "revenue" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card title="Channel Revenue Breakdown (Sample)">
            <div className="divide-y divide-line text-xs">
              {["Instagram", "Booking.com", "Airbnb", "Website"].map((src) => {
                const total = nestyoBookings
                  .filter((b) => b.source === src)
                  .reduce((s, b) => s + b.value, 0);
                return (
                  <div key={src} className="flex justify-between py-2.5">
                    <span className="text-basalt">{src}</span>
                    <span className="font-mono font-semibold">{inr(total)}</span>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card title="Guest Reviews (Sample)">
            <div className="rounded-[8px] border border-line bg-canvas p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-basalt">Kabir Singhania</span>
                <span className="font-mono text-ok">5.0 ★ · SAMPLE</span>
              </div>
              <p className="text-muted">
                “Warm hospitality, quiet timber rooms, and seamless Pathankot pickup.”
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Room Modal */}
      <Modal
        open={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
        title={editingRoom ? `Edit ${editingRoom.name}` : "Add room type"}
      >
        <form onSubmit={handleSaveRoom} className="space-y-3 text-xs">
          <div>
            <label htmlFor="rm-nm" className="block font-medium mb-1">
              Room Name *
            </label>
            <input
              id="rm-nm"
              required
              value={rmName}
              onChange={(e) => setRmName(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="rm-cd" className="block font-medium mb-1">
                Code
              </label>
              <input
                id="rm-cd"
                value={rmCode}
                onChange={(e) => setRmCode(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="rm-rt" className="block font-medium mb-1">
                Rate (INR)
              </label>
              <input
                id="rm-rt"
                type="number"
                value={rmRate}
                onChange={(e) => setRmRate(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="rm-cp" className="block font-medium mb-1">
                Capacity
              </label>
              <input
                id="rm-cp"
                type="number"
                value={rmCap}
                onChange={(e) => setRmCap(Number(e.target.value))}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRoomModalOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
            >
              Save Room
            </button>
          </div>
        </form>
      </Modal>

      {/* Block Modal */}
      <Modal
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        title="Block room dates"
      >
        <form onSubmit={handleBlockSubmit} className="space-y-3 text-xs">
          {blockError ? (
            <p role="alert" className="rounded-[8px] bg-oxidised-soft p-3 text-oxidised">
              {blockError}
            </p>
          ) : null}
          <div>
            <label htmlFor="bl-rm" className="block font-medium mb-1">
              Room
            </label>
            <select
              id="bl-rm"
              value={blockRoomId}
              onChange={(e) => setBlockRoomId(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            >
              {state.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="bl-st" className="block font-medium mb-1">
                Start Date
              </label>
              <input
                id="bl-st"
                type="date"
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="bl-en" className="block font-medium mb-1">
                End Date
              </label>
              <input
                id="bl-en"
                type="date"
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
          </div>
          <div>
            <label htmlFor="bl-rs" className="block font-medium mb-1">
              Reason
            </label>
            <input
              id="bl-rs"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Maintenance / Owner hold"
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setBlockOpen(false)}
              className="rounded-[8px] border border-line px-3.5 py-2 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-[8px] bg-basalt px-4 py-2 text-surface cursor-pointer"
            >
              Block Dates
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
