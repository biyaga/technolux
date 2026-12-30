import { ArrowRight, MessageCircle, Truck } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface PromoBannersProps {
  lang: Lang;
  telegramUrl: string;
  onOpenDeliveryModal: () => void;
}

export function PromoBanners({ lang, telegramUrl, onOpenDeliveryModal }: PromoBannersProps) {
  const t = getCopy(lang);

  return (
    <section className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Banner: Included Free Delivery */}
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border hairline-gold bg-[var(--tl-bg-warm)] p-7 sm:p-9 tl-card-shadow">
          <div className="pointer-events-none absolute bottom-0 right-0 opacity-[0.07] dark:opacity-[0.09]">
            <Truck className="-mb-6 -mr-6 h-44 w-44 text-[var(--tl-gold)] stroke-[1.2]" aria-hidden="true" />
          </div>
          <div className="relative z-10 max-w-sm">
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.lux.delBannerEyebrow}
            </span>
            <h3 className="font-serif-display mt-2 text-3xl font-semibold leading-tight text-[var(--tl-ink)] sm:text-4xl">
              {t.lux.delBannerTitle}
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--tl-ink-secondary)] sm:text-sm">
              {t.lux.delBannerSub}
            </p>
          </div>
          <div className="relative z-10 mt-6">
            <button
              type="button"
              onClick={onOpenDeliveryModal}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--tl-border-strong)] bg-[var(--tl-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold-text)] transition-colors hover:bg-[var(--tl-gold)] hover:text-white dark:hover:text-[#09090B] cursor-pointer"
            >
              <span>{t.lux.delBannerBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Banner: Direct Telegram Consultation */}
        <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border hairline-gold bg-[var(--tl-surface-subtle)] p-7 sm:p-9 tl-card-shadow">
          <div className="pointer-events-none absolute bottom-0 right-0 opacity-[0.07] dark:opacity-[0.09]">
            <MessageCircle className="-mb-6 -mr-6 h-44 w-44 text-[var(--tl-gold)] stroke-[1.2]" aria-hidden="true" />
          </div>
          <div className="relative z-10 max-w-sm">
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.lux.tgBannerEyebrow}
            </span>
            <h3 className="font-serif-display mt-2 text-3xl font-semibold leading-tight text-[var(--tl-ink)] sm:text-4xl">
              {t.lux.tgBannerTitle}
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--tl-ink-secondary)] sm:text-sm">
              {t.lux.tgBannerSub}
            </p>
          </div>
          <div className="relative z-10 mt-6">
            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-gradient inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold transition-opacity"
            >
              <span>{t.lux.tgBannerBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
