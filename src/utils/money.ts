/**
 * Formats an integer cent amount using Intl.NumberFormat.
 * Storing and summing money as integer cents avoids floating-point drift.
 */
export function formatMoney(cents: number, locale = 'en-US', currency = 'USD'): string {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatter.format(cents / 100);
}
