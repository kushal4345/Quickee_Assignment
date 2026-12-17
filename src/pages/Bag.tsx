import { ArrowLeft, ArrowRight, PackageOpen, TicketPercent, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BagItem } from '../components/BagItem';
import { OrderSummary } from '../components/OrderSummary';
import { Button } from '../components/ui/Button';
import { useBagHydrated } from '../hooks/useHydration';
import { formatINR } from '../lib/money';
import { calculateTotals } from '../lib/pricing';
import { findCouponByCode, resolveBagItems, useBagStore } from '../store/bagStore';
import { useToastStore } from '../store/toastStore';
import { useWishlistStore } from '../store/wishlistStore';
import './Bag.css';

export default function Bag() {
  const bagHydrated = useBagHydrated();
  const navigate = useNavigate();
  const items = useBagStore((s) => s.items);
  const appliedCouponCode = useBagStore((s) => s.appliedCouponCode);
  const updateQuantity = useBagStore((s) => s.updateQuantity);
  const changeVariant = useBagStore((s) => s.changeVariant);
  const removeItem = useBagStore((s) => s.removeItem);
  const removeCoupon = useBagStore((s) => s.removeCoupon);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const isWishlisted = useWishlistStore((s) => s.isWishlisted);
  const pushToast = useToastStore((s) => s.pushToast);

  const resolvedItems = resolveBagItems(items);
  const appliedCoupon = findCouponByCode(appliedCouponCode);
  const pricing = calculateTotals(resolvedItems, appliedCoupon);

  if (!bagHydrated) {
    return (
      <div className="mono" style={{ padding: '48px 0', textAlign: 'center' }} aria-busy="true">
        LOADING CARGO BAY...
      </div>
    );
  }

  if (resolvedItems.length === 0) {
    return (
      <section className="empty-bag-card" aria-label="Empty cargo bay">
        <PackageOpen size={44} style={{ margin: '0 auto 14px' }} aria-hidden="true" />
        <h1 style={{ fontSize: 28, marginBottom: 10 }}>
          Your cargo bay is empty. Zero payload.
        </h1>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 22 }}>
          Head back to the orbital manifest to load salvaged hardware, mission mugs, or prints.
        </p>
        <Button variant="primary" onClick={() => navigate('/')}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Browse Salvage Manifest</span>
        </Button>
      </section>
    );
  }

  return (
    <section aria-label="Cargo Bag">
      <div className="page-header">
        <div>
          <Link
            to="/"
            className="mono"
            style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to manifest</span>
          </Link>
          <h1 className="page-title" style={{ marginTop: 6 }}>
            CARGO BAY ({resolvedItems.reduce((s, i) => s + i.quantity, 0)})
          </h1>
        </div>
      </div>

      <div className="bag-layout">
        <div className="bag-list">
          {resolvedItems.map((item) => (
            <BagItem
              key={`${item.productId}-${item.variantId}`}
              item={item}
              onUpdateQuantity={(qty) => updateQuantity(item.productId, item.variantId, qty)}
              onChangeVariant={(toId) => changeVariant(item.productId, item.variantId, toId)}
              onRemove={() => removeItem(item.productId, item.variantId)}
              onMoveToWishlist={() => {
                if (!isWishlisted(item.productId)) {
                  toggleWishlist(item.productId);
                }
                removeItem(item.productId, item.variantId, true);
                pushToast({
                  message: `Moved ${item.product.name} to saved items.`,
                  tone: 'info',
                });
              }}
            />
          ))}
        </div>

        <aside className="bag-sidebar" aria-label="Order summary and coupons">
          <div className="coupon-row-card">
            {appliedCoupon && pricing.couponDiscount > 0 ? (
              <>
                <div>
                  <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--success-green)' }}>
                    {appliedCoupon.code} APPLIED
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                    Saving {formatINR(pricing.couponDiscount)} •{' '}
                    <Link to="/coupons" style={{ textDecoration: 'underline' }}>
                      Change
                    </Link>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Remove applied coupon"
                  onClick={() => {
                    removeCoupon();
                    pushToast({ message: `Removed coupon ${appliedCoupon.code}.`, tone: 'info' });
                  }}
                >
                  <X size={16} aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              </>
            ) : (
              <Link to="/coupons" className="coupon-row-link">
                <TicketPercent size={20} aria-hidden="true" />
                <span>Apply mission promo code</span>
                <ArrowRight size={16} style={{ marginLeft: 'auto' }} aria-hidden="true" />
              </Link>
            )}
          </div>

          <OrderSummary pricing={pricing} appliedCouponCode={appliedCouponCode} />

          <Button
            variant="primary"
            fullWidth
            onClick={() => navigate('/checkout')}
          >
            <span>Proceed to Checkout — {formatINR(pricing.amountPayable)}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </aside>
      </div>
    </section>
  );
}
