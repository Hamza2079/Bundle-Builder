import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { getCatalog } from '../data/catalog';
import type { Catalog } from '../data/schema';
import { loadBundleState } from './persistence';
import { createReducer } from './reducer';
import {
  selectLines,
  selectLinesByGroup,
  selectSelectedCountByStep,
  selectTotals,
  type BundleTotals,
  type ReviewGroup,
  type ReviewLine,
} from './selectors';
import type { AppAction, AppState } from './types';

interface BundleContextValue {
  catalog: Catalog;
  state: AppState;
  dispatch: Dispatch<AppAction>;
  lines: ReviewLine[];
  groups: ReviewGroup[];
  selectedCountByStep: Record<string, number>;
  totals: BundleTotals;
}

const BundleContext = createContext<BundleContextValue | null>(null);

export function BundleProvider({
  children,
  catalog: providedCatalog,
}: {
  children: ReactNode;
  catalog?: Catalog;
}) {
  const catalog = useMemo(() => providedCatalog ?? getCatalog(), [providedCatalog]);
  const reducer = useMemo(() => createReducer(catalog), [catalog]);
  const [state, dispatch] = useReducer(reducer, catalog, loadBundleState);

  const lines = useMemo(() => selectLines(catalog, state), [catalog, state]);
  const groups = useMemo(() => selectLinesByGroup(catalog, lines), [catalog, lines]);
  const selectedCountByStep = useMemo(
    () => selectSelectedCountByStep(catalog, state),
    [catalog, state],
  );
  const totals = useMemo(() => selectTotals(lines), [lines]);

  const value = useMemo(
    () => ({
      catalog,
      state,
      dispatch,
      lines,
      groups,
      selectedCountByStep,
      totals,
    }),
    [catalog, state, lines, groups, selectedCountByStep, totals],
  );

  return <BundleContext.Provider value={value}>{children}</BundleContext.Provider>;
}

export function useBundle(): BundleContextValue {
  const ctx = useContext(BundleContext);
  if (!ctx) {
    throw new Error('useBundle must be used within a BundleProvider');
  }
  return ctx;
}
