"use client";

import React, { useState } from "react";
import { checkRoomConflict } from "@/app/lib/command-centre/availability";
import { inr } from "@/app/lib/command-centre/format";
import {
  createDemoQuote,
  useCommandCentre,
} from "@/app/lib/command-centre/repository";
import type { QuoteItem } from "@/app/lib/command-centre/types";
import { StatusBadge } from "../ui/Badge";
import { Modal } from "../ui/Modal";

export function QuoteBuilderModal({
  open,
  onClose,
  initialCustomerId = "cust-ananya",
  initialCustomerName = "Ananya Verma",
  initialLeadId,
  initialDestination = "Dalhousie",
  initialCheckIn = "2027-01-10",
  initialCheckOut = "2027-01-12",
}: {
  open: boolean;
  onClose: () => void;
  initialCustomerId?: string;
  initialCustomerName?: string;
  initialLeadId?: string;
  initialDestination?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
}) {
  const state = useCommandCentre();

  const [customerName, setCustomerName] = useState(initialCustomerName);
  const [destination, setDestination] = useState(initialDestination);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(2);
  const [mealPlan, setMealPlan] = useState("Breakfast Included");
  const [roomId, setRoomId] = useState(state.rooms[0]?.id ?? "");
  const [includeTrek, setIncludeTrek] = useState(true);
  const [includeTransfer, setIncludeTransfer] = useState(true);
  const [discount, setDiscount] = useState(0);
  const [validUntil, setValidUntil] = useState("2027-01-05");
  const [cancellationTerms, setCancellationTerms] = useState(
    "Free cancellation up to 7 days prior to arrival."
  );

  const selectedRoom = state.rooms.find((r) => r.id === roomId) ?? state.rooms[0];

  const availabilityCheck = selectedRoom
    ? checkRoomConflict({
        propertyId: selectedRoom.propertyId,
        roomId: selectedRoom.id,
        checkIn,
        checkOut,
        bookings: state.bookings,
        blockedDates: state.blockedDates,
      })
    : { hasConflict: false };

  const items: QuoteItem[] = [
    ...(selectedRoom
      ? [
          {
            id: "qi-stay",
            label: `${selectedRoom.name} (2 nights)`,
            category: "Nestyo" as const,
            quantity: 2,
            unitPrice: selectedRoom.baseRate,
          },
        ]
      : []),
    ...(includeTrek
      ? [
          {
            id: "qi-trek",
            label: "Guided Local Experience (Trailo)",
            category: "Trailo" as const,
            quantity: guests,
            unitPrice: 1750,
          },
        ]
      : []),
    ...(includeTransfer
      ? [
          {
            id: "qi-cab",
            label: "Pathankot Transfer (Rido)",
            category: "Rido" as const,
            quantity: 1,
            unitPrice: 4500,
          },
        ]
      : []),
  ];

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const total = Math.max(0, subtotal - discount);

  function handleSave(status: "Draft" | "Sent") {
    createDemoQuote({
      leadId: initialLeadId,
      customerId: initialCustomerId,
      customerName,
      destination,
      checkIn,
      checkOut,
      guests,
      mealPlan,
      items,
      discount,
      taxes: 0,
      inclusions: `${mealPlan}${includeTrek ? ", Guided Walk" : ""}${
        includeTransfer ? ", Private Transfer" : ""
      }`,
      cancellationTerms,
      validUntil,
      status,
    });
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Quote Builder · Proposal & Availability Check"
      subtitle="Adding items to a quote checks inventory without locking rooms until confirmed."
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qb-cust" className="block font-medium mb-1">
              Customer
            </label>
            <input
              id="qb-cust"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
          <div>
            <label htmlFor="qb-dest" className="block font-medium mb-1">
              Destination
            </label>
            <input
              id="qb-dest"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="qb-in" className="block font-medium mb-1">
              Check-in
            </label>
            <input
              id="qb-in"
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
          <div>
            <label htmlFor="qb-out" className="block font-medium mb-1">
              Check-out
            </label>
            <input
              id="qb-out"
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
          <div>
            <label htmlFor="qb-gst" className="block font-medium mb-1">
              Guests
            </label>
            <input
              id="qb-gst"
              type="number"
              min={1}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
        </div>

        {/* Live Availability Indicator */}
        <div className="rounded-[8px] border border-line bg-canvas p-3 space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="qb-room" className="font-semibold text-basalt">
              Stay Room & Live Availability Check
            </label>
            <StatusBadge
              label={availabilityCheck.hasConflict ? "Conflict" : "Available"}
              tone={availabilityCheck.hasConflict ? "red" : "green"}
            />
          </div>
          <select
            id="qb-room"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full rounded-[8px] border border-line bg-surface px-3 py-2"
          >
            {state.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({inr(r.baseRate)}/night)
              </option>
            ))}
          </select>
          {availabilityCheck.hasConflict ? (
            <p className="text-oxidised font-medium">
              {availabilityCheck.reason}
            </p>
          ) : null}
        </div>

        {/* Cross-sell Add-ons */}
        <div className="flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeTrek}
              onChange={(e) => setIncludeTrek(e.target.checked)}
            />
            <span>Add Trailo Experience (₹1,750/pax)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeTransfer}
              onChange={(e) => setIncludeTransfer(e.target.checked)}
            />
            <span>Add Rido Transfer (₹4,500)</span>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="qb-meal" className="block font-medium mb-1">
              Meal Plan
            </label>
            <input
              id="qb-meal"
              value={mealPlan}
              onChange={(e) => setMealPlan(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
          <div>
            <label htmlFor="qb-disc" className="block font-medium mb-1">
              Discount (INR)
            </label>
            <input
              id="qb-disc"
              type="number"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
          <div>
            <label htmlFor="qb-exp" className="block font-medium mb-1">
              Quote Expiry
            </label>
            <input
              id="qb-exp"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full rounded-[8px] border border-line bg-canvas px-2 py-2"
            />
          </div>
        </div>

        <div>
          <label htmlFor="qb-terms" className="block font-medium mb-1">
            Cancellation Terms
          </label>
          <input
            id="qb-terms"
            value={cancellationTerms}
            onChange={(e) => setCancellationTerms(e.target.value)}
            className="w-full rounded-[8px] border border-line bg-canvas px-3 py-2"
          />
        </div>

        <div className="rounded-[8px] border border-line bg-canvas p-3 flex items-center justify-between">
          <span className="text-muted">Quote Total (Version 1)</span>
          <span className="text-lg font-semibold text-basalt tabular-nums">
            {inr(total)}
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSave("Draft")}
            className="rounded-[8px] border border-line px-3.5 py-2 font-medium cursor-pointer"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSave("Sent")}
            className="rounded-[8px] bg-basalt px-4 py-2 font-medium text-surface cursor-pointer"
          >
            Send Demo Quote
          </button>
        </div>
      </div>
    </Modal>
  );
}
