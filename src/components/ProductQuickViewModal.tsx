import {
  Check,
  Link2,
  MessageCircle,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveProductImageForTheme } from '../lib/catalogSeed';
import {
  getCategoryShortLabel,
  getCategorySpecMeta,
  getSegmentLabel,
  isBlankSpecValue,
} from '../lib/categories';
import { getCopy } from '../lib/i18n';
import { formatUsd, formatUzs, qualifiesForDelivery } from '../lib/pricing';
import { buildTelegramDeepLink } from '../lib/telegram';
import type { ThemeMode } from '../lib/theme';
import type { Lang, ProductWithUzs } from '../types/store';

interface ProductQuickViewModalProps {
  product: ProductWithUzs | null;
  lang: Lang;
  theme: ThemeMode;
  currency: 'UZS' | 'USD';
  telegramUsername: string;
  onClose: () => void;
  onAddToCart: (product: ProductWithUzs) => void;
}

export function ProductQuickViewModal({
  product,
  lang,
  theme,
  currency,
  telegramUsername,
  onClose,
  onAddToCart,
}: ProductQuickViewModalProps) {
  const t = getCopy(lang);
  const resolved = product
    ? resolveProductImageForTheme(product.image_url, product.category, theme)
    : { primary: '', fallback: '' };
  const initialStage: 0 | 1 = resolved.primary !== resolved.fallback ? 0 : 1;

  const [imgStage, setImgStage] = useState<0 | 1 | 2>(initialStage);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImgStage(initialStage);
    setCopied(false);
  }, [product?.id, theme, resolved.primary, initialStage]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const uzsFormatted = formatUzs(product.price_uzs, lang);
  const usdFormatted = formatUsd(product.base_price_usd);
  const primaryPrice = currency === 'USD' ? usdFormatted : uzsFormatted;
  const secondaryPrice = currency === 'USD' ? uzsFormatted : usdFormatted;
  const hasInstallment = product.installment_months > 0 && product.monthly_uzs > 0;
  const monthlyFormatted = formatUzs(product.monthly_uzs, lang);
  const tgUrl = buildTelegramDeepLink(telegramUsername, product.name, lang, uzsFormatted);
  const deliveryEligible = qualifiesForDelivery(product.price_uzs);
  const specMeta = getCategorySpecMeta(product.category);
  const segmentLabel =
    product.segment && product.segment.trim().toLowerCase() !== 'standard'
      ? getSegmentLabel(product.segment, lang)
      : '';

  const specRows = [
    { label: specMeta.cpu.label, value: product.specs.cpu },
    { label: specMeta.gpu.label, value: product.specs.gpu },
    { label: specMeta.ram.label, value: product.specs.ram },
    { label: specMeta.ssd.label, value: product.specs.ssd },
    { label: specMeta.display.label, value: product.specs.display },
  ].filter((row) => !isBlankSpecValue(row.value));

  const resolvedImageSrc =
    imgStage === 0 ? resolved.primary : imgStage === 1 ? resolved.fallback : '';

  const handleCopyLink = async () => {
    try {
      const shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('q', product.name);
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted browser frames
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[var(--tl-backdrop)] backdrop-blur-xs"
        aria-hidden="true"
      />

      {/* Right Slide-Over Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="quickview-title"
        className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l border-[var(--tl-border)] bg-[var(--tl-surface)] shadow-2xl"
      >
        {/* Clean top utility bar: Copy-link + Close */}
        <div className="flex shrink-0 items-center justify-end gap-2 px-6 pb-2 pt-5">
          <button
            type="button"
            onClick={handleCopyLink}
            aria-label={copied ? t.catalog.linkCopied : t.catalog.copyLink}
            title={copied ? t.catalog.linkCopied : t.catalog.copyLink}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] px-2.5 text-xs font-medium text-[var(--tl-ink-secondary)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Link2 className="h-3.5 w-3.5 text-[var(--tl-gold)]" />
            )}
            <span>{copied ? t.catalog.linkCopied : t.catalog.copyLink}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            title={t.modal.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] text-[var(--tl-ink-secondary)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-2">
          {/* Clean edge-to-edge rounded product studio image */}
          <div className="overflow-hidden rounded-xl bg-[var(--tl-media-bg)]">
            {imgStage < 2 && resolvedImageSrc ? (
              <img
                src={resolvedImageSrc}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgStage((prev) => (prev === 0 ? 1 : 2))}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--tl-bg-warm)] text-sm font-medium text-[var(--tl-ink-muted)]">
                {product.brand}
              </div>
            )}
          </div>

          {/* Availability dot + Brand / Category */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                product.in_stock
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[var(--tl-ink-muted)]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  product.in_stock
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : 'bg-[var(--tl-ink-muted)]'
                }`}
              />
              {product.in_stock ? t.catalog.inStock : t.catalog.preOrder}
            </span>

            {segmentLabel && (
              <span className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {segmentLabel}
              </span>
            )}
          </div>

          <p className="mt-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
            {product.brand}
            <span className="mx-1.5 font-normal text-[var(--tl-ink-muted)]">·</span>
            <span className="font-medium text-[var(--tl-ink-muted)]">
              {getCategoryShortLabel(product.category, lang)}
            </span>
          </p>

          {/* Playfair Display serif headline */}
          <h2
            id="quickview-title"
            className="font-serif-display mt-1.5 text-2xl font-semibold leading-snug text-[var(--tl-ink)] sm:text-[26px]"
          >
            {product.name}
          </h2>

          {/* Clean sans-serif price + installment line */}
          <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="text-[24px] font-bold leading-none tracking-tight text-[var(--tl-ink)] dark:text-[var(--tl-gold-text)] tabular-nums">
              {primaryPrice}
            </span>
            <span className="text-sm font-normal text-[var(--tl-ink-muted)] tabular-nums">
              ({secondaryPrice})
            </span>
          </div>

          {hasInstallment && (
            <p className="mt-2 text-xs text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] tabular-nums">
              {t.catalog.installmentPrefix}: ~{monthlyFormatted} / {t.catalog.perMonth} (
              {product.installment_months} {t.catalog.monthsUnit})
            </p>
          )}

          {/* Minimal hairline specification list */}
          {specRows.length > 0 && (
            <dl className="mt-5 divide-y divide-[var(--tl-border-subtle)] border-y border-[var(--tl-border-subtle)] text-[13px]">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-2.5"
                >
                  <dt className="text-[var(--tl-ink-muted)]">{row.label}</dt>
                  <dd className="text-right font-semibold text-[var(--tl-ink)] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Delivery & Warranty trust rows */}
          <div className="mt-5 space-y-2.5 text-[13px] text-[var(--tl-ink-secondary)]">
            <div className="flex items-center gap-2.5">
              <Truck
                className={`h-4 w-4 shrink-0 stroke-[1.6] ${
                  deliveryEligible ? 'text-[var(--tl-gold)]' : 'text-[var(--tl-ink-muted)]'
                }`}
                aria-hidden="true"
              />
              <span>
                {deliveryEligible ? t.lux.freeDelivery : t.lux.pickupQuickViewHint}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[var(--tl-gold)] stroke-[1.6]"
                aria-hidden="true"
              />
              <span>{t.lux.warranty12}</span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="flex shrink-0 items-center gap-2.5 border-t border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-6 py-4">
          <button
            type="button"
            onClick={() => {
              onAddToCart(product);
              onClose();
            }}
            className="gold-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm transition-all hover:shadow-md cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>{t.lux.addToCart}</span>
          </button>

          <a
            href={tgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border hairline-gold bg-[var(--tl-surface)] px-5 text-sm font-semibold text-[var(--tl-ink)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-4 w-4 text-[var(--tl-gold)]" aria-hidden="true" />
            <span>{t.catalog.telegramCta}</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
