import { motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useState } from 'react';
import type { CouponEvaluation } from '../lib/coupons';
import { formatINR } from '../lib/money';
import { ticketTearVariants } from '../styles/motion';
import type { Coupon } from '../types';
import { Button } from './ui/Button';
import './CouponTicket.css';

interface CouponTicketProps {
  coupon: Coupon;
  evaluation: CouponEvaluation;
  isApplied: boolean;
  isBest: boolean;
  onApply: (code: string) => void;
}

export function CouponTicket({
  coupon,
  evaluation,
  isApplied,
  isBest,
  onApply,
}: CouponTicketProps) {
  const [termsOpen, setTermsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  return (
    <motion.article
      className={`coupon-ticket ${!evaluation.eligible ? 'coupon-ticket--disabled' : ''} ${
        isBest ? 'coupon-ticket--best' : ''
      }`}
      variants={ticketTearVariants}
      initial="initial"
      animate={isApplied ? 'applied' : 'animate'}
    >
      <div className="coupon-ticket-top">
        <div>
          <span className="coupon-code-pill">
            <span>{coupon.code}</span>
            <button
              type="button"
              className="coupon-copy-btn"
              onClick={handleCopy}
              aria-label={`Copy code ${coupon.code}`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'COPIED' : 'COPY'}</span>
            </button>
          </span>
          {isBest && evaluation.eligible && (
            <span className="coupon-best-badge">BEST OFFER</span>
          )}
        </div>

        <Button
          variant={isApplied ? 'cobalt' : 'primary'}
          size="sm"
          disabled={!evaluation.eligible || isApplied}
          onClick={() => onApply(coupon.code)}
        >
          {isApplied
            ? 'Applied'
            : evaluation.eligible
              ? `Apply (Save ${formatINR(evaluation.discount)})`
              : 'Locked'}
        </Button>
      </div>

      <h3 className="coupon-title">{coupon.title}</h3>
      <p className="coupon-desc">{coupon.description}</p>

      {!evaluation.eligible && evaluation.reason && (
        <div className="coupon-reason">{evaluation.reason}</div>
      )}

      <div className="coupon-ticket-footer">
        <button
          type="button"
          className="coupon-terms-btn"
          aria-expanded={termsOpen}
          onClick={() => setTermsOpen((v) => !v)}
        >
          <span>Terms &amp; Conditions</span>
          {termsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
          EXP: {coupon.expiryDate}
        </span>
      </div>

      {termsOpen && (
        <ul className="coupon-terms-list">
          {coupon.terms.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      )}
    </motion.article>
  );
}
