import rawCatalog from './catalog.json';
import { validateCatalog, type Catalog } from './schema';

let cachedCatalog: Catalog | null = null;

/**
 * Returns the validated catalog singleton from the local JSON data source.
 */
export function getCatalog(): Catalog {
  if (!cachedCatalog) {
    cachedCatalog = validateCatalog(rawCatalog);
  }
  return cachedCatalog;
}
