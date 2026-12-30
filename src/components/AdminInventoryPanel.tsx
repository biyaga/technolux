import {
  AlertTriangle,
  Image as ImageIcon,
  Pencil,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { AdminCopy, AdminLang } from '../lib/adminI18n';
import { resolveProductImageForTheme } from '../lib/catalogSeed';
import {
  CATEGORY_GROUPS,
  CATEGORY_MAP,
  extractCustomCategories,
  getCategoryLabel,
  getCategoryShortLabel,
  getSegmentLabel,
  isBlankSpecValue,
  matchesCategoryFilter,
} from '../lib/categories';
import { computeUzsPrice, formatUsd, formatUzs } from '../lib/pricing';
import {
  deleteProductById,
  formatAdminError,
  toggleProductFeatured,
  toggleProductStock,
  type FormattedError,
} from '../lib/storeRepo';
import type { ThemeMode } from '../lib/theme';
import type { Product, ProductCategory } from '../types/store';
import { AdminProductForm } from './AdminProductForm';
import { STUDIO_IMAGE_PRESETS } from './ProductPhotoUploader';

interface AdminInventoryPanelProps {
  t: AdminCopy;
  adminLang: AdminLang;
  theme: ThemeMode;
  products: Product[];
  fromDatabase: boolean;
  usdToUzs: number;
  activeRate: number;
  seeding: boolean;
  showForm: boolean;
  editingProduct: Product | null;
  categoryFilter: 'all' | ProductCategory;
  onCategoryFilterChange: (next: 'all' | ProductCategory) => void;
  onSeed: () => void;
  onEditProduct: (product: Product) => void;
  onCloseForm: () => void;
  onRefreshStore: () => Promise<void>;
  onNotice: (msg: string) => void;
  onError: (err: FormattedError | null) => void;
  onClearAlerts: () => void;
  onDeletedProduct: (productId: string) => void;
}

const DEFAULT_BRANDS = [
  'Acer',
  'ASUS',
  'Apple',
  'Lenovo',
  'HP',
  'MSI',
  'LG',
  'Samsung',
  'Epson',
  'Canon',
  'TP-Link',
  'Hikvision',
  'Kingston',
  'APC',
  'TechnoLux',
];

function AdminThumb({ product, theme }: { product: Product; theme: ThemeMode }) {
  const { primary, fallback } = resolveProductImageForTheme(
    product.image_url,
    product.category,
    theme
  );
  const initialStage: 0 | 1 = primary !== fallback ? 0 : 1;
  const [stage, setStage] = useState<0 | 1 | 2>(initialStage);

  useEffect(() => {
    setStage(initialStage);
  }, [product.id, theme, primary, initialStage]);

  const src = stage === 0 ? primary : stage === 1 ? fallback : '';
  if (stage === 2 || !src) {
    return <ImageIcon className="h-4 w-4 text-[var(--tl-ink-muted)]" aria-hidden="true" />;
  }

  return (
    <img
      src={src}
      alt={product.name}
      referrerPolicy="no-referrer"
      onError={() => setStage((prev) => (prev === 0 ? 1 : 2))}
      className="h-full w-full object-cover"
    />
  );
}

export function AdminInventoryPanel({
  t,
  adminLang,
  theme,
  products,
  fromDatabase,
  usdToUzs,
  activeRate,
  seeding,
  showForm,
  editingProduct,
  categoryFilter,
  onCategoryFilterChange,
  onSeed,
  onEditProduct,
  onCloseForm,
  onRefreshStore,
  onNotice,
  onError,
  onClearAlerts,
  onDeletedProduct,
}: AdminInventoryPanelProps) {
  const priceLang = adminLang === 'kaa' ? 'kaa' : 'uz';
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  const existingBrands = useMemo(() => {
    const set = new Set<string>(DEFAULT_BRANDS);
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  const customCategories = useMemo(
    () => extractCustomCategories(products.map((p) => p.category)),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && !matchesCategoryFilter(p.category, categoryFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.segment.toLowerCase().includes(q) ||
        getCategoryLabel(p.category, 'kaa').toLowerCase().includes(q) ||
        getCategoryLabel(p.category, 'ru').toLowerCase().includes(q) ||
        getSegmentLabel(p.segment, 'kaa').toLowerCase().includes(q) ||
        p.specs.cpu.toLowerCase().includes(q) ||
        p.specs.gpu.toLowerCase().includes(q) ||
        p.specs.ssd.toLowerCase().includes(q) ||
        p.specs.display.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter]);

  const handleToggleStock = async (product: Product) => {
    onClearAlerts();
    setBusyProductId(product.id);
    try {
      await toggleProductStock(product, !product.in_stock);
      await onRefreshStore();
      onNotice(t.noticeStock(product.name, !product.in_stock));
    } catch (err) {
      onError(formatAdminError(err));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    onClearAlerts();
    setBusyProductId(product.id);
    try {
      await toggleProductFeatured(product, !product.featured);
      await onRefreshStore();
      onNotice(t.noticeFeatured(product.name, !product.featured));
    } catch (err) {
      onError(formatAdminError(err));
    } finally {
      setBusyProductId(null);
    }
  };

  const handleConfirmDelete = async (product: Product) => {
    onClearAlerts();
    setBusyProductId(product.id);
    try {
      await deleteProductById(product.id, product.image_url);
      await onRefreshStore();
      setConfirmDeleteId(null);
      onDeletedProduct(product.id);
      onNotice(t.noticeRemoved(product.name));
    } catch (err) {
      onError(formatAdminError(err));
    } finally {
      setBusyProductId(null);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {!fromDatabase && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--tl-border)] bg-[var(--tl-gold-soft)] px-5 py-3.5 text-xs text-[var(--tl-ink-secondary)]">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
              aria-hidden="true"
            />
            <span>
              {t.seedBannerPrefix}{' '}
              <span className="font-mono text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                products
              </span>{' '}
              {t.seedBannerMiddle}{' '}
              <strong className="text-[var(--tl-ink)]">{t.seedBannerBtn}</strong>{' '}
              {t.seedBannerSuffix}
            </span>
          </div>
          <button
            type="button"
            onClick={onSeed}
            disabled={seeding}
            className="gold-gradient rounded-lg px-3.5 py-1.5 text-xs font-bold text-white dark:text-[#09090B] disabled:opacity-60 whitespace-nowrap cursor-pointer"
          >
            {seeding ? t.seeding : t.seedToDb}
          </button>
        </div>
      )}

      {showForm && (
        <AdminProductForm
          key={editingProduct?.id ?? 'new'}
          t={t}
          adminLang={adminLang}
          editingProduct={editingProduct}
          initialCategory={categoryFilter !== 'all' ? categoryFilter : ''}
          activeRate={activeRate}
          existingBrands={existingBrands}
          onClose={onCloseForm}
          onError={onError}
          onSaved={async (msg) => {
            await onRefreshStore();
            onCloseForm();
            onNotice(msg);
          }}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchProducts}
            className="h-10 w-full rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] pl-9 pr-3 text-xs text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="admin-category-filter">
            {t.allCategories}
          </label>
          <select
            id="admin-category-filter"
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value as 'all' | ProductCategory)}
            className="h-10 max-w-[340px] rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] px-3 text-xs font-medium text-[var(--tl-ink-secondary)] focus:border-[var(--tl-gold)] focus:outline-none cursor-pointer"
          >
            <option value="all">
              {t.allCategories} ({products.length})
            </option>
            {CATEGORY_GROUPS.map((group) => (
              <optgroup key={group.id} label={group.title.kaa}>
                {group.categoryIds.map((catId) => {
                  const cat = CATEGORY_MAP[catId];
                  if (!cat) return null;
                  const count = products.filter((p) =>
                    matchesCategoryFilter(p.category, cat.id)
                  ).length;
                  return (
                    <option key={cat.id} value={cat.id}>
                      {cat.label.kaa} ({count})
                    </option>
                  );
                })}
              </optgroup>
            ))}
            {customCategories.length > 0 && (
              <optgroup label={t.customCategories}>
                {customCategories.map((custom) => (
                  <option key={custom.key} value={custom.key}>
                    {custom.label} ({custom.count})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onCategoryFilterChange('all')}
              className="h-10 rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] px-3 text-xs font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:border-[var(--tl-gold)] cursor-pointer"
            >
              {t.clear}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border hairline-gold bg-[var(--tl-surface)]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b hairline-gold bg-[var(--tl-bg-warm)] text-[11px] font-semibold uppercase tracking-wider text-[var(--tl-ink-muted)]">
            <tr>
              <th className="px-4 py-3.5">{t.colProduct}</th>
              <th className="px-4 py-3.5">{t.colBrand}</th>
              <th className="px-4 py-3.5">{t.colUsdBase}</th>
              <th className="px-4 py-3.5">{t.colComputedUzs}</th>
              <th className="px-4 py-3.5 text-center">{t.colFeatured}</th>
              <th className="px-4 py-3.5">{t.colStock}</th>
              <th className="px-4 py-3.5 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tl-border-subtle)]">
            {filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-12 text-center text-xs text-[var(--tl-ink-muted)]"
                >
                  {t.noMatchingProducts}
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const computed = computeUzsPrice(product.base_price_usd, usdToUzs);
                const isBusy = busyProductId === product.id;
                const isConfirming = confirmDeleteId === product.id;
                return (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[var(--tl-bg-warm)]/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onEditProduct(product)}
                          className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border hairline-gold bg-[var(--tl-media-bg)] hover:border-[var(--tl-gold)] cursor-pointer"
                          title={t.editTooltip}
                        >
                          <AdminThumb product={product} theme={theme} />
                        </button>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--tl-ink)]">
                            {product.name}
                          </p>
                          <p
                            className="truncate text-[11px] text-[var(--tl-ink-muted)]"
                            title={getCategoryLabel(product.category, 'kaa')}
                          >
                            {getCategoryShortLabel(product.category, 'kaa')} ·{' '}
                            {getSegmentLabel(product.segment, 'kaa')}
                            {!isBlankSpecValue(product.specs.ram)
                              ? ` · ${product.specs.ram}`
                              : !isBlankSpecValue(product.specs.display)
                                ? ` · ${product.specs.display}`
                                : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                      {product.brand}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[var(--tl-ink-secondary)]">
                      {formatUsd(product.base_price_usd)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                      {formatUzs(computed, priceLang)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Toggle featured for ${product.name}`}
                        onClick={() => void handleToggleFeatured(product)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--tl-bg-warm)] disabled:opacity-50 cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            product.featured
                              ? 'fill-[#D8B46F] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                              : 'text-[var(--tl-ink-muted)]'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleStock(product)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium disabled:opacity-50 whitespace-nowrap cursor-pointer ${
                          product.in_stock
                            ? 'gold-gradient border-[var(--tl-border-strong)] font-bold text-white dark:text-[#09090B]'
                            : 'hairline-gold bg-[var(--tl-surface)] text-[var(--tl-ink-muted)] hover:border-[var(--tl-gold)]'
                        }`}
                      >
                        {product.in_stock ? t.stockIn : t.stockPre}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleConfirmDelete(product)}
                            className="rounded-lg border border-red-500/40 bg-red-600/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-600 cursor-pointer"
                          >
                            {t.btnDelete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border hairline-gold bg-[var(--tl-surface)] px-2 py-1 text-[11px] font-medium text-[var(--tl-ink-secondary)] cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onEditProduct(product)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:underline underline-offset-4 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {t.btnEdit}
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.btnDelete} ${product.name}`}
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="text-[var(--tl-ink-muted)] transition-colors hover:text-red-600 dark:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {STUDIO_IMAGE_PRESETS.length > 0 && (
        <p className="text-[11px] text-[var(--tl-ink-muted)]">
          {t.tipPrefix}{' '}
          <strong className="text-[var(--tl-ink-secondary)]">{t.tipStrong}</strong> {t.tipSuffix}
        </p>
      )}
    </div>
  );
}
