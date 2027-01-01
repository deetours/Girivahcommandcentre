import type { BlockedDate, Booking, RoomId } from "./types";

export interface ConflictResult {
  hasConflict: boolean;
  reason?: string;
  conflictingBooking?: Booking;
  conflictingBlock?: BlockedDate;
}

/**
 * Half-open interval overlap check: [startA, endA) vs [startB, endB)
 * Checkout and check-in on the same day (e.g. 10-12 and 12-14) do NOT overlap.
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
  roomId: RoomId;
  checkIn: string;
  checkOut: string;
  bookings: Booking[];
  blockedDates: BlockedDate[];
  excludeBookingId?: string;
  excludeBlockId?: string;
}): ConflictResult {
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
      reason: "चेक-आउट तारीख़ चेक-इन के बाद की होनी चाहिए।",
    };
  }

  for (const b of bookings) {
    if (b.id === excludeBookingId) continue;
    if (b.propertyId !== propertyId || b.roomId !== roomId) continue;
    if (b.status === "cancelled") continue;

    if (intervalsOverlap(b.checkIn, b.checkOut, checkIn, checkOut)) {
      return {
        hasConflict: true,
        reason: `${b.guestName} की बुकिंग (${b.checkIn} से ${b.checkOut}) इन तारीख़ों से टकरा रही है।`,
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
        reason: `कमरा इन तारीख़ों में ब्लॉक है (${blk.reason || "मैन्युअल ब्लॉक"})।`,
        conflictingBlock: blk,
      };
    }
  }

  return { hasConflict: false };
}

export function getRoomDateStatus(params: {
  propertyId: string;
  roomId: RoomId;
  date: string;
  bookings: Booking[];
  blockedDates: BlockedDate[];
}): { status: "available" | "occupied" | "blocked"; label: string } {
  const { propertyId, roomId, date, bookings, blockedDates } = params;

  const booking = bookings.find(
    (b) =>
      b.propertyId === propertyId &&
      b.roomId === roomId &&
      b.status !== "cancelled" &&
      b.checkIn <= date &&
      date < b.checkOut
  );
  if (booking) {
    return { status: "occupied", label: booking.guestName };
  }

  const block = blockedDates.find(
    (blk) =>
      blk.propertyId === propertyId &&
      blk.roomId === roomId &&
      blk.startDate <= date &&
      date < blk.endDate
  );
  if (block) {
    return { status: "blocked", label: block.reason || "ब्लॉक" };
  }

  return { status: "available", label: "उपलब्ध" };
}
