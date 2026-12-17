export type CardBrand = 'visa' | 'mastercard' | 'rupay' | 'unknown';

export interface CardBrandInfo {
  brand: CardBrand;
  label: string;
  cvvLength: number;
}

/**
 * Detects Visa, Mastercard, or RuPay from leading card digits.
 * RuPay ranges (60, 65, 81, 82, 508) are checked before generic prefixes.
 */
export function detectCardBrand(rawNumber: string): CardBrandInfo {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) {
    return { brand: 'unknown', label: 'Card', cvvLength: 3 };
  }

  if (
    digits.startsWith('508') ||
    digits.startsWith('60') ||
    digits.startsWith('65') ||
    digits.startsWith('81') ||
    digits.startsWith('82')
  ) {
    return { brand: 'rupay', label: 'RuPay', cvvLength: 3 };
  }

  if (digits.startsWith('4')) {
    return { brand: 'visa', label: 'Visa', cvvLength: 3 };
  }

  const first2 = Number(digits.slice(0, 2));
  const first4 = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && first2 >= 51 && first2 <= 55) ||
    (digits.length >= 4 && first4 >= 2221 && first4 <= 2720)
  ) {
    return { brand: 'mastercard', label: 'Mastercard', cvvLength: 3 };
  }

  return { brand: 'unknown', label: 'Card', cvvLength: 3 };
}

/** Formats digits into 4-4-4-4 groups, capped at 16 digits. */
export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Produces a masked display summary like "Visa •••• 4242" without storing full PAN. */
export function maskCardSummary(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, '');
  const { label } = detectCardBrand(digits);
  const last4 = digits.slice(-4).padStart(4, '•');
  return `${label} •••• ${last4}`;
}
