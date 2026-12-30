import { ExternalLink, MapPin, Phone, Send } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import { getLocalizedGeoLinks, STORE_LOCATION_URL } from '../lib/seo';
import { normalizeTelegramUsername } from '../lib/telegram';
import type { Lang, StoreSettings } from '../types/store';
import { TechnoLuxMark } from './TechnoLuxMark';

interface FooterProps {
  lang: Lang;
  settings: StoreSettings;
  onNavigate: (path: string) => void;
  onOpenLegal: () => void;
}

export function Footer({ lang, settings, onNavigate, onOpenLegal }: FooterProps) {
  const t = getCopy(lang);
  const geoLinks = getLocalizedGeoLinks(lang);
  const tgHandle = normalizeTelegramUsername(settings.telegram_username);

  return (
    <footer className="border-t border-[var(--tl-border)] bg-[var(--tl-bg-footer)] text-[var(--tl-ink-secondary)]">
      <div className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3">
              <TechnoLuxMark size="md" />
            </div>
            <p className="text-xs leading-relaxed text-[var(--tl-ink-secondary)]">
              {t.lux.heroTagline}
            </p>
            <p className="mt-3 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              Est. 2021
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.nav.catalog}
            </p>
            <ul className="space-y-2 text-xs">
              {geoLinks.map((item) => (
                <li key={item.slug}>
                  <a
                    href={`/${lang}/${item.slug}/`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/${lang}/${item.slug}/`);
                    }}
                    className="transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] hover:underline underline-offset-4"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.footer.hoursLabel}
            </p>
            <ul className="space-y-2 text-xs">
              <li>{t.footer.hoursValue}</li>
              <li className="font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {t.lux.delRule1}
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLegal}
                  className="text-left text-xs text-[var(--tl-ink-muted)] underline-offset-4 hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] hover:underline cursor-pointer"
                >
                  {lang === 'ru'
                    ? 'Правовая информация'
                    : lang === 'kaa-cyrl'
                    ? 'Ҳуқықый ескертпе'
                    : lang === 'uz'
                    ? 'Huquqiy eslatma'
                    : 'Huqıqıy eskertpe'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.nav.contact}
            </p>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={STORE_LOCATION_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--tl-gold)]" />
                  <span>{t.footer.addressValue}</span>
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href={`tel:${settings.showroom_phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 font-mono tabular-nums transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--tl-gold)]" />
                  <span>{settings.showroom_phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://t.me/${tgHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]"
                >
                  <Send className="h-3.5 w-3.5 shrink-0 text-[var(--tl-gold)]" />
                  <span>@{tgHandle}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--tl-border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--tl-ink-muted)]">
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
          <button
            type="button"
            onClick={onOpenLegal}
            className="text-left text-xs text-[var(--tl-ink-muted)] transition-colors hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer"
          >
            {t.legal.trigger}
          </button>
        </div>
      </div>
    </footer>
  );
}
