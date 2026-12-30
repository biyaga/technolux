import {
  BatteryCharging,
  ChevronDown,
  Cpu,
  Droplets,
  Laptop,
  LayoutGrid,
  Monitor,
  MonitorSmartphone,
  Printer,
  Projector,
  RotateCcw,
  Search,
  Tablet,
  Usb,
  Video,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import {
  CATALOG_CATEGORIES,
  CATEGORY_GROUPS,
  CATEGORY_MAP,
  extractCustomCategories,
  getCategoryLabel,
  getCategorySegments,
  matchesCategoryFilter,
} from '../lib/categories';
import { countActiveFilters, DEFAULT_FILTERS } from '../lib/filters';
import { getCopy } from '../lib/i18n';
import type { CatalogFilters, Lang, ProductCategory } from '../types/store';

interface FilterBarProps {
  lang: Lang;
  filters: CatalogFilters;
  currency: 'UZS' | 'USD';
  availableBrands: string[];
  allProductCategories?: ProductCategory[];
  availableSegmentsForCategory?: { id: string; label: string }[];
  resultCount?: number;
  lockedCategory?: string;
  showDirectory?: boolean;
  onToggleCurrency: () => void;
  onChange: (next: CatalogFilters) => void;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  monitors: Monitor,
  mfo: Printer,
  'usb-flash': Usb,
  ups: BatteryCharging,
  'desktop-pc': Cpu,
  monoblock: MonitorSmartphone,
  printers: Printer,
  projectors: Projector,
  networking: Wifi,
  components: Cpu,
  laptop: Laptop,
  tablet: Tablet,
  consumables: Droplets,
  'security-cameras': Video,
};

export function FilterBar({
  lang,
  filters,
  currency,
  availableBrands,
  allProductCategories = [],
  availableSegmentsForCategory = [],
  lockedCategory,
  showDirectory = false,
  onToggleCurrency,
  onChange,
}: FilterBarProps) {
  const t = getCopy(lang);
  const activeCount = countActiveFilters(filters);

  const customCategories = extractCustomCategories(allProductCategories);
  const otherCategoriesLabel: Record<Lang, string> = {
    kaa: 'Basqa kategoriyalar',
    'kaa-cyrl': 'Басқа категориялар',
    ru: 'Другие категории',
    uz: 'Boshqa kategoriyalar',
  };

  const countForCategory = (catId: string) =>
    allProductCategories.filter((c) => matchesCategoryFilter(c, catId)).length;

  const activeCategoryId = (lockedCategory || filters.category) as ProductCategory | '';
  const presetSegments = activeCategoryId
    ? getCategorySegments(activeCategoryId as ProductCategory).map((seg) => ({
        id: seg.id,
        label: seg.label[lang],
      }))
    : [];
  const contextualSegments = [...presetSegments];
  const seenSegIds = new Set(contextualSegments.map((s) => s.id.trim().toLowerCase()));
  for (const extra of availableSegmentsForCategory) {
    const key = extra.id.trim().toLowerCase();
    if (!key || seenSegIds.has(key)) continue;
    seenSegIds.add(key);
    contextualSegments.push(extra);
  }

  const handleSelectCategory = (nextCat: string) => {
    const toggled = filters.category.trim().toLowerCase() === nextCat.trim().toLowerCase() ? '' : nextCat;
    onChange({ ...filters, category: toggled, segment: '' });
  };

  return (
    <div className="space-y-5">
      {/* Collapsible 3-Column 14-Category Directory (Desktop / Tablet) */}
      {!lockedCategory && showDirectory && (
        <div
          role="group"
          aria-label={t.catalog.allCategories}
          className="hidden md:block overflow-hidden rounded-2xl border hairline-gold bg-[var(--tl-surface)] tl-card-shadow"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] px-5 py-3">
            <button
              type="button"
              aria-pressed={!filters.category}
              onClick={() => onChange({ ...filters, category: '', segment: '' })}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                !filters.category
                  ? 'gold-gradient'
                  : 'text-[var(--tl-ink)] hover:bg-[var(--tl-gold-soft)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.allCategories}</span>
              {allProductCategories.length > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    !filters.category ? 'opacity-80' : 'text-[var(--tl-ink-muted)]'
                  }`}
                >
                  {allProductCategories.length}
                </span>
              )}
            </button>

            {filters.category && (
              <div className="flex items-center gap-3 text-xs text-[var(--tl-ink-secondary)]">
                <span className="font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                  {getCategoryLabel(filters.category, lang)}
                </span>
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, category: '', segment: '' })}
                  className="text-[11px] font-medium text-[var(--tl-ink-muted)] underline hover:text-[var(--tl-ink)] cursor-pointer"
                >
                  {t.catalog.clearFilters}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 divide-x divide-y lg:divide-y-0 divide-[var(--tl-border)]">
            {CATEGORY_GROUPS.map((group) => (
              <div key={group.id} className="p-4">
                <p className="mb-2.5 px-2.5 text-[11px] font-semibold tracking-wider text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                  {group.title[lang]}
                </p>
                <div className="space-y-0.5">
                  {group.categoryIds.map((catId) => {
                    const cat = CATEGORY_MAP[catId];
                    if (!cat) return null;
                    const Icon = CATEGORY_ICONS[cat.id] ?? Cpu;
                    const active = filters.category.trim().toLowerCase() === cat.id;
                    const count = countForCategory(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectCategory(cat.id)}
                        className={`group flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--tl-gold-soft)] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold-text)]'
                            : 'text-[var(--tl-ink-secondary)] hover:bg-[var(--tl-bg-warm)] hover:text-[var(--tl-ink)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              active
                                ? 'border-[var(--tl-gold)] bg-[var(--tl-gold)] text-white dark:text-[#09090B]'
                                : 'hairline-gold bg-[var(--tl-bg-warm)] text-[var(--tl-gold)] group-hover:border-[var(--tl-border-strong)]'
                            }`}
                          >
                            <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                          </span>
                          <span
                            className={`text-[12px] leading-snug ${
                              active ? 'font-semibold' : 'font-medium'
                            }`}
                          >
                            {cat.label[lang]}
                          </span>
                        </span>
                        {count > 0 && (
                          <span
                            className={`shrink-0 font-mono text-[11px] tabular-nums ${
                              active
                                ? 'font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                                : 'text-[var(--tl-ink-muted)]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {customCategories.length > 0 && (
            <div className="border-t border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] px-5 py-3.5">
              <p className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {otherCategoriesLabel[lang]}
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
                {customCategories.map((custom) => {
                  const active = filters.category.trim().toLowerCase() === custom.key;
                  return (
                    <button
                      key={custom.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectCategory(custom.key)}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--tl-gold)] bg-[var(--tl-gold-soft)] font-semibold text-[var(--tl-gold-text)]'
                          : 'hairline-gold bg-[var(--tl-surface)] text-[var(--tl-ink-secondary)] hover:border-[var(--tl-border-strong)]'
                      }`}
                    >
                      <span className="truncate">{custom.label}</span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
                        {custom.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search + Sort + Single Currency Switch + Contextual Filters */}
      <div className="space-y-3 border-b border-[var(--tl-border-subtle)] pb-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:flex-1 md:max-w-md">
            <label htmlFor="catalog-search" className="sr-only">
              {t.catalog.searchPlaceholder}
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tl-ink-muted)]"
            />
            <input
              id="catalog-search"
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ ...filters, q: e.target.value })}
              placeholder={t.catalog.searchPlaceholder}
              className="h-10 w-full rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] pl-10 pr-3 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] transition-colors focus:border-[var(--tl-gold)] focus:bg-[var(--tl-surface)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!lockedCategory && (
              <div className="relative md:hidden flex-1 min-w-[180px]">
                <label htmlFor="mobile-category-select" className="sr-only">
                  {t.catalog.allCategories}
                </label>
                <LayoutGrid
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tl-gold)]"
                />
                <select
                  id="mobile-category-select"
                  value={filters.category.trim().toLowerCase()}
                  onChange={(e) =>
                    onChange({ ...filters, category: e.target.value, segment: '' })
                  }
                  className="h-10 w-full appearance-none rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] pl-9 pr-9 text-xs font-semibold text-[var(--tl-ink)] focus:border-[var(--tl-gold)] focus:outline-none cursor-pointer"
                >
                  <option value="">
                    {t.catalog.allCategories} ({CATALOG_CATEGORIES.length + customCategories.length})
                  </option>
                  {CATEGORY_GROUPS.map((group) => (
                    <optgroup key={group.id} label={group.title[lang]}>
                      {group.categoryIds.map((catId) => {
                        const cat = CATEGORY_MAP[catId];
                        if (!cat) return null;
                        const count = countForCategory(cat.id);
                        return (
                          <option key={cat.id} value={cat.id}>
                            {cat.label[lang]}
                            {count > 0 ? ` (${count})` : ''}
                          </option>
                        );
                      })}
                    </optgroup>
                  ))}
                  {customCategories.length > 0 && (
                    <optgroup label={otherCategoriesLabel[lang]}>
                      {customCategories.map((custom) => (
                        <option key={custom.key} value={custom.key}>
                          {custom.label} ({custom.count})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tl-ink-muted)]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={onToggleCurrency}
              data-testid="currency-toggle-btn"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3.5 font-mono text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] transition-colors hover:border-[var(--tl-border-strong)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="text-[var(--tl-ink-muted)] font-sans font-normal">
                {t.lux.currencyLabel}:
              </span>
              <span>{currency}</span>
            </button>

            <div className="relative">
              <label htmlFor="catalog-sort" className="sr-only">
                Sort
              </label>
              <select
                id="catalog-sort"
                value={filters.sort}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    sort: e.target.value as CatalogFilters['sort'],
                  })
                }
                className="h-10 appearance-none rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] pl-3.5 pr-9 text-xs font-medium text-[var(--tl-ink)] focus:border-[var(--tl-gold)] focus:outline-none cursor-pointer"
              >
                <option value="featured">{t.catalog.sortFeatured}</option>
                <option value="price-asc">{t.catalog.sortAsc}</option>
                <option value="price-desc">{t.catalog.sortDesc}</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--tl-ink-muted)]"
              />
            </div>
          </div>
        </div>

        {/* Contextual Segments + Brands + Stock Filter */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {contextualSegments.length > 0 && (
            <div
              role="group"
              aria-label={t.catalog.allSegments}
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] p-1"
            >
              <button
                type="button"
                aria-pressed={!filters.segment}
                onClick={() => onChange({ ...filters, segment: '' })}
                className={`rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  !filters.segment
                    ? 'gold-gradient font-semibold'
                    : 'font-medium text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)]'
                }`}
              >
                {t.catalog.allSegments}
              </button>
              {contextualSegments.map((seg) => {
                const active =
                  filters.segment.trim().toLowerCase() === seg.id.trim().toLowerCase();
                return (
                  <button
                    key={seg.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange({ ...filters, segment: active ? '' : seg.id })
                    }
                    className={`rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'gold-gradient font-semibold'
                        : 'font-medium text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)]'
                    }`}
                  >
                    {seg.label}
                  </button>
                );
              })}
            </div>
          )}

          {availableBrands.length > 0 && (
            <div
              role="group"
              aria-label="Brand filter"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] p-1"
            >
              <button
                type="button"
                onClick={() => onChange({ ...filters, brand: '' })}
                aria-pressed={!filters.brand}
                className={`rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  !filters.brand
                    ? 'gold-gradient font-semibold'
                    : 'font-medium text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)]'
                }`}
              >
                {t.catalog.allBrands}
              </button>
              {availableBrands.map((brand) => {
                const active = filters.brand === brand.toLowerCase();
                return (
                  <button
                    key={brand}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange({ ...filters, brand: active ? '' : brand.toLowerCase() })
                    }
                    className={`rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'gold-gradient font-semibold'
                        : 'font-medium text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)]'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--tl-ink-secondary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
              className="h-4 w-4 rounded border-[var(--tl-border-strong)] accent-[#B88F3E] dark:accent-[#D8B46F] cursor-pointer"
            />
            {t.catalog.inStockOnly}
          </label>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_FILTERS })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              {t.catalog.clearFilters}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
