import {
  DollarSign,
  RefreshCw,
  TrendingUp,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useMemo } from 'react';
import { getAdminCopy, type AdminLang } from '../lib/adminI18n';
import { aggregateAnalytics, getOwnerVisitorIds } from '../lib/analytics';
import { formatUzs } from '../lib/pricing';
import type { FormattedError } from '../lib/storeRepo';
import type { AnalyticsEventRecord, LeadRecord, Product } from '../types/store';

interface AdminAnalyticsPanelProps {
  products: Product[];
  events: AnalyticsEventRecord[];
  leads?: LeadRecord[];
  loading: boolean;
  error: FormattedError | null;
  adminLang?: AdminLang;
  onRefresh: () => void;
}

export function AdminAnalyticsPanel({
  products,
  events,
  leads = [],
  loading,
  error,
  adminLang = 'en',
  onRefresh,
}: AdminAnalyticsPanelProps) {
  const t = getAdminCopy(adminLang);

  const ownerVisitorIds = useMemo(() => getOwnerVisitorIds(), [events]);

  const summary = useMemo(
    () => aggregateAnalytics(events, products, new Date(), leads, ownerVisitorIds),
    [events, products, leads, ownerVisitorIds]
  );

  return (
    <div className="mt-6 space-y-6" data-testid="admin-analytics-panel">
      {/* Header & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
            {t.analyticsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tl-ink-muted)]">
            {t.analyticsSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] px-3.5 text-xs font-medium text-[var(--tl-ink-secondary)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{t.refresh}</span>
        </button>
      </div>

      {/* Inline Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
        >
          <div className="min-w-0 flex-1">
            <p className="font-medium">{error.summary}</p>
            {error.details && (
              <details className="mt-1">
                <summary className="cursor-pointer text-[11px] underline">
                  {t.debugDetails}
                </summary>
                <pre className="mt-1 overflow-x-auto font-mono text-[11px]">
                  {error.details}
                </pre>
              </details>
            )}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-200 hover:bg-red-500/30 cursor-pointer"
          >
            {t.retry}
          </button>
        </div>
      )}

      {/* 4-Card Customer, Newcomers & Conversion Executive KPI Strip */}
      <section
        aria-label="Customer and order metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {/* Newcomers (first-time only, excluding returning visitors & owner) */}
        <div className="rounded-2xl border border-[var(--tl-border)] bg-[var(--tl-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiNewcomers}
            </p>
            <UserPlus className="h-4 w-4 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--tl-ink)]">
            {summary.newcomers.firstTimeCount}
            {summary.newcomers.todayNewcomers > 0 && (
              <span className="ml-2 rounded-md bg-[var(--tl-gold-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                +{summary.newcomers.todayNewcomers} {t.kpiNewTodayBadge}
              </span>
            )}
          </p>
          <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
            7D <span className="text-[var(--tl-ink)]">{summary.newcomers.last7DaysNewcomers}</span> ·{' '}
            <span>{summary.newcomers.returningCount} {t.kpiReturning}</span>
            {summary.newcomers.excludedOwnerCount > 0 && (
              <>
                {' '}· <span>{summary.newcomers.excludedOwnerCount} {t.kpiOwnerExcl}</span>
              </>
            )}
          </p>
        </div>

        {/* Customer Inquiries Card */}
        <div className="rounded-2xl border border-[var(--tl-border)] bg-[var(--tl-bg-warm)] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {t.kpiTotalCustomers}
            </p>
            <UserCheck className="h-4 w-4 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--tl-ink)]">
            {summary.customerSummary.totalCustomers}
            {summary.customerSummary.newCount > 0 && (
              <span className="ml-2 rounded-md bg-[var(--tl-gold-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {summary.customerSummary.newCount} {t.kpiNewBadge}
              </span>
            )}
          </p>
          <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
            {t.kpiToday} <span className="text-[var(--tl-ink)]">{summary.customerSummary.todayCustomers}</span> · 7D{' '}
            <span className="text-[var(--tl-ink)]">{summary.customerSummary.last7DaysCustomers}</span> ·{' '}
            <span className="text-emerald-700 dark:text-emerald-400">{summary.customerSummary.closedCount} {t.kpiClosed}</span>
          </p>
        </div>

        {/* Visitor -> Customer Conversion Rate */}
        <div className="rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiConversionRate}
            </p>
            <TrendingUp className="h-4 w-4 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
            {summary.customerSummary.conversionRatePercent}%
          </p>
          <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
            {summary.customerSummary.uniqueCustomersCount} {t.kpiBuyersFrom}{' '}
            <span className="text-[var(--tl-ink)]">
              {summary.overallUniqueVisitors.allTime} {t.kpiUniqueVisitors}
            </span>
          </p>
        </div>

        {/* Inquired Pipeline GMV Card */}
        <div className="rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiPipelineGmv}
            </p>
            <DollarSign className="h-4 w-4 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[var(--tl-ink)]">
            {formatUzs(summary.customerSummary.totalInquiredUzs, 'kaa')}
          </p>
          <p className="mt-1.5 font-mono text-[11px] tabular-nums text-[var(--tl-ink-muted)]">
            ≈ ${summary.customerSummary.totalInquiredUsd.toLocaleString()} {t.kpiUsdOrders}
          </p>
        </div>
      </section>
    </div>
  );
}
