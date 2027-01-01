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
  createDemoBooking,
  pushToast,
  removeBlockedDate,
  upsertRoomType,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import { DemoTag, StatusBadge } from "../ui/Badge";

export function UnifiedCalendarView() {
  const state = useCommandCentre();
  const days = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDaysFromDemoBase(i)),
    []
  );

  const [selectedCell, setSelectedCell] = useState<{
    roomId: string;
    date: string;
  }>({
    roomId: state.rooms[0]?.id ?? "",
    date: days[2] ?? "2027-01-03",
  });

  const [rateDraft, setRateDraft] = useState<number | null>(null);
  const [blockReason, setBlockReason] = useState("Owner hold / maintenance");
  const [guestName, setGuestName] = useState("");
  const [bookingError, setBookingError] = useState<string | null>(null);

  const selectedRoom =
    state.rooms.find((r) => r.id === selectedCell.roomId) ?? state.rooms[0];

  const cellStatus = selectedRoom
    ? getRoomDateStatus({
        propertyId: selectedRoom.propertyId,
        roomId: selectedRoom.id,
        date: selectedCell.date,
        bookings: state.bookings,
        blockedDates: state.blockedDates,
      })
    : { status: "available" as const, label: "Available" };

  const activeBooking =
    selectedRoom && cellStatus.status === "occupied"
      ? state.bookings.find(
          (b) =>
            b.propertyId === selectedRoom.propertyId &&
            b.roomId === selectedRoom.id &&
            b.fulfilmentStatus !== "Cancelled" &&
            b.checkIn <= selectedCell.date &&
            selectedCell.date < b.checkOut
        )
      : undefined;

  const activeBlock =
    selectedRoom && cellStatus.status === "blocked"
      ? state.blockedDates.find(
          (blk) =>
            blk.propertyId === selectedRoom.propertyId &&
            blk.roomId === selectedRoom.id &&
            blk.startDate <= selectedCell.date &&
            selectedCell.date < blk.endDate
        )
      : undefined;

  function handleSelectCell(roomId: string, date: string) {
    const rm = state.rooms.find((r) => r.id === roomId);
    setSelectedCell({ roomId, date });
    setRateDraft(rm?.baseRate ?? null);
    setBookingError(null);
  }

  function handleSaveRate() {
    if (!selectedRoom || rateDraft === null || rateDraft < 500) return;
    upsertRoomType({ ...selectedRoom, baseRate: rateDraft });
  }

  function handleBlockDay() {
    if (!selectedRoom) return;
    const nextDay = addDaysFromDemoBase(
      days.indexOf(selectedCell.date) + 1 >= 0
        ? days.indexOf(selectedCell.date) + 1
        : 1
    );
    const res = addBlockedDate({
      propertyId: selectedRoom.propertyId,
      roomId: selectedRoom.id,
      startDate: selectedCell.date,
      endDate: nextDay > selectedCell.date ? nextDay : "2027-01-15",
      reason: blockReason || "Manual block",
    });
    if (!res.ok) {
      pushToast(res.error ?? "Cannot block occupied dates.", "error");
    }
  }

  function handleQuickReserve(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoom || !guestName.trim()) return;
    setBookingError(null);
    const idx = days.indexOf(selectedCell.date);
    const nextDay =
      idx >= 0 && idx + 1 < days.length ? days[idx + 1] : "2027-01-15";

    const res = createDemoBooking({
      customerName: guestName,
      partnerId: "pt-offthetrail",
      productName: `${selectedRoom.name} (1 night)`,
      category: "Nestyo",
      roomId: selectedRoom.id,
      propertyId: selectedRoom.propertyId,
      checkIn: selectedCell.date,
      checkOut: nextDay,
      value: selectedRoom.baseRate,
      source: "Manual / Phone",
    });
    if (!res.ok) {
      setBookingError(res.error ?? "Conflict detected.");
      return;
    }
    setGuestName("");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-basalt">
            Unified Calendar · January 2027
          </h1>
          <p className="mt-1 text-sm text-muted">
            Click any date cell to inspect bookings, update nightly rates, block dates, or add a manual reservation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-line bg-surface" />
            Available (·)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-basalt" />
            Reserved (R)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-oxidised-soft border border-oxidised/40" />
            Blocked (B)
          </span>
          <DemoTag label="SAMPLE INVENTORY" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Interactive Matrix (8 cols) */}
        <div className="lg:col-span-8 overflow-x-auto rounded-[10px] border border-line bg-surface shadow-sm">
          <table className="w-full min-w-[700px] border-collapse text-xs">
            <thead>
              <tr className="border-b border-line bg-canvas/70">
                <th className="px-4 py-3 text-left font-semibold text-basalt">
                  Rooms
                </th>
                {days.map((d) => (
                  <th
                    key={d}
                    className="px-1.5 py-3 text-center font-medium text-muted"
                  >
                    {d.slice(8)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.rooms.map((rm) => (
                <tr key={rm.id}>
                  <td className="px-4 py-3 border-r border-line">
                    <p className="font-medium text-basalt">{rm.name}</p>
                    <p className="text-[11px] text-muted tabular-nums">
                      {inr(rm.baseRate)}/night
                    </p>
                  </td>
                  {days.map((d) => {
                    const st = getRoomDateStatus({
                      propertyId: rm.propertyId,
                      roomId: rm.id,
                      date: d,
                      bookings: state.bookings,
                      blockedDates: state.blockedDates,
                    });
                    const isSelected =
                      selectedCell.roomId === rm.id && selectedCell.date === d;

                    const cellStyle =
                      st.status === "occupied"
                        ? "bg-basalt text-surface"
                        : st.status === "blocked"
                        ? "bg-oxidised-soft text-oxidised border border-oxidised/30"
                        : "bg-surface text-muted hover:bg-canvas";

                    return (
                      <td key={d} className="p-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleSelectCell(rm.id, d)}
                          title={`${rm.name} · ${formatShortDate(d)} · ${st.label}`}
                          className={`w-full min-h-[38px] rounded-[6px] font-semibold transition-all cursor-pointer ${cellStyle} ${
                            isSelected ? "ring-2 ring-mineral ring-offset-1" : ""
                          }`}
                        >
                          {st.status === "occupied"
                            ? "R"
                            : st.status === "blocked"
                            ? "B"
                            : "·"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Contextual Selected Inventory Panel (4 cols) */}
        <div className="lg:col-span-4 rounded-[10px] border border-line bg-surface p-5 shadow-sm space-y-4 text-sm">
          {selectedRoom ? (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <p className="text-xs font-medium text-muted">
                    Selected inventory
                  </p>
                  <h2 className="text-base font-semibold text-basalt">
                    {selectedRoom.name} · {formatShortDate(selectedCell.date)}
                  </h2>
                </div>
                <StatusBadge
                  label={
                    cellStatus.status === "occupied"
                      ? "Reserved"
                      : cellStatus.status === "blocked"
                      ? "Blocked"
                      : "Available"
                  }
                />
              </div>

              {/* Rate Editor */}
              <div className="space-y-2">
                <label
                  htmlFor="cal-rate"
                  className="block text-xs font-medium text-muted"
                >
                  Sample nightly rate (INR)
                </label>
                <div className="flex gap-2">
                  <input
                    id="cal-rate"
                    type="number"
                    value={rateDraft ?? selectedRoom.baseRate}
                    onChange={(e) => setRateDraft(Number(e.target.value))}
                    className="min-w-0 flex-1 rounded-[8px] border border-line bg-canvas px-3 py-2 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleSaveRate}
                    className="whitespace-nowrap shrink-0 rounded-[8px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-basalt hover:bg-line/50 cursor-pointer"
                  >
                    Update rate
                  </button>
                </div>
              </div>

              {/* Contextual State Details & Actions */}
              {activeBooking ? (
                <div className="rounded-[8px] border border-line bg-canvas p-3.5 space-y-1.5 text-xs">
                  <p className="font-semibold text-basalt">
                    {activeBooking.reference} · {activeBooking.customerName}
                  </p>
                  <p className="text-muted">
                    {formatShortDate(activeBooking.checkIn)} →{" "}
                    {formatShortDate(activeBooking.checkOut)} ·{" "}
                    {inr(activeBooking.value)}
                  </p>
                  <div className="flex gap-1.5 pt-1">
                    <StatusBadge label={activeBooking.paymentStatus} />
                    <StatusBadge label={activeBooking.supplierStatus} />
                  </div>
                </div>
              ) : activeBlock ? (
                <div className="rounded-[8px] border border-oxidised/30 bg-oxidised-soft p-3.5 space-y-2 text-xs">
                  <p className="font-semibold text-oxidised">
                    Blocked: {activeBlock.reason}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeBlockedDate(activeBlock.id)}
                    className="rounded-[6px] bg-surface border border-line px-3 py-1.5 text-xs font-medium text-basalt cursor-pointer"
                  >
                    Open dates (Remove block)
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-2 border-t border-line">
                  <div className="space-y-2 text-xs">
                    <label
                      htmlFor="cal-blk-rs"
                      className="block font-medium text-muted"
                    >
                      Block this date
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="cal-blk-rs"
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        className="flex-1 rounded-[8px] border border-line bg-canvas px-3 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={handleBlockDay}
                        className="rounded-[8px] border border-oxidised/40 bg-oxidised-soft px-3 py-1.5 font-medium text-oxidised cursor-pointer"
                      >
                        Block
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={handleQuickReserve}
                    className="space-y-2 text-xs pt-2 border-t border-line"
                  >
                    <label
                      htmlFor="cal-quick-guest"
                      className="block font-medium text-basalt"
                    >
                      Add manual reservation (1 night)
                    </label>
                    {bookingError ? (
                      <p className="text-oxidised">{bookingError}</p>
                    ) : null}
                    <div className="flex gap-2">
                      <input
                        id="cal-quick-guest"
                        required
                        placeholder="Guest name"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="flex-1 rounded-[8px] border border-line bg-canvas px-3 py-1.5"
                      />
                      <button
                        type="submit"
                        className="rounded-[8px] bg-basalt px-3 py-1.5 font-medium text-surface cursor-pointer"
                      >
                        Reserve
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
