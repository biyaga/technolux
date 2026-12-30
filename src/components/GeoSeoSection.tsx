import { ArrowLeft, ChevronDown, ExternalLink, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getCopy } from '../lib/i18n';
import {
  STORE_DEFAULT_FAQS,
  STORE_LOCATION_URL,
  STORE_MAP_EMBED_URL,
  type GeoSeoPageConfig,
} from '../lib/seo';
import type { Lang } from '../types/store';

interface GeoSeoSectionProps {
  lang: Lang;
  activeGeo?: GeoSeoPageConfig;
  onNavigate: (path: string) => void;
}

export function GeoSeoSection({ lang, activeGeo, onNavigate }: GeoSeoSectionProps) {
  const t = getCopy(lang);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [mapMounted, setMapMounted] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (mapMounted) return;
    const node = mapContainerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setMapMounted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMapMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mapMounted]);

  useEffect(() => {
    setOpenIndex(0);
  }, [lang, activeGeo?.slug]);

  const faqs = activeGeo ? activeGeo.faqs : STORE_DEFAULT_FAQS[lang];

  return (
    <section
      id="faq"
      className="scroll-mt-16 bg-[var(--tl-bg)]"
    >
      <div className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left column: FAQ Section */}
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              FAQ
            </p>
            <h2 className="font-serif-display mt-2 text-2xl font-semibold text-[var(--tl-ink)] sm:text-3xl">
              {t.geo.faqHeading}
            </h2>
            {activeGeo && (
              <p className="mt-3 text-sm leading-relaxed text-[var(--tl-ink-secondary)]">
                {activeGeo.deliverySummary}
              </p>
            )}
            <div className="mt-6 divide-y divide-[var(--tl-border)] border-y border-[var(--tl-border)]">
              {faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium text-[var(--tl-ink)] transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--tl-ink-muted)] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[var(--tl-gold)]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 pr-8 text-sm leading-relaxed text-[var(--tl-ink-secondary)]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {activeGeo && (
              <button
                type="button"
                onClick={() => onNavigate(`/${lang}/`)}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.geo.backToAll}
              </button>
            )}
          </div>

          {/* Right column: Showroom location map */}
          <div className="space-y-3 lg:col-span-5 lg:pt-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--tl-ink-muted)]">{t.footer.addressLabel}</p>
                <p className="mt-0.5 text-sm font-medium text-[var(--tl-ink)]">
                  {t.footer.addressValue}
                </p>
              </div>
              <a
                href={STORE_LOCATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] underline-offset-4 hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{t.footer.mapLink}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div
              ref={mapContainerRef}
              className="relative overflow-hidden rounded-2xl border hairline-gold bg-[var(--tl-bg-warm)] tl-card-shadow"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-[var(--tl-ink-muted)]"
              >
                <MapPin className="h-5 w-5 text-[var(--tl-gold)]" />
                <span>{t.footer.addressValue}</span>
              </div>
              {mapMounted ? (
                <iframe
                  title={t.footer.addressValue}
                  src={STORE_MAP_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="relative z-10 block h-[260px] w-full border-0"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setMapMounted(true)}
                  className="relative z-10 flex h-[260px] w-full flex-col items-center justify-center gap-2 bg-[var(--tl-bg-warm)] text-xs text-[var(--tl-ink-muted)] hover:text-[var(--tl-gold-text)] cursor-pointer"
                >
                  <MapPin className="h-5 w-5 text-[var(--tl-gold)]" aria-hidden="true" />
                  <span>{t.footer.addressValue}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
