import { describe, expect, it } from 'vitest';
import { getCatalog } from '../data/catalog';
import { buildSeedState, createReducer } from '../store/reducer';
import {
  selectLines,
  selectSelectedCountByStep,
  selectTotals,
} from '../store/selectors';

describe('Bundle reducer & selectors', () => {
  const catalog = getCatalog();
  const reducer = createReducer(catalog);

  it('computes seeded totals and exact $50.92 savings without counting shipping', () => {
    const state = buildSeedState(catalog);
    const lines = selectLines(catalog, state);
    const totals = selectTotals(lines);

    // 2798 + (3498 * 2) + (2999 * 2) + 0 + (2098 * 2) + 999 = 20987 ($209.87)
    expect(totals.subtotal).toBe(20987);
    // 3598 + (3998 * 2) + (2999 * 2) + 2992 + (2098 * 2) + 1299 = 26079 ($260.79)
    expect(totals.compareAtTotal).toBe(26079);
    // Savings = 800 + 1000 + 2992 + 300 = 5092 ($50.92)
    expect(totals.savings).toBe(5092);
  });

  it('clamps quantities to [min, max] and locks required Hub at 1', () => {
    let state = buildSeedState(catalog);

    // Required Hub cannot go below 1 or above 1
    state = reducer(state, { type: 'setQty', key: 'sensor-hub:default', qty: 0 });
    expect(state.quantities['sensor-hub:default']).toBe(1);

    state = reducer(state, { type: 'setQty', key: 'sensor-hub:default', qty: 5 });
    expect(state.quantities['sensor-hub:default']).toBe(1);

    // Normal product clamps to maxQtyPerLine (10)
    state = reducer(state, { type: 'setQty', key: 'cam-v4:white', qty: 99 });
    expect(state.quantities['cam-v4:white']).toBe(10);

    // Setting to 0 deletes the key
    state = reducer(state, { type: 'setQty', key: 'cam-v4:white', qty: 0 });
    expect(state.quantities['cam-v4:white']).toBeUndefined();
  });

  it('enforces single-select on the Plan step by zeroing other plans', () => {
    let state = buildSeedState(catalog);
    expect(state.quantities['plan-cam-unlimited:default']).toBe(1);

    state = reducer(state, { type: 'setQty', key: 'plan-cam-plus:default', qty: 1 });
    expect(state.quantities['plan-cam-plus:default']).toBe(1);
    expect(state.quantities['plan-cam-unlimited:default']).toBeUndefined();
  });

  it('counts distinct products per step even when multiple variants are selected', () => {
    let state = buildSeedState(catalog);
    // Seed has cam-v4:white (1) and cam-pan-v3:white (2) -> 2 distinct products
    expect(selectSelectedCountByStep(catalog, state).cameras).toBe(2);

    // Adding cam-v4:black still counts cam-v4 as 1 distinct product
    state = reducer(state, { type: 'setQty', key: 'cam-v4:black', qty: 3 });
    expect(selectSelectedCountByStep(catalog, state).cameras).toBe(2);
  });
});
