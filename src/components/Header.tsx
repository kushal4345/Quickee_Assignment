import { motion } from 'framer-motion';
import { Heart, Lock, Orbit, ShoppingBag, TicketPercent } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useBagStore } from '../store/bagStore';
import { useWishlistStore } from '../store/wishlistStore';
import './Header.css';

export function Header() {
  const { pathname } = useLocation();
  const isCalm = pathname.startsWith('/checkout');
  const items = useBagStore((s) => s.items);
  const bagPulseKey = useBagStore((s) => s.bagPulseKey);
  const wishlistCount = useWishlistStore((s) => s.productIds.length);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header className={`site-header ${isCalm ? 'site-header--calm' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="brand-link" aria-label="ORBITAL SALVAGE by Quickeee Home">
          <span className="brand-mark" aria-hidden="true">
            <Orbit size={20} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            <span className="brand-title">ORBITAL SALVAGE</span>
            <span className="brand-sub">BY QUICKEEE • CERT. SPACE JUNK</span>
          </span>
        </Link>

        <nav className="header-actions" aria-label="Primary navigation">
          {isCalm ? (
            <span className="header-secure-pill">
              <Lock size={14} aria-hidden="true" />
              <span>SECURE CHECKOUT</span>
            </span>
          ) : (
            <>
              <Link to="/coupons" className="header-nav-link header-coupons-link" title="Mission Coupons">
                <TicketPercent size={16} aria-hidden="true" />
                <span>COUPONS</span>
              </Link>
              <Link
                to="/?wishlist=1"
                className="header-nav-link"
                aria-label={`Saved items (${wishlistCount})`}
              >
                <Heart size={16} aria-hidden="true" />
                <span className="mono">{wishlistCount}</span>
              </Link>
            </>
          )}

          <motion.div
            key={bagPulseKey}
            animate={bagPulseKey > 0 ? { scale: [1, 1.12, 0.96, 1] } : undefined}
            transition={{ duration: 0.3 }}
          >
            <Link
              to="/bag"
              className="header-bag-btn"
              id="header-bag-target"
              aria-label={`Cargo Bag, ${totalCount} items`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="hide-xs">CARGO</span>
              <span className="header-bag-count">{totalCount}</span>
            </Link>
          </motion.div>
        </nav>
      </div>
    </header>
  );
}
