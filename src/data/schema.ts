export type StepIcon = 'camera' | 'shield' | 'sensor' | 'grid';
export type SelectionMode = 'multi' | 'single';
export type ReviewGroupId = 'cameras' | 'sensors' | 'accessories' | 'plan';

export interface ProductVariant {
  id: string;
  label: string;
  swatch?: string;
  image?: string;
}

export interface Product {
  id: string;
  group: ReviewGroupId;
  title: string;
  titleAccent?: string;
  description: string;
  learnMoreUrl: string;
  badge?: string;
  image: string;
  price: number;
  compareAt?: number;
  priceSuffix?: string;
  maxQty?: number;
  required?: boolean;
  showReviewStepper?: boolean;
  placeholder?: boolean;
  variants: ProductVariant[];
}

export interface StepConfig {
  id: string;
  title: string;
  icon: StepIcon;
  selection: SelectionMode;
  productIds: string[];
}

export interface ReviewGroupConfig {
  id: ReviewGroupId;
  label: string;
  labelCompact?: string;
}

export interface CatalogCopy {
  pageTitle: string;
  stepEyebrow: string;
  selectedCount: string;
  next: string;
  learnMore: string;
  reviewEyebrow: string;
  reviewTitle: string;
  reviewSubtitle: string;
  requiredSuffix: string;
  free: string;
  savings: string;
  checkout: string;
  checkoutConfirmation: string;
  save: string;
  saved: string;
}

export interface ShippingConfig {
  label: string;
  icon: string;
  price: number;
  compareAt?: number;
  countsTowardTotals: boolean;
}

export interface FinancingConfig {
  prefix: string;
  monthlyAmount: number;
  suffix: string;
}

export interface GuaranteeConfig {
  badgeImage: string;
  title: string;
  body: string;
}

export interface SeedConfig {
  quantities: Record<string, number>;
  activeVariant: Record<string, string>;
  openStep: string | null;
}

export interface Catalog {
  version: number;
  currency: string;
  locale: string;
  limits: {
    maxQtyPerLine: number;
  };
  copy: CatalogCopy;
  steps: StepConfig[];
  reviewGroups: ReviewGroupConfig[];
  products: Record<string, Product>;
  shipping: ShippingConfig;
  financing: FinancingConfig;
  guarantee: GuaranteeConfig;
  seed: SeedConfig;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Invalid catalog data: ${message}`);
  }
}

/**
 * Validates the parsed catalog JSON at the application boundary so malformed
 * data fails loudly with a clear error instead of rendering undefined UI.
 */
export function validateCatalog(raw: unknown): Catalog {
  assert(typeof raw === 'object' && raw !== null, 'Catalog must be an object');
  const data = raw as Record<string, unknown>;

  assert(typeof data.version === 'number', 'Missing numeric version');
  assert(typeof data.currency === 'string', 'Missing currency');
  assert(typeof data.locale === 'string', 'Missing locale');
  assert(Array.isArray(data.steps) && data.steps.length > 0, 'Steps must be a non-empty array');
  assert(Array.isArray(data.reviewGroups), 'reviewGroups must be an array');
  assert(typeof data.products === 'object' && data.products !== null, 'Missing products map');

  const products = data.products as Record<string, Product>;
  for (const [id, product] of Object.entries(products)) {
    assert(product.id === id, `Product key "${id}" does not match product.id`);
    assert(typeof product.price === 'number' && product.price >= 0, `Invalid price for "${id}"`);
    assert(
      Array.isArray(product.variants) && product.variants.length >= 1,
      `Product "${id}" must have at least one variant`,
    );
  }

  for (const step of data.steps as StepConfig[]) {
    for (const productId of step.productIds) {
      assert(Boolean(products[productId]), `Step "${step.id}" references unknown product "${productId}"`);
    }
  }

  return data as unknown as Catalog;
}
