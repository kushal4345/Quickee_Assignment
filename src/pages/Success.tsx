import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Download, Printer, Rocket, ShoppingBag } from 'lucide-react';
import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useCheckoutHydrated } from '../hooks/useHydration';
import { formatINR } from '../lib/money';
import { useBagStore } from '../store/bagStore';
import { useCheckoutStore } from '../store/checkoutStore';
import { useToastStore } from '../store/toastStore';
import './Success.css';

export default function Success() {
  const checkoutHydrated = useCheckoutHydrated();
  const navigate = useNavigate();
  const lastOrder = useCheckoutStore((s) => s.lastOrder);
  const clearLastOrder = useCheckoutStore((s) => s.clearLastOrder);
  const clearBag = useBagStore((s) => s.clearBag);

  useEffect(() => {
    if (!lastOrder) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.6 },
      colors: ['#FF4D1C', '#0047FF', '#111111', '#F2EDE4'],
    });
  }, [lastOrder]);

  useEffect(() => {
    if (checkoutHydrated && !lastOrder) {
      useToastStore.getState().pushToast({
        message: 'No recent order found. Start from the salvage manifest.',
        tone: 'info',
      });
    }
  }, [checkoutHydrated, lastOrder]);

  if (!checkoutHydrated) {
    return (
      <div className="mono" style={{ padding: '48px 0', textAlign: 'center' }} aria-busy="true">
        LOADING ORDER RECEIPT...
      </div>
    );
  }

  if (!lastOrder) {
    return <Navigate to="/" replace />;
  }

  const orderDate = new Date(lastOrder.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleContinue = () => {
    clearBag();
    clearLastOrder();
    navigate('/');
  };

  const handleDownloadReceipt = () => {
    const lines = [
      'ORBITAL SALVAGE BY QUICKEEE — MISSION RECEIPT',
      `Order ID: ${lastOrder.orderId}`,
      `Confirmed: ${orderDate}`,
      `Payment: ${lastOrder.methodSummary}`,
      `Estimated Delivery: ${lastOrder.estimatedDelivery} (${lastOrder.deliverySlot})`,
      `Ship To: ${lastOrder.address.fullName}, ${lastOrder.address.line1}, ${lastOrder.address.city}, ${lastOrder.address.state} - ${lastOrder.address.pinCode}`,
      '',
      'ITEMS:',
      ...lastOrder.items.map(
        (i) => `- ${i.name} (${i.variantLabel}) x${i.quantity}: ${formatINR(i.price * i.quantity)}`,
      ),
      '',
      `Total MRP: ${formatINR(lastOrder.pricing.totalMRP)}`,
      `Salvage Discount: -${formatINR(lastOrder.pricing.productDiscount)}`,
      ...(lastOrder.pricing.couponDiscount > 0
        ? [`Coupon (${lastOrder.couponCode}): -${formatINR(lastOrder.pricing.couponDiscount)}`]
        : []),
      `Delivery: ${lastOrder.pricing.deliveryFee === 0 ? 'FREE' : formatINR(lastOrder.pricing.deliveryFee)}`,
      `Amount Paid: ${formatINR(lastOrder.pricing.amountPayable)}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="success-shell" aria-label="Order Confirmation">
      <div className="success-card print-only-card">
        <motion.div
          className="success-rocket-wrap"
          initial={{ y: 18, scale: 0.85, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <Rocket size={32} aria-hidden="true" />
        </motion.div>

        <div>
          <span className="success-order-id">ORDER {lastOrder.orderId}</span>
        </div>

        <h1 className="page-title">PAYLOAD DISPATCHED.</h1>
        <p style={{ color: 'var(--ink-muted)', marginTop: 6 }}>
          Mission confirmed for <strong>{lastOrder.address.fullName}</strong>. Your salvaged
          cargo is queued for orbital ground courier.
        </p>

        <div className="success-meta-grid">
          <div>
            <div className="success-meta-label">Amount Paid</div>
            <div className="success-meta-val mono">
              {formatINR(lastOrder.pricing.amountPayable)}
            </div>
          </div>
          <div>
            <div className="success-meta-label">Payment Method</div>
            <div className="success-meta-val">{lastOrder.methodSummary}</div>
          </div>
          <div>
            <div className="success-meta-label">Estimated Delivery</div>
            <div className="success-meta-val">{lastOrder.estimatedDelivery}</div>
          </div>
          <div>
            <div className="success-meta-label">Confirmed At</div>
            <div className="success-meta-val">{orderDate}</div>
          </div>
        </div>

        <h2 style={{ fontSize: 16, marginBottom: 10 }}>Cargo Manifest</h2>
        <div className="success-items">
          {lastOrder.items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="success-item-row">
              <span>
                <strong>{item.name}</strong> ({item.variantLabel}) × {item.quantity}
              </span>
              <span className="mono">{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
          Delivering to: {lastOrder.address.line1}, {lastOrder.address.city},{' '}
          {lastOrder.address.state} — {lastOrder.address.pinCode} ({lastOrder.deliverySlot})
        </div>

        <div className="success-actions no-print">
          <Button variant="primary" onClick={handleContinue}>
            <ShoppingBag size={16} aria-hidden="true" />
            <span>Continue shopping</span>
          </Button>
          <Button variant="secondary" onClick={handleDownloadReceipt}>
            <Download size={16} aria-hidden="true" />
            <span>Download Receipt</span>
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
            <span>Print / PDF</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
