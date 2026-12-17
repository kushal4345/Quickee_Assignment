import { Heart, Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../lib/money';
import { MAX_ITEM_QUANTITY } from '../store/bagStore';
import type { ResolvedBagItem } from '../types';
import './BagItem.css';

interface BagItemProps {
  item: ResolvedBagItem;
  onUpdateQuantity: (qty: number) => void;
  onChangeVariant: (toVariantId: string) => void;
  onRemove: () => void;
  onMoveToWishlist: () => void;
}

export function BagItem({
  item,
  onUpdateQuantity,
  onChangeVariant,
  onRemove,
  onMoveToWishlist,
}: BagItemProps) {
  const { product, variant, quantity } = item;
  const [imgSrc, setImgSrc] = useState(product.images[0]);
  const linePrice = variant.price * quantity;
  const lineMrp = variant.mrp * quantity;

  return (
    <article className="bag-item">
      <img
        src={imgSrc}
        alt={`${product.brand} ${product.name}`}
        width={220}
        height={165}
        loading="lazy"
        className="bag-item-img"
        onError={() =>
          setImgSrc(
            'data:image/svg+xml;utf8,' +
              encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="165" viewBox="0 0 220 165"><rect width="220" height="165" fill="#e4ded3"/><text x="110" y="86" text-anchor="middle" font-family="monospace" font-size="12" fill="#111111">ORBITAL</text></svg>',
              ),
          )
        }
      />

      <div>
        <div className="bag-item-head">
          <div>
            <div className="bag-item-brand">
              {product.brand} // {variant.sku}
            </div>
            <h2 className="bag-item-title">{product.name}</h2>
          </div>
          <div className="bag-item-price-col">
            <span className="bag-item-price">{formatINR(linePrice)}</span>
            {lineMrp > linePrice && <span className="bag-item-mrp">{formatINR(lineMrp)}</span>}
          </div>
        </div>

        <div className="bag-item-controls">
          <label htmlFor={`variant-${product.id}-${variant.id}`} className="sr-only">
            Specification for {product.name}
          </label>
          <select
            id={`variant-${product.id}-${variant.id}`}
            className="bag-variant-select"
            value={variant.id}
            onChange={(e) => onChangeVariant(e.target.value)}
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} — {formatINR(v.price)}
              </option>
            ))}
          </select>

          <div className="qty-stepper" aria-label={`Quantity for ${product.name}`}>
            <button
              type="button"
              className="qty-btn"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => onUpdateQuantity(quantity - 1)}
            >
              <Minus size={15} aria-hidden="true" />
            </button>
            <span className="qty-val" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="qty-btn"
              aria-label="Increase quantity"
              disabled={quantity >= MAX_ITEM_QUANTITY}
              onClick={() => onUpdateQuantity(quantity + 1)}
            >
              <Plus size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="bag-item-actions">
          <button type="button" className="bag-text-action" onClick={onRemove}>
            <Trash2 size={14} aria-hidden="true" />
            <span>Remove</span>
          </button>
          <button type="button" className="bag-text-action" onClick={onMoveToWishlist}>
            <Heart size={14} aria-hidden="true" />
            <span>Move to saved</span>
          </button>
        </div>
      </div>
    </article>
  );
}
