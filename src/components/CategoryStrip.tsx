import { Cpu, Laptop, LayoutGrid, Monitor, Printer, SlidersHorizontal } from 'lucide-react';
import { getCopy } from '../lib/i18n';
import type { Lang } from '../types/store';

interface CategoryStripProps {
  lang: Lang;
  activeCategory: string;
  showAllDirectory: boolean;
  onSelectCategory: (category: string) => void;
  onToggleDirectory: () => void;
}

export function CategoryStrip({
  lang,
  activeCategory,
  showAllDirectory,
  onSelectCategory,
  onToggleDirectory,
}: CategoryStripProps) {
  const t = getCopy(lang);

  const tiles = [
    { id: '', label: t.lux.catAll, icon: LayoutGrid },
    { id: 'laptop', label: t.lux.catLaptops, icon: Laptop },
    { id: 'desktop-pc', label: t.lux.catPcs, icon: Cpu },
    { id: 'mfo', label: t.lux.catPrinters, icon: Printer },
    { id: 'monitors', label: t.lux.catMonitors, icon: Monitor },
  ];

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      role="group"
      aria-label={t.catalog.allCategories}
      className="mb-7 overflow-hidden rounded-2xl border border-[var(--tl-border-subtle)] bg-[var(--tl-bg-warm)]"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-[var(--tl-border)] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          const isActive =
            tile.id === ''
              ? activeCategory === ''
              : activeCategory === tile.id ||
                (tile.id === 'mfo' && activeCategory === 'printers');
          return (
            <button
              key={tile.id || 'all'}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                onSelectCategory(tile.id);
                scrollToCatalog();
              }}
              className={`group flex flex-col items-center justify-center gap-2 px-2 py-3.5 sm:px-3 sm:py-4 text-center transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--tl-surface)] text-[var(--tl-gold-text)] dark:bg-[var(--tl-gold-soft)] dark:text-[var(--tl-gold-text)]'
                  : 'text-[var(--tl-ink-secondary)] hover:bg-[var(--tl-surface)]/70 hover:text-[var(--tl-ink)]'
              }`}
            >
              <Icon
                aria-hidden="true"
                className={`h-5 w-5 stroke-[1.45] transition-colors shrink-0 ${
                  isActive
                    ? 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                    : 'text-[var(--tl-gold)] group-hover:text-[var(--tl-gold-text)] dark:group-hover:text-[var(--tl-gold)]'
                }`}
              />
              <span
                className={`text-xs leading-tight tracking-tight ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tile.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-expanded={showAllDirectory}
          onClick={() => {
            onToggleDirectory();
            scrollToCatalog();
          }}
          className={`group flex flex-col items-center justify-center gap-2 px-2 py-3.5 sm:px-3 sm:py-4 text-center transition-colors cursor-pointer ${
            showAllDirectory
              ? 'bg-[var(--tl-surface)] text-[var(--tl-gold-text)] dark:bg-[var(--tl-gold-soft)] dark:text-[var(--tl-gold-text)]'
              : 'text-[var(--tl-ink-secondary)] hover:bg-[var(--tl-surface)]/70 hover:text-[var(--tl-ink)]'
          }`}
        >
          <SlidersHorizontal
            aria-hidden="true"
            className={`h-5 w-5 stroke-[1.45] transition-colors shrink-0 ${
              showAllDirectory
                ? 'text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]'
                : 'text-[var(--tl-gold)] group-hover:text-[var(--tl-gold-text)] dark:group-hover:text-[var(--tl-gold)]'
            }`}
          />
          <span
            className={`text-xs leading-tight tracking-tight ${
              showAllDirectory ? 'font-semibold' : 'font-medium'
            }`}
          >
            {t.lux.catMore}
          </span>
        </button>
      </div>
    </div>
  );
}
