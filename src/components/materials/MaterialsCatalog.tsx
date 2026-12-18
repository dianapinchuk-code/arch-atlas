import { Database, RefreshCw } from 'lucide-react';
import type { Material } from '../../types/material';
import { MaterialCard } from '../MaterialCard';

interface MaterialsCatalogProps {
  materials: Material[];
  activePreviewId: string | null;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  hasActiveFilters: boolean;
  isSeeding: boolean;
  onRefetch: () => void;
  onResetFilters: () => void;
  onSeedDatabase: () => void;
  onPreview: (material: Material) => void;
}

export function MaterialsCatalog({
  materials,
  activePreviewId,
  isLoading,
  isFetching,
  isError,
  error,
  hasActiveFilters,
  isSeeding,
  onRefetch,
  onResetFilters,
  onSeedDatabase,
  onPreview,
}: MaterialsCatalogProps) {
  return (
    <section aria-label="Каталог матеріалів" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink sm:text-xl">
          {hasActiveFilters
            ? `Результати пошуку (${materials.length})`
            : `Базові матеріали атласу (${materials.length})`}
        </h2>
        {isFetching && !isLoading && (
          <span className="text-xs text-ink-muted">Оновлення...</span>
        )}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 animate-pulse rounded-2xl border border-sand-border bg-sand-card"
            />
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="mx-auto max-w-lg rounded-2xl border border-terracotta/40 bg-sand-card p-6 text-center"
        >
          <p className="text-sm font-bold text-ink">Не вдалося завантажити дані</p>
          <p className="mt-1 text-xs text-ink-muted">
            {error instanceof Error ? error.message : 'Невідома помилка мережі'}
          </p>
          <button
            type="button"
            onClick={onRefetch}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-medium text-sand-bg"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Спробувати ще раз
          </button>
        </div>
      )}

      {!isLoading && !isError && materials.length === 0 && (
        <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-dashed border-[#8c7762] bg-sand-card/60 p-8 text-center">
          <Database className="mb-3 h-10 w-10 text-ink-muted" aria-hidden="true" />
          <h3 className="text-lg font-bold text-ink">
            {hasActiveFilters
              ? 'За вашим запитом матеріалів не знайдено'
              : 'У базі API поки що немає матеріалів'}
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            {hasActiveFilters
              ? 'Спробуйте змінити пошуковий запит або скинути фільтри.'
              : 'Натисніть кнопку нижче, щоб завантажити стартову колекцію (Цегла, Бетон, Деревина, Камінь, Скло) у ваш MockAPI.'}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-sand-bg"
            >
              Скинути фільтри
            </button>
          ) : (
            <button
              type="button"
              disabled={isSeeding}
              onClick={onSeedDatabase}
              className="mt-4 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {isSeeding
                ? 'Імпортуємо у MockAPI...'
                : 'Імпортувати стартовий каталог (5 матеріалів)'}
            </button>
          )}
        </div>
      )}

      {!isLoading && !isError && materials.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              isSelected={activePreviewId === material.id}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}
    </section>
  );
}