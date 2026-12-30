import type { Product } from '../types/store';
import { resolvePresetCategoryKey } from './categories';
import type { ThemeMode } from './theme';

export const HERO_IMAGE_URL = '/src/assets/images/texnolux_hero_showcase.jpg';
export const HERO_IMAGE_LIGHT_URL = '/src/assets/images/boutique_hero_light_1798525898400.jpg';
export const HERO_IMAGE_DARK_URL = '/src/assets/images/texnolux_hero_showcase.jpg';

const DEFAULT_STUDIO_PATHS = new Set<string>([
  '/src/assets/images/texnolux_laptop_dark.jpg',
  '/src/assets/images/texnolux_pc_tower_dark.jpg',
  '/src/assets/images/texnolux_printer_dark.jpg',
  '/src/assets/images/texnolux_monitor_kit_dark.jpg',
  '/src/assets/images/boutique_laptop_light_1798525899555.jpg',
  '/src/assets/images/boutique_pc_light_1798525899152.jpg',
  '/src/assets/images/boutique_printer_light_1798525899634.jpg',
  '/src/assets/images/boutique_monitor_light_1798525900008.jpg',
]);

export function getLightStudioFallback(category: string): string {
  const key = resolvePresetCategoryKey(category) ?? category.trim().toLowerCase();
  if (
    key === 'desktop-pc' ||
    key === 'gaming-pc' ||
    key === 'monoblock' ||
    key === 'components' ||
    key === 'ups'
  ) {
    return '/src/assets/images/boutique_pc_light_1798525899152.jpg';
  }
  if (key === 'printers' || key === 'mfo' || key === 'consumables') {
    return '/src/assets/images/boutique_printer_light_1798525899634.jpg';
  }
  if (
    key === 'monitors' ||
    key === 'accessory' ||
    key === 'projectors' ||
    key === 'security-cameras'
  ) {
    return '/src/assets/images/boutique_monitor_light_1798525900008.jpg';
  }
  return '/src/assets/images/boutique_laptop_light_1798525899555.jpg';
}

export function getDarkStudioFallback(category: string): string {
  const key = resolvePresetCategoryKey(category) ?? category.trim().toLowerCase();
  if (
    key === 'desktop-pc' ||
    key === 'gaming-pc' ||
    key === 'monoblock' ||
    key === 'components' ||
    key === 'ups'
  ) {
    return '/src/assets/images/texnolux_pc_tower_dark.jpg';
  }
  if (key === 'printers' || key === 'mfo' || key === 'consumables') {
    return '/src/assets/images/texnolux_printer_dark.jpg';
  }
  if (
    key === 'monitors' ||
    key === 'accessory' ||
    key === 'projectors' ||
    key === 'security-cameras'
  ) {
    return '/src/assets/images/texnolux_monitor_kit_dark.jpg';
  }
  return '/src/assets/images/texnolux_laptop_dark.jpg';
}

export function getStudioFallback(category: string, theme: ThemeMode = 'light'): string {
  return theme === 'dark'
    ? getDarkStudioFallback(category)
    : getLightStudioFallback(category);
}

/**
 * Resolves a product image so built-in studio presets automatically match the
 * active light/dark theme while custom uploaded photos remain untouched.
 */
export function resolveProductImageForTheme(
  imageUrl: string | undefined,
  category: string,
  theme: ThemeMode
): { primary: string; fallback: string } {
  const clean = imageUrl?.trim() || '';
  const fallback = getStudioFallback(category, theme);
  if (!clean || DEFAULT_STUDIO_PATHS.has(clean)) {
    return { primary: fallback, fallback };
  }
  return { primary: clean, fallback };
}

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'asus-rog-zephyrus-g16',
    slug: 'asus-rog-zephyrus-g16-rtx4070',
    name: 'ASUS ROG Zephyrus G16 OLED',
    brand: 'ASUS',
    category: 'laptop',
    segment: 'gaming',
    base_price_usd: 1850,
    in_stock: true,
    featured: true,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Core Ultra 9 185H',
      ram: '32 GB LPDDR5X',
      ram_gb: 32,
      gpu: 'RTX 4070 8GB',
      ssd: '1 TB NVMe',
      display: '16" 2.5K OLED 240Hz',
    },
  },
  {
    id: 'apple-macbook-pro-14-m3',
    slug: 'apple-macbook-pro-14-m3-pro',
    name: 'Apple MacBook Pro 14 M3 Pro',
    brand: 'Apple',
    category: 'laptop',
    segment: 'ultrabook',
    base_price_usd: 1990,
    in_stock: true,
    featured: true,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Apple M3 Pro (11-core)',
      ram: '18 GB Unified',
      ram_gb: 16,
      gpu: '14-core Apple GPU',
      ssd: '512 GB SSD',
      display: '14.2" Liquid Retina XDR',
    },
  },
  {
    id: 'technolux-apex-pc-4070s',
    slug: 'technolux-apex-rtx-4070-super',
    name: 'TechnoLux Obsidian PC (RTX 4070 Super)',
    brand: 'TechnoLux',
    category: 'desktop-pc',
    segment: 'gaming',
    base_price_usd: 1580,
    in_stock: true,
    featured: true,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_pc_tower_dark.jpg',
    specs: {
      cpu: 'Ryzen 7 7800X3D',
      ram: '32 GB DDR5 6000',
      ram_gb: 32,
      gpu: 'RTX 4070 Super 12GB',
      ssd: '1 TB Gen4 NVMe',
      display: 'System Unit (No Monitor)',
    },
  },
  {
    id: 'hp-laserpro-m235-mfu',
    slug: 'hp-laserpro-m235-wifi-mfu',
    name: 'HP LaserJet Pro M235 Wi-Fi MFU',
    brand: 'HP',
    category: 'mfo',
    segment: 'mfo-laser-mono',
    base_price_usd: 265,
    in_stock: true,
    featured: true,
    installment_months: 6,
    image_url: '/src/assets/images/texnolux_printer_dark.jpg',
    specs: {
      cpu: 'Laser Mono',
      ram: '30 ppm',
      ram_gb: 0,
      gpu: 'Print / Scan / Copy',
      ssd: 'Wi-Fi Direct / USB',
      display: 'A4 · Duplex',
    },
  },
  {
    id: 'lg-ultragear-27-desk-kit',
    slug: 'lg-27-qhd-monitor-peripheral-kit',
    name: 'LG 27" QHD 180Hz IPS + Mech Kit',
    brand: 'LG',
    category: 'monitors',
    segment: 'monitor-gaming',
    base_price_usd: 460,
    in_stock: true,
    featured: true,
    installment_months: 6,
    image_url: '/src/assets/images/texnolux_monitor_kit_dark.jpg',
    specs: {
      cpu: 'IPS Fast 1ms',
      ram: '180Hz',
      ram_gb: 0,
      gpu: 'sRGB 99% HDR400',
      ssd: 'DisplayPort 1.4 / HDMI',
      display: '27" 2560×1440 QHD',
    },
  },
  {
    id: 'lenovo-legion-pro-5',
    slug: 'lenovo-legion-pro-5-16irx9',
    name: 'Lenovo Legion Pro 5 16IRX9',
    brand: 'Lenovo',
    category: 'laptop',
    segment: 'workstation',
    base_price_usd: 1420,
    in_stock: true,
    featured: true,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Intel Core i7-14700HX',
      ram: '16 GB DDR5',
      ram_gb: 16,
      gpu: 'RTX 4060 8GB',
      ssd: '1 TB NVMe',
      display: '16" WQXGA IPS 240Hz',
    },
  },
  {
    id: 'epson-ecotank-l4260',
    slug: 'epson-ecotank-l4260-color',
    name: 'Epson EcoTank L4260 Wi-Fi Color',
    brand: 'Epson',
    category: 'printers',
    segment: 'printer-inkjet',
    base_price_usd: 235,
    in_stock: true,
    featured: false,
    installment_months: 6,
    image_url: '/src/assets/images/texnolux_printer_dark.jpg',
    specs: {
      cpu: 'Color Ink Tank',
      ram: '33 ppm',
      ram_gb: 0,
      gpu: 'Print / Scan / Copy',
      ssd: 'Wi-Fi / USB',
      display: 'A4 · Low-Cost Ink',
    },
  },
  {
    id: 'technolux-studio-pc-4080s',
    slug: 'technolux-studio-workstation-rtx4080s',
    name: 'TechnoLux Studio Workstation Pro',
    brand: 'TechnoLux',
    category: 'desktop-pc',
    segment: 'workstation',
    base_price_usd: 2490,
    in_stock: false,
    featured: false,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_pc_tower_dark.jpg',
    specs: {
      cpu: 'Core i9-14900K',
      ram: '64 GB DDR5 6000',
      ram_gb: 64,
      gpu: 'RTX 4080 Super 16GB',
      ssd: '2 TB Gen4 NVMe',
      display: 'System Unit (No Monitor)',
    },
  },
  {
    id: 'asus-tuf-gaming-a15',
    slug: 'asus-tuf-gaming-a15-rtx4060',
    name: 'ASUS TUF Gaming A15',
    brand: 'ASUS',
    category: 'laptop',
    segment: 'gaming',
    base_price_usd: 1090,
    in_stock: true,
    featured: false,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Ryzen 7 7735HS',
      ram: '16 GB DDR5',
      ram_gb: 16,
      gpu: 'RTX 4060 8GB',
      ssd: '512 GB NVMe',
      display: '15.6" FHD IPS 144Hz',
    },
  },
  {
    id: 'apple-macbook-air-15-m3',
    slug: 'apple-macbook-air-15-m3',
    name: 'Apple MacBook Air 15 M3',
    brand: 'Apple',
    category: 'laptop',
    segment: 'ultrabook',
    base_price_usd: 1320,
    in_stock: true,
    featured: false,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Apple M3 (8-core)',
      ram: '16 GB Unified',
      ram_gb: 16,
      gpu: '10-core Apple GPU',
      ssd: '512 GB SSD',
      display: '15.3" Liquid Retina',
    },
  },
  {
    id: 'lenovo-thinkbook-16-g6',
    slug: 'lenovo-thinkbook-16-gen6-core-i5',
    name: 'Lenovo ThinkBook 16 Gen 6',
    brand: 'Lenovo',
    category: 'laptop',
    segment: 'ultrabook',
    base_price_usd: 780,
    in_stock: false,
    featured: false,
    installment_months: 12,
    image_url: '/src/assets/images/texnolux_laptop_dark.jpg',
    specs: {
      cpu: 'Intel Core i5-13420H',
      ram: '16 GB DDR5',
      ram_gb: 16,
      gpu: 'Intel Iris Xe',
      ssd: '512 GB NVMe',
      display: '16" WUXGA IPS',
    },
  },
  {
    id: 'msi-monitor-27-pro',
    slug: 'msi-27-creator-ips-165hz',
    name: 'MSI 27" IPS Creator 165Hz',
    brand: 'MSI',
    category: 'monitors',
    segment: 'monitor-design',
    base_price_usd: 295,
    in_stock: true,
    featured: false,
    installment_months: 6,
    image_url: '/src/assets/images/texnolux_monitor_kit_dark.jpg',
    specs: {
      cpu: 'Rapid IPS 1ms',
      ram: '165Hz',
      ram_gb: 0,
      gpu: 'DCI-P3 95%',
      ssd: 'HDMI 2.0b + DP',
      display: '27" QHD 165Hz',
    },
  },
];
