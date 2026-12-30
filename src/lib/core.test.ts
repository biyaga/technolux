import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyExchangeRate,
  computeMonthlyInstallmentUzs,
  computeUzsPrice,
  DELIVERY_MIN_ORDER_UZS,
  formatUsd,
  formatUzs,
  qualifiesForDelivery,
  remainingForDeliveryUzs,
} from './pricing';
import { extractAttributionFromSearch, hasAttribution, mergeAttribution } from './utm';
import {
  countActiveFilters,
  DEFAULT_FILTERS,
  filterProducts,
  parseCatalogFilters,
  serializeCatalogFilters,
} from './filters';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildStoreJsonLd,
  buildWebSiteJsonLd,
  getAlternateLangPath,
  getLocalizedGeoLinks,
  parseRoute,
  STORE_DEFAULT_FAQS,
} from './seo';
import {
  buildTelegramCartDeepLink,
  buildTelegramDeepLink,
  escapeHtml,
  formatTelegramLeadHtml,
  normalizeTelegramChatId,
} from './telegram';
import { SEED_PRODUCTS } from './catalogSeed';
import { matchesCategoryFilter } from './categories';

test('computeUzsPrice mirrors SQL ROUND(base_price_usd * usd_to_uzs, -3)', () => {
  assert.equal(computeUzsPrice(1000, 12900), 12900000);
  assert.equal(computeUzsPrice(1234, 12875), 15888000);
  assert.equal(computeUzsPrice(295, 12900), 3806000);
  assert.equal(computeUzsPrice(0, 12900), 0);
});

test('computeMonthlyInstallmentUzs rounds cleanly to nearest 1,000 UZS', () => {
  assert.equal(computeMonthlyInstallmentUzs(12000000, 12), 1000000);
  assert.equal(computeMonthlyInstallmentUzs(15480000, 12), 1290000);
  assert.equal(computeMonthlyInstallmentUzs(10000000, 0), 0);
});

test('formatUzs and formatUsd produce crisp grouped display strings', () => {
  assert.equal(formatUzs(15480000), '15 480 000 swm');
  assert.equal(formatUsd(1850), '$1,850');
});

test('UTM attribution extracts and merges parameters safely', () => {
  const incoming = extractAttributionFromSearch(
    '?utm_source=google&utm_campaign=nukus_laptops&utm_term=asus+rog&gclid=Cj0KCQjw123'
  );
  assert.equal(incoming.utm_source, 'google');
  assert.equal(incoming.utm_campaign, 'nukus_laptops');
  assert.equal(incoming.utm_term, 'asus rog');
  assert.equal(incoming.gclid, 'Cj0KCQjw123');
  assert.equal(hasAttribution(incoming), true);

  const merged = mergeAttribution(incoming, extractAttributionFromSearch('?utm_term=macbook'));
  assert.equal(merged.utm_source, 'google');
  assert.equal(merged.utm_term, 'macbook');
});

test('URL search param filter parsing preserves UTM params and filters catalog accurately', () => {
  const parsed = parseCatalogFilters('?brand=asus&ram=32gb&stock=1&sort=price-desc');
  assert.equal(parsed.brand, 'asus');
  assert.equal(parsed.ram, '32gb');
  assert.equal(parsed.inStockOnly, true);
  assert.equal(parsed.sort, 'price-desc');
  assert.equal(countActiveFilters(parsed), 3);

  const serialized = serializeCatalogFilters(parsed, '?utm_source=google&gclid=abc');
  assert.match(serialized, /utm_source=google/);
  assert.match(serialized, /gclid=abc/);
  assert.match(serialized, /brand=asus/);
  assert.match(serialized, /ram=32gb/);
  assert.match(serialized, /stock=1/);

  const priced = applyExchangeRate(SEED_PRODUCTS, 12900);
  const asus32 = filterProducts(priced, { ...DEFAULT_FILTERS, brand: 'asus', ram: '32gb' });
  assert.equal(asus32.length, 1);
  assert.equal(asus32[0].id, 'asus-rog-zephyrus-g16');
});

test('Geo-SEO route parsing handles kaa, ru, and alternate slugs', () => {
  const kaaGeo = parseRoute('/kaa/kompyuter-nukus/');
  assert.equal(kaaGeo.view, 'geo');
  assert.equal(kaaGeo.lang, 'kaa');
  assert.equal(kaaGeo.geoConfig?.category, 'gaming-pc');

  const ruGeo = parseRoute('/ru/noutbuki-nukus');
  assert.equal(ruGeo.view, 'geo');
  assert.equal(ruGeo.lang, 'ru');
  assert.equal(ruGeo.geoConfig?.category, 'laptop');

  assert.equal(getAlternateLangPath('/kaa/kompyuter-nukus/', 'ru'), '/ru/kompyutery-nukus/');
  assert.equal(getAlternateLangPath('/ru/noutbuki-nukus', 'kaa'), '/kaa/noutbuk-nukus/');
  assert.equal(parseRoute('/admin').view, 'admin');

  const uzRepair = parseRoute('/uz/kompyuter-onlaw-nukus/');
  assert.equal(uzRepair.view, 'geo');
  assert.equal(uzRepair.lang, 'uz');
  assert.equal(uzRepair.geoConfig?.lang, 'uz');
  assert.equal(uzRepair.geoConfig?.category, 'components');
  assert.equal(getAlternateLangPath('/uz/toner-fotobaraban-nukus/', 'ru'), '/ru/rashodnye-materialy-nukus/');
  assert.equal(getLocalizedGeoLinks('uz').length, 7);
  assert.equal(matchesCategoryFilter('mfo', 'printers'), true);
  assert.equal(matchesCategoryFilter('printers', 'printers'), true);
  assert.equal(matchesCategoryFilter('laptop', 'printers'), false);

  for (const l of ['kaa', 'kaa-cyrl', 'ru', 'uz'] as const) {
    const faqs = STORE_DEFAULT_FAQS[l];
    assert.ok(faqs.length >= 7, `Expected at least 7 FAQs for ${l}`);
    const combined = faqs.map((f) => `${f.question} ${f.answer}`.toLowerCase()).join(' ');
    assert.match(combined, /toner|тонер/);
    assert.match(combined, /fotobaraban|фотобарабан/);
    assert.match(combined, /ońlaw|оңлаў|ремонт|ta'mirlash/);
  }

  const storeLd = buildStoreJsonLd('ru', '+998 90 000 00 00');
  assert.equal(storeLd['@type'], 'ElectronicsStore');
  assert.ok(storeLd.knowsAbout.length >= 8);

  const webSiteLd = buildWebSiteJsonLd('uz', 'https://technolux.uz');
  assert.equal(webSiteLd['@type'], 'WebSite');
  assert.equal(webSiteLd.url, 'https://technolux.uz/uz/');

  const breadcrumbLd = buildBreadcrumbJsonLd('uz', uzRepair.geoConfig!, 'https://technolux.uz');
  assert.equal(breadcrumbLd['@type'], 'BreadcrumbList');
  assert.equal(breadcrumbLd.itemListElement.length, 2);

  const faqLd = buildFaqJsonLd(STORE_DEFAULT_FAQS.kaa);
  assert.equal(faqLd['@type'], 'FAQPage');
  assert.equal(faqLd.mainEntity.length, STORE_DEFAULT_FAQS.kaa.length);
});

test('Telegram helpers escape untrusted HTML and build valid deep links', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const html = formatTelegramLeadHtml({
    productName: 'ASUS <ROG>',
    customerName: 'Azamat & Co',
    phone: '+998 90 123 45 67',
    telegramHandle: '@azamat',
    lang: 'kaa',
    estimatedUzsFormatted: "23 865 000 so'm",
    basePriceUsd: 1850,
    pageUrl: 'https://technolux.uz/kaa/noutbuk-nukus/',
    utm_source: 'google',
    utm_campaign: 'nukus',
    utm_term: 'gaming laptop',
    gclid: 'TESTGCLID',
  });
  assert.match(html, /Klient bar\. Admin Panelge kir!/);
  assert.match(html, /ASUS &lt;ROG&gt;/);
  assert.match(html, /Azamat &amp; Co/);
  assert.match(html, /src=google/);

  const deepLink = buildTelegramDeepLink('@technolux_admin', 'MacBook Air 15', 'ru', "17 028 000 so'm");
  assert.match(deepLink, /^https:\/\/t\.me\/technolux_admin\?text=/);
  const kaaLink = buildTelegramDeepLink('', 'MacBook Air 15', 'kaa');
  assert.match(kaaLink, /^https:\/\/t\.me\/technolux_admin\?text=/);
  assert.doesNotMatch(decodeURIComponent(kaaLink.split('?text=')[1]), /Bar-joql/);
  assert.equal(normalizeTelegramChatId('technolux_chat'), '@technolux_chat');
  assert.equal(normalizeTelegramChatId('@technolux_chat'), '@technolux_chat');
  assert.equal(normalizeTelegramChatId('-1001234567890'), '-1001234567890');
  assert.equal(normalizeTelegramChatId('  '), '');

  const cartLink = buildTelegramCartDeepLink({
    storeUsername: '@technolux_admin',
    items: [{ name: 'ASUS ROG', qty: 1, priceFormatted: "25 671 000 so'm" }],
    totalFormatted: "25 671 000 so'm ($1,990)",
    lang: 'kaa',
    customerName: 'Azizbek',
    phone: '+998 90 123 45 67',
    telegramHandle: '@azizbek_tg',
  });
  assert.match(cartLink, /^https:\/\/t\.me\/technolux_admin\?text=/);
  const decoded = decodeURIComponent(cartLink.split('?text=')[1]);
  assert.match(decoded, /ASUS ROG/);
  assert.match(decoded, /@azizbek_tg/);
});

test('14-category catalog registry supports exact labels, legacy Geo-SEO matching, and localized search', async () => {
  const {
    CATALOG_CATEGORIES,
    CATEGORY_GROUPS,
    getCategoryLabel,
    getCategorySegments,
    getDefaultSegmentForCategory,
    getSegmentLabel,
    matchesCategoryFilter,
  } = await import('./categories');
  assert.equal(CATALOG_CATEGORIES.length, 14);
  assert.equal(
    CATEGORY_GROUPS.reduce((sum, g) => sum + g.categoryIds.length, 0),
    14
  );
  assert.equal(getCategoryLabel('monitors', 'kaa'), 'LED/IPS/OLED MONITORLARÍ');
  assert.equal(getCategoryLabel('laptop', 'kaa'), 'NOUTBUKLAR');
  assert.equal(
    getCategoryLabel('security-cameras', 'kaa'),
    'VIDEOREGISTRATORLAR (DVR,NVR), IP VIDEOKAMERALAR'
  );
  assert.equal(getDefaultSegmentForCategory('printers'), 'printer-laser-mono');
  assert.equal(getSegmentLabel('printer-laser-mono', 'kaa'), 'Lazer (qara-aq)');
  assert.ok(getCategorySegments('laptop').some((s) => s.id === 'workstation'));
  assert.equal(matchesCategoryFilter('desktop-pc', 'gaming-pc'), true);
  assert.equal(matchesCategoryFilter('gaming-pc', 'desktop-pc'), true);
  assert.equal(matchesCategoryFilter('laptop', 'printers'), false);

  const sampleProducts = applyExchangeRate(
    [
      {
        ...SEED_PRODUCTS[0],
        id: 'printer-1',
        name: 'HP LaserJet Pro',
        brand: 'HP',
        category: 'printers',
        segment: 'printer-laser-mono',
        specs: { cpu: 'Laser', ram: '22 ppm', ram_gb: 0, gpu: 'Print', ssd: 'USB', display: 'A4' },
      },
      {
        ...SEED_PRODUCTS[0],
        id: 'pc-1',
        name: 'Acer Desktop Tower',
        brand: 'Acer',
        category: 'desktop-pc',
      },
    ],
    12900
  );

  assert.equal(filterProducts(sampleProducts, { ...DEFAULT_FILTERS, category: 'printers' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { ...DEFAULT_FILTERS, q: 'PRINTERLER' }).length, 1);
  assert.equal(filterProducts(sampleProducts, { ...DEFAULT_FILTERS, q: 'Lazer' }).length, 1);
  assert.equal(filterProducts(sampleProducts, DEFAULT_FILTERS, 'gaming-pc')[0].id, 'pc-1');
});

test('Free-text categories and segments adapt specs, extract custom groups, and filter case-insensitively', async () => {
  const {
    extractCustomCategories,
    getCategoryLabel,
    getCategorySpecMeta,
    getSegmentLabel,
    getSegmentPlaceholderForCategory,
    matchesCategoryFilter,
  } = await import('./categories');
  const { getDarkStudioFallback } = await import('./catalogSeed');

  // Keyword-matched free-text categories adapt to matching hardware specs
  const laptopSpecMeta = getCategorySpecMeta('Gaming Noutbuklar');
  assert.equal(laptopSpecMeta.cpu.label, 'CPU');
  assert.match(getSegmentPlaceholderForCategory('Gaming Noutbuklar', 'kaa'), /Ultrabuk|Oyın/);

  const monitorSpecMeta = getCategorySpecMeta('4K LED Monitors');
  assert.equal(monitorSpecMeta.cpu.label, 'Panel / Matrix');
  assert.equal(getDarkStudioFallback('4K LED Monitors'), '/src/assets/images/texnolux_monitor_kit_dark.jpg');

  // Brand-new custom categories adapt to universal specs and tailored segment hints
  const watchSpecMeta = getCategorySpecMeta('Smart Watches');
  assert.equal(watchSpecMeta.cpu.label, 'Series / Model');
  assert.equal(watchSpecMeta.ram.label, 'Key Spec / Capacity');
  assert.match(getSegmentPlaceholderForCategory('Smart Watches', 'kaa'), /AMOLED/);

  assert.equal(getCategoryLabel('Smart Watches', 'kaa'), 'Smart Watches');
  assert.equal(getSegmentLabel('Sport Edition', 'ru'), 'Sport Edition');
  assert.equal(getSegmentLabel('standard', 'kaa'), 'Standart');

  // Case-insensitive matching across custom categories and custom segments
  assert.equal(matchesCategoryFilter('Smart Watches', 'smart watches'), true);
  assert.equal(matchesCategoryFilter('Smart Watches', 'printers'), false);

  const customList = extractCustomCategories([
    'laptop',
    'Smart Watches',
    'smart watches',
    'Gaming Chairs',
    'monitors',
  ]);
  assert.equal(customList.length, 2);
  assert.equal(customList[0].label, 'Gaming Chairs');
  assert.equal(customList[0].count, 1);
  assert.equal(customList[1].label, 'Smart Watches');
  assert.equal(customList[1].count, 2);

  const customPriced = applyExchangeRate(
    [
      {
        ...SEED_PRODUCTS[0],
        id: 'watch-1',
        name: 'Apple Watch Ultra 2',
        brand: 'Apple',
        category: 'Smart Watches',
        segment: 'Sport Edition',
        specs: {
          cpu: 'S9 SiP',
          ram: '49mm Titanium',
          ram_gb: 0,
          gpu: 'GPS + Cellular',
          ssd: 'Titanium Loop',
          display: 'OLED 3000 nits',
        },
      },
      {
        ...SEED_PRODUCTS[0],
        id: 'chair-1',
        name: 'AndaSeat Kaiser 3',
        brand: 'AndaSeat',
        category: 'Gaming Chairs',
        segment: 'Ergonomic Pro',
        specs: {
          cpu: 'Kaiser 3 XL',
          ram: 'Up to 180 kg',
          ram_gb: 0,
          gpu: '4D Magnetic Armrests',
          ssd: 'Linen Fabric',
          display: 'Box · Official Warranty',
        },
      },
    ],
    12900
  );

  const parsedWatchFilters = parseCatalogFilters('?category=Smart+Watches&segment=Sport+Edition');
  const watchResults = filterProducts(customPriced, parsedWatchFilters);
  assert.equal(watchResults.length, 1);
  assert.equal(watchResults[0].id, 'watch-1');

  const chairSearchResults = filterProducts(customPriced, { ...DEFAULT_FILTERS, q: 'Ergonomic' });
  assert.equal(chairSearchResults.length, 1);
  assert.equal(chairSearchResults[0].id, 'chair-1');
});

test('isBlankSpecValue hides 0 GB placeholders while keeping real specs visible', async () => {
  const { isBlankSpecValue } = await import('./categories');
  assert.equal(isBlankSpecValue(''), true);
  assert.equal(isBlankSpecValue('-'), true);
  assert.equal(isBlankSpecValue('0 GB'), true);
  assert.equal(isBlankSpecValue('0GB'), true);
  assert.equal(isBlankSpecValue('0'), true);
  assert.equal(isBlankSpecValue('0Hz'), true);
  assert.equal(isBlankSpecValue('16 GB DDR5'), false);
  assert.equal(isBlankSpecValue('165Hz'), false);
  assert.equal(isBlankSpecValue('22 ppm'), false);
});

test('Cart persistence loads valid items, clamps qty, and ignores corrupted JSON', async () => {
  const { loadPersistedCart, savePersistedCart } = await import('./cart');
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  savePersistedCart([{ productId: 'mac-m3', qty: 2 }], mockStorage);
  assert.deepEqual(loadPersistedCart(mockStorage), [{ productId: 'mac-m3', qty: 2 }]);

  map.set('tlx_cart_v1', '{broken-json');
  assert.deepEqual(loadPersistedCart(mockStorage), []);

  map.set('tlx_cart_v1', JSON.stringify([{ productId: 'p1', qty: 150 }, { productId: '', qty: 2 }]));
  assert.deepEqual(loadPersistedCart(mockStorage), [{ productId: 'p1', qty: 99 }]);
});

test('Delivery threshold requires 1,000,000 UZS minimum order and populates Telegram delivery note', () => {
  assert.equal(DELIVERY_MIN_ORDER_UZS, 1_000_000);
  assert.equal(qualifiesForDelivery(0), false);
  assert.equal(qualifiesForDelivery(999_000), false);
  assert.equal(remainingForDeliveryUzs(999_000), 1_000);
  assert.equal(qualifiesForDelivery(1_000_000), true);
  assert.equal(remainingForDeliveryUzs(1_000_000), 0);
  assert.equal(qualifiesForDelivery(2_500_000), true);
  assert.equal(remainingForDeliveryUzs(2_500_000), 0);

  const pickupLink = buildTelegramCartDeepLink({
    storeUsername: '@technolux_admin',
    items: [{ name: 'Kingston USB 64GB', qty: 1, priceFormatted: "150 000 so'm" }],
    totalFormatted: "150 000 so'm ($12)",
    lang: 'ru',
    deliveryNote: 'Самовывоз (< 1 млн)',
  });
  const decodedPickup = decodeURIComponent(pickupLink.split('?text=')[1]);
  assert.match(decodedPickup, /Самовывоз \(< 1 млн\)/);
});



