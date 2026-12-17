import { Check, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { formatINR } from '../lib/money';
import type { Product } from '../types';
import { BottomSheet } from './ui/BottomSheet';
import { Button } from './ui/Button';
import './VariantSheet.css';

interface VariantSheetProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: (product: Product, variantId: string) => void;
}

export function VariantSheet({ product, onClose, onConfirm }: VariantSheetProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const desktopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
    }
  }, [product]);

  useFocusTrap(!isMobile && Boolean(product), desktopRef, onClose);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const body = (
    <div>
      <p className="variant-picker-desc">{product.description}</p>
      <div className="variant-options" role="radiogroup" aria-label="Select specification">
        {product.variants.map((variant) => {
          const checked = variant.id === activeVariant.id;
          return (
            <button
              key={variant.id}
              type="button"
              role="radio"
              aria-checked={checked}
              className="variant-option"
              onClick={() => setSelectedVariantId(variant.id)}
            >
              <div>
                <span className="variant-option-label">{variant.label}</span>
                <span className="variant-option-sku">
                  {variant.sku} • {variant.stock} in vault
                </span>
              </div>
              <span className="variant-option-price">{formatINR(variant.price)}</span>
            </button>
          );
        })}
      </div>
      <Button
        variant="primary"
        fullWidth
        onClick={() => {
          onConfirm(product, activeVariant.id);
          onClose();
        }}
      >
        <Check size={18} aria-hidden="true" />
        <span>Load into Cargo — {formatINR(activeVariant.price)}</span>
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <BottomSheet open={Boolean(product)} title={product.name} onClose={onClose}>
        {body}
      </BottomSheet>
    );
  }

  return (
    <div
      className="desktop-popover-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={desktopRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Choose specification for ${product.name}`}
        className="desktop-popover-panel"
      >
        <div className="sheet-header">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
              {product.brand} // {product.serial}
            </div>
            <h2 className="sheet-title">{product.name}</h2>
          </div>
          <button
            type="button"
            className="sheet-close"
            aria-label="Close specification picker"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {body}
      </div>
    </div>
  );
}
