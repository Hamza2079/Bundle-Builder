import type { Catalog } from '../data/schema';
import { buildSeedState, clampQty, getProductBounds, makeLineKey, parseLineKey } from './reducer';
import type { AppState, LineKey } from './types';

export const STORAGE_KEY = 'bundle:v1';

interface PersistedBundleV1 {
  version: 1;
  quantities: Record<string, number>;
  activeVariant: Record<string, string>;
  openStep: string | null;
}

export function saveBundleState(state: AppState): boolean {
  try {
    const payload: PersistedBundleV1 = {
      version: 1,
      quantities: state.quantities,
      activeVariant: state.activeVariant,
      openStep: state.openStep,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // Gracefully handle private browsing / storage quota errors
    return false;
  }
}

export function loadBundleState(catalog: Catalog): AppState {
  const fallback = buildSeedState(catalog);

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<PersistedBundleV1>;
    if (!parsed || parsed.version !== 1 || typeof parsed.quantities !== 'object' || !parsed.quantities) {
      return fallback;
    }

    const sanitizedQuantities: Record<LineKey, number> = {};
    for (const [rawKey, rawQty] of Object.entries(parsed.quantities)) {
      if (typeof rawQty !== 'number') continue;
      const key = rawKey as LineKey;
      const { productId, variantId } = parseLineKey(key);
      const product = catalog.products[productId];
      if (!product) continue;
      if (!product.variants.some((v) => v.id === variantId)) continue;

      const { min, max } = getProductBounds(product, catalog);
      const clamped = clampQty(rawQty, min, max);
      if (clamped > 0) {
        sanitizedQuantities[key] = clamped;
      }
    }

    // Guarantee required items remain present even if catalog changed
    for (const product of Object.values(catalog.products)) {
      if (product.required) {
        const key = makeLineKey(product.id, product.variants[0].id);
        if (!sanitizedQuantities[key]) {
          sanitizedQuantities[key] = 1;
        }
      }
    }

    const sanitizedActiveVariant: Record<string, string> = { ...fallback.activeVariant };
    if (parsed.activeVariant && typeof parsed.activeVariant === 'object') {
      for (const [productId, variantId] of Object.entries(parsed.activeVariant)) {
        const product = catalog.products[productId];
        if (product && product.variants.some((v) => v.id === variantId)) {
          sanitizedActiveVariant[productId] = variantId;
        }
      }
    }

    const validOpenStep =
      parsed.openStep === null || catalog.steps.some((s) => s.id === parsed.openStep)
        ? parsed.openStep
        : fallback.openStep;

    return {
      quantities: sanitizedQuantities,
      activeVariant: sanitizedActiveVariant,
      openStep: validOpenStep ?? null,
    };
  } catch {
    return fallback;
  }
}
