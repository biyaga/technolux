import {
  BatteryCharging,
  Cpu,
  Droplets,
  Laptop,
  MessageCircle,
  Monitor,
  MonitorSmartphone,
  Printer,
  Projector,
  ShoppingCart,
  Tablet,
  Usb,
  Video,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { resolveProductImageForTheme } from '../lib/catalogSeed';
import {
  getCategoryShortLabel,
  getCategorySpecMeta,
  isBlankSpecValue,
  resolvePresetCategoryKey,
} from '../lib/categories';
import { getCopy } from '../lib/i18n';
import { formatUsd, formatUzs, qualifiesForDelivery } from '../lib/pricing';
import { buildTelegramDeepLink } from '../lib/telegram';
import type { ThemeMode } from '../lib/theme';
import type { Lang, ProductWithUzs } from '../types/store';

interface ProductCardProps {
  product: ProductWithUzs;
  lang: Lang;
  theme: ThemeMode;
  currency: 'UZS' | 'USD';
  telegramUsername: string;
  onAddToCart: (product: ProductWithUzs) => void;
  onQuickView: (product: ProductWithUzs) => void;
}

const FALLBACK_ICONS: Record<string, LucideIcon> = {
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

export function ProductCard({
  product,
  lang,
  theme,
  currency,
  telegramUsername,
  onAddToCart,
  onQuickView,
}: ProductCardProps) {
  const { primary, fallback } = resolveProductImageForTheme(
    product.image_url,
    product.category,
    theme
  );
  const initialStage: 0 | 1 = primary !== fallback ? 0 : 1;

  const [imgStage, setImgStage] = useState<0 | 1 | 2>(initialStage);
  const t = getCopy(lang);

  useEffect(() => {
    setImgStage(initialStage);
  }, [product.id, theme, primary, initialStage]);

  const uzsFormatted = formatUzs(product.price_uzs, lang);
  const usdFormatted = formatUsd(product.base_price_usd);
  const primaryPrice = currency === 'USD' ? usdFormatted : uzsFormatted;
  const secondaryPrice = currency === 'USD' ? uzsFormatted : usdFormatted;
  const tgUrl = buildTelegramDeepLink(telegramUsername, product.name, lang, uzsFormatted);
  const deliveryEligible = qualifiesForDelivery(product.price_uzs);

  const specMeta = getCategorySpecMeta(product.category);
  const fallbackKey =
    resolvePresetCategoryKey(product.category) ?? product.category.trim().toLowerCase();
  const FallbackIcon = FALLBACK_ICONS[fallbackKey] ?? Laptop;
  const resolvedImageSrc = imgStage === 0 ? primary : imgStage === 1 ? fallback : '';

  const specCandidates = [
    { label: specMeta.cpu.label, value: product.specs.cpu },
    { label: specMeta.ram.label, value: product.specs.ram },
    { label: specMeta.gpu.label, value: product.specs.gpu },
    { label: specMeta.ssd.label, value: product.specs.ssd },
    { label: specMeta.display.label, value: product.specs.display },
  ];
  const visibleSpecs = specCandidates.filter((item) => !isBlankSpecValue(item.value)).slice(0, 4);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--tl-border-strong)] tl-card-shadow">
      <div>
        {/* Clean 4:3 theme-matched studio image frame */}
        <button
          type="button"
          onClick={() => onQuickView(product)}
          aria-label={`${t.lux.quickView}: ${product.name}`}
          className="relative block aspect-[4/3] w-full overflow-hidden bg-[var(--tl-media-bg)] text-left cursor-pointer"
        >
          {imgStage < 2 && resolvedImageSrc ? (
            <>
              <img
                src={resolvedImageSrc}
                alt={product.name}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setImgStage((prev) => (prev === 0 ? 1 : 2))}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] dark:brightness-[0.94] dark:contrast-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#121216]/70 via-transparent to-black/15 dark:block"
              />
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--tl-bg-warm)] text-[var(--tl-ink-muted)]">
              <FallbackIcon className="h-8 w-8 stroke-[1.4] text-[var(--tl-gold)]" />
              <span className="text-xs font-medium">{product.brand}</span>
            </div>
          )}
        </button>

        <div className="p-5">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--tl-ink-muted)]">
            <span className="font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {product.brand}
            </span>
            <span aria-hidden="true">·</span>
            <span>{getCategoryShortLabel(product.category, lang)}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1.5 ${
                product.in_stock
                  ? 'font-medium text-emerald-700 dark:text-emerald-400'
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
          </div>

          <h3 className="mt-1.5 text-[17px] font-semibold leading-snug text-[var(--tl-ink)]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="text-left transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer"
            >
              {product.name}
            </button>
          </h3>

          {visibleSpecs.length > 0 && (
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--tl-border-subtle)] pt-3.5 text-xs">
              {visibleSpecs.map((spec) => (
                <div key={spec.label} className="min-w-0">
                  <dt className="truncate text-[11px] text-[var(--tl-ink-muted)]">
                    {spec.label}
                  </dt>
                  <dd className="truncate font-semibold text-[var(--tl-ink-secondary)] tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] px-5 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-bold tracking-tight text-[var(--tl-ink)] dark:text-[var(--tl-gold-text)] tabular-nums">
              {primaryPrice}
            </span>
            <span className="text-xs font-normal text-[var(--tl-ink-muted)] tabular-nums">
              ({secondaryPrice})
            </span>
          </div>
          <span
            className={`text-[11px] font-medium ${
              deliveryEligible
                ? 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                : 'text-[var(--tl-ink-muted)]'
            }`}
          >
            {deliveryEligible ? t.lux.freeDelivery : t.lux.pickupDeliveryHint}
          </span>
        </div>

        {product.installment_months > 0 && (
          <p className="mt-1 text-[11px] text-[var(--tl-ink-muted)] tabular-nums">
            {t.catalog.installmentPrefix}: {product.installment_months} {t.catalog.monthsUnit}
          </p>
        )}

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="gold-gradient inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-opacity whitespace-nowrap cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.lux.addToCart}</span>
          </button>

          <a
            href={tgUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.catalog.telegramCta}: ${product.name}`}
            className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border hairline-gold bg-[var(--tl-surface)] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] transition-colors hover:border-[var(--tl-border-strong)] hover:bg-[var(--tl-gold-soft)] shrink-0"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
