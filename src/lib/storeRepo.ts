import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  ADMIN_EMAILS,
  auth,
  db,
  handleFirestoreError,
  isAllowedAdminEmail,
  OperationType,
  storage,
} from './firebase';
import {
  ANALYTICS_QUERY_LIMIT,
  createAnalyticsEventId,
  formatDayKey,
  getOrCreateVisitorId,
  isValidVisitorId,
  STOREFRONT_PRODUCT_ID,
  STOREFRONT_PRODUCT_NAME,
} from './analytics';
import { DEFAULT_USD_TO_UZS } from './pricing';
import { SEED_PRODUCTS } from './catalogSeed';
import type {
  AnalyticsEventRecord,
  AnalyticsEventType,
  Lang,
  LeadRecord,
  LeadStatus,
  Product,
  ProductCategory,
  ProductSegment,
  StoreSettings,
} from '../types/store';

export const DEFAULT_SETTINGS: StoreSettings = {
  usd_to_uzs: DEFAULT_USD_TO_UZS,
  telegram_username: 'technolux_admin',
  showroom_phone: '+998 61 224 00 10',
};

export const PRODUCT_CATALOG_LIMIT = 500;
export const UPLOAD_PATH_REGEX = /^\/uploads\/prod-[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp)$/;

function toIsoOrNull(value: unknown): string | null {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return null;
}

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
  if (cleaned.length >= 2) {
    return cleaned;
  }
  return `product-${Date.now().toString(36)}`;
}

export function parseRamGb(ramLabel: string): number {
  const match = /(\d+)\s*gb/i.exec(ramLabel || '');
  if (!match) return 0;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(512, Math.round(num));
}

export function isAllowedImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > 300) return false;
  return (
    trimmed.startsWith('/src/assets/images/') ||
    UPLOAD_PATH_REGEX.test(trimmed) ||
    trimmed.startsWith('https://')
  );
}

export function extractUploadFilename(url: string): string | null {
  if (!UPLOAD_PATH_REGEX.test(url.trim())) return null;
  return url.trim().slice('/uploads/'.length);
}

export interface FormattedError {
  summary: string;
  details?: string;
}

export function formatAdminError(error: unknown): FormattedError {
  const raw = error instanceof Error ? error.message : String(error);
  let parsed: { error?: string; operationType?: string; path?: string | null; authInfo?: Record<string, unknown> } | null = null;
  try {
    const candidate = JSON.parse(raw);
    if (candidate && typeof candidate === 'object' && 'error' in candidate) {
      parsed = candidate as {
        error?: string;
        operationType?: string;
        path?: string | null;
        authInfo?: Record<string, unknown>;
      };
    }
  } catch {
    parsed = null;
  }

  const inner = parsed?.error || raw;
  const lower = inner.toLowerCase();

  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return {
      summary: `Permission denied (${parsed?.operationType ?? 'write'} on ${parsed?.path ?? 'database'}). Confirm you are signed in with a verified admin account (${ADMIN_EMAILS.join(', ')}) and all fields are valid.`,
      details: raw,
    };
  }
  if (lower.includes('not-found') || lower.includes('no document to update')) {
    return {
      summary: 'Document was not found in Firestore yet. Click "Seed Catalog" or save the product once to create it in the database.',
      details: raw,
    };
  }
  if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
    return {
      summary: 'Firestore daily free-tier quota exceeded. Quota resets daily at midnight Pacific.',
      details: raw,
    };
  }
  if (lower.includes('offline') || lower.includes('unavailable')) {
    return {
      summary: 'Database appears offline or unreachable. Check network connection and try again.',
      details: raw,
    };
  }
  if (lower.includes('unauthenticated')) {
    return {
      summary: 'Your session expired. Please sign out and sign in again with Google.',
      details: raw,
    };
  }

  return {
    summary: inner || 'Unexpected database error.',
    details: parsed ? raw : undefined,
  };
}

function parseImageDataUrl(dataUrl: string): { blob: Blob; ext: 'jpg' | 'png' | 'webp'; mime: string } {
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Only JPG, PNG, and WebP images are supported.');
  }
  const rawExt = match[1].toLowerCase();
  const ext: 'jpg' | 'png' | 'webp' = rawExt === 'jpeg' ? 'jpg' : (rawExt as 'jpg' | 'png' | 'webp');
  const mime = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (bytes.length < 100 || bytes.length > 5 * 1024 * 1024) {
    throw new Error('Image size must be between 100 bytes and 5 MB.');
  }
  return { blob: new Blob([bytes], { type: mime }), ext, mime };
}

export async function uploadProductPhotoFile(dataUrl: string): Promise<{
  url: string;
  filename: string;
  bytes: number;
  storageMode: 'cloud' | 'local';
  warning?: string;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to upload product photos.');
  }

  const { blob, ext, mime } = parseImageDataUrl(dataUrl);
  const uniquePart =
    typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const storagePath = `products/prod-${uniquePart}.${ext}`;

  // 1. Primary: Persistent Firebase Cloud Storage
  let storageWarning: string | undefined;
  try {
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, blob, {
      contentType: mime,
      cacheControl: 'public, max-age=31536000, immutable',
    });
    const downloadUrl = await getDownloadURL(storageRef);
    if (downloadUrl.length <= 300) {
      return {
        url: downloadUrl,
        filename: storagePath,
        bytes: blob.size,
        storageMode: 'cloud',
      };
    }
    storageWarning = 'Cloud Storage URL exceeded schema limit; stored via server upload fallback.';
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    storageWarning =
      msg.includes('unauthorized') || msg.includes('403')
        ? 'Firebase Storage rules blocked upload; saved to server /uploads fallback.'
        : 'Firebase Storage is not enabled yet in Firebase Console; saved to server /uploads fallback.';
  }

  // 2. Fallback: Express /uploads endpoint (supports persistent UPLOADS_DIR mount)
  const token = await user.getIdToken();
  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    url?: string;
    filename?: string;
    bytes?: number;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.url || !data.filename) {
    throw new Error(data.error || `Photo upload failed (HTTP ${res.status}).`);
  }
  return {
    url: data.url,
    filename: data.filename,
    bytes: data.bytes || blob.size,
    storageMode: 'local',
    warning: storageWarning,
  };
}

export async function deleteUploadedPhotoFile(imageUrl: string): Promise<void> {
  const trimmed = imageUrl.trim();
  const user = auth.currentUser;
  if (!user || !trimmed) return;

  if (trimmed.startsWith('https://firebasestorage.googleapis.com/')) {
    try {
      await deleteObject(ref(storage, trimmed));
    } catch (err) {
      console.warn('Unable to delete cloud storage photo:', err);
    }
    return;
  }

  const filename = extractUploadFilename(trimmed);
  if (!filename) return;
  try {
    const token = await user.getIdToken();
    await fetch(`/api/upload-image/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (err) {
    console.warn('Unable to delete old uploaded photo:', err);
  }
}

export async function fetchStoreSettings(): Promise<{ settings: StoreSettings; exists: boolean }> {
  try {
    const snap = await getDoc(doc(db, 'store_settings', 'global'));
    if (!snap.exists()) {
      return { settings: DEFAULT_SETTINGS, exists: false };
    }
    const data = snap.data();
    return {
      exists: true,
      settings: {
        usd_to_uzs: typeof data.usd_to_uzs === 'number' ? data.usd_to_uzs : DEFAULT_USD_TO_UZS,
        telegram_username:
          typeof data.telegram_username === 'string'
            ? data.telegram_username
            : DEFAULT_SETTINGS.telegram_username,
        showroom_phone:
          typeof data.showroom_phone === 'string'
            ? data.showroom_phone
            : DEFAULT_SETTINGS.showroom_phone,
        updatedAt: toIsoOrNull(data.updatedAt),
      },
    };
  } catch (error) {
    console.warn('Unable to fetch store_settings, falling back to defaults:', error);
    return { settings: DEFAULT_SETTINGS, exists: false };
  }
}

export async function saveStoreSettings(
  next: Pick<StoreSettings, 'usd_to_uzs' | 'telegram_username' | 'showroom_phone'>
): Promise<void> {
  const path = 'store_settings/global';
  const rate = Math.round(Number(next.usd_to_uzs));
  if (!Number.isFinite(rate) || rate < 1000 || rate > 100000) {
    throw new Error('Exchange rate must be between 1,000 and 100,000 UZS.');
  }
  const cleanTelegram = next.telegram_username
    .replace(/^@+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 64);
  if (cleanTelegram.length < 3) {
    throw new Error('Telegram username must be at least 3 characters (letters, numbers, underscore).');
  }
  const cleanPhone = next.showroom_phone.trim().slice(0, 32);
  if (cleanPhone.length < 7) {
    throw new Error('Showroom phone number must be at least 7 characters.');
  }

  try {
    await setDoc(doc(db, 'store_settings', 'global'), {
      usd_to_uzs: rate,
      telegram_username: cleanTelegram,
      showroom_phone: cleanPhone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchProducts(): Promise<{
  products: Product[];
  fromDatabase: boolean;
  error?: string;
}> {
  try {
    const q = query(
      collection(db, 'products'),
      where('base_price_usd', '>', 0),
      orderBy('base_price_usd', 'desc'),
      limit(PRODUCT_CATALOG_LIMIT)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return { products: [], fromDatabase: true };
    }
    const products: Product[] = snap.docs.map((d) => {
      const data = d.data();
      const specs = (data.specs ?? {}) as Record<string, unknown>;
      return {
        id: d.id,
        slug: String(data.slug ?? d.id),
        name: String(data.name ?? ''),
        brand: String(data.brand ?? ''),
        category: (data.category as ProductCategory) || 'laptop',
        segment: (data.segment as ProductSegment) || 'gaming',
        base_price_usd: Number(data.base_price_usd ?? 0),
        in_stock: Boolean(data.in_stock),
        featured: Boolean(data.featured),
        installment_months: Number(data.installment_months ?? 12),
        image_url: String(data.image_url ?? ''),
        specs: {
          cpu: String(specs.cpu ?? '-'),
          ram: String(specs.ram ?? '-'),
          ram_gb: Number(specs.ram_gb ?? 0),
          gpu: String(specs.gpu ?? '-'),
          ssd: String(specs.ssd ?? '-'),
          display: String(specs.display ?? '-'),
        },
        createdAt: toIsoOrNull(data.createdAt),
        updatedAt: toIsoOrNull(data.updatedAt),
      };
    });
    return { products, fromDatabase: true };
  } catch (error) {
    console.warn('Unable to load products from Firestore:', error);
    return {
      products: [],
      fromDatabase: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function seedInitialCatalog(skipExisting = true): Promise<{
  seededProducts: number;
  seededSettings: boolean;
}> {
  const path = 'products';
  try {
    const existingIds = new Set<string>();
    if (skipExisting) {
      const snap = await getDocs(
        query(collection(db, 'products'), where('base_price_usd', '>', 0), limit(PRODUCT_CATALOG_LIMIT))
      );
      snap.forEach((d) => existingIds.add(d.id));
    }

    const batch = writeBatch(db);
    let seededProducts = 0;

    for (const item of SEED_PRODUCTS) {
      const id = sanitizeId(item.id);
      if (skipExisting && existingIds.has(id)) continue;
      const ref = doc(db, 'products', id);
      batch.set(ref, {
        slug: sanitizeSlug(item.slug),
        name: item.name.slice(0, 140),
        brand: item.brand.slice(0, 40),
        category: item.category,
        segment: item.segment,
        base_price_usd: item.base_price_usd,
        in_stock: item.in_stock,
        featured: item.featured,
        installment_months: item.installment_months,
        image_url: item.image_url.slice(0, 300),
        specs: item.specs,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      seededProducts += 1;
    }

    let seededSettings = false;
    const settingsSnap = await getDoc(doc(db, 'store_settings', 'global'));
    if (!settingsSnap.exists() || !skipExisting) {
      batch.set(doc(db, 'store_settings', 'global'), {
        usd_to_uzs: DEFAULT_SETTINGS.usd_to_uzs,
        telegram_username: DEFAULT_SETTINGS.telegram_username,
        showroom_phone: DEFAULT_SETTINGS.showroom_phone,
        updatedAt: serverTimestamp(),
      });
      seededSettings = true;
    }

    if (seededProducts > 0 || seededSettings) {
      await batch.commit();
    }
    return { seededProducts, seededSettings };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface ProductInput {
  id?: string;
  name: string;
  brand: string;
  category: ProductCategory;
  segment: ProductSegment;
  base_price_usd: number;
  in_stock: boolean;
  featured: boolean;
  installment_months: number;
  image_url: string;
  specs: {
    cpu: string;
    ram: string;
    ram_gb?: number;
    gpu: string;
    ssd: string;
    display: string;
  };
}

export async function upsertProduct(input: ProductInput): Promise<string> {
  const cleanName = input.name.trim().slice(0, 140);
  const cleanBrand = input.brand.trim().slice(0, 40);
  const priceUsd = Number(input.base_price_usd);
  const cleanImage = input.image_url.trim();

  if (cleanName.length < 2) {
    throw new Error('Model Name must be at least 2 characters.');
  }
  if (cleanBrand.length < 2) {
    throw new Error('Brand must be at least 2 characters.');
  }
  if (!Number.isFinite(priceUsd) || priceUsd <= 0 || priceUsd > 50000) {
    throw new Error('Base Price (USD) must be between $1 and $50,000.');
  }
  if (!isAllowedImageUrl(cleanImage)) {
    throw new Error(
      'Image must be an uploaded photo, a studio preset, or a valid https:// image URL (max 300 chars).'
    );
  }
  const cleanCategory = (input.category || '').trim();
  if (cleanCategory.length < 2 || cleanCategory.length > 60) {
    throw new Error('Product Category must be between 2 and 60 characters.');
  }
  const cleanSegment = ((input.segment || '').trim() || 'standard').slice(0, 40);
  if (cleanSegment.length < 1 || cleanSegment.length > 40) {
    throw new Error('Segment must be between 1 and 40 characters.');
  }

  const isEdit = Boolean(input.id);
  const docId = input.id
    ? sanitizeId(input.id)
    : sanitizeId(`${cleanBrand}-${cleanName}-${Date.now().toString(36)}`);
  const path = `products/${docId}`;
  const docRef = doc(db, 'products', docId);

  const ramLabel = (input.specs.ram.trim() || '-').slice(0, 40);
  const ramGb =
    typeof input.specs.ram_gb === 'number' && Number.isFinite(input.specs.ram_gb)
      ? Math.max(0, Math.min(512, Math.round(input.specs.ram_gb)))
      : parseRamGb(ramLabel);

  const basePayload = {
    slug: sanitizeSlug(cleanName),
    name: cleanName,
    brand: cleanBrand,
    category: cleanCategory,
    segment: cleanSegment,
    base_price_usd: Math.round(priceUsd * 100) / 100,
    in_stock: Boolean(input.in_stock),
    featured: Boolean(input.featured),
    installment_months: Math.max(0, Math.min(48, Math.round(Number(input.installment_months) || 0))),
    image_url: cleanImage,
    specs: {
      cpu: (input.specs.cpu.trim() || '-').slice(0, 80),
      ram: ramLabel,
      ram_gb: ramGb,
      gpu: (input.specs.gpu.trim() || '-').slice(0, 80),
      ssd: (input.specs.ssd.trim() || '-').slice(0, 60),
      display: (input.specs.display.trim() || '-').slice(0, 80),
    },
    updatedAt: serverTimestamp(),
  };

  try {
    if (isEdit) {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        await updateDoc(docRef, basePayload);
      } else {
        await setDoc(docRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } else {
      await setDoc(docRef, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleProductStock(product: Product, nextStock: boolean): Promise<void> {
  const path = `products/${product.id}`;
  const docRef = doc(db, 'products', product.id);
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, {
        in_stock: nextStock,
        updatedAt: serverTimestamp(),
      });
    } else {
      await upsertProduct({
        ...product,
        in_stock: nextStock,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProductFeatured(product: Product, nextFeatured: boolean): Promise<void> {
  const path = `products/${product.id}`;
  const docRef = doc(db, 'products', product.id);
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, {
        featured: nextFeatured,
        updatedAt: serverTimestamp(),
      });
    } else {
      await upsertProduct({
        ...product,
        featured: nextFeatured,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductById(productId: string, imageUrl?: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
    if (imageUrl) {
      await deleteUploadedPhotoFile(imageUrl);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateLeadInput {
  product_id: string;
  product_name: string;
  customer_name: string;
  phone: string;
  telegram_handle: string;
  lang: Lang;
  page_url: string;
  utm_source: string;
  utm_campaign: string;
  utm_term: string;
  gclid: string;
  estimated_uzs: number;
  base_price_usd: number;
}

export async function createLeadDocument(input: CreateLeadInput): Promise<string> {
  const leadId = `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `leads/${leadId}`;
  const cleanLang: 'kaa' | 'ru' = input.lang === 'ru' ? 'ru' : 'kaa';
  try {
    await setDoc(doc(db, 'leads', leadId), {
      product_id: input.product_id.slice(0, 128),
      product_name: input.product_name.slice(0, 160),
      customer_name: input.customer_name.trim().slice(0, 100),
      phone: input.phone.trim().slice(0, 32),
      telegram_handle: input.telegram_handle.trim().slice(0, 64),
      lang: cleanLang,
      page_url: input.page_url.slice(0, 400),
      utm_source: input.utm_source.slice(0, 120),
      utm_campaign: input.utm_campaign.slice(0, 120),
      utm_term: input.utm_term.slice(0, 120),
      gclid: input.gclid.slice(0, 180),
      status: 'new',
      estimated_uzs: Math.max(0, Math.round(input.estimated_uzs)),
      base_price_usd: Math.max(0, Number(input.base_price_usd)),
      createdAt: serverTimestamp(),
    });
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchLeads(): Promise<LeadRecord[]> {
  const path = 'leads';
  try {
    const q = query(
      collection(db, 'leads'),
      where('status', 'in', ['new', 'contacted', 'closed']),
      limit(100)
    );
    const snap = await getDocs(q);
    const records: LeadRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        product_id: String(data.product_id ?? ''),
        product_name: String(data.product_name ?? ''),
        customer_name: String(data.customer_name ?? ''),
        phone: String(data.phone ?? ''),
        telegram_handle: String(data.telegram_handle ?? ''),
        lang: data.lang === 'ru' ? 'ru' : 'kaa',
        page_url: String(data.page_url ?? ''),
        utm_source: String(data.utm_source ?? ''),
        utm_campaign: String(data.utm_campaign ?? ''),
        utm_term: String(data.utm_term ?? ''),
        gclid: String(data.gclid ?? ''),
        status: (data.status as LeadStatus) || 'new',
        estimated_uzs: Number(data.estimated_uzs ?? 0),
        base_price_usd: Number(data.base_price_usd ?? 0),
        createdAt: toIsoOrNull(data.createdAt),
      };
    });
    return records.sort((a, b) => {
      const ta = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : 0;
      const tb = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : 0;
      return tb - ta;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'leads', leadId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLead(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface RecordAnalyticsEventInput {
  event_type: AnalyticsEventType;
  product_id: string;
  product_name: string;
  visitor_id: string;
  day_key: string;
  lang: Lang;
}

export async function recordAnalyticsEvent(input: RecordAnalyticsEventInput): Promise<string> {
  const eventId = createAnalyticsEventId();
  const path = `analytics_events/${eventId}`;

  const cleanProductId =
    input.event_type === 'storefront_visit'
      ? STOREFRONT_PRODUCT_ID
      : sanitizeId(input.product_id);
  const cleanProductName =
    (input.event_type === 'storefront_visit'
      ? STOREFRONT_PRODUCT_NAME
      : input.product_name.trim() || cleanProductId
    ).slice(0, 160);
  const cleanVisitorId = isValidVisitorId(input.visitor_id)
    ? input.visitor_id
    : getOrCreateVisitorId(null);
  const cleanDayKey = /^\d{4}-\d{2}-\d{2}$/.test(input.day_key)
    ? input.day_key
    : formatDayKey();
  const cleanLang: Lang = input.lang === 'ru' ? 'ru' : 'kaa';

  try {
    await setDoc(doc(db, 'analytics_events', eventId), {
      event_type: input.event_type,
      product_id: cleanProductId,
      product_name: cleanProductName,
      visitor_id: cleanVisitorId,
      day_key: cleanDayKey,
      lang: cleanLang,
      createdAt: serverTimestamp(),
    });
    return eventId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAnalyticsEvents(
  maxEvents = ANALYTICS_QUERY_LIMIT
): Promise<AnalyticsEventRecord[]> {
  const path = 'analytics_events';
  try {
    const q = query(
      collection(db, 'analytics_events'),
      where('event_type', 'in', ['storefront_visit', 'product_view']),
      limit(Math.max(1, Math.min(1000, Math.round(maxEvents))))
    );
    const snap = await getDocs(q);
    const records: AnalyticsEventRecord[] = snap.docs.map((d) => {
      const data = d.data();
      const eventType: AnalyticsEventType =
        data.event_type === 'storefront_visit' ? 'storefront_visit' : 'product_view';
      return {
        id: d.id,
        event_type: eventType,
        product_id: String(data.product_id ?? ''),
        product_name: String(data.product_name ?? ''),
        visitor_id: String(data.visitor_id ?? ''),
        day_key: String(data.day_key ?? ''),
        lang: data.lang === 'ru' ? 'ru' : 'kaa',
        createdAt: toIsoOrNull(data.createdAt),
      };
    });

    return records.sort((a, b) => {
      const ta = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : 0;
      const tb = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : 0;
      if (tb !== ta) return tb - ta;
      return a.id.localeCompare(b.id);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface DiagnosticCheck {
  id: string;
  label: string;
  status: 'ok' | 'warn' | 'error';
  detail: string;
  latencyMs?: number;
}

export interface DiagnosticsReport {
  checkedAt: string;
  projectId: string;
  databaseId: string;
  checks: DiagnosticCheck[];
  issues: string[];
}

export async function runDatabaseDiagnostics(): Promise<DiagnosticsReport> {
  const checks: DiagnosticCheck[] = [];
  const issues: string[] = [];

  // 1. Auth session
  const user = auth.currentUser;
  const emailOk = Boolean(user && user.emailVerified && isAllowedAdminEmail(user.email));
  checks.push({
    id: 'auth',
    label: 'Admin Auth Session',
    status: emailOk ? 'ok' : 'error',
    detail: user
      ? `${user.email ?? 'unknown'} · verified=${String(user.emailVerified)}`
      : 'Not signed in',
  });
  if (!emailOk) {
    issues.push(`Sign in with a verified admin account (${ADMIN_EMAILS.join(', ')}).`);
  }

  // 2. Store settings
  try {
    const t0 = performance.now();
    const snap = await getDoc(doc(db, 'store_settings', 'global'));
    const latencyMs = Math.round(performance.now() - t0);
    if (snap.exists()) {
      const data = snap.data();
      checks.push({
        id: 'settings',
        label: 'store_settings/global',
        status: 'ok',
        detail: `Live · rate=${data.usd_to_uzs} · tg=@${data.telegram_username}`,
        latencyMs,
      });
    } else {
      checks.push({
        id: 'settings',
        label: 'store_settings/global',
        status: 'warn',
        detail: 'Document missing — using defaults until Seed Catalog or Save Settings runs.',
        latencyMs,
      });
      issues.push('store_settings/global has not been written to Firestore yet.');
    }
  } catch (err) {
    const fmt = formatAdminError(err);
    checks.push({
      id: 'settings',
      label: 'store_settings/global',
      status: 'error',
      detail: fmt.summary,
    });
    issues.push(fmt.summary);
  }

  // 3. Products collection & schema audit
  try {
    const t0 = performance.now();
    const snap = await getDocs(
      query(collection(db, 'products'), where('base_price_usd', '>', 0), limit(PRODUCT_CATALOG_LIMIT))
    );
    const latencyMs = Math.round(performance.now() - t0);
    if (snap.empty) {
      checks.push({
        id: 'products',
        label: 'products collection',
        status: 'warn',
        detail: '0 live documents — storefront is showing preview seed products.',
        latencyMs,
      });
      issues.push('Products collection is empty. Click "Seed Missing Catalog" to populate Firestore.');
    } else {
      let invalidCount = 0;
      snap.forEach((d) => {
        const data = d.data();
        const img = String(data.image_url ?? '');
        const specs = data.specs as Record<string, unknown> | undefined;
        const rawCat = typeof data.category === 'string' ? data.category.trim() : '';
        const rawSeg = typeof data.segment === 'string' ? data.segment.trim() : '';
        if (
          !data.name ||
          !data.brand ||
          rawCat.length < 2 ||
          rawCat.length > 60 ||
          rawSeg.length < 1 ||
          rawSeg.length > 40 ||
          typeof data.base_price_usd !== 'number' ||
          !isAllowedImageUrl(img) ||
          !specs ||
          typeof specs.cpu !== 'string'
        ) {
          invalidCount += 1;
          issues.push(`Product "${d.id}" has missing or invalid schema fields.`);
        }
      });
      checks.push({
        id: 'products',
        label: 'products collection',
        status: invalidCount === 0 ? 'ok' : 'warn',
        detail: `${snap.size} live documents · ${invalidCount} schema warnings`,
        latencyMs,
      });
    }
  } catch (err) {
    const fmt = formatAdminError(err);
    checks.push({
      id: 'products',
      label: 'products collection',
      status: 'error',
      detail: fmt.summary,
    });
    issues.push(fmt.summary);
  }

  // 4. Leads collection
  try {
    const t0 = performance.now();
    const snap = await getDocs(
      query(
        collection(db, 'leads'),
        where('status', 'in', ['new', 'contacted', 'closed']),
        limit(100)
      )
    );
    const latencyMs = Math.round(performance.now() - t0);
    checks.push({
      id: 'leads',
      label: 'leads collection',
      status: 'ok',
      detail: `Readable by admin · ${snap.size} inquiries`,
      latencyMs,
    });
  } catch (err) {
    const fmt = formatAdminError(err);
    checks.push({
      id: 'leads',
      label: 'leads collection',
      status: 'error',
      detail: fmt.summary,
    });
    issues.push(fmt.summary);
  }

  // 5. Analytics events collection
  try {
    const t0 = performance.now();
    const snap = await getDocs(
      query(
        collection(db, 'analytics_events'),
        where('event_type', 'in', ['storefront_visit', 'product_view']),
        limit(100)
      )
    );
    const latencyMs = Math.round(performance.now() - t0);
    checks.push({
      id: 'analytics',
      label: 'analytics_events collection',
      status: 'ok',
      detail: `Readable by admin · ${snap.size} recent events sampled`,
      latencyMs,
    });
  } catch (err) {
    const fmt = formatAdminError(err);
    checks.push({
      id: 'analytics',
      label: 'analytics_events collection',
      status: 'error',
      detail: fmt.summary,
    });
    issues.push(fmt.summary);
  }

  // 5. Backend API & Uploads & Telegram config
  try {
    const t0 = performance.now();
    const [healthRes, cfgRes] = await Promise.all([
      fetch('/api/health'),
      fetch('/api/config/public'),
    ]);
    const latencyMs = Math.round(performance.now() - t0);
    const health = (await healthRes.json().catch(() => ({}))) as { ok?: boolean; uploadsReady?: boolean };
    const cfg = (await cfgRes.json().catch(() => ({}))) as { telegramAlertsConfigured?: boolean };
    if (healthRes.ok && health.ok) {
      checks.push({
        id: 'api',
        label: 'Photo Upload & Server API',
        status: health.uploadsReady ? 'ok' : 'warn',
        detail: `API healthy · uploads=${health.uploadsReady ? 'ready' : 'unavailable'} · telegram_bot=${cfg.telegramAlertsConfigured ? 'configured' : 'not set'}`,
        latencyMs,
      });
      if (!cfg.telegramAlertsConfigured) {
        issues.push('TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not set yet (deep links still work).');
      }
    } else {
      checks.push({
        id: 'api',
        label: 'Photo Upload & Server API',
        status: 'error',
        detail: `Health check failed (HTTP ${healthRes.status}).`,
        latencyMs,
      });
    }
  } catch (err) {
    checks.push({
      id: 'api',
      label: 'Photo Upload & Server API',
      status: 'error',
      detail: err instanceof Error ? err.message : 'Unable to reach /api/health.',
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    projectId: firebaseConfig.projectId,
    databaseId: firebaseConfig.firestoreDatabaseId,
    checks,
    issues,
  };
}
