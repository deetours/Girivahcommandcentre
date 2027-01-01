export type WorkspaceMode = "hq" | "partner" | "traveller";

export type PartnerPersonaType = "hotel" | "trek" | "transport";

export type HqSectionId =
  | "overview"
  | "action-queue"
  | "unified-inbox"
  | "demand-desk"
  | "supply-desk"
  | "booking-operations"
  | "customers"
  | "nestyo"
  | "trailo"
  | "rido"
  | "marketplace"
  | "finance"
  | "growth"
  | "trust"
  | "intelligence"
  | "ai-workforce"
  | "settings";

export type PartnerSectionId =
  | "today"
  | "calendar"
  | "leads-inbox"
  | "bookings"
  | "availability"
  | "daily-ops"
  | "revenue-payouts"
  | "referrals"
  | "my-business"
  | "products-offers"
  | "nestyo-workspace"
  | "ai-integrations"
  | "settings";

export type TravellerSectionId =
  | "today"
  | "trips"
  | "explore"
  | "tasks-docs"
  | "payments"
  | "messages-support"
  | "saved"
  | "profile";

export type PeriodKey = "7d" | "30d" | "90d";

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Matched"
  | "Quote Sent"
  | "Follow-up"
  | "Won"
  | "Lost";

export type LeadPriority = "Hot" | "Warm" | "Cold";

export type LostReason =
  | "No availability"
  | "Price too high"
  | "Customer did not respond"
  | "Slow response"
  | "Destination changed"
  | "Competitor selected"
  | "Supplier declined"
  | "Service mismatch"
  | "Dates changed"
  | "Duplicate or invalid enquiry"
  | "Other";

export type ChannelName =
  | "WhatsApp"
  | "Instagram"
  | "Website"
  | "Airbnb"
  | "Booking.com"
  | "Manual / Phone"
  | "Network Referral"
  | "Google";

export type ProductCategory = "Nestyo" | "Trailo" | "Rido" | "Package";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  totalBookings: number;
  totalSpend: number;
  lastActive: string;
  notes: string;
  isSample: true;
}

export interface Lead {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  destination: string;
  requestedDates: string;
  checkIn: string;
  checkOut: string;
  travellers: number;
  productInterest: string;
  category: ProductCategory;
  source: ChannelName;
  estimatedValue: number;
  status: LeadStatus;
  priority: LeadPriority;
  owner: string;
  partnerId?: string;
  partnerName?: string;
  lastActivity: string;
  nextFollowUp: string;
  lostReason?: LostReason;
  notes: string;
  isSample: true;
}

export interface Message {
  id: string;
  conversationId: string;
  direction: "inbound" | "outbound" | "internal";
  sender: string;
  body: string;
  timestamp: string;
  isSimulated: boolean;
}

export interface Conversation {
  id: string;
  channel: ChannelName;
  guestName: string;
  guestHandle: string;
  linkedLeadId?: string;
  linkedBookingId?: string;
  assignedOwner: string;
  status: "Open" | "Waiting Customer" | "Human Handoff" | "Resolved";
  aiState: "AI Draft Ready" | "Human Handled" | "Needs Review";
  destination: string;
  requirements: string;
  followUpDue: string;
  lastMessageAt: string;
  isSimulated: true;
}

export type PartnerCategory =
  | "Hotel"
  | "Homestay"
  | "Trek Organiser"
  | "Adventure Operator"
  | "Taxi Driver"
  | "Fleet Operator"
  | "Guide"
  | "Photographer"
  | "Café"
  | "Creator";

export type PartnerStatus =
  | "Identified"
  | "Contacted"
  | "Interested"
  | "Application received"
  | "Under review"
  | "Documents pending"
  | "Agreement pending"
  | "Approved"
  | "Active"
  | "Paused"
  | "Rejected";

export type SubscriptionPlan =
  | "Network Partner (₹0/mo · 10% comm)"
  | "Nestyo Pro (₹2,500/mo)"
  | "Trailo Operator (₹1,800/mo)"
  | "Rido Fleet (₹1,200/mo)";

export interface Partner {
  id: string;
  name: string;
  category: PartnerCategory;
  ecosystem: "Nestyo" | "Trailo" | "Rido" | "Marketplace";
  destination: string;
  serviceArea: string;
  status: PartnerStatus;
  verificationStatus: "Verified" | "Pending Review" | "Docs Required";
  operatingStatus: "Operating" | "Seasonal" | "Paused";
  subscriptionPlan: SubscriptionPlan;
  contactOwner: string;
  phone: string;
  avgResponseTime: string;
  bookingsCount: number;
  revenue: number;
  commissionRate: number;
  hasNetworkAgreement: boolean;
  onboardingChecklist: { id: string; label: string; done: boolean }[];
  outstandingTasks: string[];
  activityHistory: string[];
  isSample: true;
}

export interface RoomType {
  id: string;
  propertyId: string;
  name: string;
  code: string;
  physicalRooms: number;
  capacity: number;
  baseRate: number;
  mealPlan: string;
  status: "Active" | "Maintenance" | "Paused";
  channelMapping: string[];
}

export interface Property {
  id: string;
  partnerId: string;
  name: string;
  destination: string;
  location: string;
  checkInTime: string;
  checkOutTime: string;
  policies: string;
  amenities: string[];
  parking: string;
}

export interface BlockedDate {
  id: string;
  propertyId: string;
  roomId: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export type BookingStatus =
  | "Awaiting supplier"
  | "Awaiting payment"
  | "Confirmed"
  | "Deposit paid"
  | "In progress"
  | "Completed"
  | "Cancelled"
  | "Refund review";

export type PaymentStatus =
  | "Unpaid"
  | "Deposit Paid"
  | "Paid in Full"
  | "Refund Review";

export type SupplierConfirmStatus =
  | "Pending Supplier"
  | "Confirmed"
  | "Declined"
  | "Not Required";

export interface Booking {
  id: string;
  reference: string;
  customerId: string;
  customerName: string;
  partnerId: string;
  supplierName: string;
  productName: string;
  category: ProductCategory;
  roomId?: string;
  propertyId?: string;
  departureId?: string;
  tripId?: string;
  checkIn: string;
  checkOut: string;
  value: number;
  paymentStatus: PaymentStatus;
  supplierStatus: SupplierConfirmStatus;
  fulfilmentStatus: BookingStatus;
  source: ChannelName;
  owner: string;
  nextAction: string;
  isNetworkGenerated: boolean;
  isSample: true;
}

export interface ChannelConnection {
  id: string;
  channel: "Airbnb" | "Booking.com" | "Direct Website" | "Manual / Walk-in";
  connectionState:
    | "Connected (Demo)"
    | "Mapping Required"
    | "Sync Delayed"
    | "Sync Error"
    | "Not Connected";
  propertyMapping: string;
  roomMapping: string;
  ratePlanMapping: string;
  lastSuccessfulSync: string;
  lastAttemptedSync: string;
  pendingUpdates: number;
  errorNote?: string;
  isSimulated: true;
}

export interface Departure {
  id: string;
  experienceTitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  capacity: number;
  seatsBooked: number;
  price: number;
  operatorId: string;
  operatorName: string;
  guideName: string;
  meetingPoint: string;
  transportRequired: boolean;
  readinessStatus: "Ready" | "Guide Pending" | "Waivers Pending";
  guestNames: string[];
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  serviceArea: string;
  status: "Available" | "On Trip" | "Off Duty";
  docsStatus: "Verified" | "Renewal Due";
}

export interface Vehicle {
  id: string;
  model: string;
  plate: string;
  seats: number;
  category: "SUV" | "Sedan" | "Tempo Traveller";
  inspectionStatus: "Passed" | "Due Soon";
}

export interface TripDispatch {
  id: string;
  reference: string;
  customerName: string;
  pickup: string;
  dropoff: string;
  dateTime: string;
  passengers: number;
  vehicleRequirement: string;
  price: number;
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedVehicleId?: string;
  assignedVehicleLabel?: string;
  bookingStatus: "Confirmed" | "Requested";
  paymentStatus: PaymentStatus;
  dispatchStatus: "Awaiting Dispatch" | "Driver Assigned" | "En Route" | "Completed";
  linkedBookingRef?: string;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  category: "Stay" | "Trek" | "Experience" | "Transfer" | "Package" | "Guide";
  supplierName: string;
  destination: string;
  price: number;
  capacityLabel: string;
  availabilityStatus: "Available" | "Limited" | "Check Inventory";
  status: "Published" | "Draft" | "Review Needed";
  lastReviewed: string;
  inclusions: string[];
  components?: { label: string; supplier: string; price: number; status: string }[];
}

export interface FinanceTransaction {
  id: string;
  bookingRef: string;
  customerName: string;
  partnerId: string;
  partnerName: string;
  type: "Commission" | "Subscription" | "Setup Fee" | "Partner Payout" | "Refund";
  grossAmount: number;
  girivahAmount: number;
  partnerAmount: number;
  status: "Settled" | "Pending Review" | "Scheduled" | "On Hold";
  dueDate: string;
  paymentRef: string;
  reviewedLocally: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  destination: string;
  product: string;
  channel: ChannelName;
  status: "Active" | "Paused" | "Planned";
  budget: number;
  leads: number;
  qualifiedLeads: number;
  bookings: number;
  bookingValue: number;
  owner: string;
  nextAction: string;
}

export interface TrustCase {
  id: string;
  reference: string;
  subject: string;
  category:
    | "Partner Verification"
    | "Expiring Document"
    | "Guest Complaint"
    | "Listing Mismatch"
    | "Refund Request"
    | "Safety Review";
  severity: "High" | "Medium" | "Low";
  owner: string;
  status: "Open" | "In Review" | "Resolved";
  nextAction: string;
  isSample: true;
}

export interface InsightItem {
  id: string;
  title: string;
  whatHappened: string;
  whyItMatters: string;
  evidence: string;
  owner: string;
  nextAction: string;
  estimatedImpact: string;
  targetSection: HqSectionId;
  isIllustrative: true;
}

export interface AiAgent {
  id: string;
  name: string;
  purpose: string;
  workspace: string;
  channel: string;
  status: "Prototype" | "Testing" | "Paused" | "Planned";
  humanOwner: string;
  lastActivity: string;
  allowedActions: string[];
  approvalMode: "Human Approval Required" | "Draft Only" | "View Only";
  escalationState: "Normal" | "Pending Review";
}

export interface ActionQueueItem {
  id: string;
  title: string;
  context: string;
  priority: "Urgent" | "High" | "Medium";
  owner: string;
  nextAction: string;
  targetSection: HqSectionId;
  completed: boolean;
}

export interface TravellerTask {
  id: string;
  title: string;
  category: "Details" | "Document" | "Pickup" | "Payment";
  dueLabel: string;
  completed: boolean;
}

export interface HousekeepingUnit {
  id: string;
  propertyId: string;
  roomNumber: string;
  roomTypeName: string;
  status: "Clean" | "Dirty" | "Inspected" | "Maintenance";
  assignedTo: string;
}

export interface GuestServiceRequest {
  id: string;
  propertyId: string;
  guestName: string;
  roomNumber: string;
  requestType: string;
  urgency: "Normal" | "Urgent";
  status: "Open" | "In Progress" | "Completed";
  createdAt: string;
}

export interface NetworkReferral {
  id: string;
  reference: string;
  fromPartnerName: string;
  toPartnerId: string;
  toPartnerName: string;
  customerName: string;
  destination: string;
  productType: ProductCategory;
  status: "Sent" | "Accepted" | "Declined" | "Booked";
  estimatedValue: number;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  label: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  reference: string;
  leadId?: string;
  customerId: string;
  customerName: string;
  destination: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  mealPlan: string;
  items: QuoteItem[];
  discount: number;
  taxes: number;
  total: number;
  inclusions: string;
  cancellationTerms: string;
  validUntil: string;
  version: number;
  status: "Draft" | "Sent" | "Accepted" | "Expired";
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  tone: "info" | "success" | "warn" | "error";
  message: string;
}

export interface CommandCentreState {
  workspaceMode: WorkspaceMode;
  partnerPersona: PartnerPersonaType;
  hqSection: HqSectionId;
  partnerSection: PartnerSectionId;
  travellerSection: TravellerSectionId;
  period: PeriodKey;
  customers: Customer[];
  leads: Lead[];
  conversations: Conversation[];
  messages: Message[];
  partners: Partner[];
  properties: Property[];
  rooms: RoomType[];
  blockedDates: BlockedDate[];
  bookings: Booking[];
  channels: ChannelConnection[];
  departures: Departure[];
  drivers: Driver[];
  vehicles: Vehicle[];
  trips: TripDispatch[];
  listings: MarketplaceListing[];
  transactions: FinanceTransaction[];
  campaigns: Campaign[];
  trustCases: TrustCase[];
  insights: InsightItem[];
  agents: AiAgent[];
  actionQueue: ActionQueueItem[];
  travellerTasks: TravellerTask[];
  housekeeping: HousekeepingUnit[];
  guestRequests: GuestServiceRequest[];
  travellerMessages: { id: string; sender: string; body: string; timestamp: string }[];
  quotes: Quote[];
  referrals: NetworkReferral[];
  savedListingIds: string[];
  toasts: ToastMessage[];
}
