# ORBITAL SALVAGE by Quickeee

A neo-brutalist e-commerce flow (`Listing → Bag → Coupons → Checkout → Success`) selling certified salvaged space junk and mission memorabilia.

- **Live Demo:** https://quickeeassignment-orpin.vercel.app/
- **Demo Video:** https://drive.google.com/file/d/1a0sapUkKxgbrLrqP4WwCAGHG3kNx9tJ2/view?usp=sharing

---

## Screenshots

> Note: Automated browser screenshot capture could not run in this environment because `chrome_devtools` MCP was unavailable. Add your desktop (`1440×900`) and mobile (`360×800`) captures to `/screenshots` before final submission:

| Screen | Desktop (`1440px`) | Mobile (`360px`) |
|---|---|---|
| Listing | `screenshots/desktop-1-listing.png` | `screenshots/mobile-1-listing.png` |
| Bag | `screenshots/desktop-2-bag.png` | `screenshots/mobile-2-bag.png` |
| Coupons | `screenshots/desktop-3-coupons.png` | `screenshots/mobile-3-coupons.png` |
| Checkout | `screenshots/desktop-4-checkout.png` | `screenshots/mobile-4-checkout.png` |
| Success | `screenshots/desktop-5-success.png` | `screenshots/mobile-5-success.png` |

---

## Concept & Design Direction

**ORBITAL SALVAGE** pairs *"NASA mission-control manual"* (serial numbers, telemetry readouts, 12-column blueprint grid, monospace figures) with *"Indian street poster"* (warm newsprint `#F2EDE4`, 2px ink-black `#111111` outlines, hard offset shadows, signal orange `#FF4D1C` stamps, and electric cobalt `#0047FF` accents). Product images use a unified grayscale + orange multiply + film-grain treatment that reveals full colour on hover.

On `/checkout`, the visual tone shifts intentionally to a **calm, trustworthy mode**: white cards, 1px hairline borders, generous whitespace, lock/SSL cues, and a visible `"Test mode, no real payment"` banner. Bold where shopping, calm where paying.

---

## Tech Stack & Why

| Choice | Why |
|---|---|
| **React 18 + Vite** | Fast local HMR, `React.lazy` route code-splitting, zero-config static production output (`dist/`). |
| **TypeScript (`strict: true`)** | Catches pricing, variant, and coupon shape mismatches at compile time (`tsc -b`). |
| **React Router v6 (`BrowserRouter`)** | Clean route URLs (`/`, `/bag`, `/coupons`, `/checkout`, `/success`) with `vercel.json` SPA rewrites. |
| **Zustand + `persist` middleware** | Minimal boilerplate for `localStorage`-backed bag, coupons, checkout preferences, and wishlist with explicit `hasHydrated` / `onFinishHydration` API. |
| **Framer Motion (`reducedMotion="user"`)** | Hover card tilt, fly-to-bag pill, bag icon bounce, ticket-tear coupon apply, and rocket launch animation while respecting `prefers-reduced-motion`. |
| **Plain CSS + Design Tokens** | Zero runtime CSS overhead, direct control over the editorial-to-calm mode switch and `@media print` receipt stylesheet. |
| **Vitest** | Fast unit and store regression testing in the same Vite pipeline. |
| **Google Fonts** | `Bricolage Grotesque` (display), `DM Sans` (body), `JetBrains Mono` (prices, serials, coupon codes, card digits). |

**Deliberately not used:**
- **Tailwind / UI component libraries (shadcn, MUI):** Avoided so the storefront does not look like a generic template and tokens stay explicit in `src/styles/tokens.css`.
- **Redux Toolkit / React Query:** Overkill for a client-side catalog without a backend API.

---

## Setup & Run

**Prerequisites:** Node.js `v20.13.1+` and npm `10+`.

```bash
npm install          # Install dependencies
npm run dev          # Start local dev server (http://localhost:5173)
npm run build        # Type-check (tsc -b) and build production bundle to dist/
npm run preview      # Preview production build locally
npm test             # Run Vitest unit & store tests
npm run lint         # Run ESLint across all .ts/.tsx files
```

---

## Folder Structure

```text
src/
├── data/            # Static JSON catalogs: products (16), coupons (7), banks (14), addresses (2)
├── lib/             # Pure business logic: pricing, money, coupons, cardBrand, validators, deliveryDate
├── store/           # Zustand stores: bagStore, checkoutStore, wishlistStore, toastStore
├── components/      # Reusable UI primitives (ui/), Header, Footer, ProductCard, VariantSheet, BagItem, CouponTicket, OrderSummary, PaymentMethods/*
├── pages/           # Route-level screens: Listing, Bag, Coupons, Checkout, Success
├── hooks/           # useMediaQuery, useDebounce, useFocusTrap, useHydration
└── styles/          # Design tokens (tokens.css), global/print styles (global.css), Framer variants (motion.ts)
```

**Separation of concerns:** `data/` holds raw JSON, `lib/` contains pure side-effect-free functions, `store/` manages state & persistence, and `components/` + `pages/` render UI from selectors and callbacks.

---

## Business Rules

- **Money (`src/lib/money.ts`):** All prices are stored and computed as **integer rupees** (`Math.round`, never floats) and formatted via `Intl.NumberFormat('en-IN')` (`₹1,299`, `₹12,499`, `₹1,23,456`).
- **Single Source of Truth (`calculateTotals(bagItems, coupon)` in `src/lib/pricing.ts`):** Returns:
  - `totalMRP`, `productDiscount`, `subtotal`, `couponDiscount`, `deliveryFee`, `amountPayable`, `totalSavings`, `freeDeliveryRemaining`, `isFreeDelivery`.
- **Delivery Fee:** Free (`₹0`) if `subtotal - couponDiscount >= ₹999`; otherwise `₹49` (`₹0` when bag is empty). **Evaluated AFTER coupon discount** so the actual payable cargo value determines shipping eligibility.
- **Cash on Delivery (COD):** Enabled only when `amountPayable < ₹5,000`; disabled with an explicit reason at `₹5,000+`.
- **Coupons (`src/data/coupons.json`):** One coupon at a time; revalidated on every bag mutation (`addItem`, `updateQuantity`, `changeVariant`, `removeItem`, `undoRemove`). If subtotal drops below `minOrder`, the coupon auto-removes with an `aria-live` toast explaining why.

| Code | Type | Value | Cap | Min Order | Expiry |
|---|---|---|---|---|---|
| `ORBIT200` | Flat | ₹200 | — | ₹999 | `2027-06-30` |
| `LAUNCH15` | Percentage | 15% | ₹300 | ₹799 | `2027-03-31` |
| `SALVAGE500` | Flat | ₹500 | — | ₹2,499 | `2027-08-15` |
| `REENTRY10` | Percentage | 10% | ₹250 | ₹500 | `2027-05-01` |
| `CARGO100` | Flat | ₹100 | — | ₹0 | `2027-12-31` |
| `APOLLO400` | Flat | ₹400 | — | ₹1,799 | `2027-04-30` |
| `SKYLAB24` | Flat | ₹350 | — | ₹1,200 | `2026-11-12` (Expired) |

- **Persistence:**
  - *Stored in `localStorage`:* `items` (`productId`, `variantId`, `quantity`), `appliedCouponCode`, `addresses`, `selectedAddressId`, `selectedMethod`, `deliverySlot`, `lastOrder` (masked payment summary only), and `wishlist` `productIds`.
  - *Never stored:* Raw card numbers, expiry, and CVV live only in local component state (`Checkout.tsx`) and are cleared before navigating to `/success`.

---

## Mock Payment Test Inputs

*Test mode only — no real payment is processed, and only a masked summary (e.g. `Visa •••• 4242` or `UPI (ku•••@okaxis)`) is saved to `lastOrder`.*

| Input | Expected Result |
|---|---|
| UPI: `fail@upi` | Declined with friendly error + **Retry** button keeping form data |
| UPI: `kushal@okaxis` | Succeeds → redirects to `/success` |
| Card: `4000 0000 0000 0002` | Passes Luhn check, fails issuer auth with **Retry** |
| Card: `4242 4242 4242 4242` (or `4111 1111 1111 1111`) | Succeeds (Visa detected) → redirects to `/success` |
| Expiry / CVV / Name | `12/30`, `123`, `Kushal` |
| Sample Indian PIN Code | `560038` (valid 6-digit PIN starting with `1–9`) |

---

## Feature Checklist Mapped to Assignment

> Checkmarks reflect automated verification (`Vitest` / `tsc` / `vite build`). Live browser click-through items remain unchecked until manually verified or captured in `/screenshots`.

### 01 Listing
- [ ] 16 products with image, brand, name, MRP struck through, discount % (verified in `products.json` & `ProductCard.tsx`; pending full browser walkthrough)
- [ ] Sort (Featured, Price Low→High, Price High→Low, Discount) & Category/Price filters
- [ ] Variant picker (bottom sheet on mobile, popover on desktop) + live header bag count
- [ ] 800ms skeleton loader, empty filter state with Clear filters, debounced search highlight, wishlist, hover image swap

### 02 Bag
- [x] Variant merging on add & inline variant change, Undo after remove, and totals calculation (verified via `bagStore.test.ts` & `pricing.test.ts`)
- [ ] UI layout, free-delivery progress bar, Move to saved, empty state with `text-wrap: balance` (pending live browser check)

### 03 Coupons
- [x] Flat & percentage-with-cap math, expiry (`Expired on 12 Nov`), min-order shortfall reason, manual validation errors, Best Offer calculation, auto-removal on bag drop (verified via `coupons.test.ts` & `bagStore.test.ts`)
- [ ] Ticket UI, copy code, expandable T&Cs (pending live browser check)

### 04 Checkout
- [x] Luhn check, Visa/Mastercard/RuPay detection, `MM/YY` non-expired check, UPI regex, PIN validation, COD `< ₹5,000` rule, `useBagHydrated` / `useCheckoutHydrated` guards (verified via `validators.test.ts`, `pricing.test.ts`, `bagStore.test.ts`)
- [ ] Calm mode UI, Test Inputs helper buttons, `fail@upi` / `4000...0002` retry flow, double-tap lock, keyboard flow (pending live browser check)

### 05 Success
- [x] Sunday-skipping delivery date math (verified via `validators.test.ts`)
- [ ] Rocket + confetti animation, Order ID `QK-2026-XXXXXX`, `.txt` receipt download, Print/PDF, Continue shopping reset (pending live browser check)

---

## Accessibility & Responsiveness

- **Implemented in code:** Semantic `<header>`, `<main>`, `<nav>`, `<aside>`, `<footer>` landmarks; skip-to-content link; visible `3px` cobalt `:focus-visible` ring; `>= 44px` interactive touch targets; `<label>` on all inputs; `aria-live="polite"` toast viewport; `useFocusTrap` (Tab cycle + `Esc` close + focus restoration) in `BottomSheet` and desktop `VariantSheet`; `prefers-reduced-motion` support globally and via `<MotionConfig reducedMotion="user">`.
- **Responsive breakpoints:** Designed for `360px`–`1440px+` (`overflow-x: hidden`, sticky mobile Checkout bar, bottom-sheet filters/variants below `768px` / `1024px`).

---

## Testing

The Vitest suite (`npm test`) covers **5 test files / 24 tests**:
- `src/lib/__tests__/money.test.ts` (2 tests): Indian grouping (`₹1,23,456`) and integer rounding.
- `src/lib/__tests__/pricing.test.ts` (6 tests): Empty bag, `₹49` vs free delivery at `₹999` evaluated after coupon, non-negative floor, COD `< ₹5,000` rule.
- `src/lib/__tests__/coupons.test.ts` (5 tests): Percentage cap, expired date formatting, min-order shortfall, manual validation errors, `findBestCouponCode`.
- `src/lib/__tests__/validators.test.ts` (7 tests): Visa/Mastercard/RuPay detection, 4-4-4-4 formatting, masking, Luhn (`4242...`, `4000...0002`), `MM/YY` expiry, UPI regex, PIN code, Sunday-skipping delivery date.
- `src/store/__tests__/bagStore.test.ts` (4 tests): Variant merging on add & change, Undo restore, coupon replacement & auto-removal toast, `persist.hasHydrated` API.

---

## Image Credits

All 32 product images (2 per product) are loaded from Unsplash (`https://images.unsplash.com/...`):

- `ORB-001` Decommissioned Solar Array Tile: `https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80`
- `ORB-002` Flight-Patch Bomber Jacket: `https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80`
- `ORB-003` Mission-Control Enamel Mug: `https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=800&q=80`
- `ORB-004` 1974 Star-Chart Archival Print: `https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=800&q=80`
- `ORB-005` Campo Iron Meteorite Desk Piece: `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80`
- `ORB-006` Retro EVA Visor Desk Lamp: `https://images.unsplash.com/photo-1541873676-a18131494184?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=800&q=80`
- `ORB-007` Launch-Pad Telemetry Cap: `https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=80`
- `ORB-008` Salvaged Toggle Switch Array: `https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80`
- `ORB-009` Cryo-Grade Vacuum Flask: `https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=800&q=80`
- `ORB-010` PSLV Stage-Separation Risograph: `https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=800&q=80`
- `ORB-011` Heavyweight Telemetry Hoodie: `https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80`
- `ORB-012` Gold Kapton Insulation Cube: `https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1614732414444-096e5f1122d5?auto=format&fit=crop&w=800&q=80`
- `ORB-013` Titanium Oxidizer Check Valve: `https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&w=800&q=80`
- `ORB-014` Parachute-Cord Utility Tote: `https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80`
- `ORB-015` Mission Patch Collector Set (5x): `https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&w=800&q=80`
- `ORB-016` Zero-G Magnetic Coffee Tumbler: `https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80`, `https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80`

---

## Known Limitations & What I'd Do Next

- **No backend API:** Products, coupons, banks, and order confirmation are client-side mocks; payment authorization is simulated with an `850ms` timeout.
- **External images:** Product photos rely on Unsplash URLs (with an inline SVG `onError` fallback).
- **Browser QA & screenshots:** Automated browser verification and `/screenshots` generation could not run in this environment because `chrome_devtools` MCP was not connected.
- **Next steps:** Add Playwright E2E tests in CI, persist an `/orders` history list, and self-host optimized WebP product images in `public/`.

---

Made with ❤️ by Kushal
