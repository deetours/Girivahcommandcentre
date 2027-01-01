"use client";

import React, { useMemo } from "react";
import { getRoomDateStatus } from "@/app/lib/availability";
import { dHi, inr, todayIso } from "@/app/lib/format";
import {
  BOOKING_STATUS_LABELS,
  SOURCE_LABELS,
  useMounted,
  useStore,
} from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import type { StudioAreaId } from "../studio/StudioShell";

export function OverviewTab({
  onNavigate,
}: {
  onNavigate: (area: StudioAreaId) => void;
}) {
  const mounted = useMounted();
  const { property, rooms, enquiries, conversations, bookings, blockedDates } =
    useStore();

  const today = mounted ? todayIso() : "";

  const summary = useMemo(() => {
    const newEnquiriesCount = enquiries.filter((e) => e.status === "new").length;
    const unreadConvCount = conversations.filter(
      (c) => c.status === "unread" && !c.linkedEnquiryId
    ).length;
    const totalPending = newEnquiriesCount + unreadConvCount;

    const activeBookings = bookings.filter((b) => b.status !== "cancelled");
    const confirmedCount = activeBookings.filter(
      (b) => b.status === "confirmed" || b.status === "checked_in"
    ).length;

    const upcomingArrivals = activeBookings
      .filter((b) => b.checkIn >= today)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));

    const availableToday = rooms.filter((r) => {
      if (!r.isActive) return false;
      const st = getRoomDateStatus({
        propertyId: property.id,
        roomId: r.id,
        date: today,
        bookings,
        blockedDates,
      });
      return st.status === "available";
    }).length;

    const priorityEnquiry =
      enquiries.find((e) => e.status === "new") ??
      enquiries.find((e) => e.status === "followup") ??
      null;

    const nextArrival = upcomingArrivals[0] ?? null;

    return {
      totalPending,
      confirmedCount,
      upcomingCount: upcomingArrivals.length,
      availableToday,
      totalRooms: rooms.filter((r) => r.isActive).length,
      priorityEnquiry,
      nextArrival,
    };
  }, [enquiries, conversations, bookings, rooms, blockedDates, property.id, today]);

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 rounded bg-paper-deep animate-pulse" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-card bg-paper-deep animate-pulse" />
          ))}
        </div>
        <div className="h-44 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  const channelStrip = [
    {
      name: "Website",
      count: `${enquiries.filter((e) => e.source === "website").length} पूछताछ`,
      state: "स्थानीय डेमो सक्रिय",
      tone: "bg-pine-50 text-pine-800 border-pine-700/25",
    },
    {
      name: "WhatsApp",
      count: `${enquiries.filter((e) => e.source === "whatsapp").length} रिकॉर्ड`,
      state: "मैन्युअल हैंडऑफ़ · जुड़ा नहीं",
      tone: "bg-paper text-ink-soft border-ink/15",
    },
    {
      name: "Instagram",
      count: `${conversations.filter((c) => c.channel === "instagram").length} संदेश`,
      state: "डेमो सिमुलेशन",
      tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    },
    {
      name: "Airbnb",
      count: `${bookings.filter((b) => b.source === "airbnb").length} बुकिंग`,
      state: "डेमो आरक्षण फीड",
      tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    },
    {
      name: "Booking.com",
      count: `${bookings.filter((b) => b.source === "booking").length} बुकिंग`,
      state: "डेमो आरक्षण फीड",
      tone: "bg-haze-500/10 text-haze-700 border-haze-600/25",
    },
  ];

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.nameHi ?? roomId;

  return (
    <div className="space-y-8">
      {/* Calm Front Desk Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft">
            नमस्कार · OWNER OVERVIEW
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            {property.nameHi} — आज का कामकाज
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border hairline bg-paper-light px-3 py-1 font-mono text-[11px] text-ink-soft">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-500" aria-hidden="true" />
          डेमो मोड · इसी ब्राउज़र में सहेजा गया
        </span>
      </div>

      {/* 4 Calm Operational Summary Metrics */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-card border hairline bg-paper-light p-4">
          <p className="text-xs font-medium text-ink-soft">नई पूछताछ</p>
          <p className="mt-1.5 font-display text-3xl font-semibold tabular-nums text-terra-700">
            {String(summary.totalPending).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">सभी चैनलों से</p>
        </div>

        <div className="rounded-card border hairline bg-paper-light p-4">
          <p className="text-xs font-medium text-ink-soft">पक्की बुकिंग</p>
          <p className="mt-1.5 font-display text-3xl font-semibold tabular-nums text-pine-800">
            {String(summary.confirmedCount).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">नमूना डेटा</p>
        </div>

        <div className="rounded-card border hairline bg-paper-light p-4">
          <p className="text-xs font-medium text-ink-soft">आने वाले मेहमान</p>
          <p className="mt-1.5 font-display text-3xl font-semibold tabular-nums text-ink">
            {String(summary.upcomingCount).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">आगामी आगमन</p>
        </div>

        <div className="rounded-card border hairline bg-paper-light p-4">
          <p className="text-xs font-medium text-ink-soft">कमरे उपलब्ध (आज)</p>
          <p className="mt-1.5 font-display text-3xl font-semibold tabular-nums text-ink">
            {String(summary.availableToday).padStart(2, "0")}/
            {String(summary.totalRooms).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[11px] text-ink-soft">मैन्युअल उपलब्धता</p>
        </div>
      </div>

      {/* Priority Action + Next Arrival (Two-Column Front Desk Split) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Priority Action Card (7 cols) */}
        <section className="rounded-card border border-terra-700/25 bg-paper-light p-5 shadow-card lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-terra-700">
              आपको अभी क्या करना है?
            </p>
            {summary.priorityEnquiry ? (
              <span className="rounded-full bg-haze-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-haze-700">
                {SOURCE_LABELS[summary.priorityEnquiry.source]}
                {summary.priorityEnquiry.isSimulated ? " · DEMO" : " · LOCAL"}
              </span>
            ) : null}
          </div>

          {summary.priorityEnquiry ? (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-hindi text-xl font-normal text-ink">
                    {summary.priorityEnquiry.name}
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    {getRoomName(summary.priorityEnquiry.roomId)} ·{" "}
                    {dHi(summary.priorityEnquiry.checkIn)} ·{" "}
                    {summary.priorityEnquiry.nights} रातें ·{" "}
                    {summary.priorityEnquiry.guests} मेहमान
                  </p>
                </div>
                <p className="font-display text-2xl font-semibold tabular-nums text-terra-700">
                  {inr(summary.priorityEnquiry.value)}
                </p>
              </div>

              {summary.priorityEnquiry.notes ? (
                <p className="rounded-control border hairline bg-paper px-3.5 py-2.5 font-hindi text-sm text-ink-soft">
                  “{summary.priorityEnquiry.notes}”
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button variant="primary" onClick={() => onNavigate("inbox")}>
                  <span>Unified Inbox में खोलें</span>
                  <Icon name="chevron-right" className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 py-4">
              <p className="font-hindi text-base text-ink">
                अभी कोई नई पूछताछ लंबित नहीं है।
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                नई पूछताछ आते ही यहाँ सबसे ऊपर दिखेगी।
              </p>
            </div>
          )}
        </section>

        {/* Next Arrival Card (5 cols) */}
        <section className="rounded-card border hairline bg-paper-light p-5 shadow-card lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-pine-800">
              अगला आगमन · NEXT ARRIVAL
            </p>
            {summary.nextArrival ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-hindi text-xl font-normal text-ink">
                      {summary.nextArrival.guestName}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {getRoomName(summary.nextArrival.roomId)} ·{" "}
                      {SOURCE_LABELS[summary.nextArrival.source]}
                    </p>
                  </div>
                  <span className="rounded-full border border-pine-700/25 bg-pine-50 px-2.5 py-0.5 text-xs font-medium text-pine-800">
                    {BOOKING_STATUS_LABELS[summary.nextArrival.status]}
                  </span>
                </div>

                <div className="rounded-control border hairline bg-paper p-3 text-xs text-ink-soft space-y-1">
                  <p className="font-mono text-ink">
                    {dHi(summary.nextArrival.checkIn)} →{" "}
                    {dHi(summary.nextArrival.checkOut)} ({summary.nextArrival.nights}{" "}
                    रातें)
                  </p>
                  <p>मेहमान: {summary.nextArrival.guests}</p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-soft">
                कोई आगामी बुकिंग दर्ज नहीं है।
              </p>
            )}
          </div>

          <div className="mt-5 pt-2">
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              onClick={() => onNavigate("bookings")}
            >
              <span>सभी बुकिंग देखें</span>
              <Icon name="chevron-right" className="w-4 h-4" />
            </Button>
          </div>
        </section>
      </div>

      {/* Honest Channel Status Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-hindi text-lg font-normal text-ink">
            सभी चैनलों से पूछताछ (ईमानदार स्थिति)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("channels")}
            className="text-xs font-medium text-terra-700 hover:underline cursor-pointer"
          >
            विस्तार देखें →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {channelStrip.map((ch) => (
            <div
              key={ch.name}
              className="flex flex-col justify-between rounded-card border hairline bg-paper-light p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-sm font-semibold text-ink">
                  {ch.name}
                </span>
                <span className="font-mono text-xs text-ink-soft">{ch.count}</span>
              </div>
              <span
                className={`mt-2.5 inline-block self-start rounded-full border px-2 py-0.5 font-mono text-[10px] ${ch.tone}`}
              >
                {ch.state}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
