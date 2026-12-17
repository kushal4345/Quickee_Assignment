# ORBITAL SALVAGE by Quickeee

> **Quickeee Engineering Assignment 01** — A neo-brutalist/editorial e-commerce flow (`Listing → Bag → Coupons → Checkout → Success`) selling certified salvaged space junk and mission memorabilia.

## Concept & Design Direction

- **Brand:** **ORBITAL SALVAGE** by Quickeee — recovered solar array tiles, flight-patch bomber jackets, mission-control enamel mugs, star-chart risographs, meteorite desk pieces, and retro EVA gear.
- **Visual System:** *"NASA mission-control manual meets Indian street poster"* — warm newsprint paper (`#F2EDE4`), ink black (`#111111`) 2px outlines, hard offset shadows, signal orange (`#FF4D1C`) CTAs & rubber-stamp discount badges, electric cobalt (`#0047FF`) accents, `Bricolage Grotesque` + `DM Sans` + `JetBrains Mono`.
- **Mode Shift on Checkout:** Bold where shopping, **calm where paying**. `/checkout` switches to a clean, trustworthy surface with hairline borders, lock/SSL cues, and a visible `"Test mode, no real payment"` banner.

## Stack & Why

- **React 18 + Vite + TypeScript (strict):** Fast dev server, code-split lazy routes (`React.lazy` + `Suspense`), strict type safety across pricing and payment state.
- **React Router v6 (`BrowserRouter` + `vercel.json` SPA rewrites):** Clean URLs (`/`, `/bag`, `/coupons`, `/checkout`, `/success`) with direct-visit guards on `/checkout` and `/success`.
- **Zustand + `persist` middleware:** Lightweight persisted state in `localStorage` for bag items, applied coupon, addresses, delivery slot, wishlist, and `lastOrder` — while keeping raw card details strictly in transient local component state.
- **Framer Motion (`MotionConfig reducedMotion="user"`):** Hover card tilt, fly-to-bag pill, bag icon bounce, ticket-tear coupon apply, and rocket launch + confetti on success.
- **Plain CSS with Design Tokens:** Zero runtime CSS overhead, explicit WCAG AA contrast, and `@media print` receipt styling.
- **Vitest:** Fast unit testing for pure pricing, coupon, money, card brand, Luhn, and delivery-date logic.

## Setup, Run, Test & Build

```bash
npm install
npm run dev      # Start local dev server (http://localhost:5173)
npm test         # Run Vitest unit tests
npm run lint     # Run ESLint
npm run build    # Type-check (tsc -b) and build production bundle
```

## Folder Structure

```text
src/
  data/         # products.json (16 items), coupons.json (7), banks.json (14), addresses.json
  lib/          # pricing.ts, money.ts, coupons.ts, cardBrand.ts, validators.ts, deliveryDate.ts
  store/        # bagStore.ts, checkoutStore.ts, wishlistStore.ts, toastStore.ts
  components/   # ui/ primitives, Header, Footer, ProductCard, VariantSheet, BagItem, CouponTicket, OrderSummary, PaymentMethods/*
  pages/        # Listing, Bag, Coupons, Checkout, Success
  hooks/        # useMediaQuery, useDebounce, useFocusTrap
  styles/       # tokens.css, global.css, motion.ts
```

## Pricing & Coupon Rules

- **Single Source of Truth:** `calculateTotals(bagItems, coupon)` in [src/lib/pricing.ts](src/lib/pricing.ts) computes all totals in **integer rupees** (never floats).
- **Free Delivery Threshold:** Free delivery when `(subtotal - couponDiscount) >= ₹999`; otherwise `₹49`. *(Evaluated **after** coupon discount so the final payable cargo value determines shipping eligibility, and always consistent across Bag, Coupons, Checkout, and Success.)*
- **Indian Grouping:** All currency values are formatted via `Intl.NumberFormat('en-IN')` in [src/lib/money.ts](src/lib/money.ts) (`₹1,299`, `₹1,23,456`).
- **Coupons:**
  - `ORBIT200` — Flat ₹200 off (min ₹999)
  - `LAUNCH15` — 15% off up to ₹300 (min ₹799)
  - `SALVAGE500` — Flat ₹500 off (min ₹2,499)
  - `REENTRY10` — 10% off up to ₹250 (min ₹500)
  - `CARGO100` — Flat ₹100 off (no minimum)
  - `APOLLO400` — Flat ₹400 off (min ₹1,799)
  - `SKYLAB24` — Expired on `2026-11-12` (shown in Unavailable/Archive with reason)
  - **Auto-Revalidation:** Every bag mutation (quantity change, variant change, item removal) re-evaluates the applied coupon and auto-removes it with an explanatory toast if the subtotal drops below `minOrder`.
- **COD Rule:** Cash on Delivery is enabled only when `amountPayable < ₹5,000`.

## Mock Test Inputs

- **Simulate UPI Failure:** Enter `fail@upi` in the UPI ID field to trigger a bank decline error with a **Retry** button that preserves form state.
- **Simulate Card Failure:** Enter `4000 0000 0000 0002` (passes Luhn check, fails issuer auth) with any future `MM/YY` and 3-digit CVV.
- **Valid Test Cards:** `4111 1111 1111 1111` (Visa), `5500 0000 0000 0004` (Mastercard), `6074 0000 0000 0005` (RuPay).

## Known Limitations

- No backend API: catalog, coupons, banks, and order confirmation are client-side mocks; payment authorization is simulated with an 850ms delay.
- Product photography uses external Unsplash URLs with an inline SVG orbital fallback if offline or blocked.
