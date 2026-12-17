export type Category =
  | 'Hardware'
  | 'Apparel'
  | 'Prints'
  | 'Desk Pieces'
  | 'Drinkware';

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  /** Integer rupees */
  price: number;
  /** Integer rupees */
  mrp: number;
  stock: number;
}

export interface Product {
  id: string;
  serial: string;
  brand: string;
  name: string;
  category: Category;
  missionTag: string;
  description: string;
  images: [string, string];
  variants: ProductVariant[];
}

export interface BagItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ResolvedBagItem {
  productId: string;
  variantId: string;
  quantity: number;
  product: Product;
  variant: ProductVariant;
}

export type CouponType = 'flat' | 'percentage';

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  /** Flat rupee amount or percentage (e.g. 15 for 15%) */
  value: number;
  /** Optional cap in integer rupees for percentage coupons */
  maxDiscount?: number;
  /** Minimum subtotal (after product discounts) required in integer rupees */
  minOrder: number;
  /** ISO date string YYYY-MM-DD */
  expiryDate: string;
  terms: string[];
}

export interface PricingBreakdown {
  totalMRP: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  amountPayable: number;
  totalSavings: number;
  freeDeliveryRemaining: number;
  isFreeDelivery: boolean;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Bank {
  id: string;
  name: string;
  shortCode: string;
  popular: boolean;
}

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'cod';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  estimatedDelivery: string;
  deliverySlot: string;
  address: Address;
  methodType: PaymentMethodType;
  /** Masked display string, e.g. "UPI ••••@okaxis" or "Visa •••• 4242" */
  methodSummary: string;
  items: Array<{
    productId: string;
    variantId: string;
    name: string;
    brand: string;
    variantLabel: string;
    quantity: number;
    price: number;
    mrp: number;
    image: string;
  }>;
  pricing: PricingBreakdown;
  couponCode: string | null;
}
