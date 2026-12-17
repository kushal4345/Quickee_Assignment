import { describe, expect, it } from 'vitest';
import couponsData from '../../data/coupons.json';
import type { Coupon } from '../../types';
import {
  evaluateCoupon,
  findBestCouponCode,
  validateManualCouponCode,
} from '../coupons';

const coupons = couponsData as Coupon[];
const now = new Date('2026-12-17T12:00:00');

describe('coupons logic', () => {
  it('computes percentage coupon with maxDiscount cap', () => {
    const launch15 = coupons.find((c) => c.code === 'LAUNCH15')!;
    // 15% of 1000 = 150
    expect(evaluateCoupon(launch15, 1000, now)).toEqual({
      eligible: true,
      discount: 150,
      reason: null,
    });
    // 15% of 3000 = 450, capped at 300
    expect(evaluateCoupon(launch15, 3000, now)).toEqual({
      eligible: true,
      discount: 300,
      reason: null,
    });
  });

  it('flags expired coupon with formatted date reason', () => {
    const expired = coupons.find((c) => c.code === 'SKYLAB24')!;
    const res = evaluateCoupon(expired, 2000, now);
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe('Expired on 12 Nov');
  });

  it('flags minimum order shortfall with exact INR amount', () => {
    const orbit200 = coupons.find((c) => c.code === 'ORBIT200')!;
    const res = evaluateCoupon(orbit200, 759, now);
    expect(res.eligible).toBe(false);
    expect(res.reason).toBe('Add ₹240 more to unlock');
  });

  it('validates manual coupon entries for all error cases', () => {
    expect(validateManualCouponCode('', coupons, 1500, null, now).ok).toBe(false);
    expect(validateManualCouponCode('ORBIT200', coupons, 1500, 'ORBIT200', now)).toEqual({
      ok: false,
      error: 'ORBIT200 is already applied to your cargo.',
    });
    expect(validateManualCouponCode('NOPE99', coupons, 1500, null, now).ok).toBe(false);
    expect(validateManualCouponCode('SKYLAB24', coupons, 2000, null, now).ok).toBe(false);
    expect(validateManualCouponCode('SALVAGE500', coupons, 1500, null, now).ok).toBe(false);
    expect(validateManualCouponCode('orbit200', coupons, 1500, null, now).ok).toBe(true);
  });

  it('picks the coupon that maximizes actual savings', () => {
    // At ₹1,000: ORBIT200 gives ₹200, LAUNCH15 gives ₹150, CARGO100 gives ₹100 -> ORBIT200 wins
    expect(findBestCouponCode(coupons, 1000, now)).toBe('ORBIT200');
    // At ₹2,500: SALVAGE500 gives ₹500 -> SALVAGE500 wins
    expect(findBestCouponCode(coupons, 2500, now)).toBe('SALVAGE500');
    // At ₹1,800: APOLLO400 gives ₹400 -> APOLLO400 wins
    expect(findBestCouponCode(coupons, 1800, now)).toBe('APOLLO400');
  });
});
