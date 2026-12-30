import type { ProductWithUzs } from '../types/store';

export interface CartItem {
  productId: string;
  qty: number;
}

export function addItemToCart(cart: CartItem[], productId: string, maxQty = 99): CartItem[] {
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    return cart.map((item) =>
      item.productId === productId
        ? { ...item, qty: Math.min(maxQty, item.qty + 1) }
        : item
    );
  }
  return [...cart, { productId, qty: 1 }];
}

export function updateCartItemQty(
  cart: CartItem[],
  productId: string,
  delta: number,
  maxQty = 99
): CartItem[] {
  return cart
    .map((item) =>
      item.productId === productId
        ? { ...item, qty: Math.min(maxQty, item.qty + delta) }
        : item
    )
    .filter((item) => item.qty > 0);
}

export function removeCartItem(cart: CartItem[], productId: string): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function computeCartTotals(
  cart: CartItem[],
  products: ProductWithUzs[]
): { count: number; totalUsd: number; totalUzs: number } {
  const byId = new Map(products.map((p) => [p.id, p]));
  let count = 0;
  let totalUsd = 0;
  let totalUzs = 0;

  for (const item of cart) {
    const product = byId.get(item.productId);
    if (!product) continue;
    count += item.qty;
    totalUsd += product.base_price_usd * item.qty;
    totalUzs += product.price_uzs * item.qty;
  }

  return { count, totalUsd, totalUzs };
}

export const CART_STORAGE_KEY = 'tlx_cart_v1';

export function loadPersistedCart(
  storage?: Pick<Storage, 'getItem'> | null
): CartItem[] {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;
  if (!target) return [];

  try {
    const raw = target.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const sanitized: CartItem[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as { productId?: unknown }).productId === 'string' &&
        (entry as { productId: string }).productId.trim().length > 0 &&
        typeof (entry as { qty?: unknown }).qty === 'number'
      ) {
        const qty = Math.min(
          99,
          Math.max(1, Math.round((entry as { qty: number }).qty))
        );
        if (Number.isFinite(qty)) {
          sanitized.push({
            productId: (entry as { productId: string }).productId.trim(),
            qty,
          });
        }
      }
    }
    return sanitized.slice(0, 50);
  } catch {
    return [];
  }
}

export function savePersistedCart(
  cart: CartItem[],
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const target =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;
  if (!target) return;

  try {
    target.setItem(CART_STORAGE_KEY, JSON.stringify(cart.slice(0, 50)));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
