import type { Lang, Product, ProductWithUzs } from '../types/store';

export const DEFAULT_USD_TO_UZS = 12900;
export const DELIVERY_MIN_ORDER_UZS = 1_000_000;

export function qualifiesForDelivery(uzsAmount: number): boolean {
  return Number.isFinite(uzsAmount) && uzsAmount >= DELIVERY_MIN_ORDER_UZS;
}

export function remainingForDeliveryUzs(uzsAmount: number): number {
  if (!Number.isFinite(uzsAmount) || uzsAmount <= 0) return DELIVERY_MIN_ORDER_UZS;
  return Math.max(0, DELIVERY_MIN_ORDER_UZS - Math.round(uzsAmount));
}

/**
 * Computes displayed UZS price matching PostgreSQL view:
 * ROUND(base_price_usd * usd_to_uzs, -3)
 */
export function computeUzsPrice(basePriceUsd: number, usdToUzs: number): number {
  if (!Number.isFinite(basePriceUsd) || !Number.isFinite(usdToUzs) || basePriceUsd <= 0 || usdToUzs <= 0) {
    return 0;
  }
  return Math.round((basePriceUsd * usdToUzs) / 1000) * 1000;
}

/**
 * Computes monthly installment rounded to nearest 1,000 UZS.
 */
export function computeMonthlyInstallmentUzs(priceUzs: number, months: number): number {
  if (!Number.isFinite(priceUzs) || !Number.isFinite(months) || priceUzs <= 0 || months <= 0) {
    return 0;
  }
  return Math.round(priceUzs / months / 1000) * 1000;
}

/**
 * Formats integer UZS amount with narrow/regular spaces: "15 480 000 so'm"
 */
export function formatUzs(amount: number, lang: Lang = 'kaa'): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0);
  const grouped = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const suffix =
    lang === 'ru'
      ? 'сум'
      : lang === 'kaa-cyrl'
      ? 'сўм'
      : lang === 'uz'
      ? "so'm"
      : 'swm';
  return `${grouped} ${suffix}`;
}

/**
 * Formats USD equivalent in standard currency display: "$1,250"
 */
export function formatUsd(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Number.isInteger(safe) ? safe : Number(safe.toFixed(0));
  return `$${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Maps base USD products into dynamic UZS view rows.
 */
export function applyExchangeRate(products: Product[], usdToUzs: number): ProductWithUzs[] {
  return products.map((product) => {
    const price_uzs = computeUzsPrice(product.base_price_usd, usdToUzs);
    const monthly_uzs = computeMonthlyInstallmentUzs(price_uzs, product.installment_months);
    return {
      ...product,
      price_uzs,
      monthly_uzs,
    };
  });
}
