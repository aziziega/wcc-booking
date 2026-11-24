/**
 * Format mata uang Rupiah Indonesia dari bigint/number
 */
export function formatIDR(amount: bigint | number): string {
  const num = typeof amount === "bigint" ? Number(amount) : amount;
  return `Rp ${new Intl.NumberFormat("id-ID").format(num)}`;
}

/**
 * Kalkulasi total biaya: Harga Paket + Total Add-ons - Diskon
 */
export function calculateTotalWithAddons(
  basePrice: bigint,
  addons: Array<{ price: bigint }> = [],
  discount: bigint = 0n
): bigint {
  const addonsTotal = addons.reduce((sum, item) => sum + BigInt(item.price), 0n);
  const total = BigInt(basePrice) + addonsTotal - BigInt(discount);
  return total < 0n ? 0n : total;
}
