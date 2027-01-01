import type { BlockedDate, Booking } from "./types";

export interface ConflictCheckResult {
  hasConflict: boolean;
  reason?: string;
  conflictingBooking?: Booking;
  conflictingBlock?: BlockedDate;
}

/**
 * Half-open interval overlap check: [startA, endA) vs [startB, endB)
 * Same-day checkout and check-in (e.g. 2027-01-03..2027-01-05 and 2027-01-05..2027-01-07)
 * do NOT overlap.
 */
export function intervalsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

export function diffNights(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`).getTime();
  const end = new Date(`${checkOut}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86400000));
}

export function checkRoomConflict(params: {
  propertyId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  bookings: Booking[];
  blockedDates: BlockedDate[];
  excludeBookingId?: string;
  excludeBlockId?: string;
}): ConflictCheckResult {
  const {
    propertyId,
    roomId,
    checkIn,
    checkOut,
    bookings,
    blockedDates,
    excludeBookingId,
    excludeBlockId,
  } = params;

  if (!checkIn || !checkOut || checkOut <= checkIn) {
    return {
      hasConflict: true,
      reason: "Check-out date must be after check-in date.",
    };
  }

  for (const b of bookings) {
    if (b.id === excludeBookingId) continue;
    if (b.propertyId !== propertyId || b.roomId !== roomId) continue;
    if (b.fulfilmentStatus === "Cancelled") continue;

    if (intervalsOverlap(b.checkIn, b.checkOut, checkIn, checkOut)) {
      return {
        hasConflict: true,
        reason: `Conflicts with ${b.customerName}'s booking (${b.reference}: ${b.checkIn} to ${b.checkOut}).`,
        conflictingBooking: b,
      };
    }
  }

  for (const blk of blockedDates) {
    if (blk.id === excludeBlockId) continue;
    if (blk.propertyId !== propertyId || blk.roomId !== roomId) continue;

    if (intervalsOverlap(blk.startDate, blk.endDate, checkIn, checkOut)) {
      return {
        hasConflict: true,
        reason: `Room is blocked for ${blk.startDate} to ${blk.endDate} (${blk.reason || "Manual block"}).`,
        conflictingBlock: blk,
      };
    }
  }

  return { hasConflict: false };
}

export function getRoomDateStatus(params: {
  propertyId: string;
  roomId: string;
  date: string;
  bookings: Booking[];
  blockedDates: BlockedDate[];
}): { status: "available" | "occupied" | "blocked"; label: string } {
  const { propertyId, roomId, date, bookings, blockedDates } = params;

  const booking = bookings.find(
    (b) =>
      b.propertyId === propertyId &&
      b.roomId === roomId &&
      b.fulfilmentStatus !== "Cancelled" &&
      b.checkIn <= date &&
      date < b.checkOut
  );
  if (booking) {
    return { status: "occupied", label: booking.customerName };
  }

  const block = blockedDates.find(
    (blk) =>
      blk.propertyId === propertyId &&
      blk.roomId === roomId &&
      blk.startDate <= date &&
      date < blk.endDate
  );
  if (block) {
    return { status: "blocked", label: block.reason || "Blocked" };
  }

  return { status: "available", label: "Available" };
}
