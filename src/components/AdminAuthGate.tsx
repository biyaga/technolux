import { ShieldCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AdminCopy } from '../lib/adminI18n';

interface AdminAuthGateProps {
  t: AdminCopy;
  user: User | null;
  isAuthorizedAdmin: boolean;
  authError: string;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AdminAuthGate({
  t,
  user,
  isAuthorizedAdmin,
  authError,
  onSignIn,
  onSignOut,
}: AdminAuthGateProps) {
  return (
    <main className="relative mx-auto flex max-w-lg flex-col items-center px-4 py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 h-64 w-64 rounded-full bg-[var(--tl-gold-soft)] blur-3xl"
      />

      <div className="relative w-full rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-8 shadow-2xl">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border hairline-gold bg-[var(--tl-surface)] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
          <span className="h-px w-5 bg-[var(--tl-gold)]" aria-hidden="true" />
          <span>{t.signInBadge}</span>
        </div>

        <h1 className="font-serif-display text-2xl font-semibold text-[var(--tl-ink)] sm:text-3xl">
          {t.signInTitle}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--tl-ink-muted)]">
          {t.signInDesc}
        </p>

        {user && !isAuthorizedAdmin && (
          <div className="mt-5 rounded-xl border border-[var(--tl-border)] bg-[var(--tl-gold-soft)] p-4 text-xs leading-relaxed text-[var(--tl-ink-secondary)]">
            {t.signInRestrictedPrefix}{' '}
            <span className="font-mono font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {user.email}
            </span>
            . {t.signInRestrictedBody}
            <button
              type="button"
              onClick={onSignOut}
              className="mt-2.5 block font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] underline underline-offset-4 hover:text-[var(--tl-gold-text)] cursor-pointer"
            >
              {t.signOut}
            </button>
          </div>
        )}

        {authError && (
          <p role="alert" className="mt-4 text-xs font-medium text-red-600 dark:text-red-400">
            {authError}
          </p>
        )}

        <button
          type="button"
          onClick={onSignIn}
          className="gold-gradient mt-7 w-full rounded-xl px-5 py-3 text-sm font-bold text-white dark:text-[#09090B] shadow-lg shadow-[#C8A055]/15 transition-opacity hover:opacity-95 cursor-pointer"
        >
          {t.signInGoogle}
        </button>
      </div>
    </main>
  );
}
