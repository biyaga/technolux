import type { Lang } from '../types/store';

export interface RepairServiceItem {
  id: string;
  priceUsd: number;
  time: Record<Lang, string>;
  icon: 'stethoscope' | 'monitor' | 'wind' | 'printer' | 'hard-drive' | 'cpu';
  name: Record<Lang, string>;
  desc: Record<Lang, string>;
}

export interface RepairTicket {
  id: string;
  customer: string;
  deviceType: string;
  model: string;
  serviceKaa: string;
  serviceRu: string;
  step: 1 | 2 | 3 | 4;
  etaKaa: string;
  etaRu: string;
  noteKaa: string;
  noteRu: string;
  createdAt: string;
}

export const REPAIR_SERVICES: RepairServiceItem[] = [
  {
    id: 'srv-diag',
    priceUsd: 12,
    time: { kaa: '90 min', 'kaa-cyrl': '90 мин', ru: '90 мин', uz: '90 daq' },
    icon: 'stethoscope',
    name: {
      kaa: 'Tolıq diagnostika',
      'kaa-cyrl': 'Толық диагностика',
      ru: 'Полная диагностика',
      uz: "To'liq diagnostika",
    },
    desc: {
      kaa: 'Kompyuter, noutbuk yamasa printerdi tekserip, anıq bahasın aytamız.',
      'kaa-cyrl': 'Компьютер, ноутбук ямаса принтерди тексерип, анық баҳасын айтамыз.',
      ru: 'Проверка аппаратной части ПК, ноутбука или принтера с точной сметой.',
      uz: 'Kompyuter, noutbuk yoki printerni tekshirib, aniq narxini aytamiz.',
    },
  },
  {
    id: 'srv-screen',
    priceUsd: 60,
    time: { kaa: 'Sol kúni', 'kaa-cyrl': 'Сол күни', ru: 'В тот же день', uz: "O'sha kuni" },
    icon: 'monitor',
    name: {
      kaa: 'Ekran almastırıw',
      'kaa-cyrl': 'Экран алмастырыў',
      ru: 'Замена экрана',
      uz: 'Ekran almashtirish',
    },
    desc: {
      kaa: 'Sınǵan yamasa islemey qalǵan noutbuk matritsaların originalı menen almastıramız.',
      'kaa-cyrl': 'Сынған ямаса ислемей қалған ноутбук матрицаларын оригиналы менен алмастырамыз.',
      ru: 'Замена разбитых или неисправных матриц ноутбуков с гарантией.',
      uz: 'Singan yoki ishlamay qolgan noutbuk matritsalarini kafolat bilan almashtiramiz.',
    },
  },
  {
    id: 'srv-thermal',
    priceUsd: 20,
    time: { kaa: '2–3 saat', 'kaa-cyrl': '2–3 саат', ru: '2–3 часа', uz: '2–3 soat' },
    icon: 'wind',
    name: {
      kaa: 'Tazalaw hám termopasta',
      'kaa-cyrl': 'Тазалаў ҳәм термопаста',
      ru: 'Чистка и термопаста',
      uz: 'Tozalash va termopasta',
    },
    desc: {
      kaa: 'Shańnan tazalaw hám qızıwdı toqtatıw ushın sapalı termopasta jaǵıw.',
      'kaa-cyrl': 'Шаңнан тазалаў ҳәм қызыўды тоқтатыў ушын сапалы термопаста жағыў.',
      ru: 'Чистка от пыли и замена термопасты для защиты от перегрева.',
      uz: "Changdan tozalash va qizib ketishdan himoya qilish uchun sifatli termopasta surtish.",
    },
  },
  {
    id: 'srv-printer',
    priceUsd: 10,
    time: { kaa: '30–60 min', 'kaa-cyrl': '30–60 мин', ru: '30–60 мин', uz: '30–60 daq' },
    icon: 'printer',
    name: {
      kaa: 'Printer ońlaw hám zapravka',
      'kaa-cyrl': 'Принтер оңлаў ҳәм заправка',
      ru: 'Ремонт и заправка принтеров',
      uz: "Printer ta'mirlash va zapravka",
    },
    desc: {
      kaa: 'Kartridj toltırıw, qaǵaz tartıw roliklerin tazalaw hám printerdi sazlaw.',
      'kaa-cyrl': 'Картридж толтырыў, қағаз тартыў роликлерин тазалаў ҳәм принтерди сазлаў.',
      ru: 'Заправка картриджей, замена роликов и настройка печати.',
      uz: "Kartrij to'ldirish, qog'oz tortish roliklarini almashtirish va printerni sozlash.",
    },
  },
  {
    id: 'srv-os',
    priceUsd: 15,
    time: { kaa: '2 saat', 'kaa-cyrl': '2 саат', ru: '2 часа', uz: '2 soat' },
    icon: 'hard-drive',
    name: {
      kaa: 'Windows / drayver ornatıw',
      'kaa-cyrl': 'Windows / драйвер орнатыў',
      ru: 'Установка Windows и ПО',
      uz: "Windows va dastur o'rnatish",
    },
    desc: {
      kaa: 'Taza sistema, drayverler, ofis programmaları hám antivirustı ornatıw.',
      'kaa-cyrl': 'Таза система, драйверлер, офис программалары ҳәм антивирусты орнатыў.',
      ru: 'Чистая установка ОС, драйверов, офисных программ и антивируса.',
      uz: "Toza tizim, drayverlar, ofis dasturlari va antivirusni o'rnatish.",
    },
  },
  {
    id: 'srv-board',
    priceUsd: 75,
    time: { kaa: '2–4 kún', 'kaa-cyrl': '2–4 күн', ru: '2–4 дня', uz: '2–4 kun' },
    icon: 'cpu',
    name: {
      kaa: 'Ana plata hám batareya',
      'kaa-cyrl': 'Ана плата ҳәм батарея',
      ru: 'Плата и замена батареи',
      uz: 'Ona plata va batareya',
    },
    desc: {
      kaa: 'Zaryadka portın paykalaw, batareya almastırıw hám quramalı elektron ońlaw.',
      'kaa-cyrl': 'Зарядка портын пайкалаў, батарея алмастырыў ҳәм қурамалы электрон оңлаў.',
      ru: 'Ремонт разъёмов питания, замена аккумуляторов и сложный ремонт плат.',
      uz: "Quvvat portini ta'mirlash, batareya almashtirish va murakkab elektron ta'mir.",
    },
  },
];

export const DEFAULT_REPAIR_TICKETS: Record<string, RepairTicket> = {
  'TLX-1042': {
    id: 'TLX-1042',
    customer: 'Azamat J.',
    deviceType: 'Printer',
    model: 'HP LaserJet M135',
    serviceKaa: 'Printer ońlaw hám zapravka',
    serviceRu: 'Ремонт и заправка принтеров',
    step: 3,
    etaKaa: 'Búgin, 18:00',
    etaRu: 'Сегодня, 18:00',
    noteKaa: 'Kartridj tazalandı hám toltırıldı, qaǵaz tartıw mexanizmi tekserilmekte.',
    noteRu: 'Картридж очищен и заправлен, идёт тестирование подачи бумаги.',
    createdAt: '2026-12-24T09:00:00Z',
  },
  'TLX-1089': {
    id: 'TLX-1089',
    customer: 'Gúlziyra M.',
    deviceType: 'Laptop',
    model: 'Lenovo IdeaPad 5',
    serviceKaa: 'Tazalaw hám termopasta',
    serviceRu: 'Чистка и термопаста',
    step: 4,
    etaKaa: 'Tayar!',
    etaRu: 'Готово!',
    noteKaa: 'Jumıs tolıq juwmaqlandı. Nókis q., Qıyat kóshesi, 30 adresinen alıp kete alasız.',
    noteRu: 'Работа завершена. Можно забрать по адресу: г. Нукус, ул. Кият, 30.',
    createdAt: '2026-12-23T14:30:00Z',
  },
};

export function normalizeTicketId(raw: string): string {
  return raw.trim().toUpperCase();
}

export function generateRepairTicketId(existing: Record<string, RepairTicket>): string {
  for (let i = 0; i < 20; i += 1) {
    const code = `TLX-${Math.floor(2000 + Math.random() * 7999)}`;
    if (!existing[code]) return code;
  }
  return `TLX-${Date.now().toString().slice(-4)}`;
}

export function createRepairTicketRecord(
  input: {
    customer: string;
    deviceType: string;
    model: string;
    serviceId: string;
  },
  existing: Record<string, RepairTicket>
): RepairTicket {
  const srv = REPAIR_SERVICES.find((item) => item.id === input.serviceId) ?? REPAIR_SERVICES[0];
  const id = generateRepairTicketId(existing);
  return {
    id,
    customer: input.customer.trim(),
    deviceType: input.deviceType,
    model: input.model.trim(),
    serviceKaa: srv.name.kaa,
    serviceRu: srv.name.ru,
    step: 1,
    etaKaa: 'Tez arada',
    etaRu: 'Скоро',
    noteKaa: `${srv.name.kaa} boyınsha buyırtpa qabıl etildi. Nókis q., Qıyat kóshesi, 30.`,
    noteRu: `Заявка на услугу «${srv.name.ru}» принята. Адрес: г. Нукус, ул. Кият, 30.`,
    createdAt: new Date().toISOString(),
  };
}

export function lookupRepairTicket(
  tickets: Record<string, RepairTicket>,
  rawId: string
): RepairTicket | null {
  const normalized = normalizeTicketId(rawId);
  if (!normalized) return null;
  return tickets[normalized] ?? null;
}

const STORAGE_KEY = 'technolux_repair_tickets_v1';
const LEGACY_STORAGE_KEY = 'texnodom_repair_tickets_v1';

export function loadStoredRepairTickets(): Record<string, RepairTicket> {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_REPAIR_TICKETS };
    const parsed = JSON.parse(raw) as Record<string, RepairTicket>;
    return { ...DEFAULT_REPAIR_TICKETS, ...parsed };
  } catch {
    return { ...DEFAULT_REPAIR_TICKETS };
  }
}

export function saveStoredRepairTickets(tickets: Record<string, RepairTicket>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
