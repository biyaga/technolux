import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { computeCartTotals, type CartItem } from '../lib/cart';
import { resolveProductImageForTheme } from '../lib/catalogSeed';
import { getCopy, toPersistLang } from '../lib/i18n';
import {
  DELIVERY_MIN_ORDER_UZS,
  formatUsd,
  formatUzs,
  qualifiesForDelivery,
  remainingForDeliveryUzs,
} from '../lib/pricing';
import { createLeadDocument } from '../lib/storeRepo';
import { buildTelegramCartDeepLink } from '../lib/telegram';
import type { ThemeMode } from '../lib/theme';
import { readAttribution } from '../lib/utm';
import type { Lang, ProductWithUzs } from '../types/store';

export interface OrderConfirmation {
  orderId: string;
  customerName: string;
  totalUsd: number;
  totalUzs: number;
  telegramUrl: string;
}

interface CartDrawerProps {
  open: boolean;
  lang: Lang;
  theme: ThemeMode;
  currency: 'UZS' | 'USD';
  telegramUsername: string;
  cart: CartItem[];
  products: ProductWithUzs[];
  orderSuccess: OrderConfirmation | null;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onOrderSubmitted: (confirmation: OrderConfirmation) => void;
  onCloseOrderSuccess: () => void;
}

function CartThumb({ product, theme }: { product: ProductWithUzs; theme: ThemeMode }) {
  const { primary, fallback } = resolveProductImageForTheme(
    product.image_url,
    product.category,
    theme
  );
  const initialStage: 0 | 1 = primary !== fallback ? 0 : 1;
  const [stage, setStage] = useState<0 | 1 | 2>(initialStage);

  useEffect(() => {
    setStage(initialStage);
  }, [product.id, theme, primary, initialStage]);

  const src = stage === 0 ? primary : stage === 1 ? fallback : '';
  if (stage === 2 || !src) {
    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[var(--tl-media-bg)] text-[10px] font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
        {product.brand}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      referrerPolicy="no-referrer"
      onError={() => setStage((prev) => (prev === 0 ? 1 : 2))}
      className="h-16 w-16 shrink-0 rounded-lg bg-[var(--tl-media-bg)] object-cover"
    />
  );
}

export function CartDrawer({
  open,
  lang,
  theme,
  currency,
  telegramUsername,
  cart,
  products,
  orderSuccess,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderSubmitted,
  onCloseOrderSuccess,
}: CartDrawerProps) {
  const t = getCopy(lang);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const validCartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = productMap.get(item.productId);
          return product ? { item, product } : null;
        })
        .filter((x): x is { item: CartItem; product: ProductWithUzs } => x !== null),
    [cart, productMap]
  );
  const validCartRaw = useMemo(() => validCartItems.map((entry) => entry.item), [validCartItems]);
  const totals = useMemo(
    () => computeCartTotals(validCartRaw, products),
    [validCartRaw, products]
  );
  const deliveryEligible = qualifiesForDelivery(totals.totalUzs);
  const remainingUzs = remainingForDeliveryUzs(totals.totalUzs);
  const deliveryProgressPct = Math.min(
    100,
    Math.round((totals.totalUzs / DELIVERY_MIN_ORDER_UZS) * 100)
  );

  const formatAmt = (usd: number, uzs: number) =>
    currency === 'USD' ? formatUsd(usd) : formatUzs(uzs, lang);

  const tgCartDeepLink = useMemo(() => {
    const items = validCartItems.map(({ item, product }) => ({
      name: product.name,
      qty: item.qty,
      priceFormatted: formatAmt(product.base_price_usd * item.qty, product.price_uzs * item.qty),
    }));

    return buildTelegramCartDeepLink({
      storeUsername: telegramUsername,
      items,
      totalFormatted: `${formatUzs(totals.totalUzs, lang)} (${formatUsd(totals.totalUsd)})`,
      lang,
      customerName: name,
      phone,
      telegramHandle,
      deliveryNote: deliveryEligible ? t.lux.cartFree : t.lux.cartDeliveryPickup,
    });
  }, [
    validCartItems,
    telegramUsername,
    totals.totalUzs,
    totals.totalUsd,
    lang,
    name,
    phone,
    telegramHandle,
    currency,
    deliveryEligible,
    t.lux.cartFree,
    t.lux.cartDeliveryPickup,
  ]);

  useEffect(() => {
    if (!open && !orderSuccess) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (orderSuccess) onCloseOrderSuccess();
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, orderSuccess, onClose, onCloseOrderSuccess]);

  const ariaLabels: Record<
    Lang,
    { decrease: string; increase: string; remove: string; phone: string }
  > = {
    kaa: {
      decrease: 'Sanın azaytıw',
      increase: 'Sanın kóbeytiw',
      remove: 'Óshiriw',
      phone: 'Telefon nomeri',
    },
    'kaa-cyrl': {
      decrease: 'Санын азайтыў',
      increase: 'Санын көбейтиў',
      remove: 'Өшириў',
      phone: 'Телефон номери',
    },
    ru: {
      decrease: 'Уменьшить количество',
      increase: 'Увеличить количество',
      remove: 'Удалить',
      phone: 'Номер телефона',
    },
    uz: {
      decrease: 'Miqdorni kamaytirish',
      increase: "Miqdorni ko'paytirish",
      remove: "O'chirish",
      phone: 'Telefon raqami',
    },
  };
  const a11y = ariaLabels[lang];

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanTelegram = telegramHandle.trim().slice(0, 64);
    const digits = cleanPhone.replace(/\D/g, '').length;

    if (cleanName.length < 2 || digits < 7 || validCartItems.length === 0) {
      setError(t.modal.validationError);
      return;
    }

    setSubmitting(true);
    const orderId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemsSummary = validCartItems
      .map(({ item, product }) => `${product.name} x${item.qty}`)
      .join(', ');

    const attribution = readAttribution();
    const payload = {
      product_id: 'cart-inquiry',
      product_name: `${orderId}: ${itemsSummary}`.slice(0, 160),
      customer_name: cleanName.slice(0, 100),
      phone: cleanPhone,
      telegram_handle: cleanTelegram,
      lang: toPersistLang(lang),
      page_url: typeof window !== 'undefined' ? window.location.href.slice(0, 400) : '',
      utm_source: attribution.utm_source,
      utm_campaign: attribution.utm_campaign,
      utm_term: attribution.utm_term,
      gclid: attribution.gclid,
      estimated_uzs: totals.totalUzs,
      base_price_usd: totals.totalUsd,
    };

    const confirmedTelegramUrl = tgCartDeepLink;

    try {
      const [apiRes, firestoreRes] = await Promise.allSettled([
        fetch('/api/lead', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }),
        createLeadDocument(payload),
      ]);

      const apiSucceeded = apiRes.status === 'fulfilled' && apiRes.value.ok;
      const firestoreSucceeded = firestoreRes.status === 'fulfilled';

      if (!apiSucceeded && !firestoreSucceeded) {
        setError(t.modal.submitError);
        return;
      }

      onOrderSubmitted({
        orderId,
        customerName: cleanName,
        totalUsd: totals.totalUsd,
        totalUzs: totals.totalUzs,
        telegramUrl: confirmedTelegramUrl,
      });
      setName('');
      setPhone('');
      setTelegramHandle('');
    } catch {
      setError(t.modal.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50">
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[var(--tl-backdrop)] backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={t.lux.cartTitle}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-[var(--tl-border)] bg-[var(--tl-surface)] shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--tl-border-subtle)] px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-[var(--tl-gold)]" aria-hidden="true" />
                <h2 className="font-serif-display text-lg font-semibold text-[var(--tl-ink)]">
                  {t.lux.cartTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.modal.close}
                className="rounded-lg p-1.5 text-[var(--tl-ink-muted)] hover:bg-[var(--tl-bg-warm)] hover:text-[var(--tl-ink)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
              <div className="shrink-0 space-y-3 px-5 py-4">
              {validCartItems.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag
                    className="mx-auto mb-3 h-10 w-10 text-[var(--tl-gold)] opacity-45"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold text-[var(--tl-ink)]">
                    {t.lux.cartEmptyTitle}
                  </p>
                  <p className="mt-1 text-xs text-[var(--tl-ink-muted)]">
                    {t.lux.cartEmptySub}
                  </p>
                </div>
              ) : (
                validCartItems.map(({ item, product }) => (
                  <div
                    key={item.productId}
                    className="flex gap-3 rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] p-3"
                  >
                    <CartThumb product={product} theme={theme} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-sm font-semibold text-[var(--tl-ink)]">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId)}
                          aria-label={`${a11y.remove}: ${product.name}`}
                          className="shrink-0 text-[var(--tl-ink-muted)] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-0.5 font-mono text-xs text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] tabular-nums">
                        {formatAmt(product.base_price_usd, product.price_uzs)}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)]">
                          <button
                            type="button"
                            aria-label={a11y.decrease}
                            onClick={() => onUpdateQty(item.productId, -1)}
                            className="p-1.5 text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center font-mono text-xs font-semibold tabular-nums text-[var(--tl-ink)]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={a11y.increase}
                            onClick={() => onUpdateQty(item.productId, 1)}
                            className="p-1.5 text-[var(--tl-ink-secondary)] hover:text-[var(--tl-ink)] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-xs font-semibold text-[var(--tl-ink)] tabular-nums">
                          {formatAmt(
                            product.base_price_usd * item.qty,
                            product.price_uzs * item.qty
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {validCartItems.length > 0 && (
              <div className="mt-auto shrink-0 space-y-3 border-t border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)] p-4 sm:p-5">
                <div
                  data-testid="cart-delivery-status"
                  className={`rounded-xl border px-3 py-2.5 text-xs ${
                    deliveryEligible
                      ? 'border-[var(--tl-border-strong)] bg-[var(--tl-gold-soft)] text-[var(--tl-gold-text)] dark:text-[var(--tl-gold-text)]'
                      : 'border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] text-[var(--tl-ink-secondary)]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <Truck
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        deliveryEligible ? 'text-[var(--tl-gold)]' : 'text-[var(--tl-ink-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">
                      {deliveryEligible ? (
                        t.lux.cartDeliveryActiveBanner
                      ) : (
                        <>
                          {t.lux.cartDeliveryNeedMorePrefix}{' '}
                          <span className="font-mono font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] tabular-nums">
                            {formatUzs(remainingUzs, lang)}
                          </span>{' '}
                          {t.lux.cartDeliveryNeedMoreSuffix}
                        </>
                      )}
                    </p>
                  </div>
                  <svg
                    viewBox="0 0 100 4"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-black/45"
                  >
                    <rect
                      x="0"
                      y="0"
                      width={deliveryProgressPct}
                      height="4"
                      rx="2"
                      fill={theme === 'dark' ? '#D8B46F' : '#B88F3E'}
                    />
                  </svg>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[var(--tl-ink-secondary)]">
                    <span>{t.lux.cartSubtotalLabel}</span>
                    <span className="font-mono font-semibold text-[var(--tl-ink)] tabular-nums">
                      {formatAmt(totals.totalUsd, totals.totalUzs)}
                    </span>
                  </div>
                  <div
                    className={`flex justify-between ${
                      deliveryEligible
                        ? 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                        : 'text-[var(--tl-ink-muted)]'
                    }`}
                  >
                    <span>{t.lux.cartDeliveryLabel}</span>
                    <span className="font-semibold">
                      {deliveryEligible ? t.lux.cartFree : t.lux.cartDeliveryPickup}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--tl-border)] pt-2 text-base font-bold text-[var(--tl-ink)]">
                    <span>{t.lux.cartTotalLabel}</span>
                    <span className="font-mono text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] tabular-nums">
                      {formatAmt(totals.totalUsd, totals.totalUzs)}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-2.5 pt-1" noValidate>
                  <label htmlFor="co-name" className="sr-only">
                    {t.lux.phName}
                  </label>
                  <input
                    id="co-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.lux.phName}
                    className="w-full rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3 py-2 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] outline-none focus:border-[var(--tl-gold)]"
                  />

                  <label htmlFor="co-phone" className="sr-only">
                    {a11y.phone}
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3 py-2 font-mono text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] outline-none focus:border-[var(--tl-gold)]"
                  />

                  <label htmlFor="co-telegram" className="sr-only">
                    {t.lux.phTelegram}
                  </label>
                  <input
                    id="co-telegram"
                    type="text"
                    value={telegramHandle}
                    onChange={(e) => setTelegramHandle(e.target.value)}
                    placeholder={t.lux.phTelegram}
                    className="w-full rounded-xl border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3 py-2 text-sm text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] outline-none focus:border-[var(--tl-gold)]"
                  />

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="gold-gradient w-full rounded-lg py-3 text-sm font-semibold shadow-sm transition-opacity disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? t.modal.submitting : t.lux.btnPlaceOrder}
                  </button>

                  <a
                    href={tgCartDeepLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border hairline-gold bg-[var(--tl-surface)] py-2.5 text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] transition-colors hover:border-[var(--tl-border-strong)]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[var(--tl-gold)]" aria-hidden="true" />
                    <span>{t.lux.btnDirectTelegram}</span>
                  </a>
                </form>
              </div>
            )}
            </div>
          </aside>
        </div>
      )}

      {/* Inquiry Ready & Telegram Link Modal */}
      {orderSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--tl-backdrop)] p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseOrderSuccess();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-success-title"
            data-testid="order-success-modal"
            className="relative w-full max-w-md space-y-4 rounded-2xl border hairline-gold bg-[var(--tl-surface)] p-7 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--tl-gold-soft)] text-[var(--tl-gold)]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h3
              id="order-success-title"
              className="font-serif-display text-2xl font-semibold text-[var(--tl-ink)]"
            >
              {t.lux.orderOkTitle}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--tl-ink-secondary)]">
              {t.lux.orderOkSub}
            </p>
            <p className="text-sm leading-relaxed text-[var(--tl-ink-secondary)]">
              <span className="font-mono font-bold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {orderSuccess.orderId}
              </span>{' '}
              · {orderSuccess.customerName} ·{' '}
              <span className="font-mono font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
                {formatAmt(orderSuccess.totalUsd, orderSuccess.totalUzs)}
              </span>
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={orderSuccess.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-gradient inline-flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.modal.openTelegram}</span>
              </a>
              <button
                type="button"
                onClick={onCloseOrderSuccess}
                className="w-full rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] py-2.5 text-xs font-semibold text-[var(--tl-ink)] hover:border-[var(--tl-border-strong)] cursor-pointer"
              >
                {t.lux.btnContinue}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
