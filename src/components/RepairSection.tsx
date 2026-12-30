import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface RepairSectionProps {
  lang: Lang;
}

export function RepairSection({ lang }: RepairSectionProps) {
  const t = getCopy(lang);

  return (
    <section
      id="services"
      className="scroll-mt-16 border-y border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
            <span className="h-px w-6 bg-[var(--tl-gold)]" aria-hidden="true" />
            <span>{t.services.kicker}</span>
          </div>
          <h2 className="font-serif-display text-2xl font-semibold text-[var(--tl-ink)] sm:text-4xl">
            {t.services.heading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-12 md:grid-cols-2">
          {t.services.items.map((item, idx) => (
            <div
              key={item}
              className="flex items-start gap-4 border-b border-[var(--tl-border)] py-4 transition-colors hover:border-[var(--tl-border-strong)]"
            >
              <span className="mt-0.5 shrink-0 font-mono text-xs font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-sm leading-relaxed text-[var(--tl-ink-secondary)]">{item}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col justify-between gap-6 rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-6 sm:p-8 lg:flex-row lg:items-center tl-card-shadow">
          <div className="max-w-xl">
            <h3 className="font-serif-display text-xl font-semibold text-[var(--tl-ink)]">
              {t.services.deliveryTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--tl-ink-secondary)]">
              {t.services.deliveryDescription}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-8 border-t border-[var(--tl-border-subtle)] pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div>
              <div className="text-xs text-[var(--tl-ink-muted)]">
                {t.geo.deliveryNukusLabel}
              </div>
              <div className="mt-1 text-base font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {t.geo.deliveryNukusValue}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--tl-ink-muted)]">
                {t.geo.deliveryRegionLabel}
              </div>
              <div className="mt-1 text-base font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {t.geo.deliveryRegionValue}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
