export type LineKey = `${string}:${string}`;

export interface AppState {
  quantities: Record<LineKey, number>;
  activeVariant: Record<string, string>;
  openStep: string | null;
}

export type AppAction =
  | { type: 'setQty'; key: LineKey; qty: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'openStep'; stepId: string | null };
