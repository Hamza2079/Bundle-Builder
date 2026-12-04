# Bundle Builder

A data-driven React + TypeScript bundle builder prototype featuring a 4-step accordion configurator and a synchronized live review panel.

## Run Instructions (Clean Clone)

**Prerequisites:** Node.js `>= 18` and npm.

```bash
git clone https://github.com/Hamza2079/Bundle-Builder.git
cd Bundle-Builder
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test:run` | Run unit and integration tests once with Vitest & React Testing Library |
| `npm run typecheck` | Run `tsc --noEmit` |

---

## Project Structure

```text
public/images/         Product PNGs, color swatch PNGs, plan shield SVGs, and guarantee seal
src/
  data/
    catalog.json       Single source of truth for steps, products, variants, copy, and seed state
    schema.ts          TypeScript types and runtime boundary validation (validateCatalog)
    catalog.ts         Catalog accessor
  store/
    types.ts           AppState, LineKey, and AppAction types
    reducer.ts         Pure reducer handling quantities, active variants, and open step
    selectors.ts       Pure derived selectors (grouped lines, distinct counts, totals, savings)
    persistence.ts     Explicit localStorage save/load with catalog sanitization
    context.tsx        React Context provider wiring reducer + memoized selectors
  components/ui/       Reusable primitives (Badge, Button, ChipGroup, Icons, Price, QuantityStepper)
  features/
    builder/           AccordionStep and ProductCard
    review/            ReviewPanel and LineItem
  utils/
    money.ts           Integer-cent currency formatting via Intl.NumberFormat
  __tests__/           Reducer unit tests and full UI integration tests
```

---

## Key Architectural Decisions

- **Normalized `productId:variantId` State**: Quantities are stored in `quantities: Record<\`\${productId}:\${variantId}\`, number>` alongside `activeVariant` and `openStep`. Products without color options use a single implicit `"default"` variant so the reducer, selectors, and review panel share one uniform code path with no special-case branching.
- **Single Source of Truth & Synchronized Steppers**: Both `ProductCard` and `LineItem` dispatch `setQty` on the exact same `LineKey`. Card steppers bind to `activeVariant[productId]`, while the review panel renders every `LineKey` with `qty > 0`, ensuring switching color chips (e.g., White → Black) preserves previously added variants in the summary.
- **Derived State via Pure Selectors**: Grouped review lines, `"N selected"` distinct-product counts per step, subtotals, compare-at totals, and savings are all computed in `src/store/selectors.ts` rather than duplicated in state.
- **Integer-Cent Pricing**: All prices in `catalog.json` are stored as integer cents and formatted with `Intl.NumberFormat` to avoid floating-point precision drift.
- **Boundary Validation**: `validateCatalog()` in `src/data/schema.ts` validates `catalog.json` at startup so malformed product or step references fail loudly.
- **Single-Select Plan Step**: Step 2 (`Choose your plan`) is configured with `"selection": "single"`, so selecting a plan automatically clears any other plan in that step.
- **Required Hardware Bounds**: `Wyze Sense Hub` is configured with `"required": true` (`min = max = 1`), which automatically disables its stepper buttons.
- **Tailwind CSS v4 + `@theme` Tokens**: Design tokens (colors, surfaces, typography) are centralized under `@theme` in `src/index.css`.

---

## Responsive Layout Strategy

- **Desktop (`>= 1024px`, Frame 1735)**: Two-column layout with 2-across horizontal product cards (5th card centered on the bottom row) and a sticky review sidebar on the right. `"N selected"` is hidden on collapsed steps.
- **Tablet (`768px – 1023px`, Frame 1736)**: Stacked full-width layout using `grid-cols-[repeat(auto-fit,minmax(160px,1fr))]` for vertical cards (5 across on wider tablets, wrapping cleanly without overflow down to `768px`) and a 2-column review summary with the 30-day guarantee callout below.
- **Mobile (`< 768px`)**: Single-column layout with the `"Let’s get started!"` heading, `"N selected"` visible on all steps, and a stacked review panel (`HOME MONITORING PLAN` label).

---

## Tradeoffs & Unfinished / Deferred Items

- **Seeded Price Discrepancy (`Wyze Cam Pan v3`)**: In the Figma reference, the `Wyze Cam Pan v3` card displays `$39.98 → $34.98` (which equals `$69.96` for ×2), whereas the Figma review line shows `$47.98` (producing `$187.89` instead of `$209.87`). This implementation keeps linear card-price math (`$209.87` total) while preserving the exact `$50.92` savings (`$8.00 + $10.00 + $29.92 + $3.00`).
- **Financing Estimate**: The `"as low as $19.19/mo"` pill is driven by `financing.monthlyAmount` in `catalog.json` via `selectFinancingMonthly` rather than a live APR formula.
- **Explicit Save vs. Autosave**: Per the brief, only clicking **Save my system for later** writes `{ version: 1, quantities, activeVariant, openStep }` to `localStorage` (`bundle:v1`). Persisted data is sanitized on load against the current catalog.
- **Static JSON vs. Backend API**: Catalog data is loaded from local `src/data/catalog.json` rather than a backend endpoint.
- **Placeholder Items & Actions**:
  - Clicking **Checkout** displays a confirmation banner as a prototype placeholder.
  - Steps 2–4 (`Choose your plan`, `Choose your sensors`, `Add extra protection`) use minimal catalog entries derived from the review panel since expanded Figma frames were only provided for Step 1.
  - Non-default camera colors (`Grey`, `Black`) use the uploaded swatch PNGs on the chips and fallback SVG previews on the card/review thumbnails.
  - Typography loads `Gilroy` via CDN with `Plus Jakarta Sans` as a geometric fallback.
