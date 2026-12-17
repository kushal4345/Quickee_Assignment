const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Formats an integer rupee amount using Indian numbering (e.g., ₹1,299, ₹1,23,456).
 * Rounds defensively so floating-point artifacts never leak into the UI.
 */
export function formatINR(amount: number): string {
  const safeInt = Number.isFinite(amount) ? Math.round(amount) : 0;
  return inrFormatter.format(safeInt);
}
