export interface SlotCheckParams {
  confirmedBookingsCount: number;
  activeHoldingCount: number;
  maxEventsPerDay: number;
}

export interface AddonPreset {
  id: string;
  name: string;
  price: number;
}

export const ADDON_PRESETS: AddonPreset[] = [
  { id: "drone", name: "Sewa Drone Aerial", price: 1500000 },
  { id: "extra-crew", name: "Extra Content Creator Crew", price: 1200000 },
  { id: "sde", name: "Same Day Edit (SDE)", price: 2000000 },
];

export function isSlotAvailable({
  confirmedBookingsCount,
  activeHoldingCount,
  maxEventsPerDay,
}: SlotCheckParams): boolean {
  return confirmedBookingsCount + activeHoldingCount < maxEventsPerDay;
}

export function calculateDefaultDp(totalPrice: number): number {
  const thirtyPercent = Math.round(totalPrice * 0.3);
  return Math.max(thirtyPercent, 2000000);
}
