import { formatINR } from '../lib/money';
import { FREE_DELIVERY_THRESHOLD } from '../lib/pricing';
import type { PricingBreakdown } from '../types';
import { AnimatedNumber } from './ui/AnimatedNumber';
import './OrderSummary.css';

interface OrderSummaryProps {
  pricing: PricingBreakdown;
  appliedCouponCode: string | null;
  calm?: boolean;
}

export function OrderSummary({
  pricing,
  appliedCouponCode,
  calm = false,
}: OrderSummaryProps) {
  const afterCoupon = Math.max(0, pricing.subtotal - pricing.couponDiscount);
  const progressPct = Math.min(100, Math.round((afterCoupon / FREE_DELIVERY_THRESHOLD) * 100));

  return (
    <div className={`summary-card ${calm ? 'summary-card--calm' : ''}`}>
      <h2 className="summary-title">Payload Telemetry</h2>

      {pricing.subtotal > 0 && (
        <div className="delivery-progress">
          {pricing.isFreeDelivery ? (
            <span style={{ color: 'var(--success-green)', fontWeight: 700 }}>
              Free orbital ground delivery unlocked!
            </span>
          ) : (
            <span>
              Add <strong className="mono">{formatINR(pricing.freeDeliveryRemaining)}</strong> more
              for free delivery
            </span>
          )}
          <div className="delivery-bar-track" aria-hidden="true">
            <div
              className={`delivery-bar-fill ${pricing.isFreeDelivery ? 'delivery-bar-fill--done' : ''}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      <div className="summary-rows">
        <div className="summary-row">
          <span>Total MRP</span>
          <span className="mono">{formatINR(pricing.totalMRP)}</span>
        </div>

        <div className="summary-row summary-row--discount">
          <span>Salvage Discount</span>
          <span className="mono">-{formatINR(pricing.productDiscount)}</span>
        </div>

        {pricing.couponDiscount > 0 && (
          <div className="summary-row summary-row--discount">
            <span>Coupon ({appliedCouponCode})</span>
            <span className="mono">-{formatINR(pricing.couponDiscount)}</span>
          </div>
        )}

        <div className="summary-row">
          <span>Orbital Ground Delivery</span>
          <span className="mono">
            {pricing.deliveryFee === 0 ? 'FREE' : formatINR(pricing.deliveryFee)}
          </span>
        </div>
      </div>

      <div className="summary-total">
        <span>Amount Payable</span>
        <AnimatedNumber value={pricing.amountPayable} />
      </div>

      {pricing.totalSavings > 0 && (
        <div className="savings-banner">
          You&apos;re saving {formatINR(pricing.totalSavings)} on this payload
        </div>
      )}
    </div>
  );
}
