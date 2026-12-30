import { MapPin, Menu, Moon, ShoppingBag, Sun, Truck, X } from 'lucide-react';
import { useState } from 'react';
import { getCopy, LANG_OPTIONS } from '../lib/i18n';
import type { ThemeMode } from '../lib/theme';
import type { Lang } from '../types/store';
import { TechnoLuxMark } from './TechnoLuxMark';

interface HeaderProps {
  lang: Lang;
  theme: ThemeMode;
  cartCount: number;
  onNavigate: (path: string) => void;
  onSwitchLang: (nextLang: Lang) => void;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenDeliveryModal: () => void;
}

export function Header({
  lang,
  theme,
  cartCount,
  onNavigate,
  onSwitchLang,
  onToggleTheme,
  onOpenCart,
  onOpenDeliveryModal,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = getCopy(lang);

  const homeLabelMap: Record<Lang, string> = {
    kaa: 'Bas bet',
    'kaa-cyrl': 'Бас бет',
    ru: 'Главная',
    uz: 'Bosh sahifa',
  };
  const faqLabelMap: Record<Lang, string> = {
    kaa: 'Sorawlar',
    'kaa-cyrl': 'Сораўлар',
    ru: 'Вопросы',
    uz: 'Savollar',
  };

  const navItems = [
    { label: homeLabelMap[lang], sectionId: 'about', href: `/${lang}/#about` },
    { label: t.nav.catalog, sectionId: 'catalog', href: `/${lang}/#catalog` },
    { label: t.nav.services, sectionId: 'services', href: `/${lang}/#services` },
    { label: faqLabelMap[lang], sectionId: 'faq', href: `/${lang}/#faq` },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    href: string
  ) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState({}, '', href);
    } else {
      onNavigate(`/${lang}/`);
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.replaceState({}, '', href);
        }
      }, 80);
    }
  };

  const themeToggleLabels: Record<Lang, { dark: string; light: string }> = {
    kaa: { dark: 'Qarańǵı rejim', light: 'Jaqtı rejim' },
    'kaa-cyrl': { dark: 'Қараңғы режим', light: 'Жақты режим' },
    ru: { dark: 'Тёмная тема', light: 'Светлая тема' },
    uz: { dark: 'Qorong‘i rejim', light: 'Yorug‘ rejim' },
  };
  const themeToggleLabel =
    theme === 'light' ? themeToggleLabels[lang].dark : themeToggleLabels[lang].light;

  return (
    <>
      {/* Slim non-sticky utility notice bar */}
      <div className="border-b border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] text-xs">
        <div className="mx-auto flex max-w-[1280px] 2xl:max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Truck
              className="h-3.5 w-3.5 shrink-0 text-[var(--tl-gold)] stroke-[1.6]"
              aria-hidden="true"
            />
            <p className="truncate text-[var(--tl-ink-secondary)]">
              <span className="font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {t.lux.topBadge}
              </span>{' '}
              <span className="hidden sm:inline">{t.lux.topText}</span>
              <span className="sm:hidden">{t.hero.deliveryValue}</span>
            </p>
            <button
              type="button"
              onClick={onOpenDeliveryModal}
              className="shrink-0 font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] underline underline-offset-4 hover:opacity-80 cursor-pointer"
            >
              {t.lux.topPolicyBtn}
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 text-[var(--tl-ink-muted)] shrink-0">
            <MapPin className="h-3.5 w-3.5 text-[var(--tl-gold)] stroke-[1.6]" aria-hidden="true" />
            <span>{t.footer.addressValue}</span>
          </div>
        </div>
      </div>

      {/* Sticky 3-zone boutique header */}
      <header className="sticky top-0 z-40 border-b border-[var(--tl-border-subtle)] bg-[var(--tl-header-bg)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] 2xl:max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:gap-5 lg:px-8">
          {/* Zone 1: Thin gold diamond logo + serif wordmark */}
          <a
            href={`/${lang}/`}
            onClick={(e) => handleLinkClick(e, `/${lang}/`)}
            className="group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <TechnoLuxMark size="md" />
          </a>

          {/* Zone 2: Clean single-line navigation links (lg+ so tablets never crowd/clip) */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-5 xl:gap-8 min-w-0">
            {navItems.map((item) => (
              <a
                key={item.sectionId}
                href={item.href}
                onClick={(e) => handleSectionClick(e, item.sectionId, item.href)}
                className="text-sm font-medium whitespace-nowrap shrink-0 text-[var(--tl-ink-secondary)] transition-colors underline-offset-8 hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] hover:underline hover:decoration-[var(--tl-gold)]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language switcher + Theme switch + Cart button + Mobile/Tablet menu trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language"
              data-testid="lang-switcher"
              className="hidden sm:inline-flex h-10 items-center gap-0.5 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] p-0.5 shrink-0"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSwitchLang(opt.id)}
                    aria-pressed={active}
                    aria-label={opt.label}
                    title={opt.label}
                    data-testid={`lang-btn-${opt.id}`}
                    className={`inline-flex h-8 min-w-[30px] items-center justify-center rounded-md px-1.5 text-[11px] font-semibold tracking-wide whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'gold-gradient shadow-xs'
                        : 'text-[var(--tl-ink-muted)] hover:bg-[var(--tl-surface)] hover:text-[var(--tl-ink)]'
                    }`}
                  >
                    {opt.code}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeToggleLabel}
              title={themeToggleLabel}
              data-testid="theme-toggle-btn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border hairline-gold bg-[var(--tl-surface)] text-[var(--tl-ink-secondary)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer shrink-0"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.lux.cartTitle} (${cartCount})`}
              className="inline-flex h-10 items-center gap-1.5 sm:gap-2 rounded-lg border hairline-gold bg-[var(--tl-surface)] px-2.5 sm:px-3.5 text-xs font-semibold text-[var(--tl-ink)] whitespace-nowrap shrink-0 transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer"
            >
              <ShoppingBag
                className="h-4 w-4 text-[var(--tl-gold)] stroke-[1.7] shrink-0"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{t.lux.cartTitle}</span>
              <span
                data-testid="cart-count-badge"
                className="font-mono text-[11px] font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
              >
                ({cartCount})
              </span>
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border hairline-gold bg-[var(--tl-surface)] text-[var(--tl-ink)] hover:border-[var(--tl-border-strong)] shrink-0 cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet navigation drawer */}
        {menuOpen && (
          <div className="border-t border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-4 pb-4 pt-3 sm:px-6 lg:hidden">
            <div
              role="group"
              aria-label="Language"
              className="mb-3 grid grid-cols-4 gap-1 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] p-1 sm:hidden"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onSwitchLang(opt.id);
                      setMenuOpen(false);
                    }}
                    aria-pressed={active}
                    aria-label={opt.label}
                    title={opt.label}
                    className={`inline-flex h-9 items-center justify-center rounded-md text-xs font-semibold tracking-wide cursor-pointer transition-colors ${
                      active
                        ? 'gold-gradient shadow-xs'
                        : 'text-[var(--tl-ink-muted)] hover:bg-[var(--tl-surface)] hover:text-[var(--tl-ink)]'
                    }`}
                  >
                    {opt.code}
                  </button>
                );
              })}
            </div>

            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.sectionId}
                  href={item.href}
                  onClick={(e) => handleSectionClick(e, item.sectionId, item.href)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--tl-ink-secondary)] hover:bg-[var(--tl-bg-warm)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
