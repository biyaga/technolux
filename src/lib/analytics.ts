import type {
  AnalyticsEventRecord,
  AnalyticsEventType,
  LeadRecord,
  Product,
} from '../types/store';

export const STOREFRONT_PRODUCT_ID = '__storefront__';
export const STOREFRONT_PRODUCT_NAME = 'Storefront';
export const VISITOR_STORAGE_KEY = 'tlx_visitor_id';
export const OWNER_DEVICE_KEY = 'tlx_is_owner_device';
export const OWNER_VISITOR_IDS_KEY = 'tlx_owner_visitor_ids';
export const SESSION_DEDUPE_KEY = 'tlx_analytics_session_v1';
export const ANALYTICS_QUERY_LIMIT = 500;

export interface WindowStats {
  views: number;
  uniqueVisitors: number;
}

export interface TimeWindowBreakdown {
  today: WindowStats;
  last7Days: WindowStats;
  allTime: WindowStats;
}

export interface ProductWatchStats extends TimeWindowBreakdown {
  productId: string;
  productName: string;
  brand: string;
  category: string;
  inStock: boolean;
  isCatalogActive: boolean;
  lastViewedAt: string | null;
}

export interface CustomerAnalyticsSummary {
  totalCustomers: number;
  todayCustomers: number;
  last7DaysCustomers: number;
  newCount: number;
  contactedCount: number;
  closedCount: number;
  totalInquiredUzs: number;
  totalInquiredUsd: number;
  uniqueCustomersCount: number;
  conversionRatePercent: number;
}

export interface NewcomerStats {
  firstTimeCount: number;
  todayNewcomers: number;
  last7DaysNewcomers: number;
  returningCount: number;
  excludedOwnerCount: number;
}

export interface AnalyticsSummary {
  todayKey: string;
  storefrontVisits: TimeWindowBreakdown;
  productViews: TimeWindowBreakdown;
  overallUniqueVisitors: {
    today: number;
    last7Days: number;
    allTime: number;
  };
  newcomers: NewcomerStats;
  customerSummary: CustomerAnalyticsSummary;
  topProduct: ProductWatchStats | null;
  products: ProductWatchStats[];
  totalEventsAnalyzed: number;
  sampleCapReached: boolean;
}

export type AnalyticsSortKey = 'allTime' | 'last7Days' | 'today' | 'unique';

const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const DAY_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const inMemoryTrackedKeys = new Set<string>();

export function formatDayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLast7DayKeys(referenceDate: Date = new Date()): Set<string> {
  const keys = new Set<string>();
  const baseYear = referenceDate.getFullYear();
  const baseMonth = referenceDate.getMonth();
  const baseDay = referenceDate.getDate();

  for (let offset = 0; offset < 7; offset += 1) {
    const d = new Date(baseYear, baseMonth, baseDay - offset);
    keys.add(formatDayKey(d));
  }
  return keys;
}

export function isValidVisitorId(id: string): boolean {
  return VISITOR_ID_REGEX.test(id);
}

export function createVisitorId(): string {
  const uuid =
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  const cleaned = `v-${uuid}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (cleaned.length >= 8) return cleaned;
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateVisitorId(
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): string {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (targetStorage) {
    try {
      const existing = targetStorage.getItem(VISITOR_STORAGE_KEY);
      if (existing && isValidVisitorId(existing)) {
        return existing;
      }
      const created = createVisitorId();
      targetStorage.setItem(VISITOR_STORAGE_KEY, created);
      return created;
    } catch {
      return createVisitorId();
    }
  }

  return createVisitorId();
}

export function isOwnerDevice(
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return false;
  try {
    return targetStorage.getItem(OWNER_DEVICE_KEY) === '1';
  } catch {
    return false;
  }
}

export function getOwnerVisitorIds(
  storage?: Pick<Storage, 'getItem'> | null
): Set<string> {
  const ids = new Set<string>();
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return ids;
  try {
    const raw = targetStorage.getItem(OWNER_VISITOR_IDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string' && isValidVisitorId(item)) {
            ids.add(item);
          }
        }
      }
    }
    if (targetStorage.getItem(OWNER_DEVICE_KEY) === '1') {
      const currentId = targetStorage.getItem(VISITOR_STORAGE_KEY);
      if (currentId && isValidVisitorId(currentId)) {
        ids.add(currentId);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return ids;
}

export function markDeviceAsOwner(
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): void {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!targetStorage) return;
  try {
    targetStorage.setItem(OWNER_DEVICE_KEY, '1');
    const existingIds = getOwnerVisitorIds(targetStorage);
    const currentId = targetStorage.getItem(VISITOR_STORAGE_KEY);
    if (currentId && isValidVisitorId(currentId)) {
      existingIds.add(currentId);
    }
    if (existingIds.size > 0) {
      targetStorage.setItem(
        OWNER_VISITOR_IDS_KEY,
        JSON.stringify(Array.from(existingIds).slice(-20))
      );
    }
  } catch {
    // Ignore storage write errors
  }
}

export function createAnalyticsEventId(nowMs: number = Date.now()): string {
  const invertedMs = Math.max(0, 9_999_999_999_999 - Math.trunc(nowMs));
  const prefix = String(invertedMs).padStart(13, '0');
  const randomSuffix = Math.random().toString(36).slice(2, 8) || '000000';
  return `evt-${prefix}-${randomSuffix}`;
}

export function buildSessionDedupeKey(
  eventType: AnalyticsEventType,
  productId: string,
  dayKey: string
): string {
  return `${dayKey}:${eventType}:${productId}`;
}

function readTrackedSessionSet(
  storage?: Pick<Storage, 'getItem'> | null
): Set<string> {
  const result = new Set<string>(inMemoryTrackedKeys);
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;

  if (!targetStorage) return result;
  try {
    const raw = targetStorage.getItem(SESSION_DEDUPE_KEY);
    if (!raw) return result;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (typeof item === 'string') result.add(item);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return result;
}

export function hasTrackedInSession(
  dedupeKey: string,
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  if (inMemoryTrackedKeys.has(dedupeKey)) return true;
  return readTrackedSessionSet(storage).has(dedupeKey);
}

export function markTrackedInSession(
  dedupeKey: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): void {
  inMemoryTrackedKeys.add(dedupeKey);
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.sessionStorage
        : null;

  if (!targetStorage) return;
  try {
    const current = readTrackedSessionSet(targetStorage);
    current.add(dedupeKey);
    const bounded = Array.from(current).slice(-120);
    targetStorage.setItem(SESSION_DEDUPE_KEY, JSON.stringify(bounded));
  } catch {
    // Ignore storage write errors
  }
}

export function clearInMemorySessionDedupeForTests(): void {
  inMemoryTrackedKeys.clear();
}

interface BucketAccumulator {
  todayViews: number;
  todayVisitors: Set<string>;
  last7Views: number;
  last7Visitors: Set<string>;
  allViews: number;
  allVisitors: Set<string>;
  lastViewedAt: string | null;
}

function createBucketAccumulator(): BucketAccumulator {
  return {
    todayViews: 0,
    todayVisitors: new Set<string>(),
    last7Views: 0,
    last7Visitors: new Set<string>(),
    allViews: 0,
    allVisitors: new Set<string>(),
    lastViewedAt: null,
  };
}

function toTimestampIso(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) return value;
  if (typeof value === 'number' && Number.isFinite(value)) {
    return new Date(value).toISOString();
  }
  return null;
}

function resolveEventDayKey(event: AnalyticsEventRecord): string {
  if (typeof event.day_key === 'string' && DAY_KEY_REGEX.test(event.day_key)) {
    return event.day_key;
  }
  const iso = toTimestampIso(event.createdAt);
  if (iso) {
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) {
      return formatDayKey(parsed);
    }
  }
  return '';
}

function recordIntoAccumulator(
  acc: BucketAccumulator,
  visitorId: string,
  isToday: boolean,
  isLast7: boolean,
  createdAtIso: string | null
): void {
  acc.allViews += 1;
  if (visitorId) acc.allVisitors.add(visitorId);

  if (isLast7) {
    acc.last7Views += 1;
    if (visitorId) acc.last7Visitors.add(visitorId);
  }

  if (isToday) {
    acc.todayViews += 1;
    if (visitorId) acc.todayVisitors.add(visitorId);
  }

  if (createdAtIso) {
    if (!acc.lastViewedAt || createdAtIso > acc.lastViewedAt) {
      acc.lastViewedAt = createdAtIso;
    }
  }
}

function finalizeBreakdown(acc: BucketAccumulator): TimeWindowBreakdown {
  return {
    today: {
      views: acc.todayViews,
      uniqueVisitors: acc.todayVisitors.size,
    },
    last7Days: {
      views: acc.last7Views,
      uniqueVisitors: acc.last7Visitors.size,
    },
    allTime: {
      views: acc.allViews,
      uniqueVisitors: acc.allVisitors.size,
    },
  };
}

export function sortProductWatchStats(
  items: ProductWatchStats[],
  sortBy: AnalyticsSortKey
): ProductWatchStats[] {
  return [...items].sort((a, b) => {
    if (sortBy === 'today') {
      if (b.today.views !== a.today.views) return b.today.views - a.today.views;
      if (b.today.uniqueVisitors !== a.today.uniqueVisitors) {
        return b.today.uniqueVisitors - a.today.uniqueVisitors;
      }
    } else if (sortBy === 'last7Days') {
      if (b.last7Days.views !== a.last7Days.views) return b.last7Days.views - a.last7Days.views;
      if (b.last7Days.uniqueVisitors !== a.last7Days.uniqueVisitors) {
        return b.last7Days.uniqueVisitors - a.last7Days.uniqueVisitors;
      }
    } else if (sortBy === 'unique') {
      if (b.allTime.uniqueVisitors !== a.allTime.uniqueVisitors) {
        return b.allTime.uniqueVisitors - a.allTime.uniqueVisitors;
      }
      if (b.allTime.views !== a.allTime.views) return b.allTime.views - a.allTime.views;
    }

    if (b.allTime.views !== a.allTime.views) return b.allTime.views - a.allTime.views;
    if (b.allTime.uniqueVisitors !== a.allTime.uniqueVisitors) {
      return b.allTime.uniqueVisitors - a.allTime.uniqueVisitors;
    }
    if (b.last7Days.views !== a.last7Days.views) return b.last7Days.views - a.last7Days.views;
    return a.productName.localeCompare(b.productName);
  });
}

export function aggregateAnalytics(
  events: AnalyticsEventRecord[],
  products: Product[],
  referenceDate: Date = new Date(),
  leads: LeadRecord[] = [],
  excludedVisitorIds?: Iterable<string>
): AnalyticsSummary {
  const todayKey = formatDayKey(referenceDate);
  const last7Keys = getLast7DayKeys(referenceDate);
  const excludedSet = new Set<string>();
  if (excludedVisitorIds) {
    for (const id of excludedVisitorIds) {
      const clean = id.trim();
      if (clean) excludedSet.add(clean);
    }
  }

  const catalogById = new Map<string, Product>();
  for (const product of products) {
    catalogById.set(product.id, product);
  }

  const storefrontAcc = createBucketAccumulator();
  const productViewsGlobalAcc = createBucketAccumulator();
  const overallTodayVisitors = new Set<string>();
  const overallLast7Visitors = new Set<string>();
  const overallAllVisitors = new Set<string>();
  const excludedOwnersSeen = new Set<string>();
  const visitorHistory = new Map<
    string,
    { distinctDays: Set<string>; storefrontVisits: number; firstDay: string }
  >();

  const perProductAcc = new Map<
    string,
    {
      productName: string;
      acc: BucketAccumulator;
    }
  >();

  for (const event of events) {
    const visitorId = typeof event.visitor_id === 'string' ? event.visitor_id.trim() : '';
    if (visitorId && excludedSet.has(visitorId)) {
      excludedOwnersSeen.add(visitorId);
      continue;
    }

    const dayKey = resolveEventDayKey(event);
    const isToday = dayKey === todayKey;
    const isLast7 = dayKey !== '' && last7Keys.has(dayKey);
    const createdAtIso = toTimestampIso(event.createdAt);

    if (visitorId) {
      overallAllVisitors.add(visitorId);
      if (isLast7) overallLast7Visitors.add(visitorId);
      if (isToday) overallTodayVisitors.add(visitorId);

      let history = visitorHistory.get(visitorId);
      if (!history) {
        history = {
          distinctDays: new Set<string>(),
          storefrontVisits: 0,
          firstDay: dayKey,
        };
        visitorHistory.set(visitorId, history);
      }
      if (dayKey) {
        history.distinctDays.add(dayKey);
        if (!history.firstDay || dayKey < history.firstDay) {
          history.firstDay = dayKey;
        }
      }
      if (event.event_type === 'storefront_visit') {
        history.storefrontVisits += 1;
      }
    }

    if (event.event_type === 'storefront_visit') {
      recordIntoAccumulator(storefrontAcc, visitorId, isToday, isLast7, createdAtIso);
      continue;
    }

    if (event.event_type === 'product_view') {
      recordIntoAccumulator(productViewsGlobalAcc, visitorId, isToday, isLast7, createdAtIso);

      const productId = event.product_id;
      if (!productId || productId === STOREFRONT_PRODUCT_ID) continue;

      let entry = perProductAcc.get(productId);
      if (!entry) {
        entry = {
          productName: event.product_name || productId,
          acc: createBucketAccumulator(),
        };
        perProductAcc.set(productId, entry);
      } else if (event.product_name && entry.productName === productId) {
        entry.productName = event.product_name;
      }

      recordIntoAccumulator(entry.acc, visitorId, isToday, isLast7, createdAtIso);
    }
  }

  // Ensure every active catalog product appears in the full dataset (including 0-view items)
  for (const product of products) {
    if (!perProductAcc.has(product.id)) {
      perProductAcc.set(product.id, {
        productName: product.name,
        acc: createBucketAccumulator(),
      });
    }
  }

  const productStats: ProductWatchStats[] = Array.from(perProductAcc.entries()).map(
    ([productId, entry]) => {
      const catalogMatch = catalogById.get(productId);
      const breakdown = finalizeBreakdown(entry.acc);
      return {
        productId,
        productName: catalogMatch?.name || entry.productName,
        brand: catalogMatch?.brand || '-',
        category: catalogMatch?.category || 'other',
        inStock: catalogMatch ? catalogMatch.in_stock : false,
        isCatalogActive: Boolean(catalogMatch),
        lastViewedAt: entry.acc.lastViewedAt,
        ...breakdown,
      };
    }
  );

  const sortedProducts = sortProductWatchStats(productStats, 'allTime');
  const topProduct =
    sortedProducts.find((item) => item.allTime.views > 0) ?? null;

  // Aggregate Customer / Lead Metrics
  let totalInquiredUzs = 0;
  let totalInquiredUsd = 0;
  let newCount = 0;
  let contactedCount = 0;
  let closedCount = 0;
  let todayCustomers = 0;
  let last7DaysCustomers = 0;
  const uniqueCustomerSet = new Set<string>();

  for (const lead of leads) {
    totalInquiredUzs += lead.estimated_uzs || 0;
    totalInquiredUsd += lead.base_price_usd || 0;

    if (lead.status === 'new') newCount += 1;
    else if (lead.status === 'contacted') contactedCount += 1;
    else if (lead.status === 'closed') closedCount += 1;

    const custKey = (lead.phone || lead.customer_name || lead.id).trim().toLowerCase();
    if (custKey) uniqueCustomerSet.add(custKey);

    const iso = toTimestampIso(lead.createdAt);
    if (iso) {
      const parsed = new Date(iso);
      if (!Number.isNaN(parsed.getTime())) {
        const leadDay = formatDayKey(parsed);
        if (leadDay === todayKey) todayCustomers += 1;
        if (last7Keys.has(leadDay)) last7DaysCustomers += 1;
      }
    }
  }

  const uniqueVisitorsAllTime = overallAllVisitors.size;
  const conversionRatePercent =
    uniqueVisitorsAllTime > 0
      ? Number(((uniqueCustomerSet.size / uniqueVisitorsAllTime) * 100).toFixed(1))
      : uniqueCustomerSet.size > 0
        ? 100
        : 0;

  const customerSummary: CustomerAnalyticsSummary = {
    totalCustomers: leads.length,
    todayCustomers,
    last7DaysCustomers,
    newCount,
    contactedCount,
    closedCount,
    totalInquiredUzs,
    totalInquiredUsd,
    uniqueCustomersCount: uniqueCustomerSet.size,
    conversionRatePercent,
  };

  let firstTimeCount = 0;
  let todayNewcomers = 0;
  let last7DaysNewcomers = 0;
  let returningCount = 0;

  for (const history of visitorHistory.values()) {
    const isReturning = history.distinctDays.size > 1 || history.storefrontVisits > 1;
    if (isReturning) {
      returningCount += 1;
    } else {
      firstTimeCount += 1;
    }
    if (history.firstDay === todayKey) {
      todayNewcomers += 1;
    }
    if (history.firstDay && last7Keys.has(history.firstDay)) {
      last7DaysNewcomers += 1;
    }
  }

  const newcomers: NewcomerStats = {
    firstTimeCount,
    todayNewcomers,
    last7DaysNewcomers,
    returningCount,
    excludedOwnerCount: excludedOwnersSeen.size,
  };

  return {
    todayKey,
    storefrontVisits: finalizeBreakdown(storefrontAcc),
    productViews: finalizeBreakdown(productViewsGlobalAcc),
    overallUniqueVisitors: {
      today: overallTodayVisitors.size,
      last7Days: overallLast7Visitors.size,
      allTime: overallAllVisitors.size,
    },
    newcomers,
    customerSummary,
    topProduct,
    products: sortedProducts,
    totalEventsAnalyzed: events.length,
    sampleCapReached: events.length >= ANALYTICS_QUERY_LIMIT,
  };
}
