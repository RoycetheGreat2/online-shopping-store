/**
 * Format minor currency units (e.g. PHP centavos: 1 peso = 100).
 */
export function formatMinorUnits(minorUnits: number, currency: string): string {
  const major = minorUnits / 100;
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: currency === "PHP" ? "PHP" : currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(0)}`;
  }
}
