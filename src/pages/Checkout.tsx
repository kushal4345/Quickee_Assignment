import { AlertCircle, ArrowLeft, Lock, Plus, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { OrderSummary } from '../components/OrderSummary';
import { CODPanel } from '../components/PaymentMethods/CODPanel';
import { CardForm, type CardDraft } from '../components/PaymentMethods/CardForm';
import { NetBankingForm } from '../components/PaymentMethods/NetBankingForm';
import { UPIForm } from '../components/PaymentMethods/UPIForm';
import { Button } from '../components/ui/Button';
import { useBagHydrated, useCheckoutHydrated } from '../hooks/useHydration';
import banksData from '../data/banks.json';
import { maskCardSummary } from '../lib/cardBrand';
import { formatDeliveryDate, generateOrderId, getEstimatedDeliveryDate } from '../lib/deliveryDate';
import { formatINR } from '../lib/money';
import { calculateTotals, isCodEligible } from '../lib/pricing';
import {
  isValidLuhn,
  validateCardExpiry,
  validatePhone,
  validatePinCode,
  validateUPI,
} from '../lib/validators';
import { findCouponByCode, resolveBagItems, useBagStore } from '../store/bagStore';
import { DELIVERY_SLOTS, useCheckoutStore } from '../store/checkoutStore';
import { useToastStore } from '../store/toastStore';
import type { Bank, OrderRecord, PaymentMethodType } from '../types';
import './Checkout.css';

const banks = banksData as Bank[];
const EMPTY_CARD: CardDraft = { number: '', expiry: '', cvv: '', name: '' };

export default function Checkout() {
  const bagHydrated = useBagHydrated();
  const checkoutHydrated = useCheckoutHydrated();
  const navigate = useNavigate();
  const items = useBagStore((s) => s.items);
  const appliedCouponCode = useBagStore((s) => s.appliedCouponCode);
  const clearBag = useBagStore((s) => s.clearBag);

  const addresses = useCheckoutStore((s) => s.addresses);
  const selectedAddressId = useCheckoutStore((s) => s.selectedAddressId);
  const selectAddress = useCheckoutStore((s) => s.selectAddress);
  const addAddress = useCheckoutStore((s) => s.addAddress);
  const selectedMethod = useCheckoutStore((s) => s.selectedMethod);
  const selectMethod = useCheckoutStore((s) => s.selectMethod);
  const deliverySlot = useCheckoutStore((s) => s.deliverySlot);
  const setDeliverySlot = useCheckoutStore((s) => s.setDeliverySlot);
  const setLastOrder = useCheckoutStore((s) => s.setLastOrder);

  // Payment form state kept locally (never persisted to localStorage)
  const [upiId, setUpiId] = useState('aarav@okaxis');
  const [cardDraft, setCardDraft] = useState<CardDraft>(EMPTY_CARD);
  const [selectedBankId, setSelectedBankId] = useState('hdfc');

  // Address creation drawer state
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrLine1, setAddrLine1] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrError, setAddrError] = useState<string | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const orderPlacedRef = useRef(false);

  const resolvedItems = resolveBagItems(items);

  useEffect(() => {
    if (bagHydrated && checkoutHydrated && resolvedItems.length === 0 && !orderPlacedRef.current) {
      useToastStore.getState().pushToast({
        message: 'Your cargo bay is empty. Add items before checking out.',
        tone: 'info',
      });
    }
  }, [bagHydrated, checkoutHydrated, resolvedItems.length]);

  if (!bagHydrated || !checkoutHydrated) {
    return (
      <div className="mono" style={{ padding: '48px 0', textAlign: 'center' }} aria-busy="true">
        RESTORING SECURE CHECKOUT...
      </div>
    );
  }
  if (orderPlacedRef.current) {
    return (
      <div className="mono" style={{ padding: '48px 0', textAlign: 'center' }} aria-busy="true">
        CONFIRMING PAYLOAD...
      </div>
    );
  }
  if (resolvedItems.length === 0) {
    return <Navigate to="/bag" replace />;
  }

  const appliedCoupon = findCouponByCode(appliedCouponCode);
  const pricing = calculateTotals(resolvedItems, appliedCoupon);
  const codAllowed = isCodEligible(pricing.amountPayable);
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const isPaymentValid = (() => {
    if (!selectedAddress) return false;
    if (selectedMethod === 'upi') return validateUPI(upiId).valid;
    if (selectedMethod === 'card') {
      const digits = cardDraft.number.replace(/\D/g, '');
      return (
        isValidLuhn(digits) &&
        validateCardExpiry(cardDraft.expiry).valid &&
        cardDraft.cvv.length === 3 &&
        cardDraft.name.trim().length >= 2
      );
    }
    if (selectedMethod === 'netbanking') return Boolean(selectedBankId);
    if (selectedMethod === 'cod') return codAllowed;
    return false;
  })();

  const handleSaveAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!addrName.trim() || !addrLine1.trim() || !addrCity.trim() || !addrState.trim()) {
      setAddrError('Fill in name, street address, city, and state.');
      return;
    }
    if (!validatePhone(addrPhone)) {
      setAddrError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!validatePinCode(addrPin)) {
      setAddrError('Enter a valid 6-digit Indian PIN code.');
      return;
    }

    addAddress({
      label: addrLabel.trim() || 'Launchpad',
      fullName: addrName.trim(),
      phone: addrPhone.trim(),
      line1: addrLine1.trim(),
      city: addrCity.trim(),
      state: addrState.trim(),
      pinCode: addrPin.trim(),
    });
    setShowNewAddress(false);
    setAddrError(null);
    setAddrLabel('');
    setAddrName('');
    setAddrPhone('');
    setAddrLine1('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
  };

  const handlePaySubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!isPaymentValid || submittingRef.current || isProcessing) return;

    submittingRef.current = true;
    setIsProcessing(true);
    setPaymentError(null);

    await new Promise((r) => setTimeout(r, 850));

    const cleanCardDigits = cardDraft.number.replace(/\D/g, '');
    const shouldFail =
      (selectedMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') ||
      (selectedMethod === 'card' && cleanCardDigits === '4000000000000002');

    if (shouldFail) {
      setPaymentError(
        selectedMethod === 'upi'
          ? 'UPI collect request was declined by your bank (fail@upi). You can retry or switch method.'
          : 'Card authorization declined by issuer (4000 •••• 0002). Check details or try another method.',
      );
      setIsProcessing(false);
      submittingRef.current = false;
      return;
    }

    let methodSummary = 'Cash on Delivery';
    if (selectedMethod === 'upi') {
      const [handle, bank] = upiId.trim().split('@');
      const maskedHandle = handle.slice(0, 2) + '•••';
      methodSummary = `UPI (${maskedHandle}@${bank})`;
    } else if (selectedMethod === 'card') {
      methodSummary = maskCardSummary(cleanCardDigits);
    } else if (selectedMethod === 'netbanking') {
      const bank = banks.find((b) => b.id === selectedBankId);
      methodSummary = `Net Banking (${bank?.name ?? selectedBankId})`;
    }

    const order: OrderRecord = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      estimatedDelivery: formatDeliveryDate(getEstimatedDeliveryDate(new Date(), 4)),
      deliverySlot,
      address: selectedAddress,
      methodType: selectedMethod,
      methodSummary,
      items: resolvedItems.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        name: i.product.name,
        brand: i.product.brand,
        variantLabel: i.variant.label,
        quantity: i.quantity,
        price: i.variant.price,
        mrp: i.variant.mrp,
        image: i.product.images[0],
      })),
      pricing,
      couponCode: appliedCouponCode,
    };

    // Mark order placed BEFORE clearing bag so the empty-bag guard does not redirect to /bag
    orderPlacedRef.current = true;
    setCardDraft(EMPTY_CARD);
    setLastOrder(order);
    clearBag();
    submittingRef.current = false;
    setIsProcessing(false);
    navigate('/success', { replace: true });
  };

  return (
    <section aria-label="Secure Checkout">
      <div style={{ marginBottom: 14 }}>
        <Link
          to="/bag"
          style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to cargo bay</span>
        </Link>
        <h1 className="page-title" style={{ marginTop: 6 }}>
          Checkout
        </h1>
      </div>

      <div className="calm-banner" role="note">
        <div className="calm-banner-row">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Test mode, no real payment. Card numbers are masked and never persisted.</span>
        </div>
        <div className="test-inputs-panel">
          <span>
            <strong>Test inputs:</strong> UPI (<span className="mono">fail@upi</span> fails,{' '}
            <span className="mono">kushal@okaxis</span> succeeds)
          </span>
          <button
            type="button"
            className="test-fill-btn"
            onClick={() => {
              selectMethod('upi');
              setUpiId('fail@upi');
              setPaymentError(null);
            }}
          >
            Fill fail@upi
          </button>
          <button
            type="button"
            className="test-fill-btn"
            onClick={() => {
              selectMethod('upi');
              setUpiId('kushal@okaxis');
              setPaymentError(null);
            }}
          >
            Fill kushal@okaxis
          </button>
          <span>
            • Card (<span className="mono">4000 0000 0000 0002</span> fails,{' '}
            <span className="mono">4242 4242 4242 4242</span> succeeds)
          </span>
          <button
            type="button"
            className="test-fill-btn"
            onClick={() => {
              selectMethod('card');
              setCardDraft({
                number: '4000 0000 0000 0002',
                expiry: '12/30',
                cvv: '123',
                name: 'Kushal',
              });
              setPaymentError(null);
            }}
          >
            Fill fail card
          </button>
          <button
            type="button"
            className="test-fill-btn"
            onClick={() => {
              selectMethod('card');
              setCardDraft({
                number: '4242 4242 4242 4242',
                expiry: '12/30',
                cvv: '123',
                name: 'Kushal',
              });
              setPaymentError(null);
            }}
          >
            Fill valid card
          </button>
        </div>
      </div>

      <div className="checkout-layout">
        <div>
          <div className="calm-card">
            <div className="calm-card-head">
              <h2 className="calm-card-title">1. Delivery Address</h2>
              <Button
                variant="secondary"
                size="sm"
                calm
                onClick={() => setShowNewAddress((v) => !v)}
              >
                <Plus size={14} aria-hidden="true" />
                <span>{showNewAddress ? 'Cancel' : 'Add new'}</span>
              </Button>
            </div>

            {showNewAddress ? (
              <form onSubmit={handleSaveAddress} noValidate>
                <div className="calm-grid-2">
                  <div className="calm-field">
                    <label htmlFor="addr-label" className="calm-label">
                      Label (e.g. Home, Lab)
                    </label>
                    <input
                      id="addr-label"
                      className="calm-input"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                    />
                  </div>
                  <div className="calm-field">
                    <label htmlFor="addr-name" className="calm-label">
                      Full Name *
                    </label>
                    <input
                      id="addr-name"
                      className="calm-input"
                      value={addrName}
                      onChange={(e) => setAddrName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="calm-grid-2">
                  <div className="calm-field">
                    <label htmlFor="addr-phone" className="calm-label">
                      Mobile (10 digits) *
                    </label>
                    <input
                      id="addr-phone"
                      type="tel"
                      className="calm-input mono"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                    />
                  </div>
                  <div className="calm-field">
                    <label htmlFor="addr-pin" className="calm-label">
                      PIN Code *
                    </label>
                    <input
                      id="addr-pin"
                      inputMode="numeric"
                      maxLength={6}
                      className="calm-input mono"
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value)}
                    />
                  </div>
                </div>

                <div className="calm-field">
                  <label htmlFor="addr-line1" className="calm-label">
                    Address Line *
                  </label>
                  <input
                    id="addr-line1"
                    className="calm-input"
                    value={addrLine1}
                    onChange={(e) => setAddrLine1(e.target.value)}
                  />
                </div>

                <div className="calm-grid-2">
                  <div className="calm-field">
                    <label htmlFor="addr-city" className="calm-label">
                      City *
                    </label>
                    <input
                      id="addr-city"
                      className="calm-input"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                    />
                  </div>
                  <div className="calm-field">
                    <label htmlFor="addr-state" className="calm-label">
                      State *
                    </label>
                    <input
                      id="addr-state"
                      className="calm-input"
                      value={addrState}
                      onChange={(e) => setAddrState(e.target.value)}
                    />
                  </div>
                </div>

                {addrError && (
                  <p className="calm-error" role="alert" style={{ marginBottom: 10 }}>
                    {addrError}
                  </p>
                )}

                <Button type="submit" variant="cobalt" calm>
                  Save &amp; Select Address
                </Button>
              </form>
            ) : (
              <div className="address-grid">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    className="address-option"
                    aria-pressed={addr.id === selectedAddress?.id}
                    onClick={() => selectAddress(addr.id)}
                  >
                    <strong>{addr.label}</strong> — {addr.fullName}
                    <div>{addr.line1}</div>
                    <div>
                      {addr.city}, {addr.state} — <span className="mono">{addr.pinCode}</span>
                    </div>
                    <div className="mono">+91 {addr.phone}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="calm-card">
            <h2 className="calm-card-title" style={{ marginBottom: 12 }}>
              2. Delivery Window
            </h2>
            <div className="slot-row" role="group" aria-label="Delivery slot">
              {DELIVERY_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className="slot-pill"
                  aria-pressed={deliverySlot === slot}
                  onClick={() => setDeliverySlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <form className="calm-card" onSubmit={handlePaySubmit} noValidate>
            <h2 className="calm-card-title" style={{ marginBottom: 14 }}>
              3. Payment Method
            </h2>

            <div className="method-tabs" role="tablist" aria-label="Payment method">
              {(
                [
                  { id: 'upi', label: 'UPI' },
                  { id: 'card', label: 'Card' },
                  { id: 'netbanking', label: 'Net Banking' },
                  { id: 'cod', label: codAllowed ? 'COD' : 'COD (N/A)' },
                ] as Array<{ id: PaymentMethodType; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedMethod === tab.id}
                  className={`method-tab ${
                    tab.id === 'cod' && !codAllowed ? 'method-tab--disabled' : ''
                  }`}
                  onClick={() => {
                    selectMethod(tab.id);
                    setPaymentError(null);
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {selectedMethod === 'upi' && <UPIForm upiId={upiId} onChange={setUpiId} />}
            {selectedMethod === 'card' && (
              <CardForm draft={cardDraft} onChange={setCardDraft} />
            )}
            {selectedMethod === 'netbanking' && (
              <NetBankingForm
                selectedBankId={selectedBankId}
                onSelect={setSelectedBankId}
              />
            )}
            {selectedMethod === 'cod' && <CODPanel amountPayable={pricing.amountPayable} />}

            {paymentError && (
              <div className="checkout-fail-banner" role="alert">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{paymentError}</span>
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  calm
                  onClick={() => handlePaySubmit()}
                >
                  Retry
                </Button>
              </div>
            )}

            <div style={{ marginTop: 18 }}>
              <Button
                type="submit"
                variant="cobalt"
                calm
                fullWidth
                disabled={!isPaymentValid || isProcessing}
              >
                <Lock size={16} aria-hidden="true" />
                <span>
                  {isProcessing
                    ? 'Authorizing payload...'
                    : `Pay ${formatINR(pricing.amountPayable)}`}
                </span>
              </Button>
            </div>
          </form>
        </div>

        <aside aria-label="Order Summary">
          <OrderSummary
            pricing={pricing}
            appliedCouponCode={appliedCouponCode}
            calm
          />
        </aside>
      </div>

      <div className="checkout-mobile-bar">
        <div>
          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Total Payable</div>
          <div className="mono" style={{ fontSize: 18, fontWeight: 700 }}>
            {formatINR(pricing.amountPayable)}
          </div>
        </div>
        <Button
          variant="cobalt"
          calm
          disabled={!isPaymentValid || isProcessing}
          onClick={() => handlePaySubmit()}
        >
          {isProcessing ? 'Authorizing...' : `Pay ${formatINR(pricing.amountPayable)}`}
        </Button>
      </div>
    </section>
  );
}
