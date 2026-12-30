import { ArrowLeft, LogOut, Moon, Sun } from 'lucide-react';
import type { AdminCopy, AdminLang } from '../lib/adminI18n';
import type { ThemeMode } from '../lib/theme';
import { TechnoLuxMark } from './TechnoLuxMark';

interface AdminHeaderProps {
  t: AdminCopy;
  adminLang: AdminLang;
  theme: ThemeMode;
  onSwitchLang: (next: AdminLang) => void;
  onToggleTheme: () => void;
  onNavigate?: (path: string) => void;
  userEmail?: string | null;
  onSignOut?: () => void;
  sticky?: boolean;
  minimal?: boolean;
}

export function AdminHeader({
  t,
  adminLang,
  theme,
  onSwitchLang,
  onToggleTheme,
  onNavigate,
  userEmail,
  onSignOut,
  sticky = false,
  minimal = false,
}: AdminHeaderProps) {
  return (
    <header
      className={`${sticky ? 'sticky top-0 z-30 ' : ''}border-b hairline-gold bg-[var(--tl-header-bg)] backdrop-blur-md`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] 2xl:max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4">
          {onNavigate ? (
            <button
              type="button"
              onClick={() => onNavigate('/kaa/')}
              className="text-left shrink-0 cursor-pointer"
            >
              <TechnoLuxMark size="md" subtitle={t.brandSub} />
            </button>
          ) : (
            <TechnoLuxMark size="md" subtitle={t.brandSub} />
          )}
          {userEmail && (
            <span className="hidden lg:inline truncate font-mono text-xs text-[var(--tl-ink-muted)]">
              {userEmail}
            </span>
          )}
        </div>

        {!minimal && (
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Admin language"
              className="inline-flex h-9 items-center rounded-lg border hairline-gold bg-[var(--tl-surface)] p-0.5 shrink-0"
            >
              {(
                [
                  { id: 'kaa', label: 'QR', title: 'Qaraqalpaqsha' },
                  { id: 'en', label: 'EN', title: 'English' },
                ] as const
              ).map((item) => {
                const active = adminLang === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.title}
                    aria-pressed={active}
                    onClick={() => onSwitchLang(item.id)}
                    className={`h-8 rounded-md px-2.5 text-[11px] font-bold tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'gold-gradient text-white dark:text-[#09090B] shadow-sm'
                        : 'text-[var(--tl-ink-muted)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'light' ? t.themeToDark : t.themeToLight}
              title={theme === 'light' ? t.themeToDark : t.themeToLight}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border hairline-gold bg-[var(--tl-surface)] text-[var(--tl-ink-secondary)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] cursor-pointer shrink-0"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('/kaa/')}
                aria-label={t.storefront}
                title={t.storefront}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-gold px-2.5 sm:px-3.5 text-xs font-medium text-[var(--tl-ink-secondary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onSignOut
                    ? 'bg-[var(--tl-surface)] hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]'
                    : 'bg-[var(--tl-bg-warm)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                }`}
              >
                <ArrowLeft
                  className={`h-3.5 w-3.5 shrink-0 ${
                    onSignOut
                      ? 'text-[var(--tl-gold)]'
                      : 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                  }`}
                  aria-hidden="true"
                />
                <span className={onSignOut ? 'hidden md:inline' : 'hidden sm:inline'}>
                  {t.storefront}
                </span>
              </button>
            )}

            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                aria-label={t.signOut}
                title={t.signOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-gold bg-[var(--tl-surface)] px-2.5 sm:px-3.5 text-xs font-medium text-[var(--tl-ink-secondary)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[var(--tl-gold)] shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">{t.signOut}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
