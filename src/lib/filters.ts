import { getCategoryLabel, getSegmentLabel, matchesCategoryFilter } from './categories';
import type { CatalogFilters, ProductWithUzs } from '../types/store';

export const DEFAULT_FILTERS: CatalogFilters = {
  q: '',
  brand: '',
  ram: '',
  segment: '',
  category: '',
  inStockOnly: false,
  sort: 'featured',
};

/**
 * Parses URL search parameters into structured shareable catalog filters.
 */
export function parseCatalogFilters(search: string): CatalogFilters {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const rawSort = params.get('sort');
  const sort: CatalogFilters['sort'] =
    rawSort === 'price-asc' || rawSort === 'price-desc' ? rawSort : 'featured';

  return {
    q: (params.get('q') ?? '').trim().slice(0, 80),
    brand: (params.get('brand') ?? '').trim().toLowerCase(),
    ram: (params.get('ram') ?? '').trim().toLowerCase(),
    segment: (params.get('segment') ?? '').trim().toLowerCase(),
    category: (params.get('category') ?? '').trim().toLowerCase(),
    inStockOnly: params.get('stock') === '1' || params.get('in_stock') === 'true',
    sort,
  };
}

/**
 * Serializes catalog filters into compact URL search params for shareable links.
 * Preserves existing attribution parameters (utm_*, gclid) if present.
 */
export function serializeCatalogFilters(filters: CatalogFilters, existingSearch = ''): string {
  const params = new URLSearchParams(existingSearch.startsWith('?') ? existingSearch : `?${existingSearch}`);

  // Remove managed filter keys first
  ['q', 'brand', 'ram', 'segment', 'category', 'stock', 'in_stock', 'sort'].forEach((key) => {
    params.delete(key);
  });

  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.brand) params.set('brand', filters.brand.toLowerCase());
  if (filters.ram) params.set('ram', filters.ram.toLowerCase());
  if (filters.segment) params.set('segment', filters.segment.toLowerCase());
  if (filters.category) params.set('category', filters.category.toLowerCase());
  if (filters.inStockOnly) params.set('stock', '1');
  if (filters.sort !== 'featured') params.set('sort', filters.sort);

  const str = params.toString();
  return str ? `?${str}` : '';
}

/**
 * Applies active filters & sorting against the dynamic-UZS product list.
 */
export function filterProducts(
  products: ProductWithUzs[],
  filters: CatalogFilters,
  forcedCategory?: string
): ProductWithUzs[] {
  const qLower = filters.q.trim().toLowerCase();
  const activeCategory = forcedCategory || filters.category;

  const filtered = products.filter((item) => {
    if (activeCategory && !matchesCategoryFilter(item.category, activeCategory)) return false;
    if (filters.brand && item.brand.toLowerCase() !== filters.brand) return false;
    if (
      filters.segment &&
      item.segment.trim().toLowerCase() !== filters.segment.trim().toLowerCase()
    ) {
      return false;
    }
    if (filters.inStockOnly && !item.in_stock) return false;

    if (filters.ram) {
      const targetRam = filters.ram.replace(/[^0-9]/g, '');
      if (targetRam && String(item.specs.ram_gb) !== targetRam) {
        return false;
      }
    }

    if (qLower) {
      const haystack = [
        item.name,
        item.brand,
        item.category,
        getCategoryLabel(item.category, 'kaa'),
        getCategoryLabel(item.category, 'ru'),
        item.segment,
        getSegmentLabel(item.segment, 'kaa'),
        getSegmentLabel(item.segment, 'ru'),
        item.specs.cpu,
        item.specs.gpu,
        item.specs.ram,
        item.specs.ssd,
        item.specs.display,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(qLower)) return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'price-asc') return a.base_price_usd - b.base_price_usd;
    if (filters.sort === 'price-desc') return b.base_price_usd - a.base_price_usd;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.in_stock !== b.in_stock) return a.in_stock ? -1 : 1;
    return b.base_price_usd - a.base_price_usd;
  });
}

export function countActiveFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.q.trim()) count += 1;
  if (filters.brand) count += 1;
  if (filters.ram) count += 1;
  if (filters.segment) count += 1;
  if (filters.category) count += 1;
  if (filters.inStockOnly) count += 1;
  return count;
}
