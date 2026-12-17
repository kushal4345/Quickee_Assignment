import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import addressesData from '../data/addresses.json';
import type { Address, OrderRecord, PaymentMethodType } from '../types';

const initialAddresses = addressesData as Address[];

export const DELIVERY_SLOTS = [
  'Standard Orbital (9 AM – 8 PM)',
  'Morning Window (9 AM – 1 PM)',
  'Evening Window (5 PM – 9 PM)',
] as const;

interface CheckoutState {
  addresses: Address[];
  selectedAddressId: string;
  selectedMethod: PaymentMethodType;
  deliverySlot: string;
  lastOrder: OrderRecord | null;
  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => Address;
  selectMethod: (method: PaymentMethodType) => void;
  setDeliverySlot: (slot: string) => void;
  setLastOrder: (order: OrderRecord) => void;
  clearLastOrder: () => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      addresses: initialAddresses,
      selectedAddressId: initialAddresses[0]?.id ?? '',
      selectedMethod: 'upi',
      deliverySlot: DELIVERY_SLOTS[0],
      lastOrder: null,

      selectAddress: (id) => set({ selectedAddressId: id }),

      addAddress: (addressInput) => {
        const newAddress: Address = {
          ...addressInput,
          id: `addr-${Date.now().toString(36)}`,
        };
        set((state) => ({
          addresses: [newAddress, ...state.addresses],
          selectedAddressId: newAddress.id,
        }));
        return newAddress;
      },

      selectMethod: (method) => set({ selectedMethod: method }),
      setDeliverySlot: (slot) => set({ deliverySlot: slot }),
      setLastOrder: (order) => set({ lastOrder: order }),
      clearLastOrder: () => set({ lastOrder: null }),
    }),
    {
      name: 'orbital-salvage-checkout-v1',
    },
  ),
);
