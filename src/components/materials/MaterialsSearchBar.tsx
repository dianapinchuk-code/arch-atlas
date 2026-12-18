import { memo, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/seedMaterials';
import type { MaterialCategory } from '../../types/material';

interface MaterialsSearchBarProps {
  searchInput: string;
  category: MaterialCategory | 'all';
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: MaterialCategory | 'all') => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}

export const MaterialsSearchBar = memo(function MaterialsSearchBar({
  searchInput,
  category,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onSubmit,
  onReset,
}: MaterialsSearchBarProps) {
  return (
    <section aria-label="Пошук матеріалів" className="space-y-3">
      <div>
        <h1 id="stages-heading" className="text-xl font-bold text-ink sm:text-2xl">
          Етапи будівництва та матеріали
        </h1>
        <p className="mt-1 text-xs text-ink-muted sm:text-sm">
          Натисніть на будь-який етап, щоб відкрити його категорії, підкатегорії, пошук та 3D-зразок.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        aria-label="Пошук та фільтрація матеріалів"
        className="flex flex-col gap-2.5 rounded-2xl border-2 border-[#8c7762] bg-[#e9e3d1] p-2.5 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <label htmlFor="material-search" className="sr-only">
            Пошук за назвою або властивістю
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id="material-search"
            type="search"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Пошук базових матеріалів: цегла, клінкер, бетон, дерево..."
            className="w-full rounded-xl border border-sand-border bg-sand-bg py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/75 focus:border-ink focus:outline-none"
          />
        </div>

        <div className="sm:w-52">
          <label htmlFor="material-category" className="sr-only">
            Категорія
          </label>
          <select
            id="material-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as MaterialCategory | 'all')}
            className="w-full rounded-xl border border-sand-border bg-sand-bg px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="all">Усі категорії</option>
            {(Object.keys(CATEGORY_LABELS) as MaterialCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-sand-bg transition hover:opacity-90 sm:flex-none"
          >
            Знайти
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-xl border border-[#8c7762] bg-sand-bg px-3 py-2 text-xs font-semibold text-ink hover:bg-[#d8ceb8]"
            >
              Скинути
            </button>
          )}
        </div>
      </form>
    </section>
  );
});