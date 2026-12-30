import { Activity, AlertTriangle, CheckCircle2, Database, RefreshCw, XCircle } from 'lucide-react';
import type { AdminCopy } from '../lib/adminI18n';
import type { DiagnosticsReport } from '../lib/storeRepo';

interface AdminDiagnosticsPanelProps {
  t: AdminCopy;
  diagnostics: DiagnosticsReport | null;
  loading: boolean;
  seeding: boolean;
  onSeed: () => void;
  onRunDiagnostics: () => void;
}

export function AdminDiagnosticsPanel({
  t,
  diagnostics,
  loading,
  seeding,
  onSeed,
  onRunDiagnostics,
}: AdminDiagnosticsPanelProps) {
  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-5">
        <div>
          <h2 className="flex items-center gap-2 font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
            <Activity
              className="h-4 w-4 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
              aria-hidden="true"
            />
            <span>{t.diagTitle}</span>
          </h2>
          {diagnostics && (
            <p className="mt-1 font-mono text-[11px] text-[var(--tl-ink-muted)]">
              project={diagnostics.projectId} · db={diagnostics.databaseId}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onSeed}
            disabled={seeding}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-gold bg-[var(--tl-surface)] px-3.5 text-xs font-medium text-[var(--tl-ink-secondary)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] disabled:opacity-60 cursor-pointer"
          >
            <Database
              className="h-3.5 w-3.5 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
              aria-hidden="true"
            />
            <span>{seeding ? t.seeding : t.seedMissing}</span>
          </button>
          <button
            type="button"
            onClick={onRunDiagnostics}
            disabled={loading}
            className="gold-gradient inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-bold text-white dark:text-[#09090B] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? t.running : t.runDiagnostics}</span>
          </button>
        </div>
      </div>

      <div className="divide-y divide-[var(--tl-border-subtle)] rounded-2xl border hairline-gold bg-[var(--tl-surface)]">
        {loading && !diagnostics ? (
          <div className="px-5 py-10 text-center text-xs text-[var(--tl-ink-muted)]">
            {t.diagLoading}
          </div>
        ) : (
          diagnostics?.checks.map((check) => (
            <div
              key={check.id}
              className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                {check.status === 'ok' && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                )}
                {check.status === 'warn' && (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" />
                )}
                {check.status === 'error' && (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--tl-ink)]">{check.label}</p>
                  <p className="text-xs text-[var(--tl-ink-muted)]">{check.detail}</p>
                </div>
              </div>
              {typeof check.latencyMs === 'number' && (
                <span className="font-mono text-xs tabular-nums text-[var(--tl-ink-muted)]">
                  {check.latencyMs} ms
                </span>
              )}
            </div>
          ))
        )}
      </div>

      {diagnostics && diagnostics.issues.length > 0 && (
        <div className="rounded-2xl border border-[var(--tl-border)] bg-[var(--tl-gold-soft)] p-5">
          <h3 className="text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
            {t.diagFindings}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--tl-ink-secondary)]">
            {diagnostics.issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
