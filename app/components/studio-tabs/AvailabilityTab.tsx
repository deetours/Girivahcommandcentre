"use client";

import React, { useMemo, useState } from "react";
import { getRoomDateStatus } from "@/app/lib/availability";
import { addDaysIso, addDaysToIso, dHi, inr } from "@/app/lib/format";
import {
  addBlockedDate,
  pushToast,
  removeBlockedDate,
  useMounted,
  useStore,
  type RoomId,
} from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { Field, Input, Select } from "../ui/Field";
import { Sheet } from "../ui/Sheet";
import type { StudioAreaId } from "../studio/StudioShell";

export function AvailabilityTab({
  onNavigate,
}: {
  onNavigate: (area: StudioAreaId) => void;
}) {
  const mounted = useMounted();
  const { property, rooms, bookings, blockedDates } = useStore();

  const [blockOpen, setBlockOpen] = useState(false);
  const [blockRoomId, setBlockRoomId] = useState<RoomId>("deodar");
  const [blockStart, setBlockStart] = useState(() => addDaysIso(1));
  const [blockEnd, setBlockEnd] = useState(() => addDaysIso(3));
  const [blockReason, setBlockReason] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);

  const days = useMemo(() => {
    if (!mounted) return [];
    return Array.from({ length: 14 }, (_, i) => addDaysIso(i));
  }, [mounted]);

  function openBlockModal(roomId: RoomId = "deodar", start?: string) {
    const s = start ?? addDaysIso(1);
    setBlockRoomId(roomId);
    setBlockStart(s);
    setBlockEnd(addDaysToIso(s, 1));
    setBlockReason("");
    setBlockError(null);
    setBlockOpen(true);
  }

  function handleBlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = addBlockedDate({
      roomId: blockRoomId,
      startDate: blockStart,
      endDate: blockEnd,
      reason: blockReason || "मैन्युअल ब्लॉक",
    });
    if (!res.ok) {
      setBlockError(res.error ?? "इन तारीख़ों में बुकिंग पहले से है।");
      return;
    }
    setBlockOpen(false);
    pushToast({ tone: "ok", message: "तारीख़ें मैन्युअल रूप से ब्लॉक कर दी गईं।" });
  }

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.nameHi ?? roomId;

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-56 rounded bg-paper-deep animate-pulse" />
        <div className="h-64 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            ROOMS & AVAILABILITY · मैन्युअल उपलब्धता (डेमो)
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            कमरे और तारीख़ों की स्थिति
          </h1>
          <p className="mt-1 text-xs text-ink-soft">
            यह स्थानीय डेमो कैलेंडर है — बाहरी OTA से अपने आप सिंक नहीं होता।
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => openBlockModal()}>
          <Icon name="plus" className="w-4 h-4" />
          <span>तारीख़ ब्लॉक करें</span>
        </Button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-pine-700/30 bg-pine-50" />
          उपलब्ध (खाली)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-pine-800" />
          बुकिंग (भरा हुआ)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-terra-100 border border-terra-700/30" />
          मैन्युअल ब्लॉक
        </span>
      </div>

      {/* 14-Day Room-Wise Availability Grid */}
      <div className="overflow-x-auto rounded-card border hairline bg-paper-light shadow-card">
        <table className="w-full min-w-[860px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b hairline bg-paper-deep/60">
              <th className="sticky left-0 z-10 bg-paper-deep px-4 py-3 font-hindi text-sm font-normal text-ink">
                कमरा
              </th>
              {days.map((d) => (
                <th
                  key={d}
                  className="px-2 py-3 text-center font-mono text-[10px] font-medium text-ink-soft"
                >
                  {dHi(d)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y hairline">
            {rooms.map((room) => (
              <tr key={room.id}>
                <td className="sticky left-0 z-10 bg-paper-light px-4 py-3.5 border-r hairline">
                  <p className="font-hindi text-sm text-ink">{room.nameHi}</p>
                  <p className="font-mono text-[10px] text-ink-soft">
                    {inr(room.rate)}/रात
                  </p>
                </td>
                {days.map((d) => {
                  const st = getRoomDateStatus({
                    propertyId: property.id,
                    roomId: room.id,
                    date: d,
                    bookings,
                    blockedDates,
                  });

                  if (st.status === "occupied") {
                    return (
                      <td key={d} className="p-1.5 text-center">
                        <button
                          type="button"
                          title={`बुकिंग: ${st.label}`}
                          onClick={() => onNavigate("bookings")}
                          className="w-full min-h-[38px] rounded-control bg-pine-800 px-1 text-[10px] font-medium text-paper truncate cursor-pointer hover:bg-pine-700"
                        >
                          {st.label.split(" ")[0]}
                        </button>
                      </td>
                    );
                  }

                  if (st.status === "blocked") {
                    return (
                      <td key={d} className="p-1.5 text-center">
                        <span
                          title={`ब्लॉक: ${st.label}`}
                          className="inline-flex w-full min-h-[38px] items-center justify-center rounded-control border border-terra-700/30 bg-terra-100 px-1 text-[10px] font-medium text-terra-700"
                        >
                          ब्लॉक
                        </span>
                      </td>
                    );
                  }

                  return (
                    <td key={d} className="p-1.5 text-center">
                      <button
                        type="button"
                        title="खाली — ब्लॉक करने के लिए दबाएँ"
                        onClick={() => openBlockModal(room.id, d)}
                        className="w-full min-h-[38px] rounded-control border border-pine-700/15 bg-pine-50/60 text-[10px] text-pine-800 hover:bg-pine-100 cursor-pointer"
                      >
                        खाली
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Active Manual Blocked Dates */}
      <section className="rounded-card border hairline bg-paper-light p-5 shadow-card space-y-3">
        <h2 className="font-hindi text-lg font-normal text-ink">
          मैन्युअल रूप से ब्लॉक की गई तारीख़ें
        </h2>
        {blockedDates.length === 0 ? (
          <p className="text-xs text-ink-soft">
            अभी कोई कमरा मैन्युअल रूप से ब्लॉक नहीं है।
          </p>
        ) : (
          <div className="divide-y hairline">
            {blockedDates.map((blk) => (
              <div
                key={blk.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-hindi text-ink">
                    {getRoomName(blk.roomId)} ·{" "}
                    <span className="font-mono text-xs text-terra-700">
                      {dHi(blk.startDate)} → {dHi(blk.endDate)}
                    </span>
                  </p>
                  <p className="text-xs text-ink-soft">{blk.reason}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    removeBlockedDate(blk.id);
                    pushToast({
                      tone: "ok",
                      message: "ब्लॉक हटाया गया — कमरा अब उपलब्ध है।",
                    });
                  }}
                >
                  ब्लॉक हटाएँ
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Block Dates Drawer */}
      <Sheet
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        title="कमरे की तारीख़ें ब्लॉक करें"
        subtitle="मरम्मत, निजी उपयोग या ऑफ़लाइन रोक के लिए।"
      >
        <form onSubmit={handleBlockSubmit} className="space-y-4">
          {blockError ? (
            <p role="alert" className="rounded-control border border-terra-700/30 bg-terra-100 p-3 text-xs font-medium text-terra-700">
              {blockError}
            </p>
          ) : null}

          <Field label="कमरा चुनें" htmlFor="blk-room">
            <Select
              id="blk-room"
              value={blockRoomId}
              onChange={(e) => setBlockRoomId(e.target.value as RoomId)}
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nameHi}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="शुरुआती तारीख़" htmlFor="blk-start">
              <Input
                id="blk-start"
                type="date"
                value={blockStart}
                onChange={(e) => {
                  const s = e.target.value;
                  setBlockStart(s);
                  if (blockEnd <= s) setBlockEnd(addDaysToIso(s, 1));
                }}
              />
            </Field>
            <Field label="अंतिम तारीख़ (चेक-आउट)" htmlFor="blk-end">
              <Input
                id="blk-end"
                type="date"
                min={addDaysToIso(blockStart, 1)}
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
              />
            </Field>
          </div>

          <Field label="कारण" htmlFor="blk-reason">
            <Input
              id="blk-reason"
              placeholder="जैसे: सफ़ाई / परिवार के मेहमान"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />
          </Field>

          <Button type="submit" variant="primary" fullWidth>
            तारीख़ें ब्लॉक करें
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
