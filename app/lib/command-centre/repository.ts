"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { checkRoomConflict } from "./availability";
import { buildInitialCommandCentreState } from "./fixtures";
import type {
  AiAgent,
  BlockedDate,
  Booking,
  CommandCentreState,
  Departure,
  GuestServiceRequest,
  HousekeepingUnit,
  HqSectionId,
  Lead,
  LeadPriority,
  LeadStatus,
  LostReason,
  Partner,
  PartnerCategory,
  PartnerPersonaType,
  PartnerSectionId,
  PartnerStatus,
  PeriodKey,
  ProductCategory,
  ChannelName,
  Quote,
  RoomType,
  SubscriptionPlan,
  ToastMessage,
  TravellerSectionId,
  TrustCase,
  WorkspaceMode,
} from "./types";

/**
 * Versioned localStorage key for Girivah Command Centre.
 * Intentionally separate from `bh_p0_store_v1` so legacy Bird Heritage data is never overwritten.
 */
export const COMMAND_CENTRE_STORAGE_KEY = "girivah_command_centre_demo_v1";

export interface CommandCentreRepository {
  getState(): CommandCentreState;
  resetDemo(): void;
}

const SERVER_SNAPSHOT: CommandCentreState = buildInitialCommandCentreState();

let state: CommandCentreState = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function emit() {
  listeners.forEach((l) => l());
}

function persist(next: CommandCentreState) {
  if (typeof window === "undefined") return;
  try {
    const { toasts: _ignored, ...serializable } = next;
    void _ignored;
    window.localStorage.setItem(
      COMMAND_CENTRE_STORAGE_KEY,
      JSON.stringify(serializable)
    );
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function ensureInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  try {
    const raw = window.localStorage.getItem(COMMAND_CENTRE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CommandCentreState>;
      const fresh = buildInitialCommandCentreState();
      if (parsed && Array.isArray(parsed.leads) && Array.isArray(parsed.bookings)) {
        const normalizedPartners = Array.isArray(parsed.partners)
          ? parsed.partners.map((p) => ({
              ...p,
              subscriptionPlan:
                p.subscriptionPlan ?? "Network Partner (₹0/mo · 10% comm)",
              onboardingChecklist: Array.isArray(p.onboardingChecklist)
                ? p.onboardingChecklist
                : [
                    { id: "oc-1", label: "Business & contact details verified", done: p.verificationStatus === "Verified" },
                    { id: "oc-2", label: "Required documents & ID collected", done: p.verificationStatus === "Verified" },
                    { id: "oc-3", label: "Commission / subscription agreement signed", done: p.hasNetworkAgreement },
                  ],
            }))
          : fresh.partners;

        state = {
          ...fresh,
          ...parsed,
          partners: normalizedPartners,
          housekeeping: Array.isArray(parsed.housekeeping)
            ? parsed.housekeeping
            : fresh.housekeeping,
          guestRequests: Array.isArray(parsed.guestRequests)
            ? parsed.guestRequests
            : fresh.guestRequests,
          travellerMessages: Array.isArray(parsed.travellerMessages)
            ? parsed.travellerMessages
            : fresh.travellerMessages,
          quotes: Array.isArray(parsed.quotes) ? parsed.quotes : fresh.quotes,
          toasts: [],
        };
        return;
      }
    }
  } catch {
    // Fallback to fresh fixtures
  }
  state = buildInitialCommandCentreState();
  persist(state);
}

function subscribe(listener: () => void): () => void {
  ensureInit();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): CommandCentreState {
  ensureInit();
  return state;
}

function getServerSnapshot(): CommandCentreState {
  return SERVER_SNAPSHOT;
}

export function useCommandCentre(): CommandCentreState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function pushToast(
  message: string,
  tone: ToastMessage["tone"] = "info"
) {
  const id = makeId("toast");
  state = { ...state, toasts: [...state.toasts, { id, tone, message }] };
  emit();
  const timer = setTimeout(() => dismissToast(id), 4000);
  toastTimers.set(id, timer);
}

export function dismissToast(id: string) {
  const t = toastTimers.get(id);
  if (t) {
    clearTimeout(t);
    toastTimers.delete(id);
  }
  if (!state.toasts.some((x) => x.id === id)) return;
  state = { ...state, toasts: state.toasts.filter((x) => x.id !== id) };
  emit();
}

function commit(next: CommandCentreState) {
  state = next;
  persist(state);
  emit();
}

/* Navigation & Workspace Switching (Demo-only, not auth) */
export function setWorkspaceMode(mode: WorkspaceMode) {
  ensureInit();
  commit({
    ...state,
    workspaceMode: mode,
    ...(mode === "hq" ? { hqSection: "overview" as const } : {}),
    ...(mode === "partner" ? { partnerSection: "today" as const } : {}),
    ...(mode === "traveller" ? { travellerSection: "today" as const } : {}),
  });
}

export function setPartnerPersona(persona: PartnerPersonaType) {
  ensureInit();
  commit({ ...state, partnerPersona: persona, partnerSection: "today" });
}

export function setHqSection(section: HqSectionId) {
  ensureInit();
  commit({ ...state, workspaceMode: "hq", hqSection: section });
}

export function setPartnerSection(section: PartnerSectionId) {
  ensureInit();
  commit({ ...state, workspaceMode: "partner", partnerSection: section });
}

export function setTravellerSection(section: TravellerSectionId) {
  ensureInit();
  commit({ ...state, workspaceMode: "traveller", travellerSection: section });
}

export function setPeriod(period: PeriodKey) {
  ensureInit();
  commit({ ...state, period });
}

/* Action Queue */
export function toggleActionItem(id: string) {
  ensureInit();
  commit({
    ...state,
    actionQueue: state.actionQueue.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    ),
  });
}

/* Demand Desk / Leads */
export function createDemoLead(input: {
  customerName: string;
  destination: string;
  checkIn: string;
  checkOut: string;
  travellers: number;
  productInterest: string;
  category: ProductCategory;
  source: ChannelName;
  estimatedValue: number;
  priority: LeadPriority;
  notes?: string;
}): Lead {
  ensureInit();
  const num = 1050 + state.leads.length;
  const lead: Lead = {
    id: makeId("ld"),
    reference: `LD-${num}`,
    customerId: "cust-ananya",
    customerName: input.customerName.trim(),
    destination: input.destination.trim(),
    requestedDates: `${input.checkIn} to ${input.checkOut}`,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    travellers: input.travellers,
    productInterest: input.productInterest.trim(),
    category: input.category,
    source: input.source,
    estimatedValue: input.estimatedValue,
    status: "New",
    priority: input.priority,
    owner: "Unassigned",
    lastActivity: "Created in demo workspace",
    nextFollowUp: "2027-01-02",
    notes: input.notes?.trim() ?? "",
    isSample: true,
  };
  commit({ ...state, leads: [lead, ...state.leads] });
  pushToast(`Lead ${lead.reference} created in demo state.`, "success");
  return lead;
}

export function updateLead(
  id: string,
  patch: Partial<
    Pick<
      Lead,
      "status" | "owner" | "partnerId" | "partnerName" | "lostReason" | "notes" | "priority"
    >
  >
) {
  ensureInit();
  commit({
    ...state,
    leads: state.leads.map((l) =>
      l.id === id
        ? {
            ...l,
            ...patch,
            lastActivity: patch.status
              ? `Status updated to ${patch.status}`
              : patch.owner
              ? `Assigned to ${patch.owner}`
              : l.lastActivity,
          }
        : l
    ),
  });
}

/* Unified Inbox (Local Simulation) */
export function addSimulatedReply(
  conversationId: string,
  body: string,
  direction: "outbound" | "internal" = "outbound"
) {
  ensureInit();
  if (!body.trim()) return;
  const msg = {
    id: makeId("msg"),
    conversationId,
    direction,
    sender: direction === "internal" ? "Internal Note" : "Girivah Demo Operator",
    body: body.trim(),
    timestamp: "2027-01-01 (Local Sim)",
    isSimulated: true,
  };
  commit({
    ...state,
    messages: [...state.messages, msg],
    conversations: state.conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            lastMessageAt: "Just now (Sim)",
            status: direction === "outbound" ? "Waiting Customer" : c.status,
          }
        : c
    ),
  });
  pushToast(
    direction === "internal"
      ? "Internal note saved locally."
      : "Local simulated reply recorded (no external message sent).",
    "info"
  );
}

export function updateConversation(
  id: string,
  patch: Partial<Pick<CommandCentreState["conversations"][number], "assignedOwner" | "status" | "aiState">>
) {
  ensureInit();
  commit({
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === id ? { ...c, ...patch } : c
    ),
  });
}

/* Supply Desk / Partners */
export function registerDemoPartner(input: {
  name: string;
  category: PartnerCategory;
  ecosystem: Partner["ecosystem"];
  destination: string;
  serviceArea: string;
  contactOwner: string;
  phone: string;
  subscriptionPlan?: SubscriptionPlan;
}): Partner {
  ensureInit();
  const partner: Partner = {
    id: makeId("pt"),
    name: input.name.trim(),
    category: input.category,
    ecosystem: input.ecosystem,
    destination: input.destination.trim(),
    serviceArea: input.serviceArea.trim(),
    status: "Application received",
    verificationStatus: "Pending Review",
    operatingStatus: "Operating",
    subscriptionPlan:
      input.subscriptionPlan ?? "Network Partner (₹0/mo · 10% comm)",
    contactOwner: input.contactOwner.trim(),
    phone: input.phone.trim(),
    avgResponseTime: "—",
    bookingsCount: 0,
    revenue: 0,
    commissionRate: 10,
    hasNetworkAgreement: false,
    onboardingChecklist: [
      { id: "oc-1", label: "Business & contact details verified", done: false },
      { id: "oc-2", label: "Required documents & ID collected", done: false },
      { id: "oc-3", label: "Commission / subscription agreement signed", done: false },
    ],
    outstandingTasks: ["Review partner registration & documents"],
    activityHistory: ["2027-01-01: Application received via Supply Desk demo"],
    isSample: true,
  };
  commit({ ...state, partners: [partner, ...state.partners] });
  pushToast(`${partner.name} registered as unverified application.`, "success");
  return partner;
}

export function togglePartnerChecklistItem(partnerId: string, itemId: string) {
  ensureInit();
  commit({
    ...state,
    partners: state.partners.map((p) =>
      p.id === partnerId
        ? {
            ...p,
            onboardingChecklist: p.onboardingChecklist.map((c) =>
              c.id === itemId ? { ...c, done: !c.done } : c
            ),
          }
        : p
    ),
  });
}

export function updatePartnerSubscription(
  partnerId: string,
  subscriptionPlan: SubscriptionPlan,
  hasNetworkAgreement: boolean
) {
  ensureInit();
  commit({
    ...state,
    partners: state.partners.map((p) =>
      p.id === partnerId
        ? {
            ...p,
            subscriptionPlan,
            hasNetworkAgreement,
            activityHistory: [
              `2027-01-01: Commercial plan set to ${subscriptionPlan}`,
              ...p.activityHistory,
            ],
          }
        : p
    ),
  });
  pushToast("Partner commercial agreement updated.", "info");
}

export function updatePartnerStatus(id: string, status: PartnerStatus) {
  ensureInit();
  const verificationStatus =
    status === "Approved" || status === "Active"
      ? "Verified"
      : status === "Documents pending"
      ? "Docs Required"
      : "Pending Review";

  commit({
    ...state,
    partners: state.partners.map((p) =>
      p.id === id
        ? {
            ...p,
            status,
            verificationStatus,
            activityHistory: [
              `2027-01-01: Status updated to ${status}`,
              ...p.activityHistory,
            ],
          }
        : p
    ),
  });
  pushToast(`Partner status updated to ${status}.`, "info");
}

/* Bookings & Nestyo Room Availability */
export function createDemoBooking(input: {
  customerName: string;
  partnerId: string;
  productName: string;
  category: ProductCategory;
  roomId?: string;
  propertyId?: string;
  checkIn: string;
  checkOut: string;
  value: number;
  source: ChannelName;
}): { ok: boolean; error?: string; booking?: Booking } {
  ensureInit();
  if (input.propertyId && input.roomId) {
    const conflict = checkRoomConflict({
      propertyId: input.propertyId,
      roomId: input.roomId,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      bookings: state.bookings,
      blockedDates: state.blockedDates,
    });
    if (conflict.hasConflict) {
      return { ok: false, error: conflict.reason };
    }
  }

  const partner = state.partners.find((p) => p.id === input.partnerId);
  const matchedCustomer = state.customers.find(
    (c) => c.name.toLowerCase() === input.customerName.trim().toLowerCase()
  );
  const booking: Booking = {
    id: makeId("bk"),
    reference: `BK-${2050 + state.bookings.length}`,
    customerId: matchedCustomer?.id ?? "cust-walkin",
    customerName: input.customerName.trim(),
    partnerId: input.partnerId,
    supplierName: partner?.name ?? "Girivah Partner",
    productName: input.productName.trim(),
    category: input.category,
    roomId: input.roomId,
    propertyId: input.propertyId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    value: input.value,
    paymentStatus: "Unpaid",
    supplierStatus: "Pending Supplier",
    fulfilmentStatus: "Awaiting supplier",
    source: input.source,
    owner: "Aarav (HQ)",
    nextAction: "Await supplier confirmation",
    isNetworkGenerated: true,
    isSample: true,
  };
  commit({ ...state, bookings: [booking, ...state.bookings] });
  pushToast(`Booking ${booking.reference} created.`, "success");
  return { ok: true, booking };
}

export function updateBooking(
  id: string,
  patch: Partial<Pick<Booking, "paymentStatus" | "supplierStatus" | "fulfilmentStatus" | "nextAction">>
) {
  ensureInit();
  commit({
    ...state,
    bookings: state.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
  });
}

export function upsertRoomType(room: RoomType) {
  ensureInit();
  const exists = state.rooms.some((r) => r.id === room.id);
  const nextRooms = exists
    ? state.rooms.map((r) => (r.id === room.id ? room : r))
    : [...state.rooms, room];
  commit({ ...state, rooms: nextRooms });
  pushToast(`Room "${room.name}" saved in demo state.`, "success");
}

export function addBlockedDate(input: {
  propertyId: string;
  roomId: string;
  startDate: string;
  endDate: string;
  reason: string;
}): { ok: boolean; error?: string } {
  ensureInit();
  const conflict = checkRoomConflict({
    propertyId: input.propertyId,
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
    ...input,
  };
  commit({ ...state, blockedDates: [block, ...state.blockedDates] });
  pushToast("Blocked dates added.", "success");
  return { ok: true };
}

export function removeBlockedDate(id: string) {
  ensureInit();
  commit({
    ...state,
    blockedDates: state.blockedDates.filter((b) => b.id !== id),
  });
  pushToast("Date block removed.", "info");
}

/* Trailo & Rido */
export function bookDepartureSeat(departureId: string, guestName: string) {
  ensureInit();
  commit({
    ...state,
    departures: state.departures.map((d) =>
      d.id === departureId && d.seatsBooked < d.capacity
        ? {
            ...d,
            seatsBooked: d.seatsBooked + 1,
            guestNames: [...d.guestNames, guestName.trim()],
          }
        : d
    ),
  });
  pushToast(`Added ${guestName} to departure manifest.`, "success");
}

export function assignTripDriver(
  tripId: string,
  driverId: string,
  vehicleId: string
) {
  ensureInit();
  const driver = state.drivers.find((d) => d.id === driverId);
  const vehicle = state.vehicles.find((v) => v.id === vehicleId);
  commit({
    ...state,
    trips: state.trips.map((t) =>
      t.id === tripId
        ? {
            ...t,
            assignedDriverId: driver?.id,
            assignedDriverName: driver?.name,
            assignedVehicleId: vehicle?.id,
            assignedVehicleLabel: vehicle?.model,
            dispatchStatus: "Driver Assigned",
          }
        : t
    ),
  });
  pushToast(`Assigned ${driver?.name ?? "driver"} locally (demo dispatch).`, "success");
}

/* Finance, AI, Traveller */
export function markTransactionReviewed(id: string) {
  ensureInit();
  commit({
    ...state,
    transactions: state.transactions.map((t) =>
      t.id === id ? { ...t, reviewedLocally: !t.reviewedLocally } : t
    ),
  });
}

export function toggleAgentStatus(id: string, status: AiAgent["status"]) {
  ensureInit();
  commit({
    ...state,
    agents: state.agents.map((a) => (a.id === id ? { ...a, status } : a)),
  });
}

export function toggleTravellerTask(id: string) {
  ensureInit();
  commit({
    ...state,
    travellerTasks: state.travellerTasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ),
  });
}

export function addTravellerSupportMessage(sender: string, body: string) {
  ensureInit();
  if (!body.trim()) return;
  const msg = {
    id: makeId("tm"),
    sender,
    body: body.trim(),
    timestamp: "2027-01-01 (Demo)",
  };
  commit({
    ...state,
    travellerMessages: [...(state.travellerMessages ?? []), msg],
  });
  pushToast("Support message saved locally.", "info");
}

export function toggleSavedListing(listingId: string) {
  ensureInit();
  const exists = state.savedListingIds.includes(listingId);
  const next = exists
    ? state.savedListingIds.filter((x) => x !== listingId)
    : [...state.savedListingIds, listingId];
  commit({ ...state, savedListingIds: next });
  pushToast(
    exists ? "Removed from saved places." : "Saved to your trip ideas.",
    "info"
  );
}

export function createDemoReferral(input: {
  fromPartnerName: string;
  toPartnerId: string;
  customerName: string;
  destination: string;
  productType: ProductCategory;
  estimatedValue: number;
}) {
  ensureInit();
  const toPartner = state.partners.find((p) => p.id === input.toPartnerId);
  const referral = {
    id: makeId("ref"),
    reference: `REF-${905 + state.referrals.length}`,
    fromPartnerName: input.fromPartnerName,
    toPartnerId: input.toPartnerId,
    toPartnerName: toPartner?.name ?? "Girivah Partner",
    customerName: input.customerName.trim(),
    destination: input.destination.trim(),
    productType: input.productType,
    status: "Sent" as const,
    estimatedValue: input.estimatedValue,
    createdAt: "2027-01-01",
  };
  commit({ ...state, referrals: [referral, ...state.referrals] });
  pushToast(`Referral ${referral.reference} sent to ${referral.toPartnerName}.`, "success");
}

export function updatePartnerProfile(
  partnerId: string,
  patch: Partial<Pick<Partner, "name" | "destination" | "serviceArea" | "contactOwner" | "phone">>
) {
  ensureInit();
  commit({
    ...state,
    partners: state.partners.map((p) =>
      p.id === partnerId ? { ...p, ...patch } : p
    ),
  });
  pushToast("Partner business profile updated locally.", "success");
}

export function convertLeadToBooking(leadId: string): {
  ok: boolean;
  error?: string;
  booking?: Booking;
} {
  ensureInit();
  const lead = state.leads.find((l) => l.id === leadId);
  if (!lead) return { ok: false, error: "Lead not found." };
  const partner =
    state.partners.find((p) => p.id === lead.partnerId) ?? state.partners[0];
  const booking: Booking = {
    id: makeId("bk"),
    reference: `BK-${2050 + state.bookings.length}`,
    customerId: lead.customerId,
    customerName: lead.customerName,
    partnerId: partner.id,
    supplierName: partner.name,
    productName: lead.productInterest,
    category: lead.category === "Package" ? "Nestyo" : lead.category,
    checkIn: lead.checkIn,
    checkOut: lead.checkOut,
    value: lead.estimatedValue,
    paymentStatus: "Unpaid",
    supplierStatus: "Pending Supplier",
    fulfilmentStatus: "Awaiting supplier",
    source: lead.source,
    owner: lead.owner,
    nextAction: "Confirm supplier availability & collect deposit",
    isNetworkGenerated: true,
    isSample: true,
  };
  commit({
    ...state,
    bookings: [booking, ...state.bookings],
    leads: state.leads.map((l) =>
      l.id === leadId
        ? {
            ...l,
            status: "Won",
            partnerId: partner.id,
            partnerName: partner.name,
            lastActivity: `Converted to ${booking.reference}`,
          }
        : l
    ),
  });
  pushToast(
    `Lead ${lead.reference} converted to Booking ${booking.reference}.`,
    "success"
  );
  return { ok: true, booking };
}

export function updateTrustCaseStatus(
  id: string,
  status: TrustCase["status"]
) {
  ensureInit();
  commit({
    ...state,
    trustCases: state.trustCases.map((tc) =>
      tc.id === id ? { ...tc, status } : tc
    ),
  });
  pushToast(`Quality case updated to ${status}.`, "info");
}

export function createDemoCampaign(input: {
  name: string;
  destination: string;
  product: string;
  channel: ChannelName;
  budget: number;
  owner: string;
}) {
  ensureInit();
  const campaign = {
    id: makeId("cmp"),
    name: input.name.trim(),
    destination: input.destination.trim(),
    product: input.product.trim(),
    channel: input.channel,
    status: "Active" as const,
    budget: input.budget,
    leads: 0,
    qualifiedLeads: 0,
    bookings: 0,
    bookingValue: 0,
    owner: input.owner.trim() || "Priya (HQ)",
    nextAction: "Launch creative & track initial enquiries",
  };
  commit({ ...state, campaigns: [campaign, ...state.campaigns] });
  pushToast(`Campaign "${campaign.name}" added to Growth Desk.`, "success");
}

/* Phase 3: Nestyo Housekeeping & Guest Requests, Trailo Departures, Rido Trips */
export function updateHousekeepingStatus(
  id: string,
  status: HousekeepingUnit["status"]
) {
  ensureInit();
  commit({
    ...state,
    housekeeping: state.housekeeping.map((h) =>
      h.id === id ? { ...h, status } : h
    ),
  });
  pushToast(`Room status set to ${status}.`, "info");
}

export function updateGuestRequestStatus(
  id: string,
  status: GuestServiceRequest["status"]
) {
  ensureInit();
  commit({
    ...state,
    guestRequests: state.guestRequests.map((g) =>
      g.id === id ? { ...g, status } : g
    ),
  });
  pushToast(`Guest request marked ${status}.`, "info");
}

export function createDemoDeparture(input: {
  experienceTitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  capacity: number;
  price: number;
  guideName: string;
  meetingPoint: string;
}) {
  ensureInit();
  const dep: Departure = {
    id: makeId("dep"),
    experienceTitle: input.experienceTitle.trim(),
    destination: input.destination.trim(),
    startDate: input.startDate,
    endDate: input.endDate,
    capacity: input.capacity,
    seatsBooked: 0,
    price: input.price,
    operatorId: "pt-pirpanjal",
    operatorName: "Pir Panjal Trails",
    guideName: input.guideName.trim() || "Nitin Katoch",
    meetingPoint: input.meetingPoint.trim() || "Trailhead Base",
    transportRequired: true,
    readinessStatus: "Guide Pending",
    guestNames: [],
  };
  commit({ ...state, departures: [dep, ...state.departures] });
  pushToast(`Departure "${dep.experienceTitle}" created.`, "success");
}

export function updateDepartureReadiness(
  id: string,
  readinessStatus: Departure["readinessStatus"]
) {
  ensureInit();
  commit({
    ...state,
    departures: state.departures.map((d) =>
      d.id === id ? { ...d, readinessStatus } : d
    ),
  });
  pushToast(`Departure readiness updated to ${readinessStatus}.`, "info");
}

export function createDemoTrip(input: {
  customerName: string;
  pickup: string;
  dropoff: string;
  dateTime: string;
  passengers: number;
  vehicleRequirement: string;
  price: number;
}) {
  ensureInit();
  const trip = {
    id: makeId("trp"),
    reference: `TRP-${405 + state.trips.length}`,
    customerName: input.customerName.trim(),
    pickup: input.pickup.trim(),
    dropoff: input.dropoff.trim(),
    dateTime: input.dateTime.trim(),
    passengers: input.passengers,
    vehicleRequirement: input.vehicleRequirement,
    price: input.price,
    bookingStatus: "Confirmed" as const,
    paymentStatus: "Unpaid" as const,
    dispatchStatus: "Awaiting Dispatch" as const,
  };
  commit({ ...state, trips: [trip, ...state.trips] });
  pushToast(`Trip request ${trip.reference} created.`, "success");
}

export function updateTripStatus(
  id: string,
  dispatchStatus: CommandCentreState["trips"][number]["dispatchStatus"]
) {
  ensureInit();
  commit({
    ...state,
    trips: state.trips.map((t) =>
      t.id === id ? { ...t, dispatchStatus } : t
    ),
  });
  pushToast(`Trip status updated to ${dispatchStatus}.`, "info");
}

/* Phase P6B: Quote Builder */
export function createDemoQuote(input: {
  leadId?: string;
  customerId: string;
  customerName: string;
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  mealPlan: string;
  items: Quote["items"];
  discount: number;
  taxes: number;
  inclusions: string;
  cancellationTerms: string;
  validUntil: string;
  status: Quote["status"];
}): Quote {
  ensureInit();
  const subtotal = input.items.reduce(
    (s, it) => s + it.quantity * it.unitPrice,
    0
  );
  const total = Math.max(0, subtotal - input.discount + input.taxes);
  const quote: Quote = {
    id: makeId("qt"),
    reference: `QT-${302 + state.quotes.length}`,
    leadId: input.leadId,
    customerId: input.customerId,
    customerName: input.customerName.trim(),
    destination: input.destination.trim(),
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    mealPlan: input.mealPlan,
    items: input.items,
    discount: input.discount,
    taxes: input.taxes,
    total,
    inclusions: input.inclusions.trim(),
    cancellationTerms: input.cancellationTerms.trim(),
    validUntil: input.validUntil,
    version: 1,
    status: input.status,
    createdAt: "2027-01-01",
  };
  commit({
    ...state,
    quotes: [quote, ...state.quotes],
    leads: input.leadId
      ? state.leads.map((l) =>
          l.id === input.leadId
            ? {
                ...l,
                status: input.status === "Sent" ? "Quote Sent" : l.status,
                lastActivity: `Quote ${quote.reference} (${quote.status}) created`,
              }
            : l
        )
      : state.leads,
  });
  pushToast(`Quote ${quote.reference} saved (${quote.status}).`, "success");
  return quote;
}

export function updateQuoteStatus(id: string, status: Quote["status"]) {
  ensureInit();
  commit({
    ...state,
    quotes: state.quotes.map((q) => (q.id === id ? { ...q, status } : q)),
  });
  pushToast(`Quote marked ${status}.`, "info");
}

export function resetCommandCentreDemo() {
  state = buildInitialCommandCentreState();
  persist(state);
  emit();
  pushToast("Demo dataset reset to initial connected state.", "info");
}

export const localDemoRepository: CommandCentreRepository = {
  getState: getSnapshot,
  resetDemo: resetCommandCentreDemo,
};

export type { LostReason };
