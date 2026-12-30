import { X } from 'lucide-react';
import { useEffect } from 'react';
import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface LegalDisclaimerModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function LegalDisclaimerModal({ open, lang, onClose }: LegalDisclaimerModalProps) {
  const t = getCopy(lang);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--tl-backdrop)] p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="legal-modal-title"
        className="relative w-full max-w-lg rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.legal.close}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--tl-ink-muted)] hover:bg-[var(--tl-bg-warm)] hover:text-[var(--tl-ink)] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <h2
          id="legal-modal-title"
          className="font-serif-display pr-8 text-xl font-semibold text-[var(--tl-ink)]"
        >
          {t.legal.title}
        </h2>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--tl-ink-secondary)]">
          {t.legal.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="gold-gradient rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
          >
            {t.legal.close}
          </button>
        </div>
      </div>
    </div>
  );
}
