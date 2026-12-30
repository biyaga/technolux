export type Lang = 'kaa' | 'kaa-cyrl' | 'ru' | 'uz';
export type PersistLang = 'kaa' | 'ru';

export type ProductCategory = string;

export type ProductSegment = string;

export type LeadStatus = 'new' | 'contacted' | 'closed';

export interface ProductSpecs {
  cpu: string;
  ram: string;
  ram_gb: number;
  gpu: string;
  ssd: string;
  display: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  segment: ProductSegment;
  base_price_usd: number;
  in_stock: boolean;
  featured: boolean;
  installment_months: number;
  image_url: string;
  specs: ProductSpecs;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface ProductWithUzs extends Product {
  price_uzs: number;
  monthly_uzs: number;
}

export interface StoreSettings {
  usd_to_uzs: number;
  telegram_username: string;
  showroom_phone: string;
  updatedAt?: string | number | null;
}

export interface UtmAttribution {
  utm_source: string;
  utm_campaign: string;
  utm_term: string;
  gclid: string;
}

export interface LeadRecord extends UtmAttribution {
  id: string;
  product_id: string;
  product_name: string;
  customer_name: string;
  phone: string;
  telegram_handle: string;
  lang: Lang;
  page_url: string;
  status: LeadStatus;
  estimated_uzs: number;
  base_price_usd: number;
  createdAt?: string | number | null;
}

export interface CatalogFilters {
  q: string;
  brand: string;
  ram: string;
  segment: string;
  category: string;
  inStockOnly: boolean;
  sort: 'featured' | 'price-asc' | 'price-desc';
}

export type AnalyticsEventType = 'storefront_visit' | 'product_view';

export interface AnalyticsEventRecord {
  id: string;
  event_type: AnalyticsEventType;
  product_id: string;
  product_name: string;
  visitor_id: string;
  day_key: string;
  lang: Lang;
  createdAt?: string | number | null;
}

