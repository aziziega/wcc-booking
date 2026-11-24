export type UserRole = "owner" | "admin";

export type BookingStatus =
  | "inquiry"
  | "confirmed"
  | "in_progress"
  | "done"
  | "cancelled";

export type EventType = "akad" | "resepsi" | "lamaran" | "full_day" | "other";

export type PaymentType = "dp" | "installment" | "final";

export type PaymentSource = "manual" | "xendit";

export type PaymentStatus = "pending" | "verified" | "rejected" | "expired";

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessInfo {
  id: string;
  name: string;
  logo_url: string | null;
  phone: string | null;
  address: string | null;
  max_events_per_day: number;
  updated_at: string;
}

export interface Package {
  id: string;
  name: string;
  description: string | null;
  price: bigint;
  includes: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  bride_name: string;
  groom_name: string;
  phone: string;
  email: string | null;
  bride_instagram: string | null;
  groom_instagram: string | null;
  wedding_date: string | null;
  address: string | null;
  notes: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface AddonItem {
  name: string;
  price: bigint;
}

export interface Booking {
  id: string;
  client_id: string;
  package_id: string | null;
  event_date: string;
  event_time: string | null;
  event_type: EventType;
  location: string | null;
  venue_name: string | null;
  pic_name: string | null;
  pic_phone: string | null;
  content_preferences: string | null;
  status: BookingStatus;
  total_price: bigint;
  dp_amount: bigint;
  discount_amount: bigint;
  addons: AddonItem[];
  holding_expires_at: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined relation fields
  client?: Client;
  package?: Package;
  payments?: Payment[];
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: bigint;
  payment_type: PaymentType;
  payment_method: string | null;
  source: PaymentSource;
  proof_url: string | null;
  xendit_invoice_id: string | null;
  xendit_invoice_url: string | null;
  xendit_external_id: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  verified_by: string | null;
  notes: string | null;
  created_at: string;
}
