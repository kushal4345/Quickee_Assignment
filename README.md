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

- **Valid UPI:** `aarav@okaxis` (or click GPay / PhonePe / Paytm quick tiles)
- **Simulate UPI Failure:** `fail@upi` (triggers a bank decline error with a **Retry** button that preserves form state)
- **Simulate Card Failure:** `4000 0000 0000 0002` (passes Luhn check, fails issuer auth) with any future `MM/YY` and 3-digit CVV
- **Valid Test Cards:** `4111 1111 1111 1111` (Visa), `5500 0000 0000 0004` (Mastercard), `6074 0000 0000 0005` (RuPay)

## Deploy Steps (Vercel / Netlify)

1. **Vercel (Recommended — `vercel.json` included):**
   ```bash
   npm run build
   npx vercel --prod
   ```
   Or connect the GitHub repo (`kushal4345/Quickee_Assignment`) in the Vercel dashboard (Framework: **Vite**, Build Command: `npm run build`, Output Directory: `dist`). `vercel.json` handles SPA fallback rewrites for `/bag`, `/coupons`, `/checkout`, and `/success`.
2. **Netlify:**
   Build Command: `npm run build`, Publish Directory: `dist`, plus a `_redirects` rule `/* /index.html 200`.

## Image Credits (Unsplash)

All 32 product images (2 per item, rendered with grayscale + orange multiply + grain treatment, full colour on hover, and inline SVG `onError` fallback) are sourced from Unsplash:
- `ORB-001` Solar Array Tile: `photo-1446776811953-b23d57bd21aa`, `photo-1451187580459-43490279c0fa`
- `ORB-002` Flight-Patch Jacket: `photo-1551028719-00167b16eac5`, `photo-1591047139829-d91aecb6caea`
- `ORB-003` Mission-Control Mug: `photo-1514228742587-6b1558fcca3d`, `photo-1577937927133-66ef06acdf18`
- `ORB-004` Star-Chart Print: `photo-1462331940025-496dfbfc7564`, `photo-1419242902214-272b3f66ee7a`
- `ORB-005` Iron Meteorite: `photo-1518709268805-4e9042af9f23`, `photo-1534447677768-be436bb09401`
- `ORB-006` EVA Visor Lamp: `photo-1541873676-a18131494184`, `photo-1454789548928-9efd52dc4031`
- `ORB-007` Telemetry Cap: `photo-1588850561407-ed78c282e89b`, `photo-1521369909029-2afed882baee`
- `ORB-008` Toggle Switch Array: `photo-1518770660439-4636190af475`, `photo-1581091226825-a6a2a5aee158`
- `ORB-009` Cryo Vacuum Flask: `photo-1602143407151-7111542de6e8`, `photo-1523362628745-0c100150b504`
- `ORB-010` PSLV Risograph: `photo-1516849841032-87cbac4d88f7`, `photo-1517976487492-5750f3195933`
- `ORB-011` Telemetry Hoodie: `photo-1556821840-3a63f95609a7`, `photo-1578768079052-aa76e52ff62e`
- `ORB-012` Kapton Cube: `photo-1614728894747-a83421e2b9c9`, `photo-1614732414444-096e5f1122d5`
- `ORB-013` Titanium Check Valve: `photo-1581092160607-ee22621dd758`, `photo-1537462715879-360eeb61a0ad`
- `ORB-014` Utility Tote: `photo-1544816155-12df9643f363`, `photo-1597484661643-2f5fef640dd1`
- `ORB-015` Mission Patch Set: `photo-1516339901601-2e1b62dc0c45`, `photo-1444703686981-a3abbc4d4fe3`
- `ORB-016` Magnetic Tumbler: `photo-1517256064527-09c73fc73e38`, `photo-1544787219-7f47ccb76574`

## Known Limitations

- No backend API: catalog, coupons, banks, and order confirmation are client-side mocks; payment authorization is simulated with an 850ms delay.
- Product photography uses external Unsplash URLs with an inline SVG orbital fallback if offline or blocked.
