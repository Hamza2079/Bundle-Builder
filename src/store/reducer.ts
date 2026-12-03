import type { Catalog, Product } from '../data/schema';
import type { AppAction, AppState, LineKey } from './types';

export function makeLineKey(productId: string, variantId: string): LineKey {
  return `${productId}:${variantId}`;
}

export function parseLineKey(key: LineKey): { productId: string; variantId: string } {
  const idx = key.indexOf(':');
  if (idx === -1) {
    return { productId: key, variantId: 'default' };
  }
  return {
    productId: key.slice(0, idx),
    variantId: key.slice(idx + 1),
  };
}

export function getProductBounds(product: Product, catalog: Catalog): { min: number; max: number } {
  const min = product.required ? 1 : 0;
  const max = product.required ? 1 : (product.maxQty ?? catalog.limits.maxQtyPerLine);
  return { min, max };
}

export function clampQty(qty: number, min: number, max: number): number {
  if (Number.isNaN(qty)) return min;
  return Math.max(min, Math.min(max, Math.trunc(qty)));
}

export function buildSeedState(catalog: Catalog): AppState {
  const activeVariant: Record<string, string> = {};
  for (const product of Object.values(catalog.products)) {
    activeVariant[product.id] = catalog.seed.activeVariant[product.id] ?? product.variants[0].id;
  }

  const quantities: Record<LineKey, number> = {};
  for (const [rawKey, qty] of Object.entries(catalog.seed.quantities)) {
    const key = rawKey as LineKey;
    const { productId, variantId } = parseLineKey(key);
    const product = catalog.products[productId];
    if (!product) continue;
    if (!product.variants.some((v) => v.id === variantId)) continue;
    const { min, max } = getProductBounds(product, catalog);
    const clamped = clampQty(qty, min, max);
    if (clamped > 0) {
      quantities[key] = clamped;
    }
  }

  // Ensure required products always start with at least min quantity
  for (const product of Object.values(catalog.products)) {
    if (product.required) {
      const key = makeLineKey(product.id, product.variants[0].id);
      if (!quantities[key]) {
        quantities[key] = 1;
      }
    }
  }

  return {
    quantities,
    activeVariant,
    openStep: catalog.seed.openStep,
  };
}

export function createReducer(catalog: Catalog) {
  const stepByProductId = new Map<string, Catalog['steps'][number]>();
  for (const step of catalog.steps) {
    for (const productId of step.productIds) {
      stepByProductId.set(productId, step);
    }
  }

  return function reducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
      case 'setQty': {
        const { productId, variantId } = parseLineKey(action.key);
        const product = catalog.products[productId];
        if (!product) return state;
        if (!product.variants.some((v) => v.id === variantId)) return state;

        const { min, max } = getProductBounds(product, catalog);
        const nextQty = clampQty(action.qty, min, max);
        const currentQty = state.quantities[action.key] ?? 0;

        if (nextQty === currentQty) return state;

        const nextQuantities = { ...state.quantities };

        // Enforce single-select steps (e.g. Plan): zero out other products in the same step
        const step = stepByProductId.get(productId);
        if (step?.selection === 'single' && nextQty > 0) {
          for (const siblingId of step.productIds) {
            if (siblingId === productId) continue;
            const sibling = catalog.products[siblingId];
            if (!sibling) continue;
            for (const v of sibling.variants) {
              const siblingKey = makeLineKey(siblingId, v.id);
              delete nextQuantities[siblingKey];
            }
          }
        }

        if (nextQty === 0) {
          delete nextQuantities[action.key];
        } else {
          nextQuantities[action.key] = nextQty;
        }

        return {
          ...state,
          quantities: nextQuantities,
        };
      }

      case 'selectVariant': {
        const product = catalog.products[action.productId];
        if (!product) return state;
        if (!product.variants.some((v) => v.id === action.variantId)) return state;
        if (state.activeVariant[action.productId] === action.variantId) return state;

        return {
          ...state,
          activeVariant: {
            ...state.activeVariant,
            [action.productId]: action.variantId,
          },
        };
      }

      case 'openStep': {
        if (action.stepId === state.openStep) {
          return { ...state, openStep: null };
        }
        if (action.stepId !== null && !catalog.steps.some((s) => s.id === action.stepId)) {
          return state;
        }
        return {
          ...state,
          openStep: action.stepId,
        };
      }

      default:
        return state;
    }
  };
}
