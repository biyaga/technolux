import type { Lang, UtmAttribution } from '../types/store';

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeTelegramUsername(username: string): string {
  return username.replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '') || 'technolux_admin';
}

export function normalizeTelegramChatId(chatId: string): string {
  const trimmed = chatId.trim();
  if (!trimmed) return '';
  if (/^-?\d+$/.test(trimmed)) return trimmed;
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function buildTelegramDeepLink(
  storeUsername: string,
  productName: string,
  lang: Lang,
  priceUzsFormatted?: string
): string {
  const safeUser = normalizeTelegramUsername(storeUsername);
  const price = priceUzsFormatted ? ` (${priceUzsFormatted})` : '';
  const text =
    lang === 'ru'
      ? `Здравствуйте! Хочу проконсультироваться по товару: ${productName}${price}. Подскажите условия и доставку в Нукусе.`
      : lang === 'kaa-cyrl'
      ? `Сәлем! Усы техника бойынша кеңес алажақ едим: ${productName}${price}. Нөкис бойлап жеткерип бериў ҳәм бөлип төлеў шәртлерин айтып бере аласыз ба?`
      : lang === 'uz'
      ? `Salom! Ushbu texnika boʻyicha maslahat olmoqchi edim: ${productName}${price}. Nukus boʻylab yetkazib berish va boʻlib toʻlash shartlarini ayta olasizmi?`
      : `Sálem! Usı texnika boyınsha keńes alajaq edim: ${productName}${price}. Nókis boylap jetkerip beriw hám bólip tólew shártlerin aytıp bere alasız ba?`;

  return `https://t.me/${safeUser}?text=${encodeURIComponent(text)}`;
}

export interface TelegramCartItemInput {
  name: string;
  qty: number;
  priceFormatted: string;
}

export function buildTelegramCartDeepLink(params: {
  storeUsername: string;
  items: TelegramCartItemInput[];
  totalFormatted: string;
  lang: Lang;
  customerName?: string;
  phone?: string;
  telegramHandle?: string;
  deliveryNote?: string;
  payment?: string;
}): string {
  const safeUser = normalizeTelegramUsername(params.storeUsername);
  const itemLines = params.items
    .map((item) => `• ${item.name} × ${item.qty} — ${item.priceFormatted}`)
    .join('\n');

  const contactParts: string[] = [];
  if (params.customerName?.trim()) {
    const label =
      params.lang === 'ru'
        ? 'Имя'
        : params.lang === 'kaa-cyrl'
        ? 'Аты'
        : params.lang === 'uz'
        ? 'Ismi'
        : 'Atı';
    contactParts.push(`${label}: ${params.customerName.trim()}`);
  }
  if (params.phone?.trim()) {
    const label = params.lang === 'ru' || params.lang === 'kaa-cyrl' ? 'Телефон' : 'Telefon';
    contactParts.push(`${label}: ${params.phone.trim()}`);
  }
  if (params.telegramHandle?.trim()) {
    contactParts.push(`Telegram: ${params.telegramHandle.trim()}`);
  }
  if (params.deliveryNote?.trim()) {
    const label =
      params.lang === 'ru'
        ? 'Доставка'
        : params.lang === 'kaa-cyrl'
        ? 'Жеткериў'
        : params.lang === 'uz'
        ? 'Yetkazish'
        : 'Jetkeriw';
    contactParts.push(`${label}: ${params.deliveryNote.trim()}`);
  }
  if (params.payment?.trim()) {
    const label =
      params.lang === 'ru'
        ? 'Способ'
        : params.lang === 'kaa-cyrl'
        ? 'Төлем түри'
        : params.lang === 'uz'
        ? 'Toʻlov turi'
        : 'Tólem túri';
    contactParts.push(`${label}: ${params.payment.trim()}`);
  }

  const header =
    params.lang === 'ru'
      ? 'Здравствуйте! Хочу уточнить цену и условия заказа по выбранным товарам:'
      : params.lang === 'kaa-cyrl'
      ? 'Сәлем! Сайланған товарлар бойынша баҳа ҳәм жеткерип бериў шәртлерин билмекши едим:'
      : params.lang === 'uz'
      ? 'Salom! Tanlangan mahsulotlar boʻyicha narx va yetkazib berish shartlarini bilmoqchi edim:'
      : 'Sálem! Saylanǵan tovarlar boyınsha baha hám jetkerip beriw shártlerin bilmekshi edim:';
  const totalLine =
    params.lang === 'ru'
      ? `Общая цена: ${params.totalFormatted}`
      : params.lang === 'kaa-cyrl'
      ? `Улыўма баҳа: ${params.totalFormatted}`
      : params.lang === 'uz'
      ? `Umumiy narx: ${params.totalFormatted}`
      : `Ulıwma baha: ${params.totalFormatted}`;

  const sections = [header, itemLines, totalLine];
  if (contactParts.length > 0) {
    sections.push(contactParts.join(' | '));
  }

  return `https://t.me/${safeUser}?text=${encodeURIComponent(sections.filter(Boolean).join('\n\n'))}`;
}

export interface TelegramLeadPayload extends UtmAttribution {
  productName: string;
  customerName: string;
  phone: string;
  telegramHandle?: string;
  lang: Lang;
  estimatedUzsFormatted: string;
  basePriceUsd: number;
  pageUrl: string;
}

export function formatTelegramLeadHtml(lead: TelegramLeadPayload): string {
  const lines = [
    `<b>🔔 Klient bar. Admin Panelge kir!</b>`,
    `<i>TechnoLux Nukus — New Order Notification</i>`,
    ``,
    `<b>Product:</b> ${escapeHtml(lead.productName)}`,
    `<b>Total:</b> ${escapeHtml(lead.estimatedUzsFormatted)} ($${escapeHtml(String(lead.basePriceUsd))})`,
    `<b>Client:</b> ${escapeHtml(lead.customerName)}`,
    `<b>Phone:</b> ${escapeHtml(lead.phone)}`,
  ];

  if (lead.telegramHandle) {
    lines.push(`<b>Telegram:</b> ${escapeHtml(lead.telegramHandle)}`);
  }

  lines.push(`<b>Lang:</b> ${lead.lang.toUpperCase()}`);

  const attrParts: string[] = [];
  if (lead.utm_source) attrParts.push(`src=${escapeHtml(lead.utm_source)}`);
  if (lead.utm_campaign) attrParts.push(`cmp=${escapeHtml(lead.utm_campaign)}`);
  if (lead.utm_term) attrParts.push(`term=${escapeHtml(lead.utm_term)}`);
  if (lead.gclid) attrParts.push(`gclid=${escapeHtml(lead.gclid.slice(0, 32))}`);

  if (attrParts.length > 0) {
    lines.push(`<b>Attribution:</b> ${attrParts.join(' | ')}`);
  }

  if (lead.pageUrl) {
    lines.push(`<b>Page:</b> ${escapeHtml(lead.pageUrl.slice(0, 200))}`);
  }

  return lines.join('\n');
}
