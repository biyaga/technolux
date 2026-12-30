import { Headphones, ShieldCheck, Truck } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface TrustStripProps {
  lang: Lang;
}

export function TrustStrip({ lang }: TrustStripProps) {
  const t = getCopy(lang);

  const items = [
    { icon: Truck, title: t.lux.trust1Title, sub: t.lux.trust1Sub },
    { icon: ShieldCheck, title: t.lux.trust2Title, sub: t.lux.trust2Sub },
    { icon: Headphones, title: t.lux.trust3Title, sub: t.lux.trust3Sub },
  ];

  return (
    <section
      aria-label={t.trust.title}
      className="border-y border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)]"
    >
      <div className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--tl-border)]">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-center gap-3.5 ${
                  idx === 0 ? 'sm:pr-8' : idx === 1 ? 'sm:px-8' : 'sm:pl-8'
                }`}
              >
                <Icon
                  className="h-6 w-6 shrink-0 stroke-[1.45] text-[var(--tl-gold)]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--tl-ink)]">
                    {item.title}
                  </div>
                  <div className="text-xs text-[var(--tl-ink-muted)]">{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
