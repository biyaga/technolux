import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { CartDrawer, type OrderConfirmation } from './components/CartDrawer';

const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);
import { CategoryStrip } from './components/CategoryStrip';
import { DeliveryPolicyModal } from './components/DeliveryPolicyModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { GeoSeoSection } from './components/GeoSeoSection';
import { Header } from './components/Header';
import { LegalDisclaimerModal } from './components/LegalDisclaimerModal';
import { ProductCard } from './components/ProductCard';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { PromoBanners } from './components/PromoBanners';
import { RepairSection } from './components/RepairSection';
import { SeoHeadSync } from './components/SeoHeadSync';
import { TrustStrip } from './components/TrustStrip';
import {
  buildSessionDedupeKey,
  formatDayKey,
  getOrCreateVisitorId,
  hasTrackedInSession,
  isOwnerDevice,
  markDeviceAsOwner,
  markTrackedInSession,
  STOREFRONT_PRODUCT_ID,
  STOREFRONT_PRODUCT_NAME,
} from './lib/analytics';
import {
  addItemToCart,
  loadPersistedCart,
  removeCartItem,
  savePersistedCart,
  updateCartItemQty,
  type CartItem,
} from './lib/cart';
import { HERO_IMAGE_DARK_URL, HERO_IMAGE_LIGHT_URL } from './lib/catalogSeed';
import { getSegmentLabel, matchesCategoryFilter } from './lib/categories';
import {
  DEFAULT_FILTERS,
  filterProducts,
  parseCatalogFilters,
  serializeCatalogFilters,
} from './lib/filters';
import { auth, isAllowedAdminEmail } from './lib/firebase';
import { getCopy } from './lib/i18n';
import { applyExchangeRate, formatUzs } from './lib/pricing';
import { getAlternateLangPath, parseRoute } from './lib/seo';
import {
  DEFAULT_SETTINGS,
  fetchProducts,
  fetchStoreSettings,
  recordAnalyticsEvent,
} from './lib/storeRepo';
import { buildTelegramDeepLink } from './lib/telegram';
import { useTheme } from './lib/theme';
import { captureAttribution } from './lib/utm';
import type {
  AnalyticsEventType,
  CatalogFilters,
  Lang,
  Product,
  ProductWithUzs,
  StoreSettings,
} from './types/store';

function StorefrontApp() {
  const { theme, toggleTheme } = useTheme();
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/kaa/'
  );
  const [filters, setFilters] = useState<CatalogFilters>(() =>
    typeof window !== 'undefined'
      ? parseCatalogFilters(window.location.search)
      : DEFAULT_FILTERS
  );
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [fromDatabase, setFromDatabase] = useState(false);
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [currency, setCurrency] = useState<'UZS' | 'USD'>('UZS');
  const [showAllDirectory, setShowAllDirectory] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => loadPersistedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<OrderConfirmation | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductWithUzs | null>(null);
  const [deliveryModalOpen, setDeliveryModalOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const route = useMemo(() => parseRoute(pathname), [pathname]);
  const lang: Lang = route.lang;
  const t = getCopy(lang);

  const activeHeroImage = theme === 'dark' ? HERO_IMAGE_DARK_URL : HERO_IMAGE_LIGHT_URL;

  useEffect(() => {
    setHeroImgError(false);
  }, [theme]);

  const isAdminUser = Boolean(user?.emailVerified && isAllowedAdminEmail(user?.email));

  useEffect(() => {
    if (isAdminUser) {
      markDeviceAsOwner();
    }
  }, [isAdminUser]);

  const trackStorefrontAnalytics = useCallback(
    async (
      eventType: AnalyticsEventType,
      productId: string,
      productName: string,
      activeLang: Lang
    ) => {
      if (isOwnerDevice() || isAdminUser || isAllowedAdminEmail(auth.currentUser?.email)) {
        return;
      }

      const dayKey = formatDayKey();
      const dedupeKey = buildSessionDedupeKey(eventType, productId, dayKey);
      if (hasTrackedInSession(dedupeKey)) return;

      try {
        await recordAnalyticsEvent({
          event_type: eventType,
          product_id: productId,
          product_name: productName,
          visitor_id: getOrCreateVisitorId(),
          day_key: dayKey,
          lang: activeLang,
        });
        markTrackedInSession(dedupeKey);
      } catch {
        // Storefront analytics must fail silently without disrupting shopping UX
      }
    },
    [isAdminUser]
  );

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    if (route.view === 'admin' || !authReady || isAdminUser || isOwnerDevice()) return;
    void trackStorefrontAnalytics(
      'storefront_visit',
      STOREFRONT_PRODUCT_ID,
      STOREFRONT_PRODUCT_NAME,
      lang
    );
  }, [route.view, authReady, isAdminUser, lang, trackStorefrontAnalytics]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      if (isAllowedAdminEmail(nextUser?.email)) {
        markDeviceAsOwner();
      }
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setPathname(window.location.pathname);
      setFilters(parseCatalogFilters(window.location.search));
      captureAttribution();
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    savePersistedCart(cart);
  }, [cart]);

  useEffect(() => {
    if (loading || products.length === 0) return;
    const validIds = new Set(products.map((p) => p.id));
    setCart((prev) => {
      const next = prev.filter((item) => validIds.has(item.productId));
      return next.length === prev.length ? prev : next;
    });
  }, [loading, products]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const refreshStore = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, productsRes, publicCfg] = await Promise.all([
        fetchStoreSettings(),
        fetchProducts(),
        fetch('/api/config/public')
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);

      const mergedSettings: StoreSettings = settingsRes.exists
        ? settingsRes.settings
        : {
            ...settingsRes.settings,
            telegram_username:
              publicCfg?.storeUsername || settingsRes.settings.telegram_username,
          };

      setSettings(mergedSettings);
      setProducts(productsRes.products);
      setFromDatabase(productsRes.fromDatabase);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const navigate = useCallback((nextPath: string, resetFilters = false) => {
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
    if (resetFilters || nextPath.startsWith('/admin')) {
      setFilters(DEFAULT_FILTERS);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSwitchLang = useCallback(
    (nextLang: Lang) => {
      const targetPath = getAlternateLangPath(pathname, nextLang);
      const queryStr = serializeCatalogFilters(filters, window.location.search);
      window.history.pushState({}, '', `${targetPath}${queryStr}`);
      setPathname(targetPath);
    },
    [pathname, filters]
  );

  const handleFilterChange = useCallback(
    (next: CatalogFilters) => {
      setFilters(next);
      const queryStr = serializeCatalogFilters(next, window.location.search);
      window.history.replaceState({}, '', `${pathname}${queryStr}`);
    },
    [pathname]
  );

  const pricedProducts = useMemo(
    () => applyExchangeRate(products, settings.usd_to_uzs),
    [products, settings.usd_to_uzs]
  );

  const forcedCategory = route.view === 'geo' ? route.geoConfig?.category : undefined;

  const baseForFacets = useMemo(
    () =>
      forcedCategory
        ? pricedProducts.filter((p) => matchesCategoryFilter(p.category, forcedCategory))
        : pricedProducts,
    [pricedProducts, forcedCategory]
  );

  const allProductCategories = useMemo(
    () => pricedProducts.map((p) => p.category),
    [pricedProducts]
  );

  const availableSegmentsForCategory = useMemo(() => {
    const activeCat = forcedCategory || filters.category;
    if (!activeCat) return [];
    const seen = new Map<string, string>();
    for (const p of pricedProducts) {
      if (!matchesCategoryFilter(p.category, activeCat)) continue;
      const rawSeg = p.segment.trim();
      if (!rawSeg) continue;
      const key = rawSeg.toLowerCase();
      if (key === 'standard') continue;
      if (!seen.has(key)) {
        seen.set(key, getSegmentLabel(rawSeg, lang));
      }
    }
    return Array.from(seen.entries()).map(([id, label]) => ({ id, label }));
  }, [pricedProducts, forcedCategory, filters.category, lang]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    baseForFacets.forEach((p) => set.add(p.brand));
    return Array.from(set).sort();
  }, [baseForFacets]);

  const filteredProducts = useMemo(
    () => filterProducts(pricedProducts, filters, forcedCategory),
    [pricedProducts, filters, forcedCategory]
  );

  const cartCount = useMemo(() => {
    if (products.length === 0) {
      return cart.reduce((sum, item) => sum + item.qty, 0);
    }
    const validIds = new Set(products.map((p) => p.id));
    return cart.reduce((sum, item) => (validIds.has(item.productId) ? sum + item.qty : sum), 0);
  }, [cart, products]);

  const handleAddToCart = useCallback(
    (product: ProductWithUzs) => {
      setCart((prev) => addItemToCart(prev, product.id));
      showToast(`${product.name} — ${t.lux.addedToast}`);
    },
    [showToast, t.lux.addedToast]
  );

  const handleOpenQuickView = useCallback(
    (product: ProductWithUzs) => {
      setQuickViewProduct(product);
      void trackStorefrontAnalytics('product_view', product.id, product.name, lang);
    },
    [lang, trackStorefrontAnalytics]
  );

  const generalSubjectMap: Record<Lang, string> = {
    kaa: 'Noutbuk yamasa oyın PC',
    'kaa-cyrl': 'Ноутбук ямаса ойын PC',
    ru: 'Ноутбук или игровой ПК',
    uz: "Noutbuk yoki o'yin PK",
  };
  const regionLabelMap: Record<Lang, string> = {
    kaa: 'Qaraqalpaqstan',
    'kaa-cyrl': 'Қарақалпақстан',
    ru: 'Каракалпакстан',
    uz: "Qoraqalpog'iston",
  };
  const isServiceGeoEmpty =
    Boolean(
      route.geoConfig &&
        (route.geoConfig.category === 'components' || route.geoConfig.category === 'consumables')
    ) && filteredProducts.length === 0;
  const serviceGeoCopyMap: Record<Lang, { servicesBtn: string; allCatalogBtn: string }> = {
    kaa: { servicesBtn: 'Xızmetlerdi kóriw', allCatalogBtn: 'Barlıq texnikanı kóriw' },
    'kaa-cyrl': { servicesBtn: 'Хызметлерди көриў', allCatalogBtn: 'Барлық техниканы көриў' },
    ru: { servicesBtn: 'Смотреть услуги', allCatalogBtn: 'Смотреть весь каталог' },
    uz: { servicesBtn: "Xizmatlarni ko'rish", allCatalogBtn: "Barcha texnikani ko'rish" },
  };
  const generalTelegramUrl = buildTelegramDeepLink(
    settings.telegram_username,
    route.geoConfig ? route.geoConfig.label : generalSubjectMap[lang],
    lang
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (route.view === 'admin') {
    return (
      <div className="min-h-screen overflow-x-clip bg-[var(--tl-bg)] text-[var(--tl-ink)]">
        <SeoHeadSync
          lang={lang}
          pathname={pathname}
          isAdmin
          showroomPhone={settings.showroom_phone}
        />
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[var(--tl-bg)] text-sm text-[var(--tl-ink-muted)]">
              Loading Admin Console...
            </div>
          }
        >
          <AdminPage
            user={user}
            authReady={authReady}
            settings={settings}
            products={products}
            fromDatabase={fromDatabase}
            theme={theme}
            onToggleTheme={toggleTheme}
            onRefreshStore={refreshStore}
            onNavigate={(path) => navigate(path, true)}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--tl-bg)] text-[var(--tl-ink)]">
      <SeoHeadSync
        lang={lang}
        pathname={pathname}
        geoConfig={route.geoConfig}
        showroomPhone={settings.showroom_phone}
      />

      <Header
        lang={lang}
        theme={theme}
        cartCount={cartCount}
        onNavigate={(path) => navigate(path, true)}
        onSwitchLang={handleSwitchLang}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onOpenDeliveryModal={() => setDeliveryModalOpen(true)}
      />

      <main>
        {/* Boutique White & Gold Split Editorial Hero */}
        <section
          id="about"
          className="scroll-mt-16 bg-[var(--tl-bg)]"
        >
          <div className="mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
            <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Left editorial column */}
              <div className="flex flex-col justify-center lg:col-span-5">
                <div className="mb-4 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                  <span className="h-px w-6 shrink-0 bg-[var(--tl-gold)]" aria-hidden="true" />
                  <span className="leading-relaxed">
                    {route.geoConfig
                      ? `${route.geoConfig.city}, ${regionLabelMap[lang]}`
                      : t.lux.heroEyebrow}
                  </span>
                </div>

                <h1 className="font-serif-display text-4xl font-semibold leading-[1.08] tracking-tight text-[var(--tl-ink)] sm:text-5xl xl:text-[54px]">
                  {route.geoConfig ? (
                    route.geoConfig.h1
                  ) : (
                    <>
                      <span>{t.lux.heroLine1}</span>
                      <br />
                      <span className="text-[0.9em] font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                        {t.lux.heroLine2}
                      </span>
                    </>
                  )}
                </h1>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--tl-ink-secondary)] sm:text-base">
                  {route.geoConfig ? route.geoConfig.subtitle : t.lux.heroTagline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('catalog')}
                    className="gold-gradient inline-flex items-center gap-2 rounded-lg px-7 py-3 text-sm font-semibold shadow-sm transition-opacity cursor-pointer"
                  >
                    <span>{t.lux.heroCtaShop}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href={generalTelegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] px-6 py-3 text-sm font-semibold text-[var(--tl-ink)] transition-colors hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-gold-text)] dark:hover:text-[var(--tl-gold)]"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[var(--tl-gold)]"
                      aria-hidden="true"
                    />
                    <span>{t.hero.secondaryCta}</span>
                  </a>
                </div>

                {/* Quiet inline proof metrics */}
                <dl className="mt-9 flex max-w-lg flex-wrap items-start gap-x-7 gap-y-4 border-t border-[var(--tl-border)] pt-5 sm:gap-x-8">
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--tl-ink-muted)] whitespace-nowrap">
                      {t.hero.rateLabel}
                    </dt>
                    <dd className="mt-1.5 font-mono text-sm font-semibold leading-none text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] tabular-nums whitespace-nowrap">
                      {formatUzs(settings.usd_to_uzs, lang).replace(/\s+(swm|сўм|сум|so'm)$/, '')}
                      <span className="font-normal text-[var(--tl-ink-muted)]">/$</span>
                    </dd>
                  </div>
                  <div
                    className="hidden h-7 w-px self-center bg-[var(--tl-border)] sm:block"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--tl-ink-muted)] whitespace-nowrap">
                      {t.hero.deliveryLabel}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold leading-none text-[var(--tl-ink)] whitespace-nowrap">
                      {t.hero.deliveryValue}
                    </dd>
                  </div>
                  <div
                    className="hidden h-7 w-px self-center bg-[var(--tl-border)] sm:block"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--tl-ink-muted)] whitespace-nowrap">
                      {t.hero.warrantyLabel}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold leading-none text-[var(--tl-ink)] whitespace-nowrap">
                      {t.hero.warrantyValue}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right architectural studio showcase image */}
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--tl-border-subtle)] bg-[var(--tl-media-bg)] lg:aspect-auto lg:h-full lg:min-h-[420px] xl:min-h-[460px] tl-hero-shadow">
                  {!heroImgError ? (
                    <img
                      key={activeHeroImage}
                      src={activeHeroImage}
                      alt="TechnoLux Nukus flagship hardware showcase"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover object-center transition-opacity duration-300"
                    />
                  ) : (
                    <div className="flex h-full min-h-[240px] w-full items-center justify-center bg-[var(--tl-bg-warm)] text-sm font-medium text-[var(--tl-ink-muted)]">
                      TechnoLux Nukus
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Strip RIGHT UNDER the Hero (warm ivory editorial band) */}
        <TrustStrip lang={lang} />

        {/* Catalog Grid Section */}
        <section
          id="catalog"
          className="scroll-mt-16 mx-auto max-w-[1280px] 2xl:max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          {!forcedCategory && (
            <CategoryStrip
              lang={lang}
              activeCategory={filters.category}
              showAllDirectory={showAllDirectory}
              onSelectCategory={(cat) =>
                handleFilterChange({ ...filters, category: cat, segment: '' })
              }
              onToggleDirectory={() => setShowAllDirectory((prev) => !prev)}
            />
          )}

          <div className="mb-6">
            <div className="flex items-center gap-4">
              <h2 className="font-serif-display text-2xl font-semibold text-[var(--tl-ink)] sm:text-3xl">
                {route.geoConfig ? route.geoConfig.label : t.catalog.title}
              </h2>
              <div
                aria-hidden="true"
                className="hidden h-px w-24 bg-gradient-to-r from-[var(--tl-gold)] to-transparent opacity-60 sm:block"
              />
            </div>
            <p className="mt-1.5 text-sm text-[var(--tl-ink-muted)]">{t.catalog.subtitle}</p>
          </div>

          <FilterBar
            lang={lang}
            filters={filters}
            currency={currency}
            availableBrands={availableBrands}
            allProductCategories={allProductCategories}
            availableSegmentsForCategory={availableSegmentsForCategory}
            resultCount={filteredProducts.length}
            lockedCategory={forcedCategory}
            showDirectory={showAllDirectory}
            onToggleCurrency={() => setCurrency((c) => (c === 'UZS' ? 'USD' : 'UZS'))}
            onChange={handleFilterChange}
          />

          {loading && products.length === 0 ? (
            <div
              aria-busy="true"
              aria-label={t.catalog.loading}
              className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            >
              {[0, 1, 2].map((key) => (
                <div
                  key={key}
                  className="overflow-hidden rounded-2xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)]"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-[var(--tl-bg-warm)]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-28 animate-pulse rounded bg-[var(--tl-bg-warm)]" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-[var(--tl-bg-warm)]" />
                    <div className="grid grid-cols-2 gap-3 border-t border-[var(--tl-border-subtle)] pt-3.5">
                      <div className="h-7 animate-pulse rounded bg-[var(--tl-bg-warm)]" />
                      <div className="h-7 animate-pulse rounded bg-[var(--tl-bg-warm)]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed hairline-gold bg-[var(--tl-bg-warm)] px-6 py-14 text-center">
              <p className="text-base font-semibold text-[var(--tl-ink)]">
                {isServiceGeoEmpty && route.geoConfig ? route.geoConfig.label : t.catalog.emptyTitle}
              </p>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-[var(--tl-ink-muted)]">
                {isServiceGeoEmpty && route.geoConfig
                  ? route.geoConfig.deliverySummary
                  : t.catalog.emptySubtitle}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {isServiceGeoEmpty ? (
                  <>
                    <a
                      href={generalTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gold-gradient inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.hero.secondaryCta}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => scrollToSection('services')}
                      className="rounded-lg border hairline-gold bg-[var(--tl-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:border-[var(--tl-border-strong)] cursor-pointer"
                    >
                      {serviceGeoCopyMap[lang].servicesBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/${lang}/`, true)}
                      className="rounded-lg border hairline-gold bg-[var(--tl-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--tl-ink-secondary)] hover:border-[var(--tl-border-strong)] hover:text-[var(--tl-ink)] cursor-pointer"
                    >
                      {serviceGeoCopyMap[lang].allCatalogBtn}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleFilterChange({ ...DEFAULT_FILTERS })}
                      className="gold-gradient rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      {t.catalog.clearFilters}
                    </button>
                    <a
                      href={generalTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border hairline-gold bg-[var(--tl-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:border-[var(--tl-border-strong)]"
                    >
                      {t.hero.secondaryCta}
                    </a>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div
              data-testid="catalog-grid"
              className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  theme={theme}
                  currency={currency}
                  telegramUsername={settings.telegram_username}
                  onAddToCart={handleAddToCart}
                  onQuickView={handleOpenQuickView}
                />
              ))}
            </div>
          )}
        </section>

        {/* Dual Split Editorial Promo Banners */}
        <PromoBanners
          lang={lang}
          telegramUrl={generalTelegramUrl}
          onOpenDeliveryModal={() => setDeliveryModalOpen(true)}
        />

        {/* Technical Services & Delivery Overview */}
        <RepairSection lang={lang} />

        {/* Programmatic Geo-SEO Delivery & FAQ Section */}
        <GeoSeoSection
          lang={lang}
          activeGeo={route.geoConfig}
          onNavigate={(path) => navigate(path, true)}
        />
      </main>

      <Footer
        lang={lang}
        settings={settings}
        onNavigate={(path) => navigate(path, true)}
        onOpenLegal={() => setLegalOpen(true)}
      />

      {/* Compact circular Telegram button */}
      <a
        href={generalTelegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on Telegram"
        title="Telegram"
        className="gold-gradient fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-transform duration-150 hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
      </a>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 rounded-xl border hairline-gold bg-[var(--tl-surface)] px-4 py-2.5 text-xs font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      <ProductQuickViewModal
        product={quickViewProduct}
        lang={lang}
        theme={theme}
        currency={currency}
        telegramUsername={settings.telegram_username}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        lang={lang}
        theme={theme}
        currency={currency}
        telegramUsername={settings.telegram_username}
        cart={cart}
        products={pricedProducts}
        orderSuccess={orderSuccess}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(productId, delta) =>
          setCart((prev) => updateCartItemQty(prev, productId, delta))
        }
        onRemoveItem={(productId) => setCart((prev) => removeCartItem(prev, productId))}
        onOrderSubmitted={(confirmation) => {
          setCart([]);
          setCartOpen(false);
          setOrderSuccess(confirmation);
        }}
        onCloseOrderSuccess={() => setOrderSuccess(null)}
      />

      <DeliveryPolicyModal
        open={deliveryModalOpen}
        lang={lang}
        onClose={() => setDeliveryModalOpen(false)}
      />

      <LegalDisclaimerModal
        open={legalOpen}
        lang={lang}
        onClose={() => setLegalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
