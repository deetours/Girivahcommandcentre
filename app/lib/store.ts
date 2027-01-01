"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { checkRoomConflict, diffNights } from "./availability";
import { ROOMS, SITE } from "./config";
import { ROOM_DECK_OVERRIDES } from "./content";
import { addDaysIso, addDaysToIso, todayIso } from "./format";
import type {
  BlockedDate,
  Booking,
  BookingStatus,
  ChannelSource,
  Conversation,
  ConversationStatus,
  Enquiry,
  EnquiryStatus,
  Message,
  PaymentStatus,
  Property,
  Room,
  RoomId,
  ToastItem,
} from "./types";

export type {
  BlockedDate,
  Booking,
  BookingStatus,
  ChannelSource,
  Conversation,
  ConversationStatus,
  Enquiry,
  EnquiryStatus,
  Message,
  PaymentStatus,
  Property,
  Room,
  RoomId,
  ToastItem,
} from "./types";

export type EnquirySource = ChannelSource;

export const DEFAULT_PROPERTY_ID = "prop-bird-heritage";

export const SOURCE_LABELS: Record<ChannelSource, string> = {
  website: "वेबसाइट",
  google: "Google",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  airbnb: "Airbnb",
  booking: "Booking.com",
  referral: "जान-पहचान",
  walkin: "सीधा आगमन",
};

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "नई",
  replied: "जवाब दिया",
  followup: "फॉलो-अप",
  confirmed: "पक्की",
  lost: "गई",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  advance_pending: "एडवांस बाकी",
  confirmed: "बुकिंग पक्की",
  checked_in: "चेक-इन",
  completed: "पूरा हुआ",
  cancelled: "रद्द",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  not_required: "आवश्यक नहीं",
  advance_pending: "एडवांस बाकी",
  advance_received: "एडवांस मिला",
  paid: "पूरा भुगतान",
};

const STORAGE_KEY = "bh_p0_store_v1";

function makeId(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function buildSeedProperty(): Property {
  return {
    id: DEFAULT_PROPERTY_ID,
    slug: "bird-heritage",
    name: SITE.name,
    nameHi: SITE.nameHi,
    locationLabel: SITE.locationLabel,
    whatsapp: SITE.whatsapp,
    checkInTime: "12:00 PM",
    checkOutTime: "10:00 AM",
    houseRules: "शांत पहाड़ी परिवेश · घर का बना सादा भोजन (मांग अनुसार)",
    ownershipLine: SITE.ownershipLine,
    isSample: true,
  };
}

export function buildSeedRooms(propertyId = DEFAULT_PROPERTY_ID): Room[] {
  return ROOMS.map((r) => {
    const ov = ROOM_DECK_OVERRIDES[r.id];
    return {
      id: r.id,
      propertyId,
      nameHi: ov.nameHi,
      nameEn: ov.nameEn,
      rate: r.rate,
      capacity: ov.capacity,
      bed: ov.bed,
      bath: ov.bath,
      balcony: ov.balcony,
      perks: [...ov.perks],
      assetId: ov.assetId,
      isActive: true,
    };
  });
}

export function buildSeedEnquiries(
  rooms: Room[] = buildSeedRooms(),
  propertyId = DEFAULT_PROPERTY_ID
): Enquiry[] {
  const rateOf = (roomId: RoomId) =>
    rooms.find((r) => r.id === roomId)?.rate ?? 2200;

  const rows: Omit<Enquiry, "propertyId" | "checkOut" | "value" | "isSeed">[] = [
    {
      id: "seed-1",
      name: "अमित शर्मा",
      phone: "9816001101",
      source: "website",
      createdAt: addDaysIso(0),
      checkIn: addDaysIso(8),
      nights: 3,
      guests: 2,
      roomId: "meadow",
      status: "new",
      notes: "सुबह की बस से Aut उतरेंगे, टैक्सी पूछी है।",
      isSimulated: false,
    },
    {
      id: "seed-2",
      name: "प्रिया मेहता",
      phone: "9871002202",
      source: "website",
      createdAt: addDaysIso(0),
      checkIn: addDaysIso(12),
      nights: 4,
      guests: 4,
      roomId: "loft",
      status: "new",
      notes: "परिवार के साथ, 2 बच्चे।",
      isSimulated: false,
    },
    {
      id: "seed-3",
      name: "रोहित वर्मा",
      phone: "9811003303",
      source: "whatsapp",
      createdAt: addDaysIso(-1),
      checkIn: addDaysIso(6),
      nights: 2,
      guests: 2,
      roomId: "deodar",
      status: "replied",
      notes: "दरें भेज दी हैं, शाम तक बताएँगे।",
      isSimulated: true,
    },
    {
      id: "seed-4",
      name: "नेहा कपूर",
      phone: "@nehakapoor_travel",
      source: "instagram",
      createdAt: addDaysIso(-2),
      checkIn: addDaysIso(15),
      nights: 3,
      guests: 2,
      roomId: "meadow",
      status: "followup",
      notes: "Instagram DM पर बालकनी वाला कमरा पूछा था।",
      isSimulated: true,
    },
    {
      id: "seed-5",
      name: "सौरभ नेगी",
      phone: "9816005505",
      source: "google",
      createdAt: addDaysIso(-3),
      checkIn: addDaysIso(5),
      nights: 3,
      guests: 2,
      roomId: "deodar",
      status: "confirmed",
      notes: "advance UPI से आ गया।",
      isSimulated: true,
    },
    {
      id: "seed-6",
      name: "कविता ठाकुर",
      phone: "9418006606",
      source: "referral",
      createdAt: addDaysIso(-4),
      checkIn: addDaysIso(18),
      nights: 4,
      guests: 5,
      roomId: "loft",
      status: "confirmed",
      notes: "कुल्लू वाले परिचित के माध्यम से।",
      isSimulated: true,
    },
    {
      id: "seed-7",
      name: "अंकित बंसल",
      phone: "9910007707",
      source: "booking",
      createdAt: addDaysIso(-5),
      checkIn: addDaysIso(10),
      nights: 3,
      guests: 2,
      roomId: "meadow",
      status: "confirmed",
      notes: "Booking.com से आया (नमूना OTA रिकॉर्ड)।",
      isSimulated: true,
    },
    {
      id: "seed-8",
      name: "दीपिका राणा",
      phone: "9815008808",
      source: "website",
      createdAt: addDaysIso(-7),
      checkIn: addDaysIso(22),
      nights: 2,
      guests: 2,
      roomId: "deodar",
      status: "followup",
      notes: "तारीख़ आगे बढ़ाने पर विचार।",
      isSimulated: false,
    },
    {
      id: "seed-9",
      name: "मनीष चौहान",
      phone: "9814009909",
      source: "whatsapp",
      createdAt: addDaysIso(-9),
      checkIn: addDaysIso(28),
      nights: 3,
      guests: 3,
      roomId: "meadow",
      status: "confirmed",
      notes: "सीधी बात से पक्का हुआ।",
      isSimulated: true,
    },
    {
      id: "seed-10",
      name: "विवेक गुप्ता",
      phone: "9818001010",
      source: "google",
      createdAt: addDaysIso(-11),
      checkIn: addDaysIso(40),
      nights: 2,
      guests: 2,
      roomId: "deodar",
      status: "lost",
      notes: "छुट्टी रद्द हो गई।",
      isSimulated: true,
    },
  ];

  return rows.map((row) => ({
    ...row,
    propertyId,
    checkOut: addDaysToIso(row.checkIn, row.nights),
    value: row.nights * rateOf(row.roomId),
    isSeed: true,
  }));
}

export function buildSeedConversations(
  propertyId = DEFAULT_PROPERTY_ID
): { conversations: Conversation[]; messages: Message[] } {
  const conversations: Conversation[] = [
    {
      id: "conv-ig-1",
      propertyId,
      channel: "instagram",
      guestName: "नेहा कपूर",
      guestHandle: "@nehakapoor_travel",
      roomId: "meadow",
      checkIn: addDaysIso(15),
      nights: 3,
      guests: 2,
      status: "unread",
      linkedEnquiryId: "seed-4",
      isSeed: true,
      isSimulated: true,
      updatedAt: addDaysIso(0),
    },
    {
      id: "conv-wa-1",
      propertyId,
      channel: "whatsapp",
      guestName: "रोहित वर्मा",
      guestHandle: "9811003303",
      roomId: "deodar",
      checkIn: addDaysIso(6),
      nights: 2,
      guests: 2,
      status: "replied",
      linkedEnquiryId: "seed-3",
      isSeed: true,
      isSimulated: true,
      updatedAt: addDaysIso(-1),
    },
    {
      id: "conv-web-1",
      propertyId,
      channel: "website",
      guestName: "अमित शर्मा",
      guestHandle: "9816001101",
      roomId: "meadow",
      checkIn: addDaysIso(8),
      nights: 3,
      guests: 2,
      status: "unread",
      linkedEnquiryId: "seed-1",
      isSeed: true,
      isSimulated: false,
      updatedAt: addDaysIso(0),
    },
  ];

  const messages: Message[] = [
    {
      id: "msg-1",
      conversationId: "conv-ig-1",
      propertyId,
      direction: "inbound",
      body: "नमस्ते, क्या आपके पास 2 लोगों के लिए अगले सप्ताह कमरा उपलब्ध है?",
      timestamp: `${addDaysIso(0)} 10:15`,
      isSimulated: true,
    },
    {
      id: "msg-2",
      conversationId: "conv-wa-1",
      propertyId,
      direction: "inbound",
      body: "देवदार कक्ष 2 रातों के लिए खाली है क्या?",
      timestamp: `${addDaysIso(-1)} 17:40`,
      isSimulated: true,
    },
    {
      id: "msg-3",
      conversationId: "conv-wa-1",
      propertyId,
      direction: "outbound",
      body: "नमस्ते रोहित जी! देवदार कक्ष उपलब्ध है। दर ₹1,800/रात (नमूना) है।",
      timestamp: `${addDaysIso(-1)} 17:52`,
      isSimulated: true,
    },
    {
      id: "msg-4",
      conversationId: "conv-web-1",
      propertyId,
      direction: "inbound",
      body: "सुबह की बस से Aut उतरेंगे, घास-मैदान कक्ष 3 रातों के लिए चाहिए।",
      timestamp: `${addDaysIso(0)} 09:20`,
      isSimulated: false,
    },
  ];

  return { conversations, messages };
}

export function buildSeedBookings(
  rooms: Room[] = buildSeedRooms(),
  propertyId = DEFAULT_PROPERTY_ID
): Booking[] {
  const rateOf = (roomId: RoomId) =>
    rooms.find((r) => r.id === roomId)?.rate ?? 2200;

  return [
    {
      id: "bk-1",
      propertyId,
      roomId: "deodar",
      enquiryId: "seed-5",
      guestName: "सौरभ नेगी",
      guestPhone: "9816005505",
      checkIn: addDaysIso(5),
      checkOut: addDaysToIso(addDaysIso(5), 3),
      nights: 3,
      guests: 2,
      totalAmount: 3 * rateOf("deodar"),
      source: "google",
      status: "confirmed",
      paymentStatus: "advance_received",
      notes: "Aut से टैक्सी जानकारी देनी है।",
      isSeed: true,
      isSimulated: true,
      createdAt: addDaysIso(-3),
    },
    {
      id: "bk-2",
      propertyId,
      roomId: "meadow",
      enquiryId: "seed-7",
      guestName: "अंकित बंसल",
      guestPhone: "9910007707",
      checkIn: addDaysIso(10),
      checkOut: addDaysToIso(addDaysIso(10), 3),
      nights: 3,
      guests: 2,
      totalAmount: 3 * rateOf("meadow"),
      source: "booking",
      status: "confirmed",
      paymentStatus: "paid",
      notes: "Booking.com सिमुलेशन रिकॉर्ड।",
      isSeed: true,
      isSimulated: true,
      createdAt: addDaysIso(-5),
    },
    {
      id: "bk-3",
      propertyId,
      roomId: "loft",
      enquiryId: "seed-6",
      guestName: "कविता ठाकुर",
      guestPhone: "9418006606",
      checkIn: addDaysIso(18),
      checkOut: addDaysToIso(addDaysIso(18), 4),
      nights: 4,
      guests: 5,
      totalAmount: 4 * rateOf("loft"),
      source: "referral",
      status: "confirmed",
      paymentStatus: "advance_received",
      notes: "परिवार के साथ आगमन।",
      isSeed: true,
      isSimulated: true,
      createdAt: addDaysIso(-4),
    },
    {
      id: "bk-4",
      propertyId,
      roomId: "deodar",
      guestName: "मीरा जोशी",
      guestPhone: "9816004411",
      checkIn: addDaysIso(2),
      checkOut: addDaysToIso(addDaysIso(2), 2),
      nights: 2,
      guests: 2,
      totalAmount: 2 * rateOf("deodar"),
      source: "airbnb",
      status: "advance_pending",
      paymentStatus: "advance_pending",
      notes: "Airbnb सिमुलेशन आरक्षण।",
      isSeed: true,
      isSimulated: true,
      createdAt: addDaysIso(-1),
    },
  ];
}

export function buildSeedBlockedDates(
  propertyId = DEFAULT_PROPERTY_ID
): BlockedDate[] {
  return [
    {
      id: "blk-1",
      propertyId,
      roomId: "loft",
      startDate: addDaysIso(1),
      endDate: addDaysIso(3),
      reason: "लकड़ी पॉलिश व सफ़ाई",
      createdAt: addDaysIso(-2),
    },
  ];
}

export interface StoreSnapshot {
  property: Property;
  rooms: Room[];
  enquiries: Enquiry[];
  conversations: Conversation[];
  messages: Message[];
  bookings: Booking[];
  blockedDates: BlockedDate[];
  lastAddedId: string | null;
  toasts: ToastItem[];
}

function buildFreshSeedState(): Omit<StoreSnapshot, "toasts" | "lastAddedId"> {
  const property = buildSeedProperty();
  const rooms = buildSeedRooms(property.id);
  const enquiries = buildSeedEnquiries(rooms, property.id);
  const { conversations, messages } = buildSeedConversations(property.id);
  const bookings = buildSeedBookings(rooms, property.id);
  const blockedDates = buildSeedBlockedDates(property.id);
  return { property, rooms, enquiries, conversations, messages, bookings, blockedDates };
}

/**
 * [P1-1] Module-level cached constant for getServerSnapshot to avoid infinite re-renders.
 * Never calls Date.now().
 */
const SERVER_SNAPSHOT: StoreSnapshot = {
  property: {
    id: DEFAULT_PROPERTY_ID,
    slug: "bird-heritage",
    name: SITE.name,
    nameHi: SITE.nameHi,
    locationLabel: SITE.locationLabel,
    whatsapp: SITE.whatsapp,
    checkInTime: "12:00 PM",
    checkOutTime: "10:00 AM",
    houseRules: "",
    ownershipLine: SITE.ownershipLine,
    isSample: true,
  },
  rooms: [],
  enquiries: [],
  conversations: [],
  messages: [],
  bookings: [],
  blockedDates: [],
  lastAddedId: null,
  toasts: [],
};

let state: StoreSnapshot = {
  ...SERVER_SNAPSHOT,
};

let initialized = false;
const listeners = new Set<() => void>();
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  listeners.forEach((fn) => fn());
}

function persistState(s: StoreSnapshot) {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      property: s.property,
      rooms: s.rooms,
      enquiries: s.enquiries,
      conversations: s.conversations,
      messages: s.messages,
      bookings: s.bookings,
      blockedDates: s.blockedDates,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function ensureClientInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreSnapshot>;
      if (parsed.property && Array.isArray(parsed.rooms) && Array.isArray(parsed.enquiries)) {
        const fallback = buildFreshSeedState();
        state = {
          ...state,
          property: parsed.property,
          rooms: parsed.rooms,
          enquiries: parsed.enquiries,
          conversations: Array.isArray(parsed.conversations)
            ? parsed.conversations
            : fallback.conversations,
          messages: Array.isArray(parsed.messages)
            ? parsed.messages
            : fallback.messages,
          bookings: Array.isArray(parsed.bookings)
            ? parsed.bookings
            : fallback.bookings,
          blockedDates: Array.isArray(parsed.blockedDates)
            ? parsed.blockedDates
            : fallback.blockedDates,
        };
        return;
      }
    }
  } catch {
    // Fallback to fresh seed
  }
  const fresh = buildFreshSeedState();
  state = { ...state, ...fresh };
  persistState(state);
}

export function subscribe(listener: () => void): () => void {
  ensureClientInit();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): StoreSnapshot {
  ensureClientInit();
  return state;
}

export function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

export function useStore(): StoreSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

export function pushToast(toast: Omit<ToastItem, "id">): string {
  const id = makeId("toast");
  const item: ToastItem = { ...toast, id };
  state = { ...state, toasts: [...state.toasts, item] };
  emit();

  const duration = toast.actionLabel ? 6500 : 3800;
  const timer = setTimeout(() => {
    dismissToast(id);
  }, duration);
  toastTimers.set(id, timer);
  return id;
}

export function dismissToast(id: string) {
  const timer = toastTimers.get(id);
  if (timer) {
    clearTimeout(timer);
    toastTimers.delete(id);
  }
  if (!state.toasts.some((t) => t.id === id)) return;
  state = { ...state, toasts: state.toasts.filter((t) => t.id !== id) };
  emit();
}

export function addEnquiry(input: {
  name: string;
  phone: string;
  checkIn: string;
  nights: number;
  guests: number;
  roomId: RoomId;
  source?: ChannelSource;
  notes?: string;
}): Enquiry {
  ensureClientInit();
  const room = state.rooms.find((r) => r.id === input.roomId) ?? state.rooms[0];
  const rate = room?.rate ?? 2200;
  const newItem: Enquiry = {
    id: makeId("enq"),
    propertyId: state.property.id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    source: input.source ?? "website",
    createdAt: todayIso(),
    checkIn: input.checkIn,
    checkOut: addDaysToIso(input.checkIn, input.nights),
    nights: input.nights,
    guests: input.guests,
    roomId: input.roomId,
    status: "new",
    notes: input.notes?.trim() ?? "",
    value: input.nights * rate,
    isSeed: false,
    isSimulated: false,
  };

  const convId = makeId("conv");
  const newConv: Conversation = {
    id: convId,
    propertyId: state.property.id,
    channel: "website",
    guestName: newItem.name,
    guestHandle: newItem.phone || "वेबसाइट फॉर्म",
    roomId: newItem.roomId,
    checkIn: newItem.checkIn,
    nights: newItem.nights,
    guests: newItem.guests,
    status: "unread",
    linkedEnquiryId: newItem.id,
    isSeed: false,
    isSimulated: false,
    updatedAt: todayIso(),
  };

  const newMsg: Message = {
    id: makeId("msg"),
    conversationId: convId,
    propertyId: state.property.id,
    direction: "inbound",
    body: `${newItem.checkIn} से ${newItem.nights} रातों के लिए ${room?.nameHi ?? newItem.roomId} की पूछताछ (${newItem.guests} मेहमान)।`,
    timestamp: `${todayIso()} अभी`,
    isSimulated: false,
  };

  state = {
    ...state,
    enquiries: [newItem, ...state.enquiries],
    conversations: [newConv, ...state.conversations],
    messages: [...state.messages, newMsg],
    lastAddedId: newItem.id,
  };
  persistState(state);
  emit();
  return newItem;
}

export function updateEnquiry(id: string, patch: Partial<Omit<Enquiry, "id" | "value">>) {
  ensureClientInit();
  const next = state.enquiries.map((item) => {
    if (item.id !== id) return item;
    const updated = { ...item, ...patch };
    const room = state.rooms.find((r) => r.id === updated.roomId);
    updated.checkOut = addDaysToIso(updated.checkIn, updated.nights);
    updated.value = updated.nights * (room?.rate ?? 2200);
    return updated;
  });
  state = { ...state, enquiries: next };
  persistState(state);
  emit();
}

export function bulkUpdateStatus(ids: string[], status: EnquiryStatus) {
  ensureClientInit();
  const idSet = new Set(ids);
  const next = state.enquiries.map((item) =>
    idSet.has(item.id) ? { ...item, status } : item
  );
  state = { ...state, enquiries: next };
  persistState(state);
  emit();
}

export function removeWithUndo(ids: string[], label?: string) {
  ensureClientInit();
  const idSet = new Set(ids);
  const removedWithIndex = state.enquiries
    .map((item, index) => ({ item, index }))
    .filter((entry) => idSet.has(entry.item.id));

  if (removedWithIndex.length === 0) return;

  const next = state.enquiries.filter((item) => !idSet.has(item.id));
  state = { ...state, enquiries: next };
  persistState(state);
  emit();

  const msg =
    label ??
    (removedWithIndex.length === 1
      ? `${removedWithIndex[0].item.name} को हटाया गया`
      : `${removedWithIndex.length} प्रविष्टियाँ हटाई गईं`);

  pushToast({
    tone: "warn",
    message: msg,
    actionLabel: "वापस लाएँ",
    onAction: () => {
      const restored = [...state.enquiries];
      for (const { item, index } of removedWithIndex) {
        if (!restored.some((x) => x.id === item.id)) {
          const insertAt = Math.min(index, restored.length);
          restored.splice(insertAt, 0, item);
        }
      }
      state = { ...state, enquiries: restored };
      persistState(state);
      emit();
    },
  });
}

export function updateProperty(patch: Partial<Omit<Property, "id" | "slug">>) {
  ensureClientInit();
  state = {
    ...state,
    property: { ...state.property, ...patch },
  };
  persistState(state);
  emit();
}

export function updateRoom(roomId: RoomId, patch: Partial<Omit<Room, "id" | "propertyId">>) {
  ensureClientInit();
  state = {
    ...state,
    rooms: state.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
  };
  persistState(state);
  emit();
}

export function addConversationMessage(
  conversationId: string,
  body: string,
  direction: "inbound" | "outbound" = "outbound"
) {
  ensureClientInit();
  const conv = state.conversations.find((c) => c.id === conversationId);
  if (!conv || !body.trim()) return;
  const msg: Message = {
    id: makeId("msg"),
    conversationId,
    propertyId: conv.propertyId,
    direction,
    body: body.trim(),
    timestamp: `${todayIso()} अभी`,
    isSimulated: conv.isSimulated,
  };
  state = {
    ...state,
    messages: [...state.messages, msg],
    conversations: state.conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            status: direction === "outbound" ? "replied" : "unread",
            updatedAt: todayIso(),
          }
        : c
    ),
  };
  persistState(state);
  emit();
}

export function updateConversationStatus(id: string, status: ConversationStatus) {
  ensureClientInit();
  state = {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === id ? { ...c, status, updatedAt: todayIso() } : c
    ),
  };
  persistState(state);
  emit();
}

export function createBookingFromEnquiry(
  enquiryId: string,
  initialStatus: BookingStatus = "confirmed"
): { ok: boolean; error?: string; booking?: Booking } {
  ensureClientInit();
  const enq = state.enquiries.find((e) => e.id === enquiryId);
  if (!enq) return { ok: false, error: "पूछताछ नहीं मिली।" };

  const checkOut = enq.checkOut || addDaysToIso(enq.checkIn, enq.nights);
  const conflict = checkRoomConflict({
    propertyId: enq.propertyId,
    roomId: enq.roomId,
    checkIn: enq.checkIn,
    checkOut,
    bookings: state.bookings,
    blockedDates: state.blockedDates,
  });

  if (conflict.hasConflict) {
    return { ok: false, error: conflict.reason };
  }

  const booking: Booking = {
    id: makeId("bk"),
    propertyId: enq.propertyId,
    roomId: enq.roomId,
    enquiryId: enq.id,
    guestName: enq.name,
    guestPhone: enq.phone,
    checkIn: enq.checkIn,
    checkOut,
    nights: enq.nights,
    guests: enq.guests,
    totalAmount: enq.value,
    source: enq.source,
    status: initialStatus,
    paymentStatus:
      initialStatus === "advance_pending" ? "advance_pending" : "advance_received",
    notes: enq.notes,
    isSeed: false,
    isSimulated: Boolean(enq.isSimulated),
    createdAt: todayIso(),
  };

  state = {
    ...state,
    bookings: [booking, ...state.bookings],
    enquiries: state.enquiries.map((e) =>
      e.id === enquiryId ? { ...e, status: "confirmed" } : e
    ),
    conversations: state.conversations.map((c) =>
      c.linkedEnquiryId === enquiryId
        ? { ...c, status: "converted", linkedBookingId: booking.id }
        : c
    ),
  };
  persistState(state);
  emit();
  return { ok: true, booking };
}

export function createManualBooking(input: {
  roomId: RoomId;
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  source: ChannelSource;
  status?: BookingStatus;
  paymentStatus?: PaymentStatus;
  notes?: string;
}): { ok: boolean; error?: string; booking?: Booking } {
  ensureClientInit();
  const conflict = checkRoomConflict({
    propertyId: state.property.id,
    roomId: input.roomId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    bookings: state.bookings,
    blockedDates: state.blockedDates,
  });

  if (conflict.hasConflict) {
    return { ok: false, error: conflict.reason };
  }

  const nights = Math.max(1, diffNights(input.checkIn, input.checkOut));
  const room = state.rooms.find((r) => r.id === input.roomId);
  const booking: Booking = {
    id: makeId("bk"),
    propertyId: state.property.id,
    roomId: input.roomId,
    guestName: input.guestName.trim(),
    guestPhone: input.guestPhone.trim(),
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights,
    guests: input.guests,
    totalAmount: nights * (room?.rate ?? 2200),
    source: input.source,
    status: input.status ?? "confirmed",
    paymentStatus: input.paymentStatus ?? "advance_pending",
    notes: input.notes?.trim() ?? "",
    isSeed: false,
    isSimulated: input.source === "airbnb" || input.source === "booking",
    createdAt: todayIso(),
  };

  state = { ...state, bookings: [booking, ...state.bookings] };
  persistState(state);
  emit();
  return { ok: true, booking };
}

export function updateBooking(
  id: string,
  patch: Partial<Omit<Booking, "id" | "propertyId">>
): { ok: boolean; error?: string } {
  ensureClientInit();
  const existing = state.bookings.find((b) => b.id === id);
  if (!existing) return { ok: false, error: "बुकिंग नहीं मिली।" };

  const nextRoomId = patch.roomId ?? existing.roomId;
  const nextCheckIn = patch.checkIn ?? existing.checkIn;
  const nextCheckOut = patch.checkOut ?? existing.checkOut;
  const nextStatus = patch.status ?? existing.status;

  if (nextStatus !== "cancelled") {
    const conflict = checkRoomConflict({
      propertyId: existing.propertyId,
      roomId: nextRoomId,
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      bookings: state.bookings,
      blockedDates: state.blockedDates,
      excludeBookingId: id,
    });
    if (conflict.hasConflict) {
      return { ok: false, error: conflict.reason };
    }
  }

  const nights = Math.max(1, diffNights(nextCheckIn, nextCheckOut));
  const room = state.rooms.find((r) => r.id === nextRoomId);

  state = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === id
        ? {
            ...b,
            ...patch,
            nights,
            totalAmount: patch.totalAmount ?? nights * (room?.rate ?? 2200),
          }
        : b
    ),
  };
  persistState(state);
  emit();
  return { ok: true };
}

export function cancelBooking(id: string) {
  updateBooking(id, { status: "cancelled" });
}

export function addBlockedDate(input: {
  roomId: RoomId;
  startDate: string;
  endDate: string;
  reason: string;
}): { ok: boolean; error?: string; block?: BlockedDate } {
  ensureClientInit();
  const conflict = checkRoomConflict({
    propertyId: state.property.id,
    roomId: input.roomId,
    checkIn: input.startDate,
    checkOut: input.endDate,
    bookings: state.bookings,
    blockedDates: state.blockedDates,
  });
  if (conflict.hasConflict) {
    return { ok: false, error: conflict.reason };
  }

  const block: BlockedDate = {
    id: makeId("blk"),
    propertyId: state.property.id,
    roomId: input.roomId,
    startDate: input.startDate,
    endDate: input.endDate,
    reason: input.reason.trim() || "मैन्युअल ब्लॉक",
    createdAt: todayIso(),
  };

  state = { ...state, blockedDates: [block, ...state.blockedDates] };
  persistState(state);
  emit();
  return { ok: true, block };
}

export function removeBlockedDate(id: string) {
  ensureClientInit();
  state = {
    ...state,
    blockedDates: state.blockedDates.filter((b) => b.id !== id),
  };
  persistState(state);
  emit();
}

export function resetSeedData() {
  const fresh = buildFreshSeedState();
  state = { ...state, ...fresh, lastAddedId: null };
  persistState(state);
  emit();
  pushToast({
    tone: "ok",
    message: "नमूना डेटा ताज़ा कर दिया गया (आज की नई पूछताछ तैयार)।",
  });
}
