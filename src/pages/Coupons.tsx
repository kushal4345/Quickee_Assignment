import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CouponTicket } from '../components/CouponTicket';
import { Button } from '../components/ui/Button';
import couponsData from '../data/coupons.json';
import {
  evaluateCoupon,
  findBestCouponCode,
  validateManualCouponCode,
} from '../lib/coupons';
import { formatINR } from '../lib/money';
import { calculateTotals } from '../lib/pricing';
import { resolveBagItems, useBagStore } from '../store/bagStore';
import { useToastStore } from '../store/toastStore';
import type { Coupon } from '../types';
import './Coupons.css';

const coupons = couponsData as Coupon[];

export default function Coupons() {
  const navigate = useNavigate();
  const items = useBagStore((s) => s.items);
  const appliedCouponCode = useBagStore((s) => s.appliedCouponCode);
  const applyCoupon = useBagStore((s) => s.applyCoupon);
  const pushToast = useToastStore((s) => s.pushToast);

  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  const resolvedItems = resolveBagItems(items);
  const { subtotal } = calculateTotals(resolvedItems, null);
  const bestCode = findBestCouponCode(coupons, subtotal);

  const evaluated = coupons.map((coupon) => ({
    coupon,
    evaluation: evaluateCoupon(coupon, subtotal),
  }));

  const available = evaluated.filter((e) => e.evaluation.eligible);
  const unavailable = evaluated.filter((e) => !e.evaluation.eligible);

  const handleApplyAndReturn = (code: string) => {
    applyCoupon(code);
    pushToast({
      message: `Mission code ${code} applied!`,
      tone: 'success',
    });
    navigate('/bag');
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateManualCouponCode(
      manualCode,
      coupons,
      subtotal,
      appliedCouponCode,
    );
    if (!result.ok) {
      setManualError(result.error);
      return;
    }
    setManualError(null);
    handleApplyAndReturn(result.coupon.code);
  };

  return (
    <section className="coupons-shell" aria-label="Mission Coupons">
      <div className="page-header">
        <div>
          <Link
            to="/bag"
            className="mono"
            style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to cargo bay</span>
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            MISSION COUPONS
          </h1>
          <p style={{ color: 'var(--ink-muted)', fontSize: 14, marginTop: 4 }}>
            Current cargo subtotal: <strong className="mono">{formatINR(subtotal)}</strong>
          </p>
        </div>
      </div>

      <div className="manual-coupon-box">
        <form className="manual-coupon-form" onSubmit={handleManualSubmit} noValidate>
          <label htmlFor="manual-coupon-input" className="sr-only">
            Enter promo code
          </label>
          <input
            id="manual-coupon-input"
            type="text"
            className="manual-coupon-input"
            placeholder="ENTER CODE (E.G. ORBIT200)"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value);
              if (manualError) setManualError(null);
            }}
            aria-invalid={Boolean(manualError)}
            aria-describedby={manualError ? 'manual-coupon-error' : undefined}
          />
          <Button type="submit" variant="primary">
            Apply Code
          </Button>
        </form>
        {manualError && (
          <div id="manual-coupon-error" className="manual-coupon-error" role="alert">
            {manualError}
          </div>
        )}
      </div>

      <h2 className="coupon-section-title">Available for your cargo ({available.length})</h2>
      {available.length === 0 ? (
        <p style={{ color: 'var(--ink-muted)', fontSize: 14 }}>
          No coupons unlocked yet — add items to your cargo bay to unlock offers.
        </p>
      ) : (
        <div className="coupon-list">
          {available.map(({ coupon, evaluation }) => (
            <CouponTicket
              key={coupon.code}
              coupon={coupon}
              evaluation={evaluation}
              isApplied={appliedCouponCode?.toUpperCase() === coupon.code.toUpperCase()}
              isBest={bestCode === coupon.code}
              onApply={handleApplyAndReturn}
            />
          ))}
        </div>
      )}

      <h2 className="coupon-section-title">Unavailable / Archive ({unavailable.length})</h2>
      <div className="coupon-list">
        {unavailable.map(({ coupon, evaluation }) => (
          <CouponTicket
            key={coupon.code}
            coupon={coupon}
            evaluation={evaluation}
            isApplied={false}
            isBest={false}
            onApply={handleApplyAndReturn}
          />
        ))}
      </div>
    </section>
  );
}
