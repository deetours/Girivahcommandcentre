import type { PhotoAssetId } from "./photos";

export type RoomId = "deodar" | "meadow" | "loft";

export type ChannelSource =
  | "website"
  | "google"
  | "instagram"
  | "whatsapp"
  | "airbnb"
  | "booking"
  | "referral"
  | "walkin";

export type EnquiryStatus =
  | "new"
  | "replied"
  | "followup"
  | "confirmed"
  | "lost";

export type ConversationChannel = "website" | "whatsapp" | "instagram";

export type ConversationStatus =
  | "unread"
  | "replied"
  | "followup"
  | "converted"
  | "closed";

export type BookingStatus =
  | "advance_pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "not_required"
  | "advance_pending"
  | "advance_received"
  | "paid";

export interface Property {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  locationLabel: string;
  whatsapp: string;
  checkInTime: string;
  checkOutTime: string;
  houseRules: string;
  ownershipLine: string;
  isSample: boolean;
}

export interface Room {
  id: RoomId;
  propertyId: string;
  nameHi: string;
  nameEn: string;
  rate: number;
  capacity: string;
  bed: string;
  bath: string;
  balcony: string;
  perks: string[];
  assetId: PhotoAssetId;
  isActive: boolean;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  name: string;
  phone: string;
  source: ChannelSource;
  createdAt: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  roomId: RoomId;
  status: EnquiryStatus;
  notes: string;
  value: number;
  isSeed?: boolean;
  isSimulated?: boolean;
}

export interface Conversation {
  id: string;
  propertyId: string;
  channel: ConversationChannel;
  guestName: string;
  guestHandle: string;
  roomId?: RoomId;
  checkIn?: string;
  nights?: number;
  guests?: number;
  status: ConversationStatus;
  linkedEnquiryId?: string;
  linkedBookingId?: string;
  isSeed: boolean;
  isSimulated: boolean;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  propertyId: string;
  direction: "inbound" | "outbound";
  body: string;
  timestamp: string;
  isSimulated: boolean;
}

export interface Booking {
  id: string;
  propertyId: string;
  roomId: RoomId;
  enquiryId?: string;
  guestName: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  totalAmount: number;
  source: ChannelSource;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  notes: string;
  isSeed: boolean;
  isSimulated: boolean;
  createdAt: string;
}

export interface BlockedDate {
  id: string;
  propertyId: string;
  roomId: RoomId;
  startDate: string;
  endDate: string;
  reason: string;
  createdAt: string;
}

export interface ToastItem {
  id: string;
  tone: "ok" | "warn";
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
