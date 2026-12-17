import type { Coupon } from '../types';
import { formatINR } from './money';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Formats YYYY-MM-DD as "12 Nov" for concise human-readable expiry messages. */
export function formatExpiryShort(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [, month, day] = parts;
  return `${day} ${MONTHS[month - 1] ?? ''}`.trim();
}

/** Returns YYYY-MM-DD in local time for deterministic date-only comparison. */
function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isCouponExpired(coupon: Coupon, now: Date = new Date()): boolean {
  return coupon.expiryDate < toLocalISODate(now);
}

/**
 * Computes integer rupee discount for a coupon given a subtotal.
 * Does not check eligibility — call evaluateCoupon() for full validation.
 */
export function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  if (safeSubtotal <= 0) return 0;

  let rawDiscount = 0;
  if (coupon.type === 'flat') {
    rawDiscount = Math.round(coupon.value);
  } else {
    rawDiscount = Math.round((safeSubtotal * coupon.value) / 100);
    if (typeof coupon.maxDiscount === 'number') {
      rawDiscount = Math.min(rawDiscount, Math.round(coupon.maxDiscount));
    }
  }

  return Math.max(0, Math.min(rawDiscount, safeSubtotal));
}

export interface CouponEvaluation {
  eligible: boolean;
  discount: number;
  reason: string | null;
}

/** Evaluates whether a coupon can be applied to the current subtotal, returning an unlock reason if not. */
export function evaluateCoupon(
  coupon: Coupon,
  subtotal: number,
  now: Date = new Date(),
): CouponEvaluation {
  const safeSubtotal = Math.max(0, Math.round(subtotal));

  if (isCouponExpired(coupon, now)) {
    return {
      eligible: false,
      discount: 0,
      reason: `Expired on ${formatExpiryShort(coupon.expiryDate)}`,
    };
  }

  if (safeSubtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - safeSubtotal;
    return {
      eligible: false,
      discount: 0,
      reason: `Add ${formatINR(shortfall)} more to unlock`,
    };
  }

  return {
    eligible: true,
    discount: computeCouponDiscount(coupon, safeSubtotal),
    reason: null,
  };
}

export type ManualCouponValidation =
  | { ok: true; coupon: Coupon }
  | { ok: false; error: string };

/** Validates a manually entered coupon code with specific, human-friendly error messages. */
export function validateManualCouponCode(
  rawCode: string,
  coupons: Coupon[],
  subtotal: number,
  appliedCode: string | null,
  now: Date = new Date(),
): ManualCouponValidation {
  const code = rawCode.trim().toUpperCase();

  if (!code) {
    return { ok: false, error: 'Enter a promo code before applying.' };
  }

  if (appliedCode && appliedCode.toUpperCase() === code) {
    return { ok: false, error: `${code} is already applied to your cargo.` };
  }

  const found = coupons.find((c) => c.code.toUpperCase() === code);
  if (!found) {
    return {
      ok: false,
      error: `Unknown code "${code}". Double-check spelling or pick an offer below.`,
    };
  }

  const evaluation = evaluateCoupon(found, subtotal, now);
  if (!evaluation.eligible) {
    return {
      ok: false,
      error: evaluation.reason
        ? `${found.code}: ${evaluation.reason}.`
        : `${found.code} cannot be applied right now.`,
    };
  }

  return { ok: true, coupon: found };
}

/**
 * Finds the eligible coupon that maximizes actual rupee savings on the given subtotal.
 * Returns null if no coupon is eligible or subtotal is 0.
 */
export function findBestCouponCode(
  coupons: Coupon[],
  subtotal: number,
  now: Date = new Date(),
): string | null {
  if (subtotal <= 0) return null;

  let bestCode: string | null = null;
  let bestDiscount = 0;

  for (const coupon of coupons) {
    const { eligible, discount } = evaluateCoupon(coupon, subtotal, now);
    if (eligible && discount > bestDiscount) {
      bestDiscount = discount;
      bestCode = coupon.code;
    }
  }

  return bestCode;
}
