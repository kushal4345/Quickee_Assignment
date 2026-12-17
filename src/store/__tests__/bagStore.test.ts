import { beforeEach, describe, expect, it } from 'vitest';
import { calculateTotals, isCodEligible } from '../../lib/pricing';
import { findCouponByCode, resolveBagItems, useBagStore } from '../bagStore';
import { useToastStore } from '../toastStore';

describe('bagStore scenarios & regression tests', () => {
  beforeEach(() => {
    useBagStore.getState().clearBag();
    useToastStore.setState({ toasts: [] });
  });

  it('merges quantities when adding same variant and when changing to an existing variant', () => {
    const store = useBagStore.getState();
    store.addItem('sat-panel-01', 'sat-panel-01-s', 2);
    store.addItem('sat-panel-01', 'sat-panel-01-s', 1);
    expect(useBagStore.getState().items).toHaveLength(1);
    expect(useBagStore.getState().items[0].quantity).toBe(3);

    // Add second variant, then change first variant into second variant -> merges to 4
    useBagStore.getState().addItem('sat-panel-01', 'sat-panel-01-l', 1);
    expect(useBagStore.getState().items).toHaveLength(2);
    useBagStore.getState().changeVariant('sat-panel-01', 'sat-panel-01-s', 'sat-panel-01-l');
    expect(useBagStore.getState().items).toHaveLength(1);
    expect(useBagStore.getState().items[0]).toEqual({
      productId: 'sat-panel-01',
      variantId: 'sat-panel-01-l',
      quantity: 4,
    });
  });

  it('restores removed item on Undo', () => {
    useBagStore.getState().addItem('mug-03', 'mug-03-350', 2);
    useBagStore.getState().removeItem('mug-03', 'mug-03-350');
    expect(useBagStore.getState().items).toHaveLength(0);

    useBagStore.getState().undoRemove();
    expect(useBagStore.getState().items).toHaveLength(1);
    expect(useBagStore.getState().items[0].quantity).toBe(2);
  });

  it('replaces coupon cleanly and auto-removes when subtotal drops below minOrder', () => {
    // 2x 15cm Desk Tile = 2 * ₹1,899 = ₹3,798
    useBagStore.getState().addItem('sat-panel-01', 'sat-panel-01-s', 2);
    useBagStore.getState().applyCoupon('ORBIT200');
    let totals = calculateTotals(
      resolveBagItems(useBagStore.getState().items),
      findCouponByCode(useBagStore.getState().appliedCouponCode),
    );
    expect(totals.couponDiscount).toBe(200);

    // Replace with LAUNCH15 (15% capped at ₹300)
    useBagStore.getState().applyCoupon('LAUNCH15');
    totals = calculateTotals(
      resolveBagItems(useBagStore.getState().items),
      findCouponByCode(useBagStore.getState().appliedCouponCode),
    );
    expect(totals.couponDiscount).toBe(300);

    // Switch to SALVAGE500 (minOrder ₹2,499), then drop qty to 1 (₹1,899 < ₹2,499) -> auto-removes with toast
    useBagStore.getState().applyCoupon('SALVAGE500');
    useBagStore.getState().updateQuantity('sat-panel-01', 'sat-panel-01-s', 1);
    expect(useBagStore.getState().appliedCouponCode).toBeNull();
    expect(useToastStore.getState().toasts.some((t) => t.message.includes('SALVAGE500'))).toBe(
      true,
    );
  });

  it('enforces COD < ₹5,000 boundary and persist hydration API availability', () => {
    expect(isCodEligible(4999)).toBe(true);
    expect(isCodEligible(5000)).toBe(false);
    expect(typeof useBagStore.persist.hasHydrated).toBe('function');
    expect(typeof useBagStore.persist.onFinishHydration).toBe('function');
  });
});
