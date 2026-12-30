import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { Database, Loader2, Plus, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getAdminCopy,
  loadAdminLang,
  saveAdminLang,
  type AdminLang,
} from '../lib/adminI18n';
import { markDeviceAsOwner } from '../lib/analytics';
import { auth, googleProvider, isAllowedAdminEmail } from '../lib/firebase';
import { formatUzs } from '../lib/pricing';
import {
  deleteLead,
  fetchAnalyticsEvents,
  fetchLeads,
  formatAdminError,
  runDatabaseDiagnostics,
  seedInitialCatalog,
  updateLeadStatus,
  type DiagnosticsReport,
  type FormattedError,
} from '../lib/storeRepo';
import type { ThemeMode } from '../lib/theme';
import type {
  AnalyticsEventRecord,
  LeadRecord,
  LeadStatus,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/store';
import { AdminAnalyticsPanel } from './AdminAnalyticsPanel';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminDiagnosticsPanel } from './AdminDiagnosticsPanel';
import { AdminHeader } from './AdminHeader';
import { AdminInventoryPanel } from './AdminInventoryPanel';
import { AdminLeadsPanel } from './AdminLeadsPanel';
import { AdminSettingsCard } from './AdminSettingsCard';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  settings: StoreSettings;
  products: Product[];
  fromDatabase: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onRefreshStore: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'inventory' | 'analytics' | 'leads' | 'database';

export function AdminPage({
  user,
  authReady,
  settings,
  products,
  fromDatabase,
  theme,
  onToggleTheme,
  onRefreshStore,
  onNavigate,
}: AdminPageProps) {
  const [tab, setTab] = useState<AdminTab>('inventory');
  const [adminLang, setAdminLang] = useState<AdminLang>(() => loadAdminLang());
  const t = getAdminCopy(adminLang);

  const handleSwitchAdminLang = (next: AdminLang) => {
    setAdminLang(next);
    saveAdminLang(next);
  };

  // Exchange rate live input (shared with product form UZS preview)
  const [rateInput, setRateInput] = useState(String(settings.usd_to_uzs));

  // Inventory form & filter state
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategory>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Global status / error banners
  const [notice, setNotice] = useState('');
  const [errorBanner, setErrorBanner] = useState<FormattedError | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState('');

  // Leads state
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsErr, setLeadsErr] = useState<FormattedError | null>(null);

  // Analytics state
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEventRecord[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsErr, setAnalyticsErr] = useState<FormattedError | null>(null);

  // Diagnostics state
  const [diagnostics, setDiagnostics] = useState<DiagnosticsReport | null>(null);
  const [diagLoading, setDiagLoading] = useState(false);

  useEffect(() => {
    setRateInput(String(settings.usd_to_uzs));
  }, [settings.usd_to_uzs]);

  const activeRate = useMemo(() => {
    const num = Number(rateInput);
    return Number.isFinite(num) && num >= 1000 ? num : settings.usd_to_uzs;
  }, [rateInput, settings.usd_to_uzs]);

  const isAuthorizedAdmin = Boolean(
    user && user.emailVerified && isAllowedAdminEmail(user.email)
  );

  useEffect(() => {
    if (isAuthorizedAdmin) {
      markDeviceAsOwner();
    }
  }, [isAuthorizedAdmin]);

  const stats = useMemo(() => {
    const inStockCount = products.filter((p) => p.in_stock).length;
    const featuredCount = products.filter((p) => p.featured).length;
    return { inStockCount, featuredCount };
  }, [products]);

  const clearAlerts = () => {
    setNotice('');
    setErrorBanner(null);
  };

  const loadLeadsList = async () => {
    if (!isAuthorizedAdmin) return;
    setLeadsLoading(true);
    setLeadsErr(null);
    try {
      setLeads(await fetchLeads());
    } catch (err) {
      setLeadsErr(formatAdminError(err));
    } finally {
      setLeadsLoading(false);
    }
  };

  const loadAnalyticsEvents = async () => {
    if (!isAuthorizedAdmin) return;
    setAnalyticsLoading(true);
    setAnalyticsErr(null);
    try {
      setAnalyticsEvents(await fetchAnalyticsEvents());
    } catch (err) {
      setAnalyticsErr(formatAdminError(err));
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const runDiagnostics = async () => {
    if (!isAuthorizedAdmin) return;
    setDiagLoading(true);
    try {
      setDiagnostics(await runDatabaseDiagnostics());
    } finally {
      setDiagLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin && (tab === 'analytics' || tab === 'leads')) {
      void loadAnalyticsEvents();
      void loadLeadsList();
    }
    if (isAuthorizedAdmin && tab === 'database') {
      void runDiagnostics();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthorizedAdmin, tab]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.signInCancelled);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    clearAlerts();
    try {
      const result = await seedInitialCatalog(true);
      await onRefreshStore();
      setNotice(
        result.seededProducts === 0 && !result.seededSettings
          ? t.seedNoticeEmpty
          : t.seedNoticeDone(result.seededProducts, result.seededSettings)
      );
      if (tab === 'database') {
        void runDiagnostics();
      }
    } catch (err) {
      setErrorBanner(formatAdminError(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleOpenNewProduct = () => {
    clearAlerts();
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    clearAlerts();
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleLeadStatus = async (lead: LeadRecord, nextStatus: LeadStatus) => {
    setLeadsErr(null);
    try {
      await updateLeadStatus(lead.id, nextStatus);
      setLeads((prev) =>
        prev.map((item) => (item.id === lead.id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setLeadsErr(formatAdminError(err));
    }
  };

  const handleDeleteLead = async (leadId: string, customerName: string) => {
    setLeadsErr(null);
    try {
      await deleteLead(leadId);
      setLeads((prev) => prev.filter((item) => item.id !== leadId));
      setNotice(t.noticeLeadRemoved(customerName));
    } catch (err) {
      setLeadsErr(formatAdminError(err));
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--tl-bg)] text-[var(--tl-ink)]">
        <AdminHeader
          t={t}
          adminLang={adminLang}
          theme={theme}
          onSwitchLang={handleSwitchAdminLang}
          onToggleTheme={onToggleTheme}
          minimal
        />
        <main className="mx-auto max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2.5 text-sm text-[var(--tl-ink-muted)]">
            <Loader2
              className="h-4 w-4 animate-spin text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
              aria-hidden="true"
            />
            <span>{t.checkingSession}</span>
          </div>
        </main>
      </div>
    );
  }

  if (!user || !isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[var(--tl-bg)] text-[var(--tl-ink)]">
        <AdminHeader
          t={t}
          adminLang={adminLang}
          theme={theme}
          onSwitchLang={handleSwitchAdminLang}
          onToggleTheme={onToggleTheme}
          onNavigate={onNavigate}
        />
        <AdminAuthGate
          t={t}
          user={user}
          isAuthorizedAdmin={isAuthorizedAdmin}
          authError={authError}
          onSignIn={handleSignIn}
          onSignOut={() => void signOut(auth)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--tl-bg)] text-[var(--tl-ink)]">
      <AdminHeader
        t={t}
        adminLang={adminLang}
        theme={theme}
        onSwitchLang={handleSwitchAdminLang}
        onToggleTheme={onToggleTheme}
        onNavigate={onNavigate}
        userEmail={user.email}
        onSignOut={() => void signOut(auth)}
        sticky
      />

      <main className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <section
          aria-label="Store metrics"
          className="grid grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[var(--tl-border)] rounded-2xl border hairline-gold bg-[var(--tl-surface)] sm:grid-cols-4"
        >
          <div className="p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiActiveRate}
            </p>
            <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {formatUzs(settings.usd_to_uzs, 'uz').replace(" so'm", '')}
              <span className="text-xs font-normal text-[var(--tl-ink-muted)]"> / $1</span>
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiCatalogSource}
            </p>
            <p className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--tl-ink)]">
              {products.length} {t.kpiModels} ·{' '}
              <span
                className={
                  fromDatabase
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                }
              >
                {fromDatabase ? t.kpiLiveDb : t.kpiPreview}
              </span>
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiInStock}
            </p>
            <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--tl-ink)]">
              {stats.inStockCount}
              <span className="text-xs font-normal text-[var(--tl-ink-muted)]">
                {' '}
                / {products.length}
              </span>
            </p>
          </div>
          <div className="p-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--tl-ink-muted)]">
              {t.kpiFeatured}
            </p>
            <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
              {stats.featuredCount}
            </p>
          </div>
        </section>

        <AdminSettingsCard
          t={t}
          settings={settings}
          rateInput={rateInput}
          onRateInputChange={setRateInput}
          onRefreshStore={onRefreshStore}
        />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b hairline-gold">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="flex items-center gap-7 overflow-x-auto"
          >
            {(
              [
                { id: 'inventory', label: `${t.tabInventory} (${products.length})` },
                { id: 'analytics', label: t.tabAnalytics },
                {
                  id: 'leads',
                  label: leads.length > 0 ? `${t.tabLeads} (${leads.length})` : t.tabLeads,
                },
                { id: 'database', label: t.tabDatabase },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`border-b-2 pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--tl-gold)] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                      : 'border-transparent text-[var(--tl-ink-muted)] hover:text-[var(--tl-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === 'inventory' && (
            <div className="mb-2.5 flex items-center gap-2.5">
              {!fromDatabase && (
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] px-3.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] transition-colors hover:border-[var(--tl-gold)] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                >
                  <Database
                    className="h-3.5 w-3.5 text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]"
                    aria-hidden="true"
                  />
                  <span>{seeding ? t.seeding : t.seedToDb}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenNewProduct}
                className="gold-gradient inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-bold text-white dark:text-[#09090B] shadow-md shadow-[#C8A055]/15 transition-opacity whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.addProduct}</span>
              </button>
            </div>
          )}
        </div>

        {notice && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="hover:text-[var(--tl-ink)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">{errorBanner.summary}</p>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="hover:text-[var(--tl-ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {errorBanner.details && (
              <details className="mt-1.5">
                <summary className="cursor-pointer text-[11px] underline">{t.debugDetails}</summary>
                <pre className="mt-1 overflow-x-auto font-mono text-[11px] whitespace-pre-wrap break-all">
                  {errorBanner.details}
                </pre>
              </details>
            )}
          </div>
        )}

        {tab === 'inventory' && (
          <AdminInventoryPanel
            t={t}
            adminLang={adminLang}
            theme={theme}
            products={products}
            fromDatabase={fromDatabase}
            usdToUzs={settings.usd_to_uzs}
            activeRate={activeRate}
            seeding={seeding}
            showForm={showForm}
            editingProduct={editingProduct}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            onSeed={handleSeed}
            onEditProduct={handleOpenEditProduct}
            onCloseForm={handleCloseForm}
            onRefreshStore={onRefreshStore}
            onNotice={setNotice}
            onError={setErrorBanner}
            onClearAlerts={clearAlerts}
            onDeletedProduct={(id) => {
              if (editingProduct?.id === id) {
                handleCloseForm();
              }
            }}
          />
        )}

        {tab === 'analytics' && (
          <AdminAnalyticsPanel
            products={products}
            events={analyticsEvents}
            leads={leads}
            loading={analyticsLoading || leadsLoading}
            error={analyticsErr || leadsErr}
            adminLang={adminLang}
            onRefresh={() => {
              void loadAnalyticsEvents();
              void loadLeadsList();
            }}
          />
        )}

        {tab === 'leads' && (
          <AdminLeadsPanel
            t={t}
            leads={leads}
            loading={leadsLoading}
            error={leadsErr}
            onRefresh={() => void loadLeadsList()}
            onUpdateStatus={handleLeadStatus}
            onDeleteLead={handleDeleteLead}
          />
        )}

        {tab === 'database' && (
          <AdminDiagnosticsPanel
            t={t}
            diagnostics={diagnostics}
            loading={diagLoading}
            seeding={seeding}
            onSeed={handleSeed}
            onRunDiagnostics={() => {
              void onRefreshStore();
              void runDiagnostics();
            }}
          />
        )}
      </main>
    </div>
  );
}
