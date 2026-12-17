import { motion } from 'framer-motion';
import { Heart, Plus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { formatINR } from '../lib/money';
import { cardHoverVariants } from '../styles/motion';
import type { Product } from '../types';
import { Button } from './ui/Button';
import './ProductCard.css';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#e4ded3"/><circle cx="400" cy="300" r="120" fill="none" stroke="#111111" stroke-width="6" stroke-dasharray="14 10"/><text x="400" y="308" text-anchor="middle" font-family="monospace" font-size="24" fill="#111111">ORBITAL SALVAGE</text></svg>`,
  );

function highlightText(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-mark">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

interface ProductCardProps {
  product: Product;
  searchQuery?: string;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenVariantPicker: (product: Product, anchorEl: HTMLElement) => void;
}

export function ProductCard({
  product,
  searchQuery = '',
  isWishlisted,
  onToggleWishlist,
  onOpenVariantPicker,
}: ProductCardProps) {
  const [primarySrc, setPrimarySrc] = useState(product.images[0]);
  const [secondarySrc, setSecondarySrc] = useState(product.images[1]);

  const leadVariant = product.variants[0];
  const discountPct =
    leadVariant.mrp > leadVariant.price
      ? Math.round(((leadVariant.mrp - leadVariant.price) / leadVariant.mrp) * 100)
      : 0;

  return (
    <motion.article
      className="product-card"
      variants={cardHoverVariants}
      initial="rest"
      whileHover="hover"
    >
      <div className="product-card-media">
        {discountPct > 0 && (
          <span className="product-card-stamp" aria-label={`${discountPct}% off`}>
            -{discountPct}%
          </span>
        )}
        <button
          type="button"
          className="product-card-wishlist"
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          onClick={() => onToggleWishlist(product.id)}
        >
          <Heart
            size={18}
            fill={isWishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>

        <img
          src={primarySrc}
          alt={`${product.brand} ${product.name}`}
          width={800}
          height={600}
          loading="lazy"
          className="product-card-img product-card-img--primary"
          onError={() => setPrimarySrc(FALLBACK_SVG)}
        />
        <img
          src={secondarySrc}
          alt=""
          aria-hidden="true"
          width={800}
          height={600}
          loading="lazy"
          className="product-card-img product-card-img--secondary"
          onError={() => setSecondarySrc(FALLBACK_SVG)}
        />
      </div>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{highlightText(product.brand, searchQuery)}</span>
          <span>{product.serial}</span>
        </div>
        <h2 className="product-card-title">{highlightText(product.name, searchQuery)}</h2>
        <div className="product-card-pricing">
          <span className="product-card-price">{formatINR(leadVariant.price)}</span>
          {leadVariant.mrp > leadVariant.price && (
            <span className="product-card-mrp">{formatINR(leadVariant.mrp)}</span>
          )}
        </div>
      </div>

      <div className="product-card-footer">
        <Button
          variant="primary"
          fullWidth
          onClick={(e) => onOpenVariantPicker(product, e.currentTarget)}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add to Cargo</span>
        </Button>
      </div>
    </motion.article>
  );
}
