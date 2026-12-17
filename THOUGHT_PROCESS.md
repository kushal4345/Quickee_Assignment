# THOUGHT_PROCESS.md — ORBITAL SALVAGE by Quickeee

## 1. Design Direction & Mode Shift
I wanted the storefront to feel unmistakably hand-crafted rather than like a generic SaaS template or AI dashboard. Pairing *"NASA mission-control manual"* (serial numbers, telemetry readouts, 12-column blueprint grid, monospace figures) with *"Indian street poster"* (warm newsprint `#F2EDE4`, heavy 2px ink borders, hard offset shadows, angled `-42%` rubber stamps in signal orange `#FF4D1C`) gave the catalog and bag a strong, tactile identity.

At the same time, high-contrast brutalism can create anxiety when someone is typing a 16-digit card number. So `/checkout` intentionally drops the heavy offset shadows and rotated stamps in favor of a calm white surface, hairline borders, cobalt focus states, and clear security cues (`Test mode, no real payment`).

## 2. Key Architectural Decisions
- **One Pure Pricing Engine (`calculateTotals`):** Every screen—Bag, Coupons, Checkout, and Success—reads from the exact same pure function in `src/lib/pricing.ts`. All prices are integer rupees to avoid `0.1 + 0.2` floating-point drift.
- **Free Delivery Threshold Evaluated After Coupon:** I chose to check `subtotal - couponDiscount >= 999` rather than before coupon discount. It is slightly stricter, easy to explain, and prevents a ₹1,000 order with a ₹500 coupon from silently getting free shipping when the actual payable cargo is ₹500.
- **Coupon Auto-Revalidation Inside `bagStore`:** Instead of letting components remember to check coupon validity, `bagStore` runs `revalidateCoupon()` inside every mutation (`addItem`, `updateQuantity`, `changeVariant`, `removeItem`, `undoRemove`). If a user drops below a coupon's `minOrder`, it detaches immediately and pushes an `aria-live` toast explaining why.
- **No Card Data Persistence:** `checkoutStore` persists addresses, selected method, delivery slot, and `lastOrder` (with only masked `Visa •••• 4242`), while raw card numbers, expiry, and CVV stay in local React state inside `Checkout.tsx` and are cleared right before navigation.

## 3. Trade-offs
- **Plain CSS with Tokens vs. Tailwind:** Writing component-scoped CSS files with CSS custom properties took slightly more boilerplate than utility classes, but it made the editorial/calm mode switch and `@media print` receipt stylesheet clean and predictable.
- **Client-Side Catalog & Simulated Latency:** An 800ms skeleton loader on Listing mimics a real network fetch without needing a mock server, keeping deployment zero-config on Vercel.

## 4. What I'd Improve With More Time
- Add a persisted order history page (`/orders`) so users can revisit past receipts after clicking "Continue shopping".
- Add Playwright E2E tests in CI alongside the Vitest unit suite to regression-test the full checkout flow automatically.
- Pre-optimize and self-host product images in `public/` with `srcSet` variants instead of relying on external Unsplash URLs.
