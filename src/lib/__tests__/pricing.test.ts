import { describe, expect, it } from 'vitest';
import type { Coupon, Product, ResolvedBagItem } from '../../types';
import { calculateTotals, isCodEligible } from '../pricing';

const mockProduct: Product = {
  id: 'p1',
  serial: 'ORB-001',
  brand: 'TEST',
  name: 'Test Item',
  category: 'Hardware',
  missionTag: 'LEO',
  description: 'Desc',
  images: ['a.jpg', 'b.jpg'],
  variants: [],
};

function makeItem(price: number, mrp: number, quantity = 1): ResolvedBagItem {
  return {
    productId: 'p1',
    variantId: 'v1',
    quantity,
    product: mockProduct,
    variant: { id: 'v1', label: 'Std', sku: 'SKU', price, mrp, stock: 10 },
  };
}

const flat200: Coupon = {
  code: 'ORBIT200',
  title: 'Flat 200',
  description: 'Flat 200 off',
  type: 'flat',
  value: 200,
  minOrder: 999,
  expiryDate: '2027-06-30',
  terms: [],
};

const now = new Date('2026-12-17T12:00:00');

describe('calculateTotals', () => {
  it('returns zeroed breakdown for empty bag', () => {
    const res = calculateTotals([], null, now);
    expect(res).toEqual({
      totalMRP: 0,
      productDiscount: 0,
      subtotal: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      amountPayable: 0,
      totalSavings: 0,
      freeDeliveryRemaining: 999,
      isFreeDelivery: false,
    });
  });

  it('charges ₹49 delivery when after-coupon subtotal is below ₹999', () => {
    const res = calculateTotals([makeItem(699, 1199, 1)], null, now);
    expect(res.totalMRP).toBe(1199);
    expect(res.productDiscount).toBe(500);
    expect(res.subtotal).toBe(699);
    expect(res.deliveryFee).toBe(49);
    expect(res.amountPayable).toBe(748);
    expect(res.freeDeliveryRemaining).toBe(300);
    expect(res.isFreeDelivery).toBe(false);
  });

  it('grants free delivery when after-coupon subtotal is >= ₹999', () => {
    const res = calculateTotals([makeItem(999, 1499, 1)], null, now);
    expect(res.deliveryFee).toBe(0);
    expect(res.amountPayable).toBe(999);
    expect(res.isFreeDelivery).toBe(true);
    expect(res.freeDeliveryRemaining).toBe(0);
  });

  it('evaluates free delivery threshold AFTER coupon discount', () => {
    // Subtotal ₹1,099 qualifies for ORBIT200 (minOrder ₹999), leaving ₹899 after coupon (< ₹999), so ₹49 delivery applies
    const res = calculateTotals([makeItem(1099, 1599, 1)], flat200, now);
    expect(res.subtotal).toBe(1099);
    expect(res.couponDiscount).toBe(200);
    expect(res.deliveryFee).toBe(49);
    expect(res.amountPayable).toBe(948);
    expect(res.totalSavings).toBe(500 + 200);
  });

  it('never allows negative totals even if flat coupon exceeds subtotal', () => {
    const hugeFlat: Coupon = {
      code: 'HUGE',
      title: 'Huge',
      description: 'Huge',
      type: 'flat',
      value: 5000,
      minOrder: 0,
      expiryDate: '2027-06-30',
      terms: [],
    };
    const res = calculateTotals([makeItem(400, 600, 1)], hugeFlat, now);
    expect(res.couponDiscount).toBe(400);
    expect(res.amountPayable).toBe(49); // 0 + 49 delivery
  });
});

describe('isCodEligible', () => {
  it('allows COD strictly below ₹5,000 and blocks ₹5,000+', () => {
    expect(isCodEligible(0)).toBe(false);
    expect(isCodEligible(4999)).toBe(true);
    expect(isCodEligible(5000)).toBe(false);
    expect(isCodEligible(6299)).toBe(false);
  });
});
