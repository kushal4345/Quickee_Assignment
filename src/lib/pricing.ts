import type { Coupon, PricingBreakdown, ResolvedBagItem } from '../types';
import { evaluateCoupon } from './coupons';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_PAYABLE = 5000;

/**
 * Single source of truth for all price calculations across Listing, Bag, Coupons,
 * Checkout, and Success. All amounts are strictly integer rupees.
 *
 * Delivery threshold rule: Free delivery if (subtotal - couponDiscount) >= ₹999,
 * otherwise ₹49 (₹0 when bag is empty).
 */
export function calculateTotals(
  bagItems: ResolvedBagItem[],
  coupon: Coupon | null,
  now: Date = new Date(),
): PricingBreakdown {
  if (bagItems.length === 0) {
    return {
      totalMRP: 0,
      productDiscount: 0,
      subtotal: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      amountPayable: 0,
      totalSavings: 0,
      freeDeliveryRemaining: FREE_DELIVERY_THRESHOLD,
      isFreeDelivery: false,
    };
  }

  let totalMRP = 0;
  let subtotal = 0;

  for (const item of bagItems) {
    const qty = Math.max(0, Math.round(item.quantity));
    const mrp = Math.max(0, Math.round(item.variant.mrp));
    const price = Math.max(0, Math.round(item.variant.price));
    totalMRP += mrp * qty;
    subtotal += price * qty;
  }

  const productDiscount = Math.max(0, totalMRP - subtotal);

  let couponDiscount = 0;
  if (coupon) {
    const evaluation = evaluateCoupon(coupon, subtotal, now);
    if (evaluation.eligible) {
      couponDiscount = evaluation.discount;
    }
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const isFreeDelivery = afterCoupon >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountPayable = Math.max(0, afterCoupon + deliveryFee);
  const totalSavings = productDiscount + couponDiscount;
  const freeDeliveryRemaining = Math.max(0, FREE_DELIVERY_THRESHOLD - afterCoupon);

  return {
    totalMRP,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    amountPayable,
    totalSavings,
    freeDeliveryRemaining,
    isFreeDelivery,
  };
}

/** COD is only available when amountPayable is strictly less than ₹5,000. */
export function isCodEligible(amountPayable: number): boolean {
  return amountPayable > 0 && amountPayable < COD_MAX_PAYABLE;
}
