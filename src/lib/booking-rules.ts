export interface SlotCheckParams {
  confirmedBookingsCount: number;
  activeHoldingCount: number;
  maxEventsPerDay: number;
}

/**
 * Memeriksa apakah suatu tanggal masih memiliki slot tersedia untuk tim WCC.
 * Slot dihitung penuh jika: (confirmed + active_holds) >= max_events_per_day
 */
export function isSlotAvailable({
  confirmedBookingsCount,
  activeHoldingCount,
  maxEventsPerDay,
}: SlotCheckParams): boolean {
  return confirmedBookingsCount + activeHoldingCount < maxEventsPerDay;
}
