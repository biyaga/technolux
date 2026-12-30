import type { Lang, ProductCategory } from '../types/store';

export interface CategorySpecFieldMeta {
  label: string;
  placeholder: string;
}

export interface CategorySpecMeta {
  cpu: CategorySpecFieldMeta;
  ram: CategorySpecFieldMeta;
  gpu: CategorySpecFieldMeta;
  ssd: CategorySpecFieldMeta;
  display: CategorySpecFieldMeta;
}

export interface CategorySegmentOption {
  id: string;
  label: Record<Lang, string>;
}

export type CategoryGroupId = 'computers' | 'office' | 'infrastructure';

export interface CategoryGroupDefinition {
  id: CategoryGroupId;
  title: Record<Lang, string>;
  categoryIds: ProductCategory[];
}

export interface CategoryDefinition {
  id: ProductCategory;
  group: CategoryGroupId;
  label: Record<Lang, string>;
  shortLabel: Record<Lang, string>;
  specMeta: CategorySpecMeta;
  segments: CategorySegmentOption[];
}

const COMPUTER_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'CPU', placeholder: 'Core i7-14700HX' },
  ram: { label: 'RAM', placeholder: '16 GB DDR5' },
  gpu: { label: 'GPU', placeholder: 'RTX 4060 8GB' },
  ssd: { label: 'SSD', placeholder: '1 TB NVMe SSD' },
  display: { label: 'Display', placeholder: '15.6" FHD 144Hz' },
};

const DISPLAY_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Panel / Matrix', placeholder: 'IPS / OLED / VA' },
  ram: { label: 'Refresh Rate', placeholder: '144Hz / 165Hz / 240Hz' },
  gpu: { label: 'Resolution / Color', placeholder: '2K QHD · sRGB 99%' },
  ssd: { label: 'Ports / Connectivity', placeholder: 'HDMI 2.1, DisplayPort, USB-C' },
  display: { label: 'Screen Size / Brightness', placeholder: '27" · 350 nits' },
};

const PRINTER_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Print Technology', placeholder: 'Laser / Inkjet / Color' },
  ram: { label: 'Print Speed', placeholder: '22 ppm / A4' },
  gpu: { label: 'Functions', placeholder: 'Print / Scan / Copy / Duplex' },
  ssd: { label: 'Connectivity', placeholder: 'USB, Wi-Fi, Ethernet' },
  display: { label: 'Cartridge / Format', placeholder: 'A4 · Cartridge 106A / CISS' },
};

const USB_FLASH_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Interface', placeholder: 'USB 3.2 Gen 1 / Type-C' },
  ram: { label: 'Capacity', placeholder: '64 GB / 128 GB' },
  gpu: { label: 'Read Speed', placeholder: 'Up to 150 MB/s' },
  ssd: { label: 'Write Speed / Body', placeholder: 'Metal / Capless' },
  display: { label: 'Color / Compatibility', placeholder: 'Black · Windows / macOS' },
};

const UPS_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Power Rating', placeholder: '1000VA / 600W' },
  ram: { label: 'Input Voltage', placeholder: '140–300V AVR' },
  gpu: { label: 'Outlets / Type', placeholder: '4 × Schuko / Line-Interactive' },
  ssd: { label: 'Battery / Backup', placeholder: '12V 9Ah · 10–20 min' },
  display: { label: 'Protection / Screen', placeholder: 'LCD · Surge & Short-circuit' },
};

const PROJECTOR_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Technology', placeholder: '3LCD / DLP / LED' },
  ram: { label: 'Brightness', placeholder: '3800 ANSI Lumens' },
  gpu: { label: 'Resolution', placeholder: 'Full HD 1080p / 4K' },
  ssd: { label: 'Ports', placeholder: 'HDMI, VGA, USB, Wi-Fi' },
  display: { label: 'Projection Size / Throw', placeholder: '40"–300" · Auto Keystone' },
};

const NETWORK_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Wi-Fi Standard', placeholder: 'Wi-Fi 6 (AX3000)' },
  ram: { label: 'Speed', placeholder: 'Up to 3000 Mbps' },
  gpu: { label: 'Bands / Antennas', placeholder: 'Dual-Band · 4 Antennas' },
  ssd: { label: 'Ports', placeholder: '1× WAN + 4× Gigabit LAN' },
  display: { label: 'Coverage / Mode', placeholder: '4G LTE / Mesh / Router' },
};

const COMPONENT_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Type / Socket', placeholder: 'DDR5 / AM5 / LGA1700 / NVMe' },
  ram: { label: 'Capacity / Wattage', placeholder: '16 GB / 750W / 1 TB' },
  gpu: { label: 'Chipset / Series', placeholder: '80+ Gold / PCIe 4.0' },
  ssd: { label: 'Interface / Speed', placeholder: '5600 MHz / 7000 MB/s' },
  display: { label: 'Form Factor / Cooling', placeholder: 'ATX / M.2 2280 / Dual Fan' },
};

const TABLET_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Processor', placeholder: 'Snapdragon / Apple M2' },
  ram: { label: 'RAM', placeholder: '8 GB' },
  gpu: { label: 'Camera / Network', placeholder: 'Wi-Fi + LTE / 12 MP' },
  ssd: { label: 'Storage', placeholder: '128 GB / 256 GB' },
  display: { label: 'Display', placeholder: '11" IPS 120Hz' },
};

const CONSUMABLE_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Type', placeholder: 'Cartridge / Toner / Ink / Paper' },
  ram: { label: 'Volume / Yield', placeholder: '1500 pages / 100 ml' },
  gpu: { label: 'Color', placeholder: 'Black / CMYK' },
  ssd: { label: 'Compatibility', placeholder: 'HP / Canon / Epson / Xerox' },
  display: { label: 'Pack / Origin', placeholder: 'Original / High-Yield' },
};

const SECURITY_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Device Type', placeholder: 'IP Camera / DVR / NVR' },
  ram: { label: 'Channels / Sensor', placeholder: '8CH / 4MP CMOS' },
  gpu: { label: 'Resolution / Lens', placeholder: '2K 4MP · 2.8mm' },
  ssd: { label: 'Storage / Network', placeholder: 'PoE · SATA up to 8TB / microSD' },
  display: { label: 'Protection / Night', placeholder: 'IP67 · IR 30m / ColorVu' },
};

/**
 * Exact 14 Texnika katalogı categories requested by TechnoLux Nukus,
 * each paired with its own category-aligned Segment options.
 */
export const CATALOG_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'monitors',
    group: 'computers',
    label: {
      kaa: 'LED/IPS/OLED MONITORLARÍ',
      'kaa-cyrl': 'LED/IPS/OLED МОНИТОРЛАРЫ',
      ru: 'LED/IPS/OLED МОНИТОРЫ',
      uz: 'LED/IPS/OLED MONITORLAR',
    },
    shortLabel: {
      kaa: 'Monitorlar',
      'kaa-cyrl': 'Мониторлар',
      ru: 'Мониторы',
      uz: 'Monitorlar',
    },
    specMeta: DISPLAY_SPEC_META,
    segments: [
      { id: 'monitor-office', label: { kaa: 'Ofis hám oqıw', 'kaa-cyrl': 'Офис ҳәм оқыў', ru: 'Офис и учёба', uz: "Ofis va o'qish" } },
      { id: 'monitor-gaming', label: { kaa: 'Oyın (144Hz+)', 'kaa-cyrl': 'Ойын (144Hz+)', ru: 'Игровые (144Hz+)', uz: "O'yin (144Hz+)" } },
      { id: 'monitor-design', label: { kaa: 'Dizayn (IPS / OLED)', 'kaa-cyrl': 'Дизайн (IPS / OLED)', ru: 'Дизайн (IPS / OLED)', uz: 'Dizayn (IPS / OLED)' } },
      { id: 'monitor-curved', label: { kaa: 'Qıysıq / Ultrawide', 'kaa-cyrl': 'Қыйсық / Ultrawide', ru: 'Изогнутые / Ultrawide', uz: 'Egri / Ultrawide' } },
    ],
  },
  {
    id: 'mfo',
    group: 'office',
    label: {
      kaa: 'MFO (printer, skaner, kseroks)',
      'kaa-cyrl': 'МФО (принтер, сканер, ксерокс)',
      ru: 'МФУ (принтер, сканер, ксерокс)',
      uz: 'MFP (printer, skaner, kseroks)',
    },
    shortLabel: {
      kaa: 'MFO',
      'kaa-cyrl': 'МФО',
      ru: 'МФУ',
      uz: 'MFP',
    },
    specMeta: PRINTER_SPEC_META,
    segments: [
      { id: 'mfo-laser-mono', label: { kaa: 'Lazer (qara-aq)', 'kaa-cyrl': 'Лазер (қара-ақ)', ru: 'Лазерные (ч/б)', uz: 'Lazer (oq-qora)' } },
      { id: 'mfo-laser-color', label: { kaa: 'Lazer (reńli)', 'kaa-cyrl': 'Лазер (реңли)', ru: 'Лазерные (цветные)', uz: 'Lazer (rangli)' } },
      { id: 'mfo-inkjet', label: { kaa: 'Struylı (SNPCh)', 'kaa-cyrl': 'Струйлы (СНПЧ)', ru: 'Струйные (СНПЧ)', uz: 'Purkagichli (SNCh)' } },
      { id: 'mfo-a3', label: { kaa: 'A3 / Ofis', 'kaa-cyrl': 'A3 / Офис', ru: 'A3 / Офисные', uz: 'A3 / Ofis' } },
    ],
  },
  {
    id: 'usb-flash',
    group: 'infrastructure',
    label: {
      kaa: 'USB FLESH-DISKLER',
      'kaa-cyrl': 'USB ФЛЕШ-ДИСКЛЕР',
      ru: 'USB ФЛЕШ-НАКОПИТЕЛИ',
      uz: 'USB FLESH-DISKLAR',
    },
    shortLabel: {
      kaa: 'Flesh-diskler',
      'kaa-cyrl': 'Флеш-дисклер',
      ru: 'Флеш-диски',
      uz: 'Flesh-disklar',
    },
    specMeta: USB_FLASH_SPEC_META,
    segments: [
      { id: 'usb-3', label: { kaa: 'USB 3.0 / 3.2', 'kaa-cyrl': 'USB 3.0 / 3.2', ru: 'USB 3.0 / 3.2', uz: 'USB 3.0 / 3.2' } },
      { id: 'usb-type-c', label: { kaa: 'Type-C / OTG', 'kaa-cyrl': 'Type-C / OTG', ru: 'Type-C / OTG', uz: 'Type-C / OTG' } },
      { id: 'usb-metal', label: { kaa: 'Metall / Qorǵalǵan', 'kaa-cyrl': 'Металл / Қорғалған', ru: 'Металл / Защищённые', uz: 'Metall / Himoyalangan' } },
      { id: 'usb-high-speed', label: { kaa: 'Kóp kólemli (128GB+)', 'kaa-cyrl': 'Көп көлемли (128GB+)', ru: 'Большой объём (128GB+)', uz: 'Katta hajmli (128GB+)' } },
    ],
  },
  {
    id: 'ups',
    group: 'infrastructure',
    label: {
      kaa: 'ÚZLIKSIZ TÁMIYINLEW BLOKLARÍ, STABILIZATORLAR',
      'kaa-cyrl': 'ҮЗЛИКСИЗ ТӘМИЙИНЛЕЎ БЛОКЛАРЫ, СТАБИЛИЗАТОРЛАР',
      ru: 'ИБП, СТАБИЛИЗАТОРЫ',
      uz: 'UZLUKSIZ QUVVAT BLOKLARI, STABILIZATORLAR',
    },
    shortLabel: {
      kaa: 'UPS / Stabilizator',
      'kaa-cyrl': 'UPS / Стабилизатор',
      ru: 'ИБП / Стабилизаторы',
      uz: 'UPS / Stabilizator',
    },
    specMeta: UPS_SPEC_META,
    segments: [
      { id: 'ups-home', label: { kaa: 'UPS (úy / ofis)', 'kaa-cyrl': 'UPS (үй / офис)', ru: 'ИБП (дом / офис)', uz: 'UPS (uy / ofis)' } },
      { id: 'ups-server', label: { kaa: 'UPS (online / server)', 'kaa-cyrl': 'UPS (онлайн / сервер)', ru: 'ИБП (онлайн / сервер)', uz: 'UPS (onlayn / server)' } },
      { id: 'stabilizer-relay', label: { kaa: 'Stabilizator', 'kaa-cyrl': 'Стабилизатор', ru: 'Стабилизаторы', uz: 'Stabilizator' } },
      { id: 'surge-protector', label: { kaa: 'Set filtri / AVR', 'kaa-cyrl': 'Сет фильтри / AVR', ru: 'Сетевые фильтры / AVR', uz: 'Tarmoq filtri / AVR' } },
    ],
  },
  {
    id: 'desktop-pc',
    group: 'computers',
    label: {
      kaa: 'JEKE KOMPYUTERLER',
      'kaa-cyrl': 'ЖЕКЕ КОМПЬЮТЕРЛЕР',
      ru: 'ПЕРСОНАЛЬНЫЕ КОМПЬЮТЕРЫ',
      uz: 'SHAXSIY KOMPYUTERLAR',
    },
    shortLabel: {
      kaa: 'Jeke kompyuterler',
      'kaa-cyrl': 'Жеке компьютерлер',
      ru: 'ПК',
      uz: 'Kompyuterlar',
    },
    specMeta: COMPUTER_SPEC_META,
    segments: [
      { id: 'office', label: { kaa: 'Ofis hám oqıw', 'kaa-cyrl': 'Офис ҳәм оқыў', ru: 'Офис и учёба', uz: "Ofis va o'qish" } },
      { id: 'gaming', label: { kaa: 'Oyın PC', 'kaa-cyrl': 'Ойын PC', ru: 'Игровые ПК', uz: "O'yin PK" } },
      { id: 'workstation', label: { kaa: 'Jumıs stanciyası', 'kaa-cyrl': 'Жумыс станциясы', ru: 'Рабочая станция', uz: 'Ish stansiyasi' } },
      { id: 'mini-pc', label: { kaa: 'Mini PC', 'kaa-cyrl': 'Мини PC', ru: 'Мини-ПК', uz: 'Mini PK' } },
    ],
  },
  {
    id: 'monoblock',
    group: 'computers',
    label: {
      kaa: 'MONOBLOKLAR',
      'kaa-cyrl': 'МОНОБЛОКЛАР',
      ru: 'МОНОБЛОКИ',
      uz: 'MONOBLOKLAR',
    },
    shortLabel: {
      kaa: 'Monobloklar',
      'kaa-cyrl': 'Моноблоклар',
      ru: 'Моноблоки',
      uz: 'Monobloklar',
    },
    specMeta: COMPUTER_SPEC_META,
    segments: [
      { id: 'office', label: { kaa: 'Ofis hám biznes', 'kaa-cyrl': 'Офис ҳәм бизнес', ru: 'Офис и бизнес', uz: 'Ofis va biznes' } },
      { id: 'workstation', label: { kaa: 'Dizayn hám montaj', 'kaa-cyrl': 'Дизайн ҳәм монтаж', ru: 'Дизайн и монтаж', uz: 'Dizayn va montaj' } },
      { id: 'home', label: { kaa: 'Úy hám oqıw', 'kaa-cyrl': 'Үй ҳәм оқыў', ru: 'Дом и учёба', uz: "Uy va o'qish" } },
    ],
  },
  {
    id: 'printers',
    group: 'office',
    label: {
      kaa: 'PRINTERLER',
      'kaa-cyrl': 'ПРИНТЕРЛЕР',
      ru: 'ПРИНТЕРЫ',
      uz: 'PRINTERLAR',
    },
    shortLabel: {
      kaa: 'Printerler',
      'kaa-cyrl': 'Принтерлер',
      ru: 'Принтеры',
      uz: 'Printerlar',
    },
    specMeta: PRINTER_SPEC_META,
    segments: [
      { id: 'printer-laser-mono', label: { kaa: 'Lazer (qara-aq)', 'kaa-cyrl': 'Лазер (қара-ақ)', ru: 'Лазерные (ч/б)', uz: 'Lazer (oq-qora)' } },
      { id: 'printer-laser-color', label: { kaa: 'Lazer (reńli)', 'kaa-cyrl': 'Лазер (реңли)', ru: 'Лазерные (цветные)', uz: 'Lazer (rangli)' } },
      { id: 'printer-inkjet', label: { kaa: 'Struylı / Foto', 'kaa-cyrl': 'Струйлы / Фото', ru: 'Струйные / Фото', uz: 'Purkagichli / Foto' } },
      { id: 'printer-thermal', label: { kaa: 'Termoprinter', 'kaa-cyrl': 'Термопринтер', ru: 'Термопринтеры', uz: 'Termoprinter' } },
    ],
  },
  {
    id: 'projectors',
    group: 'office',
    label: {
      kaa: 'PROEKTORLAR',
      'kaa-cyrl': 'ПРОЕКТОРЛАР',
      ru: 'ПРОЕКТОРЫ',
      uz: 'PROYEKTORLAR',
    },
    shortLabel: {
      kaa: 'Proektorlar',
      'kaa-cyrl': 'Проекторлар',
      ru: 'Проекторы',
      uz: 'Proyektorlar',
    },
    specMeta: PROJECTOR_SPEC_META,
    segments: [
      { id: 'projector-office', label: { kaa: 'Ofis hám oqıw', 'kaa-cyrl': 'Офис ҳәм оқыў', ru: 'Офис и учёба', uz: "Ofis va o'qish" } },
      { id: 'projector-cinema', label: { kaa: 'Úy kinoteatrı', 'kaa-cyrl': 'Үй кинотеатры', ru: 'Домашний кинотеатр', uz: 'Uy kinoteatri' } },
      { id: 'projector-interactive', label: { kaa: 'Interaktiv', 'kaa-cyrl': 'Интерактив', ru: 'Интерактивные', uz: 'Interaktiv' } },
    ],
  },
  {
    id: 'networking',
    group: 'infrastructure',
    label: {
      kaa: 'WI-FI MODEMLER, ROUTERLAR',
      'kaa-cyrl': 'WI-FI МОДЕМЛЕР, РОУТЕРЛАР',
      ru: 'WI-FI МОДЕМЫ, РОУТЕРЫ',
      uz: 'WI-FI MODEMLAR, ROUTERLAR',
    },
    shortLabel: {
      kaa: 'Wi-Fi / Routerlar',
      'kaa-cyrl': 'Wi-Fi / Роутерлар',
      ru: 'Wi-Fi / Роутеры',
      uz: 'Wi-Fi / Routerlar',
    },
    specMeta: NETWORK_SPEC_META,
    segments: [
      { id: 'wifi-6', label: { kaa: 'Wi-Fi 6 / Gigabit', 'kaa-cyrl': 'Wi-Fi 6 / Гигабит', ru: 'Wi-Fi 6 / Гигабит', uz: 'Wi-Fi 6 / Gigabit' } },
      { id: 'dual-band', label: { kaa: 'Dual-Band router', 'kaa-cyrl': 'Dual-Band роутер', ru: 'Dual-Band роутеры', uz: 'Dual-Band router' } },
      { id: 'lte-modem', label: { kaa: '4G / LTE modem', 'kaa-cyrl': '4G / LTE модем', ru: '4G / LTE модемы', uz: '4G / LTE modem' } },
      { id: 'mesh-switch', label: { kaa: 'Mesh / Kommutator', 'kaa-cyrl': 'Mesh / Коммутатор', ru: 'Mesh / Коммутаторы', uz: 'Mesh / Kommutator' } },
    ],
  },
  {
    id: 'components',
    group: 'infrastructure',
    label: {
      kaa: 'KOMPLEKTLEWSHILER',
      'kaa-cyrl': 'КОМПЛЕКТЛЕЎШИЛЕР',
      ru: 'КОМПЛЕКТУЮЩИЕ',
      uz: 'BUTLOVCHI QISMLAR',
    },
    shortLabel: {
      kaa: 'Komplektlewshiler',
      'kaa-cyrl': 'Комплектлеўшилер',
      ru: 'Комплектующие',
      uz: 'Butlovchi qismlar',
    },
    specMeta: COMPONENT_SPEC_META,
    segments: [
      { id: 'part-cpu-mb', label: { kaa: 'CPU hám ana plata', 'kaa-cyrl': 'CPU ҳәм ана плата', ru: 'CPU и мат. платы', uz: 'CPU va ona plata' } },
      { id: 'part-ram-ssd', label: { kaa: 'RAM, SSD hám HDD', 'kaa-cyrl': 'RAM, SSD ҳәм HDD', ru: 'RAM, SSD и HDD', uz: 'RAM, SSD va HDD' } },
      { id: 'part-gpu', label: { kaa: 'Videokartalar', 'kaa-cyrl': 'Видеокарталар', ru: 'Видеокарты', uz: 'Videokartalar' } },
      { id: 'part-psu-case', label: { kaa: 'Korpus, BP hám kuler', 'kaa-cyrl': 'Корпус, БП ҳәм кулер', ru: 'Корпуса, БП и кулеры', uz: 'Korpus, QB va kuler' } },
    ],
  },
  {
    id: 'laptop',
    group: 'computers',
    label: {
      kaa: 'NOUTBUKLAR',
      'kaa-cyrl': 'НОУТБУКЛАР',
      ru: 'НОУТБУКИ',
      uz: 'NOUTBUKLAR',
    },
    shortLabel: {
      kaa: 'Noutbuklar',
      'kaa-cyrl': 'Ноутбуклар',
      ru: 'Ноутбуки',
      uz: 'Noutbuklar',
    },
    specMeta: COMPUTER_SPEC_META,
    segments: [
      { id: 'office', label: { kaa: 'Ofis hám oqıw', 'kaa-cyrl': 'Офис ҳәм оқыў', ru: 'Офис и учёба', uz: "Ofis va o'qish" } },
      { id: 'ultrabook', label: { kaa: 'Ultrabuk', 'kaa-cyrl': 'Ультрабук', ru: 'Ультрабук', uz: 'Ultrabuk' } },
      { id: 'gaming', label: { kaa: 'Oyın', 'kaa-cyrl': 'Ойын', ru: 'Игровой', uz: "O'yin" } },
      { id: 'workstation', label: { kaa: 'Jumıs stanciyası', 'kaa-cyrl': 'Жумыс станциясы', ru: 'Рабочая станция', uz: 'Ish stansiyasi' } },
    ],
  },
  {
    id: 'tablet',
    group: 'computers',
    label: {
      kaa: 'PLANSHET',
      'kaa-cyrl': 'ПЛАНШЕТ',
      ru: 'ПЛАНШЕТЫ',
      uz: 'PLANSHETLAR',
    },
    shortLabel: {
      kaa: 'Planshet',
      'kaa-cyrl': 'Планшет',
      ru: 'Планшеты',
      uz: 'Planshetlar',
    },
    specMeta: TABLET_SPEC_META,
    segments: [
      { id: 'tablet-study', label: { kaa: 'Oqıw hám ofis', 'kaa-cyrl': 'Оқыў ҳәм офис', ru: 'Учёба и офис', uz: "O'qish va ofis" } },
      { id: 'tablet-pro', label: { kaa: 'Grafika / Pro', 'kaa-cyrl': 'Графика / Pro', ru: 'Графика / Pro', uz: 'Grafika / Pro' } },
      { id: 'tablet-kids', label: { kaa: 'Balalar ushın', 'kaa-cyrl': 'Балалар ушын', ru: 'Детские', uz: 'Bolalar uchun' } },
    ],
  },
  {
    id: 'consumables',
    group: 'office',
    label: {
      kaa: 'SHÍǴÍNDÍ MATERIALLARÍ',
      'kaa-cyrl': 'ШЫҒЫНДЫ МАТЕРИАЛЛАРЫ',
      ru: 'РАСХОДНЫЕ МАТЕРИАЛЫ',
      uz: 'SARF MATERIALLARI',
    },
    shortLabel: {
      kaa: 'Shıǵındı materialları',
      'kaa-cyrl': 'Шығынды материаллары',
      ru: 'Расходники',
      uz: 'Sarf materiallari',
    },
    specMeta: CONSUMABLE_SPEC_META,
    segments: [
      { id: 'cartridge', label: { kaa: 'Kartrijler', 'kaa-cyrl': 'Картриджлер', ru: 'Картриджи', uz: 'Kartrijlar' } },
      { id: 'toner', label: { kaa: 'Tonerler', 'kaa-cyrl': 'Тонерлер', ru: 'Тонеры', uz: 'Tonerlar' } },
      { id: 'ink', label: { kaa: 'Sıya / Boyaw', 'kaa-cyrl': 'Сыя / Бояў', ru: 'Чернила / Краски', uz: "Siyoh / Bo'yoq" } },
      { id: 'paper-cables', label: { kaa: 'Qaǵaz hám kabel', 'kaa-cyrl': 'Қағаз ҳәм кабель', ru: 'Бумага и кабели', uz: "Qog'oz va kabel" } },
    ],
  },
  {
    id: 'security-cameras',
    group: 'infrastructure',
    label: {
      kaa: 'VIDEOREGISTRATORLAR (DVR,NVR), IP VIDEOKAMERALAR',
      'kaa-cyrl': 'ВИДЕОРЕГИСТРАТОРЛАР (DVR,NVR), IP ВИДЕОКАМЕРАЛАР',
      ru: 'ВИДЕОРЕГИСТРАТОРЫ (DVR,NVR), IP ВИДЕОКАМЕРЫ',
      uz: 'VIDEOREGISTRATORLAR (DVR,NVR), IP VIDEOKAMERALAR',
    },
    shortLabel: {
      kaa: 'DVR/NVR & Kameralar',
      'kaa-cyrl': 'DVR/NVR ҳәм Камералар',
      ru: 'DVR/NVR и камеры',
      uz: 'DVR/NVR va kameralar',
    },
    specMeta: SECURITY_SPEC_META,
    segments: [
      { id: 'ip-camera', label: { kaa: 'IP Videokameralar', 'kaa-cyrl': 'IP Видеокамералар', ru: 'IP-видеокамеры', uz: 'IP Videokameralar' } },
      { id: 'dvr-nvr', label: { kaa: 'DVR / NVR registrator', 'kaa-cyrl': 'DVR / NVR регистратор', ru: 'Регистраторы DVR / NVR', uz: 'DVR / NVR registrator' } },
      { id: 'cctv-kit', label: { kaa: 'Tayyar komplekt', 'kaa-cyrl': 'Тайяр комплект', ru: 'Готовые комплекты', uz: "Tayyor to'plam" } },
      { id: 'cctv-accessories', label: { kaa: 'PoE / Kabel / HDD', 'kaa-cyrl': 'PoE / Кабель / HDD', ru: 'PoE / Кабели / HDD', uz: 'PoE / Kabel / HDD' } },
    ],
  },
];

/**
 * Natural 3-column hardware directory grouping (5 + 4 + 5 = 14 categories).
 */
export const CATEGORY_GROUPS: CategoryGroupDefinition[] = [
  {
    id: 'computers',
    title: {
      kaa: 'Kompyuterler hám displeyler',
      'kaa-cyrl': 'Компьютерлер ҳәм дисплейлер',
      ru: 'Компьютеры и дисплеи',
      uz: 'Kompyuterlar va displeylar',
    },
    categoryIds: ['laptop', 'desktop-pc', 'monoblock', 'tablet', 'monitors'],
  },
  {
    id: 'office',
    title: {
      kaa: 'Ofis texnikası hám shıǵındılar',
      'kaa-cyrl': 'Офис техникасы ҳәм шығындылар',
      ru: 'Оргтехника и расходники',
      uz: 'Ofis texnikasi va sarf materiallari',
    },
    categoryIds: ['printers', 'mfo', 'projectors', 'consumables'],
  },
  {
    id: 'infrastructure',
    title: {
      kaa: 'Tarmaq, qorǵaw hám komponentler',
      'kaa-cyrl': 'Тармақ, қорғаў ҳәм компонентлер',
      ru: 'Сеть, охрана и комплектующие',
      uz: 'Tarmoq, xavfsizlik va qismlar',
    },
    categoryIds: ['networking', 'security-cameras', 'ups', 'components', 'usb-flash'],
  },
];

const LEGACY_LABELS: Record<string, Record<Lang, string>> = {
  'gaming-pc': {
    kaa: 'JEKE KOMPYUTERLER',
    'kaa-cyrl': 'ЖЕКЕ КОМПЬЮТЕРЛЕР',
    ru: 'Игровой ПК',
    uz: "O'yin PK",
  },
  accessory: {
    kaa: 'Aksessuar',
    'kaa-cyrl': 'Аксессуар',
    ru: 'Аксессуар',
    uz: 'Aksessuar',
  },
};

const LEGACY_SHORT_LABELS: Record<string, Record<Lang, string>> = {
  'gaming-pc': {
    kaa: 'Jeke kompyuterler',
    'kaa-cyrl': 'Жеке компьютерлер',
    ru: 'Игровой ПК',
    uz: "O'yin PK",
  },
  accessory: {
    kaa: 'Aksessuar',
    'kaa-cyrl': 'Аксессуар',
    ru: 'Аксессуар',
    uz: 'Aksessuar',
  },
};

const LEGACY_SEGMENT_LABELS: Record<string, Record<Lang, string>> = {
  gaming: { kaa: 'Oyın', 'kaa-cyrl': 'Ойын', ru: 'Игровой', uz: "O'yin" },
  ultrabook: { kaa: 'Ultrabuk', 'kaa-cyrl': 'Ультрабук', ru: 'Ультрабук', uz: 'Ultrabuk' },
  workstation: { kaa: 'Jumıs stanciyası', 'kaa-cyrl': 'Жумыс станциясы', ru: 'Рабочая станция', uz: 'Ish stansiyasi' },
  accessories: { kaa: 'Aksessuar', 'kaa-cyrl': 'Аксессуар', ru: 'Аксессуар', uz: 'Aksessuar' },
};

export const ALLOWED_CATEGORY_IDS: ProductCategory[] = [
  ...CATALOG_CATEGORIES.map((c) => c.id),
  'gaming-pc',
  'accessory',
];

export const CATEGORY_MAP: Record<string, CategoryDefinition> = Object.fromEntries(
  CATALOG_CATEGORIES.map((c) => [c.id, c])
);

const SEGMENT_LABEL_MAP: Record<string, Record<Lang, string>> = {
  ...LEGACY_SEGMENT_LABELS,
};
for (const cat of CATALOG_CATEGORIES) {
  for (const seg of cat.segments) {
    if (!SEGMENT_LABEL_MAP[seg.id]) {
      SEGMENT_LABEL_MAP[seg.id] = seg.label;
    }
  }
}

const GENERIC_SPEC_META: CategorySpecMeta = {
  cpu: { label: 'Series / Model', placeholder: 'Pro / Ultra / Standard' },
  ram: { label: 'Key Spec / Capacity', placeholder: 'AMOLED / 100W / 5000mAh' },
  gpu: { label: 'Feature / Connectivity', placeholder: 'Bluetooth 5.3 / NFC / Wireless' },
  ssd: { label: 'Material / Config', placeholder: 'Aluminum / Dual Band / ATX' },
  display: { label: 'Dimensions / Package', placeholder: 'Box · Official Warranty' },
};

const PRESET_CATEGORY_SET = new Set<string>(ALLOWED_CATEGORY_IDS);

const KEYWORD_SPEC_RULES: Array<{ test: RegExp; presetId: string }> = [
  { test: /(?:^|[\s,./()\-])(noutbuk|ноутбук|laptop|macbook|ultrabook|ultrabuk|netbook)/i, presetId: 'laptop' },
  { test: /(?:^|[\s,./()\-])(monoblok|моноблок|all[\s-]*in[\s-]*one)/i, presetId: 'monoblock' },
  { test: /(?:^|[\s,./()\-])(monitor|монитор|displey|display|экран)/i, presetId: 'monitors' },
  { test: /(?:^|[\s,./()\-])(mfo|мфу|kseroks|ксерокс|skaner|сканер)/i, presetId: 'mfo' },
  { test: /(?:^|[\s,./()\-])(printer|принтер|termoprinter|термопринтер)/i, presetId: 'printers' },
  { test: /(?:^|[\s,./()\-])(usb|flash|flesh|флеш|otg)/i, presetId: 'usb-flash' },
  { test: /(?:^|[\s,./()\-])(ups|ибп|stabilizator|стабилизатор|avr)(?=$|[\s,./()\-]|lar|ler|ы)/i, presetId: 'ups' },
  { test: /(?:^|[\s,./()\-])(proektor|projector|проектор)/i, presetId: 'projectors' },
  { test: /(?:^|[\s,./()\-])(wi[\s-]*fi|router|роутер|modem|модем|mesh|kommutator|коммутатор|switch)/i, presetId: 'networking' },
  { test: /(?:^|[\s,./()\-])(planshet|tablet|планшет|ipad)/i, presetId: 'tablet' },
  { test: /(?:^|[\s,./()\-])(kartrij|картридж|toner|тонер|чернил|сыя|расход|shıǵındı)/i, presetId: 'consumables' },
  { test: /(?:^|[\s,./()\-])(dvr|nvr|cctv|kamera|камера|camera|videoregistrator|видеокамер|видеорегистратор)/i, presetId: 'security-cameras' },
  { test: /(?:^|[\s,./()\-])(komplekt|комплект|videokarta|видеокарт|gpu|motherboard|плата|ddr\d|nvme|ssd|hdd|psu|kuler|кулер)/i, presetId: 'components' },
  { test: /(?:^|[\s,./()\-])(kompyuter|компьютер|desktop|gaming[\s-]*pc|системн|(?:пк|pc)(?=$|[\s,./()\-]))/i, presetId: 'desktop-pc' },
];

export function isPresetCategoryId(category: string): boolean {
  return PRESET_CATEGORY_SET.has(category.trim().toLowerCase());
}

/**
 * Resolves either an exact preset ID, a localized preset title, or a common
 * hardware keyword inside a free-text category string to its preset key.
 */
export function resolvePresetCategoryKey(category: string): string | null {
  const raw = category.trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  if (CATEGORY_MAP[lower] || lower === 'gaming-pc' || lower === 'accessory') {
    return lower;
  }

  for (const cat of CATALOG_CATEGORIES) {
    if (
      cat.label.kaa.toLowerCase() === lower ||
      cat.label['kaa-cyrl'].toLowerCase() === lower ||
      cat.label.ru.toLowerCase() === lower ||
      cat.label.uz.toLowerCase() === lower ||
      cat.shortLabel.kaa.toLowerCase() === lower ||
      cat.shortLabel['kaa-cyrl'].toLowerCase() === lower ||
      cat.shortLabel.ru.toLowerCase() === lower ||
      cat.shortLabel.uz.toLowerCase() === lower
    ) {
      return cat.id;
    }
  }

  for (const rule of KEYWORD_SPEC_RULES) {
    if (rule.test.test(raw)) {
      return rule.presetId;
    }
  }

  return null;
}

export function getCategoryLabel(category: string, lang: Lang): string {
  const key = category.trim().toLowerCase();
  const found = CATEGORY_MAP[key];
  if (found) return found.label[lang];
  const legacy = LEGACY_LABELS[key];
  if (legacy) return legacy[lang];
  return category.trim() || category;
}

export function getCategoryShortLabel(category: string, lang: Lang): string {
  const key = category.trim().toLowerCase();
  const found = CATEGORY_MAP[key];
  if (found) return found.shortLabel[lang];
  const legacy = LEGACY_SHORT_LABELS[key];
  if (legacy) return legacy[lang];
  return category.trim() || category;
}

export function getCategorySegments(category: ProductCategory): CategorySegmentOption[] {
  const key = category.trim().toLowerCase();
  if (key === 'gaming-pc') {
    return CATEGORY_MAP['desktop-pc']?.segments ?? [];
  }
  if (key === 'accessory') {
    return CATEGORY_MAP['monitors']?.segments ?? [];
  }
  return CATEGORY_MAP[key]?.segments ?? [];
}

export function getDefaultSegmentForCategory(category: ProductCategory): string {
  const preset = resolvePresetCategoryKey(category);
  if (preset) {
    return getCategorySegments(preset)[0]?.id ?? 'standard';
  }
  return 'standard';
}

export function getSegmentLabel(segment: string, lang: Lang): string {
  const trimmed = segment.trim();
  if (!trimmed) return '';
  const key = trimmed.toLowerCase();
  if (key === 'standard') {
    return lang === 'ru' || lang === 'kaa-cyrl' ? 'Стандарт' : 'Standart';
  }
  return SEGMENT_LABEL_MAP[key]?.[lang] ?? trimmed;
}

/**
 * Provides adaptive placeholder guidance for the free-text Segment input
 * based on whatever Product Category text is currently entered.
 */
export function getSegmentPlaceholderForCategory(category: string, lang: Lang = 'kaa'): string {
  const preset = resolvePresetCategoryKey(category);
  if (preset) {
    const segs = getCategorySegments(preset)
      .slice(0, 3)
      .map((s) => s.label[lang]);
    if (segs.length > 0) {
      return segs.join(', ');
    }
  }
  const lower = category.trim().toLowerCase();
  if (/(watch|saat|часы|band|braslet)/i.test(lower)) {
    return 'Sport, Classic, AMOLED, Ultra';
  }
  if (/(audio|speaker|headphone|naushnik|колонка|наушник)/i.test(lower)) {
    return 'TWS, Wireless, Studio, Gaming';
  }
  if (/(chair|kreslo|кресло|desk|stol|стол)/i.test(lower)) {
    return 'Ergonomic, Gaming, Office';
  }
  if (/(pos|kassa|касса|barcode|skaner|terminal)/i.test(lower)) {
    return 'POS, Retail, Thermal, 2D';
  }
  return 'Pro, Standard, Office, Gaming';
}

export function getCategorySpecMeta(category: ProductCategory): CategorySpecMeta {
  const resolved = resolvePresetCategoryKey(category);
  if (resolved === 'gaming-pc') return COMPUTER_SPEC_META;
  if (resolved === 'accessory') return DISPLAY_SPEC_META;
  if (resolved && CATEGORY_MAP[resolved]) {
    return CATEGORY_MAP[resolved].specMeta;
  }
  return GENERIC_SPEC_META;
}

export function isComputerLikeCategory(category: ProductCategory): boolean {
  const resolved = resolvePresetCategoryKey(category) ?? category.trim().toLowerCase();
  return (
    resolved === 'laptop' ||
    resolved === 'desktop-pc' ||
    resolved === 'monoblock' ||
    resolved === 'tablet' ||
    resolved === 'gaming-pc'
  );
}

export interface CustomCategorySummary {
  key: string;
  label: string;
  count: number;
}

/**
 * Extracts unique non-preset free-text categories present across products
 * so both Admin and Storefront filters surface them dynamically.
 */
export function extractCustomCategories(categories: string[]): CustomCategorySummary[] {
  const map = new Map<string, CustomCategorySummary>();
  for (const raw of categories) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (PRESET_CATEGORY_SET.has(key)) continue;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { key, label: trimmed, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Category matching helper supporting free-text custom categories (case-insensitive)
 * alongside legacy Geo-SEO category links.
 */
export function matchesCategoryFilter(productCategory: string, filterCategory: string): boolean {
  const prod = productCategory.trim().toLowerCase();
  const target = filterCategory.trim().toLowerCase();
  if (!target) return true;
  if (prod === target) return true;
  if (target === 'gaming-pc' && prod === 'desktop-pc') return true;
  if (target === 'desktop-pc' && prod === 'gaming-pc') return true;
  if (target === 'accessory' && (prod === 'monitors' || prod === 'usb-flash')) {
    return true;
  }
  if (target === 'printers' && prod === 'mfo') return true;
  return false;
}

const BLANK_SPEC_REGEX = /^(-|0\s*(gb|mb|tb|hz)?|n\/a|none)$/i;

export function isBlankSpecValue(value: string): boolean {
  const trimmed = value.trim();
  return !trimmed || BLANK_SPEC_REGEX.test(trimmed);
}
