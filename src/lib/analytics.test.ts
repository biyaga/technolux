import assert from 'node:assert/strict';
import test from 'node:test';
import {
  aggregateAnalytics,
  buildSessionDedupeKey,
  clearInMemorySessionDedupeForTests,
  createAnalyticsEventId,
  formatDayKey,
  getLast7DayKeys,
  getOrCreateVisitorId,
  getOwnerVisitorIds,
  hasTrackedInSession,
  isOwnerDevice,
  isValidVisitorId,
  markDeviceAsOwner,
  markTrackedInSession,
  sortProductWatchStats,
  STOREFRONT_PRODUCT_ID,
} from './analytics';
import { SEED_PRODUCTS } from './catalogSeed';
import type { AnalyticsEventRecord, LeadRecord } from '../types/store';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('formatDayKey and getLast7DayKeys compute accurate rolling 7-day calendar windows across month boundaries', () => {
  const marchSecond = new Date(2026, 2, 2, 14, 30, 0); // 2026-03-02
  assert.equal(formatDayKey(marchSecond), '2026-03-02');

  const keys = getLast7DayKeys(marchSecond);
  assert.equal(keys.size, 7);
  assert.equal(keys.has('2026-03-02'), true);
  assert.equal(keys.has('2026-03-01'), true);
  assert.equal(keys.has('2026-02-28'), true);
  assert.equal(keys.has('2026-02-24'), true);
  assert.equal(keys.has('2026-02-23'), false);
});

test('getOrCreateVisitorId persists valid IDs and replaces corrupted values', () => {
  const storage = createMemoryStorage();
  const generated = getOrCreateVisitorId(storage);
  assert.equal(isValidVisitorId(generated), true);
  assert.equal(getOrCreateVisitorId(storage), generated);

  // Corrupted/invalid value in storage should be rotated cleanly
  storage.setItem('tlx_visitor_id', 'bad id!!');
  const rotated = getOrCreateVisitorId(storage);
  assert.notEqual(rotated, 'bad id!!');
  assert.equal(isValidVisitorId(rotated), true);
});

test('session dedupe prevents duplicate writes for same day+event+product while separating products and days', () => {
  clearInMemorySessionDedupeForTests();
  const sessionMock = createMemoryStorage();

  const k1 = buildSessionDedupeKey('product_view', 'asus-rog-zephyrus-g16', '2026-12-25');
  const k2 = buildSessionDedupeKey('product_view', 'lenovo-legion-5', '2026-12-25');
  const k3 = buildSessionDedupeKey('product_view', 'asus-rog-zephyrus-g16', '2026-12-26');

  assert.equal(hasTrackedInSession(k1, sessionMock), false);
  markTrackedInSession(k1, sessionMock);
  assert.equal(hasTrackedInSession(k1, sessionMock), true);
  assert.equal(hasTrackedInSession(k2, sessionMock), false);
  assert.equal(hasTrackedInSession(k3, sessionMock), false);

  // Simulate fresh browser session after clearing in-memory cache (new tab reloads from sessionStorage)
  clearInMemorySessionDedupeForTests();
  const freshTabStorage = createMemoryStorage();
  assert.equal(hasTrackedInSession(k1, freshTabStorage), false);
  clearInMemorySessionDedupeForTests();
});

test('createAnalyticsEventId produces valid IDs ordered newest-first lexicographically', () => {
  const olderId = createAnalyticsEventId(1700000000000);
  const newerId = createAnalyticsEventId(1700000050000);
  assert.match(olderId, /^[a-zA-Z0-9_-]{10,128}$/);
  assert.match(newerId, /^[a-zA-Z0-9_-]{10,128}$/);
  assert.equal(newerId < olderId, true);
});

test('aggregateAnalytics separates storefront visits, unique visitors, and product views across Today, 7 Days, and All-Time', () => {
  const refDate = new Date(2026, 11, 25, 12, 0, 0); // 2026-12-25
  const prodA = SEED_PRODUCTS[0];
  const prodB = SEED_PRODUCTS[1];

  const events: AnalyticsEventRecord[] = [
    // Today: Visitor 1 visits storefront twice & views Product A twice
    {
      id: 'e1',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-111111',
      day_key: '2026-12-25',
      lang: 'kaa',
      createdAt: '2026-12-25T08:00:00.000Z',
    },
    {
      id: 'e2',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-111111',
      day_key: '2026-12-25',
      lang: 'kaa',
      createdAt: '2026-12-25T10:00:00.000Z',
    },
    {
      id: 'e3',
      event_type: 'product_view',
      product_id: prodA.id,
      product_name: prodA.name,
      visitor_id: 'visitor-111111',
      day_key: '2026-12-25',
      lang: 'kaa',
      createdAt: '2026-12-25T08:05:00.000Z',
    },
    {
      id: 'e4',
      event_type: 'product_view',
      product_id: prodA.id,
      product_name: prodA.name,
      visitor_id: 'visitor-111111',
      day_key: '2026-12-25',
      lang: 'kaa',
      createdAt: '2026-12-25T10:05:00.000Z',
    },
    // Today: Visitor 2 views Product B
    {
      id: 'e5',
      event_type: 'product_view',
      product_id: prodB.id,
      product_name: prodB.name,
      visitor_id: 'visitor-222222',
      day_key: '2026-12-25',
      lang: 'ru',
      createdAt: '2026-12-25T11:00:00.000Z',
    },
    // 4 days ago (2026-12-21, inside 7 days): Visitor 3 visits storefront & views Product A
    {
      id: 'e6',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-333333',
      day_key: '2026-12-21',
      lang: 'ru',
      createdAt: '2026-12-21T09:00:00.000Z',
    },
    {
      id: 'e7',
      event_type: 'product_view',
      product_id: prodA.id,
      product_name: prodA.name,
      visitor_id: 'visitor-333333',
      day_key: '2026-12-21',
      lang: 'ru',
      createdAt: '2026-12-21T09:05:00.000Z',
    },
    // 20 days ago (2026-12-05, outside 7 days, all-time only): Visitor 1 visits archived item
    {
      id: 'e8',
      event_type: 'product_view',
      product_id: 'archived-legacy-pc',
      product_name: 'Legacy Gaming Rig',
      visitor_id: 'visitor-111111',
      day_key: '2026-12-05',
      lang: 'kaa',
      createdAt: '2026-12-05T14:00:00.000Z',
    },
  ];

  const summary = aggregateAnalytics(events, [prodA, prodB], refDate);

  assert.equal(summary.todayKey, '2026-12-25');
  assert.deepEqual(summary.storefrontVisits.today, { views: 2, uniqueVisitors: 1 });
  assert.deepEqual(summary.storefrontVisits.last7Days, { views: 3, uniqueVisitors: 2 });
  assert.deepEqual(summary.storefrontVisits.allTime, { views: 3, uniqueVisitors: 2 });

  assert.deepEqual(summary.productViews.today, { views: 3, uniqueVisitors: 2 });
  assert.deepEqual(summary.productViews.last7Days, { views: 4, uniqueVisitors: 3 });
  assert.deepEqual(summary.productViews.allTime, { views: 5, uniqueVisitors: 3 });

  assert.deepEqual(summary.overallUniqueVisitors, { today: 2, last7Days: 3, allTime: 3 });
  assert.equal(summary.topProduct?.productId, prodA.id);

  const rowA = summary.products.find((p) => p.productId === prodA.id)!;
  assert.deepEqual(rowA.today, { views: 2, uniqueVisitors: 1 });
  assert.deepEqual(rowA.last7Days, { views: 3, uniqueVisitors: 2 });
  assert.deepEqual(rowA.allTime, { views: 3, uniqueVisitors: 2 });
  assert.equal(rowA.isCatalogActive, true);

  const rowArchived = summary.products.find((p) => p.productId === 'archived-legacy-pc')!;
  assert.equal(rowArchived.productName, 'Legacy Gaming Rig');
  assert.equal(rowArchived.isCatalogActive, false);
  assert.deepEqual(rowArchived.today, { views: 0, uniqueVisitors: 0 });
  assert.deepEqual(rowArchived.last7Days, { views: 0, uniqueVisitors: 0 });
  assert.deepEqual(rowArchived.allTime, { views: 1, uniqueVisitors: 1 });

  // Sorting modes
  const byToday = sortProductWatchStats(summary.products, 'today');
  assert.equal(byToday[0].productId, prodA.id);
  assert.equal(byToday[1].productId, prodB.id);
});

test('aggregateAnalytics accurately aggregates customer leads, pipeline GMV, and conversion rate', () => {
  const refDate = new Date(2026, 11, 25, 12, 0, 0); // 2026-12-25
  const prod = SEED_PRODUCTS[0];

  const events: AnalyticsEventRecord[] = [
    {
      id: 'e1',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-1',
      day_key: '2026-12-25',
      lang: 'kaa',
    },
    {
      id: 'e2',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-2',
      day_key: '2026-12-25',
      lang: 'kaa',
    },
    {
      id: 'e3',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-3',
      day_key: '2026-12-25',
      lang: 'kaa',
    },
    {
      id: 'e4',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'visitor-4',
      day_key: '2026-12-25',
      lang: 'kaa',
    },
  ];

  const leads: LeadRecord[] = [
    // Today lead: new
    {
      id: 'lead-1',
      customer_name: 'Azamat Allamuratov',
      phone: '+998 90 123 45 67',
      telegram_handle: '@azamat',
      product_id: prod.id,
      product_name: prod.name,
      estimated_uzs: 15_480_000,
      base_price_usd: 1200,
      status: 'new',
      lang: 'kaa',
      page_url: 'https://example.com',
      utm_source: 'telegram',
      utm_campaign: '',
      utm_term: '',
      gclid: '',
      createdAt: '2026-12-25T10:00:00.000Z',
    },
    // 3 days ago lead: closed
    {
      id: 'lead-2',
      customer_name: 'Gulnar Berdimuratova',
      phone: '+998 91 987 65 43',
      telegram_handle: '',
      product_id: prod.id,
      product_name: prod.name,
      estimated_uzs: 19_350_000,
      base_price_usd: 1500,
      status: 'closed',
      lang: 'ru',
      page_url: 'https://example.com',
      utm_source: 'google',
      utm_campaign: '',
      utm_term: '',
      gclid: 'abc123gclid',
      createdAt: '2026-12-22T14:30:00.000Z',
    },
    // 25 days ago lead: contacted (outside 7 days, inside all-time)
    {
      id: 'lead-3',
      customer_name: 'Bektemir Nur',
      phone: '+998 93 111 22 33',
      telegram_handle: '@bektemir',
      product_id: prod.id,
      product_name: prod.name,
      estimated_uzs: 6_450_000,
      base_price_usd: 500,
      status: 'contacted',
      lang: 'kaa',
      page_url: 'https://example.com',
      utm_source: '',
      utm_campaign: '',
      utm_term: '',
      gclid: '',
      createdAt: '2026-11-30T09:00:00.000Z',
    },
  ];

  const summary = aggregateAnalytics(events, [prod], refDate, leads);

  assert.equal(summary.customerSummary.totalCustomers, 3);
  assert.equal(summary.customerSummary.todayCustomers, 1);
  assert.equal(summary.customerSummary.last7DaysCustomers, 2);
  assert.equal(summary.customerSummary.newCount, 1);
  assert.equal(summary.customerSummary.contactedCount, 1);
  assert.equal(summary.customerSummary.closedCount, 1);
  assert.equal(summary.customerSummary.totalInquiredUzs, 41_280_000);
  assert.equal(summary.customerSummary.totalInquiredUsd, 3200);
  assert.equal(summary.customerSummary.uniqueCustomersCount, 3);
  // 4 unique visitors, 3 unique customers -> (3 / 4) * 100 = 75.0%
  assert.equal(summary.customerSummary.conversionRatePercent, 75);
});

test('markDeviceAsOwner and aggregateAnalytics exclude owners and separate newcomers from returning visitors', () => {
  const storage = createMemoryStorage();
  const ownerId = getOrCreateVisitorId(storage);
  assert.equal(isOwnerDevice(storage), false);
  markDeviceAsOwner(storage);
  assert.equal(isOwnerDevice(storage), true);
  assert.equal(getOwnerVisitorIds(storage).has(ownerId), true);

  const refDate = new Date(2026, 11, 28, 12, 0, 0); // 2026-12-28
  const prod = SEED_PRODUCTS[0];
  const events: AnalyticsEventRecord[] = [
    // Owner visits twice & views product — must be excluded completely
    {
      id: 'o1',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: ownerId,
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    {
      id: 'o2',
      event_type: 'product_view',
      product_id: prod.id,
      product_name: prod.name,
      visitor_id: ownerId,
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    // Newcomer today who clicks 2 products — still a newcomer!
    {
      id: 'n1',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'newcomer-today-1',
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    {
      id: 'n2',
      event_type: 'product_view',
      product_id: prod.id,
      product_name: prod.name,
      visitor_id: 'newcomer-today-1',
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    // Newcomer from 3 days ago (only 1 visit)
    {
      id: 'n3',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'newcomer-7d-2',
      day_key: '2026-12-25',
      lang: 'ru',
    },
    // Returning visitor (multi-day)
    {
      id: 'r1',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'returning-multiday',
      day_key: '2026-12-20',
      lang: 'kaa',
    },
    {
      id: 'r2',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'returning-multiday',
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    // Same-day revisitor (2 storefront_visit sessions)
    {
      id: 'r3',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'returning-sameday',
      day_key: '2026-12-28',
      lang: 'kaa',
    },
    {
      id: 'r4',
      event_type: 'storefront_visit',
      product_id: STOREFRONT_PRODUCT_ID,
      product_name: 'Storefront',
      visitor_id: 'returning-sameday',
      day_key: '2026-12-28',
      lang: 'kaa',
    },
  ];

  const summary = aggregateAnalytics(
    events,
    [prod],
    refDate,
    [],
    getOwnerVisitorIds(storage)
  );

  // Owner excluded from overall unique visitors (4 non-owner visitors total)
  assert.equal(summary.overallUniqueVisitors.allTime, 4);
  assert.deepEqual(summary.newcomers, {
    firstTimeCount: 2,
    todayNewcomers: 2, // newcomer-today-1 & returning-sameday both first seen today
    last7DaysNewcomers: 3, // newcomer-today-1, newcomer-7d-2, returning-sameday
    returningCount: 2, // returning-multiday & returning-sameday
    excludedOwnerCount: 1,
  });
});

