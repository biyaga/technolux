import { RefreshCw, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AdminCopy } from '../lib/adminI18n';
import { formatUzs } from '../lib/pricing';
import type { FormattedError } from '../lib/storeRepo';
import type { LeadRecord, LeadStatus } from '../types/store';

interface AdminLeadsPanelProps {
  t: AdminCopy;
  leads: LeadRecord[];
  loading: boolean;
  error: FormattedError | null;
  onRefresh: () => void;
  onUpdateStatus: (lead: LeadRecord, nextStatus: LeadStatus) => Promise<void>;
  onDeleteLead: (leadId: string, customerName: string) => Promise<void>;
}

export function AdminLeadsPanel({
  t,
  leads,
  loading,
  error,
  onRefresh,
  onUpdateStatus,
  onDeleteLead,
}: AdminLeadsPanelProps) {
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState<string | null>(null);
  const [busyLeadId, setBusyLeadId] = useState<string | null>(null);
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | LeadStatus>('all');
  const [leadSearchQuery, setLeadSearchQuery] = useState('');

  const filteredLeads = useMemo(() => {
    const q = leadSearchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (leadStatusFilter !== 'all' && lead.status !== leadStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lead.customer_name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        (lead.telegram_handle && lead.telegram_handle.toLowerCase().includes(q)) ||
        lead.product_name.toLowerCase().includes(q) ||
        (lead.utm_source && lead.utm_source.toLowerCase().includes(q)) ||
        (lead.gclid && lead.gclid.toLowerCase().includes(q))
      );
    });
  }, [leads, leadStatusFilter, leadSearchQuery]);

  const handleConfirmDelete = async (leadId: string, customerName: string) => {
    setBusyLeadId(leadId);
    try {
      await onDeleteLead(leadId, customerName);
      setConfirmDeleteLeadId(null);
    } finally {
      setBusyLeadId(null);
    }
  };

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
            {t.leadsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tl-ink-muted)]">{t.leadsSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] px-3.5 text-xs font-medium text-[var(--tl-ink-secondary)] hover:border-[var(--tl-gold)] hover:text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] disabled:opacity-60 cursor-pointer sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] ${loading ? 'animate-spin' : ''}`}
          />
          <span>{t.refresh}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
          <p className="font-medium">{error.summary}</p>
          {error.details && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[11px] underline">{t.debugDetails}</summary>
              <pre className="mt-1 overflow-x-auto font-mono text-[11px]">{error.details}</pre>
            </details>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `${t.statusAll} (${leads.length})` },
              {
                id: 'new',
                label: `${t.statusNew} (${leads.filter((l) => l.status === 'new').length})`,
              },
              {
                id: 'contacted',
                label: `${t.statusContacted} (${leads.filter((l) => l.status === 'contacted').length})`,
              },
              {
                id: 'closed',
                label: `${t.statusClosed} (${leads.filter((l) => l.status === 'closed').length})`,
              },
            ] as const
          ).map((pill) => {
            const active = leadStatusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setLeadStatusFilter(pill.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border border-[var(--tl-gold)] bg-[var(--tl-gold-soft)] font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                    : 'border hairline-gold bg-[var(--tl-bg-warm)] text-[var(--tl-ink-muted)] hover:text-[var(--tl-ink)]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="relative max-w-xs flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={leadSearchQuery}
            onChange={(e) => setLeadSearchQuery(e.target.value)}
            placeholder={t.searchLeads}
            aria-label={t.searchLeads}
            className="h-9 w-full rounded-xl border hairline-gold bg-[var(--tl-bg-warm)] pl-8 pr-3 text-xs text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border hairline-gold bg-[var(--tl-surface)]">
        <table className="w-full min-w-[840px] text-left text-sm">
          <thead className="border-b hairline-gold bg-[var(--tl-bg-warm)] text-[11px] font-semibold uppercase tracking-wider text-[var(--tl-ink-muted)]">
            <tr>
              <th className="px-4 py-3.5">{t.colCustomer}</th>
              <th className="px-4 py-3.5">{t.colOrderedProduct}</th>
              <th className="px-4 py-3.5">{t.colPrice}</th>
              <th className="px-4 py-3.5">{t.colAttribution}</th>
              <th className="px-4 py-3.5">{t.colStatus}</th>
              <th className="px-4 py-3.5 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--tl-border-subtle)]">
            {loading && leads.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-xs text-[var(--tl-ink-muted)]"
                >
                  {t.leadsLoading}
                </td>
              </tr>
            ) : filteredLeads.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-xs text-[var(--tl-ink-muted)]"
                >
                  {leads.length === 0 ? t.leadsEmpty : t.leadsNoMatch}
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr key={lead.id} className="transition-colors hover:bg-[var(--tl-bg-warm)]/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--tl-ink)]">{lead.customer_name}</p>
                    <p className="font-mono text-xs text-[var(--tl-ink-secondary)]">
                      <a
                        href={`tel:${lead.phone.replace(/[^0-9+]/g, '')}`}
                        className="hover:text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:underline"
                        title={t.callCustomer}
                      >
                        {lead.phone}
                      </a>
                    </p>
                    {lead.telegram_handle && (
                      <p className="text-xs text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                        <a
                          href={`https://t.me/${lead.telegram_handle.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:underline"
                          title={t.openTelegram}
                        >
                          {lead.telegram_handle}
                        </a>
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--tl-ink-secondary)]">
                    {lead.product_name}
                    <span className="ml-2 font-mono text-[11px] text-[var(--tl-ink-muted)]">
                      {lead.lang.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                    {formatUzs(lead.estimated_uzs, lead.lang)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[var(--tl-ink-muted)]">
                    {[
                      lead.utm_source && `src=${lead.utm_source}`,
                      lead.utm_campaign && `cmp=${lead.utm_campaign}`,
                      lead.utm_term && `term=${lead.utm_term}`,
                      lead.gclid && `gclid=${lead.gclid.slice(0, 14)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ') || t.direct}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`${t.colStatus}: ${lead.customer_name}`}
                      value={lead.status}
                      onChange={(e) => void onUpdateStatus(lead, e.target.value as LeadStatus)}
                      className="h-8 rounded-lg border hairline-gold bg-[var(--tl-surface)] px-2.5 text-xs font-medium text-[var(--tl-ink)] focus:border-[var(--tl-gold)] focus:outline-none cursor-pointer"
                    >
                      <option value="new">{t.statusNew}</option>
                      <option value="contacted">{t.statusContacted}</option>
                      <option value="closed">{t.statusClosed}</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {confirmDeleteLeadId === lead.id ? (
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <span className="text-[11px] text-red-700 dark:text-red-300">
                          {t.confirmDelete}
                        </span>
                        <button
                          type="button"
                          disabled={busyLeadId === lead.id}
                          onClick={() => void handleConfirmDelete(lead.id, lead.customer_name)}
                          className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                        >
                          {busyLeadId === lead.id ? t.deleting : t.yes}
                        </button>
                        <button
                          type="button"
                          disabled={busyLeadId === lead.id}
                          onClick={() => setConfirmDeleteLeadId(null)}
                          className="rounded-md border hairline-gold bg-[var(--tl-surface)] px-2 py-1 text-[11px] font-medium text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)] cursor-pointer"
                        >
                          {t.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteLeadId(lead.id)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 text-xs font-medium text-red-700 dark:text-red-300 transition-colors hover:border-red-500/50 hover:bg-red-500/20 cursor-pointer"
                        title={`${t.btnDelete}: ${lead.customer_name}`}
                      >
                        <Trash2
                          className="h-3.5 w-3.5 text-red-600 dark:text-red-400"
                          aria-hidden="true"
                        />
                        <span>{t.btnDelete}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
