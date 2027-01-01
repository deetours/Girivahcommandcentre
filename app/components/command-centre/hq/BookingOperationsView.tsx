"use client";

import React, { useMemo, useState } from "react";
import { formatShortDate, inr } from "@/app/lib/command-centre/format";
import {
  createDemoBooking,
  pushToast,
  updateBooking,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type {
  Booking,
  BookingStatus,
  PaymentStatus,
  SupplierConfirmStatus,
} from "@/app/lib/command-centre/types";
import { StatusBadge } from "../ui/Badge";
import { CcIcon } from "../ui/CommandIcons";
import { DataTable, type ColumnDef } from "../ui/DataTable";
import { Drawer } from "../ui/Drawer";
import { SectionHeader } from "../ui/KpiCard";
import { Modal } from "../ui/Modal";

export function BookingOperationsView() {
  const state = useCommandCentre();
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [partnerId, setPartnerId] = useState(state.partners[0]?.id ?? "");
  const [roomId, setRoomId] = useState(state.rooms[0]?.id ?? "");
  const [checkIn, setCheckIn] = useState("2027-01-12");
  const [checkOut, setCheckOut] = useState("2027-01-14");
  const [value, setValue] = useState(9600);
  const [createError, setCreateError] = useState<string | null>(null);

  const selected = useMemo(
    () => state.bookings.find((b) => b.id === selectedId) ?? null,
    [state.bookings, selectedId]
  );

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? state.bookings
        : state.bookings.filter((b) => b.fulfilmentStatus === statusFilter),
    [state.bookings, statusFilter]
  );

  const cols: ColumnDef<Booking>[] = [
    {
      key: "ref",
      header: "Reference & Guest",
      render: (b) => (
        <div>
          <p className="font-mono font-semibold text-basalt">{b.reference}</p>
          <p className="text-[11px] text-muted">{b.customerName}</p>
        </div>
      ),
    },
    {
      key: "supplier",
      header: "Supplier & Product",
      render: (b) => (
        <div>
          <p className="text-basalt">{b.productName}</p>
          <p className="text-[11px] text-muted">
            {b.supplierName} · {b.category}
          </p>
        </div>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      render: (b) => (
        <span className="font-mono text-[11px] text-basalt">
          {formatShortDate(b.checkIn)} → {formatShortDate(b.checkOut)}
        </span>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      render: (b) => <StatusBadge label={b.paymentStatus} />,
    },
    {
      key: "supplierConfirm",
      header: "Supplier",
      render: (b) => <StatusBadge label={b.supplierStatus} />,
    },
    {
      key: "fulfilment",
      header: "Fulfilment",
      render: (b) => <StatusBadge label={b.fulfilmentStatus} />,
    },
    {
      key: "value",
      header: "Value",
      align: "right",
      render: (b) => (
        <span className="font-mono font-semibold text-basalt">{inr(b.value)}</span>
      ),
    },
  ];

  function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    if (!customerName.trim()) {
      setCreateError("Customer name is required.");
      return;
    }
    const room = state.rooms.find((r) => r.id === roomId);
    const res = createDemoBooking({
      customerName,
      partnerId,
      productName: room ? `${room.name}` : "Demo Stay Booking",
      category: "Nestyo",
      roomId: room?.id,
      propertyId: room?.propertyId,
      checkIn,
      checkOut,
      value,
      source: "Website",
    });
    if (!res.ok) {
      setCreateError(res.error ?? "Booking conflict detected.");
      return;
    }
    setCustomerName("");
    setCreateOpen(false);
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Booking operations"
        subtitle="Supplier confirmation and payment verification tracked separately"
        actions={
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] bg-basalt px-3.5 py-1.5 text-xs font-medium text-surface cursor-pointer"
          >
            <CcIcon name="plus" className="w-3.5 h-3.5" />
            <span>New demo booking</span>
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          "all",
          "Awaiting supplier",
          "Confirmed",
          "Deposit paid",
          "Completed",
          "Cancelled",
        ].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
              statusFilter === st
                ? "border-basalt bg-basalt text-surface"
                : "border-line bg-surface text-muted hover:text-basalt"
            }`}
          >
            {st === "all" ? "All bookings" : st}
          </button>
        ))}
      </div>

      <DataTable
        rows={filtered}
        columns={cols}
        onRowClick={(b) => setSelectedId(b.id)}
        selectedId={selectedId}
      />

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.reference} · ${selected.customerName}` : "Booking"}
        subtitle={selected?.productName}
      >
        {selected ? (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block font-semibold text-basalt mb-1">
                  Supplier Confirmation
                </label>
                <select
                  value={selected.supplierStatus}
                  onChange={(e) => {
                    updateBooking(selected.id, {
                      supplierStatus: e.target.value as SupplierConfirmStatus,
                    });
                    pushToast("Supplier status updated.", "info");
                  }}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {["Pending Supplier", "Confirmed", "Declined", "Not Required"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-basalt mb-1">
                  Payment Verification
                </label>
                <select
                  value={selected.paymentStatus}
                  onChange={(e) => {
                    updateBooking(selected.id, {
                      paymentStatus: e.target.value as PaymentStatus,
                    });
                    pushToast("Payment status updated (demo only).", "info");
                  }}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {["Unpaid", "Deposit Paid", "Paid in Full", "Refund Review"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-basalt mb-1">
                  Fulfilment Lifecycle
                </label>
                <select
                  value={selected.fulfilmentStatus}
                  onChange={(e) => {
                    updateBooking(selected.id, {
                      fulfilmentStatus: e.target.value as BookingStatus,
                    });
                    pushToast("Fulfilment status updated.", "info");
                  }}
                  className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
                >
                  {[
                    "Awaiting supplier",
                    "Awaiting payment",
                    "Confirmed",
                    "Deposit paid",
                    "In progress",
                    "Completed",
                    "Cancelled",
                    "Refund review",
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ) : null}
      </Drawer>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create demo booking (with conflict check)"
        subtitle="Uses half-open [checkIn, checkOut) overlap validation against Nestyo inventory."
      >
        <form onSubmit={handleCreateBooking} className="space-y-3 text-xs">
          {createError ? (
            <p
              role="alert"
              className="rounded-[8px] border border-oxidised/40 bg-oxidised-soft p-3 text-oxidised font-medium"
            >
              {createError}
            </p>
          ) : null}
          <div>
            <label htmlFor="cb-name" className="block font-medium text-basalt mb-1">
              Customer Name *
            </label>
            <input
              id="cb-name"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cb-pt" className="block font-medium text-basalt mb-1">
                Partner
              </label>
              <select
                id="cb-pt"
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                {state.partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cb-rm" className="block font-medium text-basalt mb-1">
                Room Type (Nestyo)
              </label>
              <select
                id="cb-rm"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              >
                {state.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({inr(r.baseRate)})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="cb-in" className="block font-medium text-basalt mb-1">
                Check-in
              </label>
              <input
                id="cb-in"
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="cb-out" className="block font-medium text-basalt mb-1">
                Check-out
              </label>
              <input
                id="cb-out"
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
              />
            </div>
            <div>
              <label htmlFor="cb-val" className="block font-medium text-basalt mb-1">
                Value (INR)
              </label>
              <input
                id="cb-val"
                type="number"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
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
              className="rounded-[8px] bg-basalt px-4 py-2 font-medium text-surface cursor-pointer"
            >
              Create Booking
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
