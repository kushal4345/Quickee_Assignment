# THOUGHT_PROCESS.md — ORBITAL SALVAGE by Quickeee

## Design Direction
I wanted **ORBITAL SALVAGE** to feel like a physical artifact rather than a generic SaaS storefront or AI dashboard. Pairing *"NASA mission-control manual"* (serial codes, telemetry readouts, a subtle 12-column blueprint grid, monospace numbers) with *"Indian street poster"* (warm newsprint `#F2EDE4`, 2px ink-black borders, hard offset shadows, angled `-42%` signal-orange stamps) gave the catalog, bag, and coupons a distinct editorial voice. I paired `Bricolage Grotesque` for punchy headings with `DM Sans` for body copy and `JetBrains Mono` for Indian Rupee totals and codes.

At the same time, high-contrast brutalism creates friction when someone is entering a 16-digit card number or UPI ID. That is why `/checkout` deliberately shifts into a calmer mode: white cards, hairline borders, cobalt focus cues, and a clear `"Test mode, no real payment"` banner. Motion stays purposeful—card hover colour-reveal, a fly-to-bag pill, bag count bounce, and rocket/confetti on success—all gated behind `prefers-reduced-motion`.

## Key Decisions
- **Single pure `calculateTotals` (`src/lib/pricing.ts`):** Every screen computes totals from one pure function so Bag, Coupons, Checkout, and Success can never disagree.
- **Integer rupees everywhere:** Avoiding floats prevents `0.1 + 0.2` rounding drift, and `Intl.NumberFormat('en-IN')` in `src/lib/money.ts` keeps Indian grouping consistent.
- **Zustand `persist` + hydration guard (`src/hooks/useHydration.ts`):** Waiting on `persist.hasHydrated()` / `onFinishHydration()` stops `/checkout` and `/success` from redirecting while `localStorage` is still rehydrating.
- **Coupon revalidation inside `bagStore.ts`:** Running `revalidateCoupon()` on every add, quantity change, variant merge, remove, and undo guarantees stale coupons detach automatically with an explanatory toast.
- **Deterministic mock failure paths (`fail@upi`, `4000 0000 0000 0002`):** Making failures reproducible with a **Retry** button lets reviewers test error recovery without breaking form state.
- **Strict `data / lib / store / components / pages` separation:** Keeps pricing and validation unit-testable in Vitest without mounting React components.

## Trade-offs
- **Free delivery evaluated after coupon:** Checking `subtotal - couponDiscount >= 999` is stricter than checking pre-coupon subtotal, but it prevents a heavily discounted order from receiving free shipping when the payable cargo is below ₹999.
- **Mocked JSON data and Unsplash URLs:** Shipping static JSON and external photography kept deployment zero-config on Vercel, at the cost of needing an inline SVG `onError` fallback if offline.
- **Plain CSS with tokens over Tailwind:** Slightly more CSS boilerplate, but full control over the editorial-to-calm mode switch and `@media print` receipt layout.
- **Simplified saved cards:** I skipped persisting full card tokens and kept raw card fields strictly in local React state on `Checkout.tsx`, storing only masked summaries like `Visa •••• 4242` in `lastOrder`.

## What Went Wrong & How I Fixed It
Two real bugs surfaced during testing and are visible in the git history:
1. **Pay → empty-bag redirect race (`97a331d`):** Calling `clearBag()` in `Checkout.tsx` right before `navigate('/success', { replace: true })` caused `Checkout` to re-render with `items.length === 0` and trigger its empty-bag `<Navigate to="/bag" />` guard. I fixed it with `orderPlacedRef` so once an order is confirmed, the empty-bag guard stands down.
2. **Header `COUPONS` button overlap (`e7ccce6`):** Applying `.hide-xs` directly to the `COUPONS` link overrode `display: inline-flex` with `display: inline` at `>= 640px`, collapsing the icon gap. Separating `.header-coupons-link` restored proper alignment.

## What I'd Improve With More Time
- Add Playwright E2E tests in CI alongside the 24 Vitest unit tests.
- Self-host optimized WebP product images in `public/` instead of external Unsplash links.
- Add an `/orders` history page so past receipts remain accessible after clicking **Continue shopping**.

## How I Used AI Tools
AI assisted with scaffolding, CSS layout iteration, and writing Vitest edge-case tests. I reviewed, debugged, and can explain every part of the codebase—especially `src/lib/pricing.ts`, `src/lib/coupons.ts`, `src/store/bagStore.ts`, `src/hooks/useHydration.ts`, and `src/pages/Checkout.tsx`.
