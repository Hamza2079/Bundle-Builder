import type { Catalog, Product, ProductVariant, ReviewGroupConfig } from '../data/schema';
import { getProductBounds, makeLineKey } from './reducer';
import type { AppState, LineKey } from './types';

export interface ReviewLine {
  key: LineKey;
  product: Product;
  variant: ProductVariant;
  qty: number;
  linePrice: number;
  lineCompareAt?: number;
  minQty: number;
  maxQty: number;
  showStepper: boolean;
}

export interface ReviewGroup {
  config: ReviewGroupConfig;
  lines: ReviewLine[];
}

export interface BundleTotals {
  subtotal: number;
  compareAtTotal: number;
  savings: number;
  hasSavings: boolean;
}

export function selectActiveVariantId(catalog: Catalog, state: AppState, productId: string): string {
  const product = catalog.products[productId];
  if (!product) return 'default';
  return state.activeVariant[productId] ?? product.variants[0].id;
}

export function selectCardQty(catalog: Catalog, state: AppState, productId: string): number {
  const variantId = selectActiveVariantId(catalog, state, productId);
  return state.quantities[makeLineKey(productId, variantId)] ?? 0;
}

export function selectProductTotalQty(catalog: Catalog, state: AppState, productId: string): number {
  const product = catalog.products[productId];
  if (!product) return 0;
  return product.variants.reduce((sum, variant) => {
    return sum + (state.quantities[makeLineKey(productId, variant.id)] ?? 0);
  }, 0);
}

export function selectSelectedCountByStep(
  catalog: Catalog,
  state: AppState,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const step of catalog.steps) {
    let distinctSelected = 0;
    for (const productId of step.productIds) {
      if (selectProductTotalQty(catalog, state, productId) > 0) {
        distinctSelected += 1;
      }
    }
    counts[step.id] = distinctSelected;
  }
  return counts;
}

export function selectLines(catalog: Catalog, state: AppState): ReviewLine[] {
  const lines: ReviewLine[] = [];

  for (const step of catalog.steps) {
    for (const productId of step.productIds) {
      const product = catalog.products[productId];
      if (!product) continue;
      const { min, max } = getProductBounds(product, catalog);

      for (const variant of product.variants) {
        const key = makeLineKey(product.id, variant.id);
        const qty = state.quantities[key] ?? 0;
        if (qty <= 0) continue;

        lines.push({
          key,
          product,
          variant,
          qty,
          linePrice: product.price * qty,
          lineCompareAt: product.compareAt !== undefined ? product.compareAt * qty : undefined,
          minQty: min,
          maxQty: max,
          showStepper: product.showReviewStepper !== false,
        });
      }
    }
  }

  return lines;
}

export function selectLinesByGroup(catalog: Catalog, lines: ReviewLine[]): ReviewGroup[] {
  const byGroup = new Map<string, ReviewLine[]>();
  for (const line of lines) {
    const groupLines = byGroup.get(line.product.group) ?? [];
    groupLines.push(line);
    byGroup.set(line.product.group, groupLines);
  }

  const groups: ReviewGroup[] = [];
  for (const config of catalog.reviewGroups) {
    const groupLines = byGroup.get(config.id);
    if (groupLines && groupLines.length > 0) {
      groups.push({ config, lines: groupLines });
    }
  }
  return groups;
}

export function selectTotals(lines: ReviewLine[]): BundleTotals {
  let subtotal = 0;
  let compareAtTotal = 0;

  for (const line of lines) {
    subtotal += line.linePrice;
    compareAtTotal += line.lineCompareAt ?? line.linePrice;
  }

  const savings = Math.max(0, compareAtTotal - subtotal);

  return {
    subtotal,
    compareAtTotal,
    savings,
    hasSavings: savings > 0,
  };
}

export function selectFinancingMonthly(catalog: Catalog, subtotal: number): number {
  if (subtotal <= 0) return 0;
  return catalog.financing.monthlyAmount;
}

export function selectNextStep(catalog: Catalog, currentStepId: string) {
  const idx = catalog.steps.findIndex((s) => s.id === currentStepId);
  if (idx === -1 || idx >= catalog.steps.length - 1) return null;
  return catalog.steps[idx + 1];
}
