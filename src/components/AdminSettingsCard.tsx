import { useEffect, useState } from 'react';
import type { AdminCopy } from '../lib/adminI18n';
import { formatAdminError, saveStoreSettings, type FormattedError } from '../lib/storeRepo';
import type { StoreSettings } from '../types/store';

interface AdminSettingsCardProps {
  t: AdminCopy;
  settings: StoreSettings;
  rateInput: string;
  onRateInputChange: (value: string) => void;
  onRefreshStore: () => Promise<void>;
}

const INPUT_CLASS =
  'mt-1.5 h-10 w-full rounded-xl border hairline-gold bg-[var(--tl-surface)] px-3 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none';

export function AdminSettingsCard({
  t,
  settings,
  rateInput,
  onRateInputChange,
  onRefreshStore,
}: AdminSettingsCardProps) {
  const [tgInput, setTgInput] = useState(settings.telegram_username);
  const [phoneInput, setPhoneInput] = useState(settings.showroom_phone);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsErr, setSettingsErr] = useState<FormattedError | null>(null);

  useEffect(() => {
    setTgInput(settings.telegram_username);
    setPhoneInput(settings.showroom_phone);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsErr(null);
    setSettingsMsg('');
    const parsedRate = Number(rateInput);
    if (!Number.isFinite(parsedRate) || parsedRate < 1000 || parsedRate > 100000) {
      setSettingsErr({ summary: t.rateRangeError });
      return;
    }
    setSavingSettings(true);
    try {
      await saveStoreSettings({
        usd_to_uzs: parsedRate,
        telegram_username: tgInput,
        showroom_phone: phoneInput,
      });
      await onRefreshStore();
      setSettingsMsg(t.settingsSaved);
    } catch (err) {
      setSettingsErr(formatAdminError(err));
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <section className="mt-6 rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-6">
      <div>
        <h2 className="font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
          {t.settingsTitle}
        </h2>
        <p className="mt-1 text-xs text-[var(--tl-ink-muted)]">
          {t.settingsSubtitlePrefix}{' '}
          <span className="font-mono text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
            usd_to_uzs
          </span>{' '}
          {t.settingsSubtitleSuffix}
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
      >
        <div>
          <label
            htmlFor="admin-rate"
            className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
          >
            {t.rateLabel}
          </label>
          <input
            id="admin-rate"
            type="number"
            min="1000"
            max="100000"
            step="10"
            value={rateInput}
            onChange={(e) => onRateInputChange(e.target.value)}
            className={`${INPUT_CLASS} font-mono tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]`}
          />
        </div>
        <div>
          <label
            htmlFor="admin-tg"
            className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
          >
            {t.tgLabel}
          </label>
          <input
            id="admin-tg"
            type="text"
            value={tgInput}
            onChange={(e) => setTgInput(e.target.value)}
            placeholder="technolux_admin"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label
            htmlFor="admin-phone"
            className="block text-xs font-medium text-[var(--tl-ink-secondary)]"
          >
            {t.phoneLabel}
          </label>
          <input
            id="admin-phone"
            type="text"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            className={`${INPUT_CLASS} font-mono`}
          />
        </div>
        <button
          type="submit"
          disabled={savingSettings}
          className="gold-gradient h-10 rounded-xl px-5 text-xs font-bold text-white dark:text-[#09090B] shadow-md shadow-[#C8A055]/10 transition-opacity disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          {savingSettings ? t.saving : t.updateGlobally}
        </button>
      </form>

      {settingsMsg && (
        <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {settingsMsg}
        </p>
      )}
      {settingsErr && (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
          <p className="font-medium">{settingsErr.summary}</p>
          {settingsErr.details && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[11px] underline">{t.debugDetails}</summary>
              <pre className="mt-1 overflow-x-auto font-mono text-[11px]">
                {settingsErr.details}
              </pre>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
