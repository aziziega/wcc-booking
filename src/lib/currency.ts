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
  discount: bigint = BigInt(0)
): bigint {
  const addonsTotal = addons.reduce((sum, item) => sum + BigInt(item.price), BigInt(0));
  const total = BigInt(basePrice) + addonsTotal - BigInt(discount);
  return total < BigInt(0) ? BigInt(0) : total;
}
