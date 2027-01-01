"use client";

import React, { useMemo, useState } from "react";
import { addDaysIso, addDaysToIso, dHi, inr, todayIso } from "@/app/lib/format";
import {
  BOOKING_STATUS_LABELS,
  cancelBooking,
  createManualBooking,
  PAYMENT_STATUS_LABELS,
  pushToast,
  SOURCE_LABELS,
  updateBooking,
  useMounted,
  useStore,
  type Booking,
  type BookingStatus,
  type ChannelSource,
  type PaymentStatus,
  type RoomId,
} from "@/app/lib/store";
import { Icon } from "../icons";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Field, Input, Select, Textarea } from "../ui/Field";
import { EmptyState } from "../ui/Misc";
import { Sheet } from "../ui/Sheet";
import { Stepper } from "../ui/Stepper";

type BookingFilter = "all" | "upcoming" | "advance_pending" | "checked_in" | "cancelled";

const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  advance_pending: "bg-gold-100 text-gold-700 border-gold-700/25",
  confirmed: "bg-pine-100 text-pine-800 border-pine-700/25",
  checked_in: "bg-haze-500/15 text-haze-700 border-haze-600/25",
  completed: "bg-paper-deep text-ink-soft border-ink/15",
  cancelled: "bg-terra-100 text-terra-700 border-terra-700/25",
};

export function BookingsTab() {
  const mounted = useMounted();
  const { rooms, bookings } = useStore();

  const [filter, setFilter] = useState<BookingFilter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Edit state for active booking
  const [editDraft, setEditDraft] = useState<Booking | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  // New manual booking form
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestPhone, setNewGuestPhone] = useState("");
  const [newRoomId, setNewRoomId] = useState<RoomId>("deodar");
  const [newCheckIn, setNewCheckIn] = useState(() => addDaysIso(3));
  const [newCheckOut, setNewCheckOut] = useState(() => addDaysIso(5));
  const [newGuests, setNewGuests] = useState(2);
  const [newSource, setNewSource] = useState<ChannelSource>("whatsapp");
  const [newStatus, setNewStatus] = useState<BookingStatus>("confirmed");
  const [newPayment, setNewPayment] = useState<PaymentStatus>("advance_received");
  const [newNotes, setNewNotes] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const today = mounted ? todayIso() : "";
  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.nameHi ?? roomId;

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== "cancelled");
    const arrivals = active.filter((b) => b.checkIn >= today).length;
    const departures = active.filter((b) => b.checkOut >= today).length;
    return { arrivals, departures, activeCount: active.length };
  }, [bookings, today]);

  const filtered = useMemo(() => {
    return bookings
      .filter((b) => {
        if (filter === "upcoming") return b.status !== "cancelled" && b.checkIn >= today;
        if (filter === "advance_pending") return b.status === "advance_pending";
        if (filter === "checked_in") return b.status === "checked_in";
        if (filter === "cancelled") return b.status === "cancelled";
        return true;
      })
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  }, [bookings, filter, today]);

  const activeBooking = useMemo(
    () => bookings.find((b) => b.id === activeId) ?? null,
    [bookings, activeId]
  );

  function openDetail(b: Booking) {
    setActiveId(b.id);
    setEditDraft({ ...b });
    setEditError(null);
  }

  function closeDetail() {
    setActiveId(null);
    setEditDraft(null);
    setEditError(null);
  }

  function openCreate() {
    setNewGuestName("");
    setNewGuestPhone("");
    setNewRoomId("deodar");
    setNewCheckIn(addDaysIso(3));
    setNewCheckOut(addDaysIso(5));
    setNewGuests(2);
    setNewSource("whatsapp");
    setNewStatus("confirmed");
    setNewPayment("advance_received");
    setNewNotes("");
    setCreateError(null);
    setCreateOpen(true);
  }

  function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newGuestName.trim()) {
      setCreateError("कृपया मेहमान का नाम लिखें।");
      return;
    }
    const res = createManualBooking({
      roomId: newRoomId,
      guestName: newGuestName,
      guestPhone: newGuestPhone,
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      guests: newGuests,
      source: newSource,
      status: newStatus,
      paymentStatus: newPayment,
      notes: newNotes,
    });
    if (!res.ok) {
      setCreateError(res.error ?? "तारीख़ में टकराव है।");
      return;
    }
    setCreateOpen(false);
    pushToast({
      tone: "ok",
      message: `${newGuestName.trim()} की बुकिंग दर्ज हो गई।`,
    });
  }

  function handleUpdateSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editDraft) return;
    if (!editDraft.guestName.trim()) {
      setEditError("नाम खाली नहीं छोड़ सकते।");
      return;
    }
    const res = updateBooking(editDraft.id, {
      guestName: editDraft.guestName.trim(),
      guestPhone: editDraft.guestPhone.trim(),
      roomId: editDraft.roomId,
      checkIn: editDraft.checkIn,
      checkOut: editDraft.checkOut,
      guests: editDraft.guests,
      status: editDraft.status,
      paymentStatus: editDraft.paymentStatus,
      notes: editDraft.notes,
    });
    if (!res.ok) {
      setEditError(res.error ?? "तारीख़ में टकराव है।");
      return;
    }
    setEditError(null);
    pushToast({ tone: "ok", message: "बुकिंग विवरण अपडेट हो गया।" });
  }

  function handleStatusQuick(booking: Booking, nextStatus: BookingStatus) {
    const res = updateBooking(booking.id, { status: nextStatus });
    if (!res.ok) {
      setEditError(res.error ?? "स्थिति नहीं बदल सकी।");
      return;
    }
    if (editDraft && editDraft.id === booking.id) {
      setEditDraft({ ...editDraft, status: nextStatus });
    }
    pushToast({
      tone: "ok",
      message: `बुकिंग स्थिति "${BOOKING_STATUS_LABELS[nextStatus]}" की गई।`,
    });
  }

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-56 rounded bg-paper-deep animate-pulse" />
        <div className="h-48 rounded-card bg-paper-deep animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-terra-700">
            BOOKINGS · आरक्षण प्रबंधन
          </p>
          <h1 className="mt-1 font-hindi text-2xl sm:text-3xl font-normal text-ink">
            पक्की और आगामी बुकिंग
          </h1>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Icon name="plus" className="w-4 h-4" />
          <span>नई बुकिंग जोड़ें</span>
        </Button>
      </div>

      {/* Arrivals / Departures Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-card border hairline bg-paper-light p-3.5">
          <p className="text-xs text-ink-soft">सक्रिय बुकिंग</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {stats.activeCount}
          </p>
        </div>
        <div className="rounded-card border hairline bg-paper-light p-3.5">
          <p className="text-xs text-ink-soft">आगामी आगमन</p>
          <p className="mt-1 font-display text-2xl font-semibold text-pine-800">
            {stats.arrivals}
          </p>
        </div>
        <div className="rounded-card border hairline bg-paper-light p-3.5">
          <p className="text-xs text-ink-soft">आगामी प्रस्थान</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">
            {stats.departures}
          </p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "सभी" },
            { id: "upcoming", label: "आने वाले आगमन" },
            { id: "advance_pending", label: "एडवांस बाकी" },
            { id: "checked_in", label: "चेक-इन" },
            { id: "cancelled", label: "रद्द" },
          ] as { id: BookingFilter; label: string }[]
        ).map((c) => (
          <Chip
            key={c.id}
            active={filter === c.id}
            onClick={() => setFilter(c.id)}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      {/* Booking Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="इस श्रेणी में कोई बुकिंग नहीं"
          body="नई मैन्युअल बुकिंग जोड़ें या फ़िल्टर बदलें।"
          actionLabel="सभी बुकिंग दिखाएँ"
          onAction={() => setFilter("all")}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((bk) => (
            <div
              key={bk.id}
              onClick={() => openDetail(bk)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openDetail(bk);
                }
              }}
              className="rounded-card border hairline bg-paper-light p-4 shadow-card hover:shadow-lift transition-shadow cursor-pointer"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-hindi text-lg font-normal text-ink">
                      {bk.guestName}
                    </h2>
                    <span className="rounded-full border hairline bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-soft">
                      {SOURCE_LABELS[bk.source]}
                    </span>
                    {bk.isSimulated ? (
                      <span className="rounded-full bg-haze-500/15 px-2 py-0.5 font-mono text-[10px] text-haze-700">
                        DEMO SIMULATION
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {getRoomName(bk.roomId)} · {bk.guests} मेहमान · भुगतान:{" "}
                    {PAYMENT_STATUS_LABELS[bk.paymentStatus]}
                  </p>
                </div>

                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    BOOKING_STATUS_STYLES[bk.status]
                  }`}
                >
                  {BOOKING_STATUS_LABELS[bk.status]}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t hairline pt-2.5 text-xs">
                <span className="font-mono text-ink">
                  {dHi(bk.checkIn)} → {dHi(bk.checkOut)} ({bk.nights} रातें)
                </span>
                <span className="font-mono font-semibold tabular-nums text-terra-700">
                  {inr(bk.totalAmount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Detail & Edit Drawer */}
      <Sheet
        open={Boolean(activeBooking && editDraft)}
        onClose={closeDetail}
        title={activeBooking ? activeBooking.guestName : "बुकिंग विवरण"}
        subtitle={
          activeBooking
            ? `${getRoomName(activeBooking.roomId)} · ${SOURCE_LABELS[activeBooking.source]}`
            : undefined
        }
      >
        {activeBooking && editDraft ? (
          <div className="space-y-5">
            {/* Lifecycle Buttons */}
            <div>
              <p className="mb-2 text-xs font-semibold text-ink">बुकिंग स्थिति</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "advance_pending",
                    "confirmed",
                    "checked_in",
                    "completed",
                  ] as BookingStatus[]
                ).map((st) => (
                  <Chip
                    key={st}
                    active={activeBooking.status === st}
                    onClick={() => handleStatusQuick(activeBooking, st)}
                  >
                    {BOOKING_STATUS_LABELS[st]}
                  </Chip>
                ))}
              </div>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 border-t hairline pt-4">
              {editError ? (
                <p role="alert" className="rounded-control border border-terra-700/30 bg-terra-100 p-3 text-xs font-medium text-terra-700">
                  {editError}
                </p>
              ) : null}

              <Field label="मेहमान का नाम *" htmlFor="bk-edit-name">
                <Input
                  id="bk-edit-name"
                  value={editDraft.guestName}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, guestName: e.target.value })
                  }
                />
              </Field>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="कमरा" htmlFor="bk-edit-room">
                  <Select
                    id="bk-edit-room"
                    value={editDraft.roomId}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        roomId: e.target.value as RoomId,
                      })
                    }
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nameHi} ({inr(r.rate)}/रात)
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field
                  label="भुगतान स्थिति (डेमो)"
                  htmlFor="bk-edit-payment"
                >
                  <Select
                    id="bk-edit-payment"
                    value={editDraft.paymentStatus}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        paymentStatus: e.target.value as PaymentStatus,
                      })
                    }
                  >
                    {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map(
                      (ps) => (
                        <option key={ps} value={ps}>
                          {PAYMENT_STATUS_LABELS[ps]}
                        </option>
                      )
                    )}
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="चेक-इन" htmlFor="bk-edit-in">
                  <Input
                    id="bk-edit-in"
                    type="date"
                    value={editDraft.checkIn}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, checkIn: e.target.value })
                    }
                  />
                </Field>
                <Field label="चेक-आउट" htmlFor="bk-edit-out">
                  <Input
                    id="bk-edit-out"
                    type="date"
                    value={editDraft.checkOut}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, checkOut: e.target.value })
                    }
                  />
                </Field>
              </div>

              <Field label="नोट्स" htmlFor="bk-edit-notes">
                <Textarea
                  id="bk-edit-notes"
                  value={editDraft.notes}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, notes: e.target.value })
                  }
                />
              </Field>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button type="submit" variant="primary">
                  बदलाव सहेजें
                </Button>
                {activeBooking.status !== "cancelled" ? (
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => {
                      cancelBooking(activeBooking.id);
                      closeDetail();
                      pushToast({
                        tone: "warn",
                        message: "बुकिंग रद्द कर दी गई और तारीख़ें खाली हो गईं।",
                      });
                    }}
                  >
                    बुकिंग रद्द करें
                  </Button>
                ) : null}
              </div>
            </form>
          </div>
        ) : null}
      </Sheet>

      {/* Create Manual External Booking Drawer */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="नई बुकिंग जोड़ें (मैन्युअल / बाहरी)"
        subtitle="WhatsApp, सीधा आगमन या बाहरी बुकिंग यहाँ दर्ज करें — टकराव जांच के साथ।"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {createError ? (
            <p role="alert" className="rounded-control border border-terra-700/30 bg-terra-100 p-3 text-xs font-medium text-terra-700">
              {createError}
            </p>
          ) : null}

          <Field label="मेहमान का नाम *" htmlFor="new-bk-name">
            <Input
              id="new-bk-name"
              placeholder="जैसे: विजय ठाकुर"
              value={newGuestName}
              onChange={(e) => setNewGuestName(e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="फ़ोन नंबर" htmlFor="new-bk-phone">
              <Input
                id="new-bk-phone"
                placeholder="98XXXXXXXX"
                value={newGuestPhone}
                onChange={(e) => setNewGuestPhone(e.target.value)}
              />
            </Field>
            <Field label="स्रोत" htmlFor="new-bk-source">
              <Select
                id="new-bk-source"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value as ChannelSource)}
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="walkin">सीधा आगमन</option>
                <option value="referral">जान-पहचान</option>
                <option value="booking">Booking.com (मैन्युअल)</option>
                <option value="airbnb">Airbnb (मैन्युअल)</option>
              </Select>
            </Field>
          </div>

          <Field label="कमरा चुनें" htmlFor="new-bk-room">
            <Select
              id="new-bk-room"
              value={newRoomId}
              onChange={(e) => setNewRoomId(e.target.value as RoomId)}
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nameHi} ({inr(r.rate)}/रात)
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="चेक-इन तारीख़" htmlFor="new-bk-in">
              <Input
                id="new-bk-in"
                type="date"
                value={newCheckIn}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setNewCheckIn(nextIn);
                  if (newCheckOut <= nextIn) {
                    setNewCheckOut(addDaysToIso(nextIn, 1));
                  }
                }}
              />
            </Field>
            <Field label="चेक-आउट तारीख़" htmlFor="new-bk-out">
              <Input
                id="new-bk-out"
                type="date"
                min={addDaysToIso(newCheckIn, 1)}
                value={newCheckOut}
                onChange={(e) => setNewCheckOut(e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stepper
              label="मेहमान"
              value={newGuests}
              min={1}
              max={8}
              onChange={setNewGuests}
            />
            <Field label="स्थिति" htmlFor="new-bk-status">
              <Select
                id="new-bk-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as BookingStatus)}
              >
                <option value="confirmed">बुकिंग पक्की</option>
                <option value="advance_pending">एडवांस बाकी</option>
              </Select>
            </Field>
          </div>

          <Field label="नोट्स" htmlFor="new-bk-notes">
            <Textarea
              id="new-bk-notes"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
            />
          </Field>

          <Button type="submit" variant="primary" fullWidth>
            बुकिंग सहेजें
          </Button>
        </form>
      </Sheet>
    </div>
  );
}
