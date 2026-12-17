import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import couponsData from '../data/coupons.json';
import productsData from '../data/products.json';
import { evaluateCoupon } from '../lib/coupons';
import { calculateTotals } from '../lib/pricing';
import type { BagItem, Coupon, Product, ResolvedBagItem } from '../types';
import { useToastStore } from './toastStore';

const products = productsData as Product[];
const coupons = couponsData as Coupon[];

export const MAX_ITEM_QUANTITY = 10;

export function resolveBagItems(items: BagItem[]): ResolvedBagItem[] {
  const resolved: ResolvedBagItem[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === item.variantId);
    if (!variant) continue;
    resolved.push({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      product,
      variant,
    });
  }
  return resolved;
}

export function findCouponByCode(code: string | null): Coupon | null {
  if (!code) return null;
  return coupons.find((c) => c.code.toUpperCase() === code.toUpperCase()) ?? null;
}

interface RemovedSnapshot {
  item: BagItem;
  index: number;
}

interface BagState {
  items: BagItem[];
  appliedCouponCode: string | null;
  lastRemoved: RemovedSnapshot | null;
  bagPulseKey: number;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  changeVariant: (productId: string, fromVariantId: string, toVariantId: string) => void;
  removeItem: (productId: string, variantId: string, silent?: boolean) => void;
  undoRemove: () => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  clearBag: () => void;
}

function revalidateCoupon(
  items: BagItem[],
  appliedCouponCode: string | null,
): string | null {
  if (!appliedCouponCode) return null;
  const coupon = findCouponByCode(appliedCouponCode);
  if (!coupon) return null;

  const resolved = resolveBagItems(items);
  const { subtotal } = calculateTotals(resolved, null);
  const evaluation = evaluateCoupon(coupon, subtotal);

  if (!evaluation.eligible) {
    const reasonText = evaluation.reason ? ` (${evaluation.reason})` : '';
    useToastStore.getState().pushToast({
      message: `Coupon ${coupon.code} removed${reasonText}.`,
      tone: 'warning',
    });
    return null;
  }

  return appliedCouponCode;
}

export const useBagStore = create<BagState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCouponCode: null,
      lastRemoved: null,
      bagPulseKey: 0,

      addItem: (productId, variantId, quantity = 1) => {
        const qtyToAdd = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.round(quantity)));
        const current = get().items;
        const existingIdx = current.findIndex(
          (i) => i.productId === productId && i.variantId === variantId,
        );

        let nextItems: BagItem[];
        if (existingIdx >= 0) {
          nextItems = current.map((item, idx) =>
            idx === existingIdx
              ? { ...item, quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + qtyToAdd) }
              : item,
          );
        } else {
          nextItems = [...current, { productId, variantId, quantity: qtyToAdd }];
        }

        const nextCoupon = revalidateCoupon(nextItems, get().appliedCouponCode);
        set((state) => ({
          items: nextItems,
          appliedCouponCode: nextCoupon,
          bagPulseKey: state.bagPulseKey + 1,
        }));
      },

      updateQuantity: (productId, variantId, quantity) => {
        const clamped = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.round(quantity)));
        const nextItems = get().items.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: clamped }
            : item,
        );
        const nextCoupon = revalidateCoupon(nextItems, get().appliedCouponCode);
        set({ items: nextItems, appliedCouponCode: nextCoupon });
      },

      changeVariant: (productId, fromVariantId, toVariantId) => {
        if (fromVariantId === toVariantId) return;
        const current = get().items;
        const sourceItem = current.find(
          (i) => i.productId === productId && i.variantId === fromVariantId,
        );
        if (!sourceItem) return;

        const targetExists = current.some(
          (i) => i.productId === productId && i.variantId === toVariantId,
        );

        let nextItems: BagItem[];
        if (targetExists) {
          // Merge quantities into the existing target variant and drop the old one
          nextItems = current
            .filter((i) => !(i.productId === productId && i.variantId === fromVariantId))
            .map((i) =>
              i.productId === productId && i.variantId === toVariantId
                ? {
                    ...i,
                    quantity: Math.min(MAX_ITEM_QUANTITY, i.quantity + sourceItem.quantity),
                  }
                : i,
            );
          useToastStore.getState().pushToast({
            message: 'Merged with identical variant already in your cargo bay.',
            tone: 'info',
          });
        } else {
          nextItems = current.map((i) =>
            i.productId === productId && i.variantId === fromVariantId
              ? { ...i, variantId: toVariantId }
              : i,
          );
        }

        const nextCoupon = revalidateCoupon(nextItems, get().appliedCouponCode);
        set({ items: nextItems, appliedCouponCode: nextCoupon });
      },

      removeItem: (productId, variantId, silent = false) => {
        const current = get().items;
        const index = current.findIndex(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (index < 0) return;

        const removed = current[index];
        const nextItems = current.filter((_, idx) => idx !== index);
        const nextCoupon = revalidateCoupon(nextItems, get().appliedCouponCode);

        set({
          items: nextItems,
          appliedCouponCode: nextCoupon,
          lastRemoved: { item: removed, index },
        });

        if (!silent) {
          const product = products.find((p) => p.id === productId);
          useToastStore.getState().pushToast(
            {
              message: `Removed ${product?.name ?? 'item'} from cargo.`,
              tone: 'info',
              actionLabel: 'Undo',
              onAction: () => get().undoRemove(),
            },
            5500,
          );
        }
      },

      undoRemove: () => {
        const snapshot = get().lastRemoved;
        if (!snapshot) return;

        const current = get().items;
        const exists = current.some(
          (i) =>
            i.productId === snapshot.item.productId &&
            i.variantId === snapshot.item.variantId,
        );

        let nextItems: BagItem[];
        if (exists) {
          nextItems = current.map((i) =>
            i.productId === snapshot.item.productId &&
            i.variantId === snapshot.item.variantId
              ? {
                  ...i,
                  quantity: Math.min(MAX_ITEM_QUANTITY, i.quantity + snapshot.item.quantity),
                }
              : i,
          );
        } else {
          nextItems = [...current];
          const insertAt = Math.min(snapshot.index, nextItems.length);
          nextItems.splice(insertAt, 0, snapshot.item);
        }

        const nextCoupon = revalidateCoupon(nextItems, get().appliedCouponCode);
        set({ items: nextItems, appliedCouponCode: nextCoupon, lastRemoved: null });
      },

      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase();
        set({ appliedCouponCode: normalized });
      },

      removeCoupon: () => {
        set({ appliedCouponCode: null });
      },

      clearBag: () => {
        set({ items: [], appliedCouponCode: null, lastRemoved: null });
      },
    }),
    {
      name: 'orbital-salvage-bag-v1',
      partialize: (state) => ({
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
      }),
    },
  ),
);
