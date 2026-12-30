import { Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AdminCopy, AdminLang } from '../lib/adminI18n';
import {
  getCategoryLabel,
  getCategoryShortLabel,
  getCategorySpecMeta,
  getSegmentPlaceholderForCategory,
  isBlankSpecValue,
} from '../lib/categories';
import { computeUzsPrice, formatUsd, formatUzs } from '../lib/pricing';
import {
  deleteUploadedPhotoFile,
  formatAdminError,
  parseRamGb,
  upsertProduct,
  type FormattedError,
} from '../lib/storeRepo';
import type { Product, ProductCategory, ProductSegment } from '../types/store';
import { ProductPhotoUploader } from './ProductPhotoUploader';

interface AdminProductFormProps {
  t: AdminCopy;
  adminLang: AdminLang;
  editingProduct: Product | null;
  initialCategory: ProductCategory;
  activeRate: number;
  existingBrands: string[];
  onSaved: (notice: string) => Promise<void>;
  onClose: () => void;
  onError: (err: FormattedError | null) => void;
}

const INPUT_CLASS =
  'mt-1.5 h-10 w-full rounded-xl border hairline-gold bg-[var(--tl-surface)] px-3 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none';

const SPEC_INPUT_CLASS =
  'mt-1 h-9 w-full rounded-lg border hairline-gold bg-[var(--tl-surface)] px-3 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none';

export function AdminProductForm({
  t,
  adminLang,
  editingProduct,
  initialCategory,
  activeRate,
  existingBrands,
  onSaved,
  onClose,
  onError,
}: AdminProductFormProps) {
  const priceLang = adminLang === 'kaa' ? 'kaa' : 'uz';
  const pendingUploadsRef = useRef<string[]>([]);
  const editorRef = useRef<HTMLFormElement | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [pName, setPName] = useState(() => editingProduct?.name ?? '');
  const [pBrand, setPBrand] = useState(() => editingProduct?.brand ?? 'Acer');
  const [pCategory, setPCategory] = useState<ProductCategory>(
    () => editingProduct?.category ?? initialCategory
  );
  const [pSegment, setPSegment] = useState<ProductSegment>(() => editingProduct?.segment ?? '');
  const [pUsd, setPUsd] = useState(() =>
    editingProduct ? String(editingProduct.base_price_usd) : '500'
  );
  const [pUzs, setPUzs] = useState(() =>
    String(computeUzsPrice(editingProduct ? editingProduct.base_price_usd : 500, activeRate))
  );
  const [pMonths] = useState(() => String(editingProduct?.installment_months ?? 12));
  const [pImage, setPImage] = useState(() => editingProduct?.image_url || '');
  const [originalImageUrl, setOriginalImageUrl] = useState(() => editingProduct?.image_url || '');
  const [pCpu, setPCpu] = useState(() =>
    editingProduct && !isBlankSpecValue(editingProduct.specs.cpu) ? editingProduct.specs.cpu : ''
  );
  const [pRam, setPRam] = useState(() =>
    editingProduct && !isBlankSpecValue(editingProduct.specs.ram) ? editingProduct.specs.ram : ''
  );
  const [pGpu, setPGpu] = useState(() =>
    editingProduct && !isBlankSpecValue(editingProduct.specs.gpu) ? editingProduct.specs.gpu : ''
  );
  const [pMemory, setPMemory] = useState(() =>
    editingProduct && !isBlankSpecValue(editingProduct.specs.ssd) ? editingProduct.specs.ssd : ''
  );
  const [pDisplay, setPDisplay] = useState(() =>
    editingProduct && !isBlankSpecValue(editingProduct.specs.display)
      ? editingProduct.specs.display
      : ''
  );
  const [pInStock, setPInStock] = useState(() => editingProduct?.in_stock ?? true);
  const [pFeatured, setPFeatured] = useState(() => editingProduct?.featured ?? false);

  useEffect(() => {
    pendingUploadsRef.current = [];
    setOriginalImageUrl(editingProduct?.image_url || '');
    if (editingProduct) {
      setPName(editingProduct.name);
      setPBrand(editingProduct.brand);
      setPCategory(editingProduct.category);
      setPSegment(editingProduct.segment);
      setPUsd(String(editingProduct.base_price_usd));
      setPUzs(String(computeUzsPrice(editingProduct.base_price_usd, activeRate)));
      setPImage(editingProduct.image_url || '');
      setPCpu(isBlankSpecValue(editingProduct.specs.cpu) ? '' : editingProduct.specs.cpu);
      setPRam(isBlankSpecValue(editingProduct.specs.ram) ? '' : editingProduct.specs.ram);
      setPGpu(isBlankSpecValue(editingProduct.specs.gpu) ? '' : editingProduct.specs.gpu);
      setPMemory(isBlankSpecValue(editingProduct.specs.ssd) ? '' : editingProduct.specs.ssd);
      setPDisplay(
        isBlankSpecValue(editingProduct.specs.display) ? '' : editingProduct.specs.display
      );
      setPInStock(editingProduct.in_stock);
      setPFeatured(editingProduct.featured);
    }
    const timer = window.setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
    // Re-sync form only when switching which product is being edited.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingProduct?.id]);

  const cleanupUnsavedUploads = async (keepUrl?: string) => {
    const toRemove = pendingUploadsRef.current.filter((url) => url !== keepUrl);
    pendingUploadsRef.current = [];
    await Promise.all(toRemove.map((url) => deleteUploadedPhotoFile(url)));
  };

  const handleClose = async () => {
    await cleanupUnsavedUploads();
    onClose();
  };

  const handleUsdChange = (nextUsd: string) => {
    setPUsd(nextUsd);
    const num = Number(nextUsd);
    if (nextUsd.trim() !== '' && Number.isFinite(num) && num >= 0) {
      setPUzs(String(computeUzsPrice(num, activeRate)));
    } else {
      setPUzs('');
    }
  };

  const handleUzsChange = (nextUzs: string) => {
    setPUzs(nextUzs);
    const num = Number(nextUzs);
    if (nextUzs.trim() !== '' && Number.isFinite(num) && num >= 0 && activeRate > 0) {
      const usdEstimate = Math.round((num / activeRate) * 100) / 100;
      setPUsd(String(usdEstimate));
    } else {
      setPUsd('');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    onError(null);
    const numericUsd = Number(pUsd);
    if (pName.trim().length < 2) {
      onError({ summary: t.errModelLen });
      return;
    }
    if (pBrand.trim().length < 2) {
      onError({ summary: t.errBrandLen });
      return;
    }
    if (pCategory.trim().length < 2 || pCategory.trim().length > 60) {
      onError({ summary: t.errCategoryLen });
      return;
    }
    if (pSegment.trim().length > 40) {
      onError({ summary: t.errSegmentLen });
      return;
    }
    if (!Number.isFinite(numericUsd) || numericUsd <= 0) {
      onError({ summary: t.errPrice });
      return;
    }

    setSavingProduct(true);
    try {
      const savedImage = pImage.trim();
      const editingId = editingProduct?.id;
      await upsertProduct({
        id: editingId,
        name: pName,
        brand: pBrand,
        category: pCategory,
        segment: pSegment,
        base_price_usd: numericUsd,
        in_stock: pInStock,
        featured: pFeatured,
        installment_months: Number(pMonths) || 0,
        image_url: savedImage,
        specs: {
          cpu: pCpu || '-',
          ram: pRam || '-',
          ram_gb: parseRamGb(pRam),
          gpu: pGpu || '-',
          ssd: pMemory || '-',
          display: pDisplay || '-',
        },
      });

      await cleanupUnsavedUploads(savedImage);
      if (originalImageUrl && originalImageUrl !== savedImage) {
        await deleteUploadedPhotoFile(originalImageUrl);
      }

      await onSaved(editingId ? t.noticeUpdated(pName.trim()) : t.noticeAdded(pName.trim()));
    } catch (err) {
      onError(formatAdminError(err));
    } finally {
      setSavingProduct(false);
    }
  };

  const previewUsdNum = Number(pUsd);
  const previewUzs =
    Number.isFinite(previewUsdNum) && previewUsdNum > 0
      ? computeUzsPrice(previewUsdNum, activeRate)
      : 0;
  const activeSpecMeta = getCategorySpecMeta(pCategory);
  const activeSegmentPlaceholder = getSegmentPlaceholderForCategory(pCategory, 'kaa');

  return (
    <form
      ref={editorRef}
      onSubmit={handleSaveProduct}
      className="space-y-6 rounded-2xl border border-[var(--tl-border-strong)] bg-[var(--tl-surface)] p-6 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b hairline-gold pb-4">
        <div>
          <h3 className="font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
            {editingProduct ? t.formEditTitle : t.formNewTitle}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--tl-ink-muted)]">{t.formSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleClose()}
          className="inline-flex items-center gap-1 rounded-lg border hairline-gold bg-[var(--tl-surface)] px-3 py-1.5 text-xs font-medium text-[var(--tl-ink-secondary)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-ink)] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          {t.close}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ProductPhotoUploader
            value={pImage}
            adminLang={adminLang}
            onChange={setPImage}
            onUploadCreated={(url) => {
              pendingUploadsRef.current.push(url);
            }}
          />
        </div>

        <div className="space-y-5 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="p-name"
                className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
              >
                {t.modelName}
              </label>
              <input
                id="p-name"
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="ASUS ROG Strix G16"
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label
                htmlFor="p-brand"
                className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
              >
                {t.brand}
              </label>
              <input
                id="p-brand"
                required
                list="admin-brands"
                value={pBrand}
                onChange={(e) => setPBrand(e.target.value)}
                placeholder="ASUS"
                className={INPUT_CLASS}
              />
              <datalist id="admin-brands">
                {existingBrands.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="p-usd"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {t.basePriceUsd}
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                    $
                  </span>
                  <input
                    id="p-usd"
                    required
                    type="number"
                    min="1"
                    max="50000"
                    step="any"
                    value={pUsd}
                    onChange={(e) => handleUsdChange(e.target.value)}
                    className="h-10 w-full rounded-xl border hairline-gold bg-[var(--tl-surface)] pl-7 pr-3 font-mono text-sm tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] focus:border-[var(--tl-gold)] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="p-uzs"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {t.basePriceUzs}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="p-uzs"
                    type="number"
                    min="0"
                    step="1000"
                    value={pUzs}
                    onChange={(e) => handleUzsChange(e.target.value)}
                    className="h-10 w-full rounded-xl border hairline-gold bg-[var(--tl-surface)] pl-3 pr-12 font-mono text-sm tabular-nums text-[var(--tl-ink)] focus:border-[var(--tl-gold)] focus:outline-none"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-[var(--tl-ink-muted)]">
                    {adminLang === 'kaa' ? 'swm' : "so'm"}
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-2.5 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
              {t.storefrontDisplay}{' '}
              <strong className="text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {formatUzs(previewUzs, priceLang)}
              </strong>{' '}
              ({formatUsd(previewUsdNum || 0)})
            </p>
          </div>

          <div className="grid gap-4 rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="p-category"
                className="block text-xs font-semibold text-[var(--tl-ink)]"
              >
                {t.categoryLabel}
              </label>
              <input
                id="p-category"
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                placeholder={t.categoryPlaceholder}
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-[11px] text-[var(--tl-ink-muted)]">{t.categoryHint}</p>
            </div>

            <div>
              <label
                htmlFor="p-segment"
                className="block text-xs font-semibold text-[var(--tl-ink)]"
              >
                {t.segmentLabel}
              </label>
              <input
                id="p-segment"
                type="text"
                maxLength={40}
                value={pSegment}
                onChange={(e) => setPSegment(e.target.value)}
                placeholder={`${t.segmentPlaceholderPrefix} ${activeSegmentPlaceholder}`}
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-[11px] text-[var(--tl-ink-muted)]">
                {t.segmentHintPrefix}{' '}
                <strong className="text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                  {pCategory.trim() ? getCategoryShortLabel(pCategory, 'kaa') : t.segmentHintCustom}
                </strong>
                . {t.segmentHintSuffix}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t hairline-gold pt-4">
            <p className="text-[11px] text-[var(--tl-ink-muted)]">
              {t.specsAdaptedPrefix}{' '}
              <strong className="text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {pCategory.trim() ? getCategoryLabel(pCategory, 'kaa') : t.specsAdaptedCustom}
              </strong>
              . {t.specsAdaptedSuffix}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label
                  htmlFor="p-cpu"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {activeSpecMeta.cpu.label}
                </label>
                <input
                  id="p-cpu"
                  value={pCpu}
                  onChange={(e) => setPCpu(e.target.value)}
                  placeholder={activeSpecMeta.cpu.placeholder}
                  className={SPEC_INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="p-ram"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {activeSpecMeta.ram.label}
                </label>
                <input
                  id="p-ram"
                  value={pRam}
                  onChange={(e) => setPRam(e.target.value)}
                  placeholder={activeSpecMeta.ram.placeholder}
                  className={SPEC_INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="p-gpu"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {activeSpecMeta.gpu.label}
                </label>
                <input
                  id="p-gpu"
                  value={pGpu}
                  onChange={(e) => setPGpu(e.target.value)}
                  placeholder={activeSpecMeta.gpu.placeholder}
                  className={SPEC_INPUT_CLASS}
                />
              </div>
              <div>
                <label
                  htmlFor="p-memory"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {activeSpecMeta.ssd.label}
                </label>
                <input
                  id="p-memory"
                  value={pMemory}
                  onChange={(e) => setPMemory(e.target.value)}
                  placeholder={activeSpecMeta.ssd.placeholder}
                  className={SPEC_INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="p-display"
                  className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
                >
                  {activeSpecMeta.display.label}
                </label>
                <input
                  id="p-display"
                  value={pDisplay}
                  onChange={(e) => setPDisplay(e.target.value)}
                  placeholder={activeSpecMeta.display.placeholder}
                  className={SPEC_INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t hairline-gold pt-4">
            <div className="flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--tl-ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pInStock}
                  onChange={(e) => setPInStock(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#D8B46F] cursor-pointer"
                />
                <span>{t.inStock}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--tl-ink-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pFeatured}
                  onChange={(e) => setPFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#D8B46F] cursor-pointer"
                />
                <span>{t.featured}</span>
              </label>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleClose()}
                className="h-10 rounded-xl border hairline-gold bg-[var(--tl-surface)] px-4 text-xs font-medium text-[var(--tl-ink-secondary)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-ink)] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="gold-gradient inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-bold text-white dark:text-[#09090B] shadow-md shadow-[#C8A055]/15 disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                {savingProduct && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>
                  {savingProduct ? t.saving : editingProduct ? t.saveChanges : t.createProduct}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
