import { Truck, X } from 'lucide-react';
import { useEffect } from 'react';
import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface DeliveryPolicyModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export function DeliveryPolicyModal({ open, lang, onClose }: DeliveryPolicyModalProps) {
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
        aria-labelledby="delivery-policy-title"
        className="relative w-full max-w-lg space-y-4 rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-6 shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[var(--tl-gold-soft)] p-2.5 text-[var(--tl-gold)]">
              <Truck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="delivery-policy-title"
                className="font-serif-display text-xl font-semibold text-[var(--tl-ink)]"
              >
                {t.lux.delModalTitle}
              </h2>
              <p className="text-xs text-[var(--tl-ink-muted)]">
                TechnoLux · {t.footer.addressValue}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="rounded-lg p-1.5 text-[var(--tl-ink-muted)] hover:bg-[var(--tl-bg-warm)] hover:text-[var(--tl-ink)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs leading-relaxed text-[var(--tl-ink-secondary)] sm:text-sm">
          <div className="rounded-xl border hairline-gold bg-[var(--tl-gold-soft)] p-3.5 text-xs font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold-text)]">
            {t.lux.delModalHighlight}
          </div>
          <ul className="list-disc space-y-1.5 pl-5 text-[var(--tl-ink-secondary)]">
            <li>{t.lux.delRule1}</li>
            <li>{t.lux.delRule2}</li>
          </ul>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="gold-gradient rounded-lg px-6 py-2.5 text-xs font-semibold cursor-pointer"
          >
            {t.lux.btnGotIt}
          </button>
        </div>
      </div>
    </div>
  );
}
