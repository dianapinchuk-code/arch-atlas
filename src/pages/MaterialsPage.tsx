import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  BrickWall,
  Database,
  Grid2x2,
  Layers,
  Mountain,
  PaintBucket,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import { Material3DViewer } from '../components/Material3DViewer';
import { MaterialCard } from '../components/MaterialCard';
import { useInspector } from '../context/InspectorContext';
import { CATEGORY_LABELS, SEED_MATERIALS } from '../data/seedMaterials';
import { useDebounce } from '../hooks/useDebounce';
import { useCreateMaterial, useMaterialsList } from '../hooks/useMaterials';
import type { Material, MaterialCategory } from '../types/material';

interface ConstructionStage {
  id: string;
  title: string;
  categories: MaterialCategory[];
  icon: 'earth' | 'pipes' | 'foundation' | 'plaster' | 'walls' | 'facade' | 'stairs' | 'paint';
}

const CONSTRUCTION_STAGES: ConstructionStage[] = [
  {
    id: 'earth',
    title: 'Підготовка та земляні роботи',
    categories: ['stone', 'concrete'],
    icon: 'earth',
  },
  {
    id: 'pipes',
    title: 'Інженерні мережі',
    categories: ['concrete', 'masonry'],
    icon: 'pipes',
  },
  {
    id: 'foundation',
    title: 'Фундамент і підземна частина',
    categories: ['concrete', 'stone', 'masonry'],
    icon: 'foundation',
  },
  {
    id: 'plaster',
    title: 'Чорнове внутрішнє оздоблення',
    categories: ['concrete', 'masonry'],
    icon: 'plaster',
  },
  {
    id: 'walls',
    title: 'Несучі стіни, каркас і перегородки',
    categories: ['masonry', 'concrete', 'wood', 'stone'],
    icon: 'walls',
  },
  {
    id: 'facade',
    title: 'Дах, покрівля, вікна, двері та фасад',
    categories: ['masonry', 'wood', 'glass', 'stone'],
    icon: 'facade',
  },
  {
    id: 'stairs',
    title: 'Перекриття та сходи',
    categories: ['concrete', 'wood', 'stone', 'glass'],
    icon: 'stairs',
  },
  {
    id: 'finish',
    title: 'Чистове внутрішнє оздоблення',
    categories: ['wood', 'stone', 'glass'],
    icon: 'paint',
  },
];

function StageIcon({ type }: { type: ConstructionStage['icon'] }) {
  const cls = 'h-9 w-9 shrink-0 text-[#595550]';
  switch (type) {
    case 'earth':
      return <Mountain className={cls} aria-hidden="true" />;
    case 'pipes':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'foundation':
      return <Layers className={cls} aria-hidden="true" />;
    case 'plaster':
      return (
        <svg viewBox="0 0 36 36" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M8 26l14-14 6 6-14 14H8v-6z" />
          <path d="M19 15l4-4" />
        </svg>
      );
    case 'walls':
      return <BrickWall className={cls} aria-hidden="true" />;
    case 'facade':
      return <Grid2x2 className={cls} aria-hidden="true" />;
    case 'stairs':
      return (
        <svg viewBox="0 0 36 36" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 28h24M9 28v-5h6v-5h6v-5h6v15" />
        </svg>
      );
    case 'paint':
      return <PaintBucket className={cls} aria-hidden="true" />;
  }
}

export function MaterialsPage() {
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [category, setCategory] = useState<MaterialCategory | 'all'>('all');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 350);
  const effectiveSearch = submittedSearch || debouncedSearch;

  const {
    data: materials = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useMaterialsList({ search: effectiveSearch, category });

  const createMutation = useCreateMaterial();
  const { notify } = useInspector();

  const selectedStage = useMemo(
    () => CONSTRUCTION_STAGES.find((s) => s.id === selectedStageId) ?? null,
    [selectedStageId],
  );

  const visibleMaterials = useMemo(() => {
    if (!selectedStage) return materials;
    return materials.filter((m) => selectedStage.categories.includes(m.category));
  }, [materials, selectedStage]);

  const activeMaterial = useMemo<Material | null>(() => {
    if (visibleMaterials.length === 0) return null;
    if (previewId) {
      const found = visibleMaterials.find((item) => item.id === previewId);
      if (found) return found;
    }
    return visibleMaterials[0] ?? null;
  }, [visibleMaterials, previewId]);

  const handleSearchSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSubmittedSearch(searchInput.trim());
    },
    [searchInput],
  );

  const handleResetFilters = useCallback(() => {
    setSelectedStageId(null);
    setSearchInput('');
    setSubmittedSearch('');
    setCategory('all');
  }, []);

  const handlePreview = useCallback((material: Material) => {
    setPreviewId(material.id);
  }, []);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      for (const item of SEED_MATERIALS) {
        await createMutation.mutateAsync(item);
      }
      notify('Стартовий каталог із 5 матеріалів імпортовано!', 'success');
      await refetch();
    } catch {
      notify('Не вдалося заповнити MockAPI. Перевірте VITE_API_URL у .env', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const hasActiveFilters =
    Boolean(effectiveSearch.trim()) || category !== 'all' || selectedStage !== null;

  return (
    <div className="space-y-10">
      {/* 1. 8 карток етапів будівництва у 2 колонки — точно як на твоєму 2-му скріні */}
      <section aria-labelledby="stages-heading">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 id="stages-heading" className="text-xl font-bold text-ink sm:text-2xl">
            Етапи будівництва та матеріали
          </h1>
          {selectedStage && (
            <button
              type="button"
              onClick={() => setSelectedStageId(null)}
              className="text-xs font-semibold text-terracotta underline"
            >
              Показати всі матеріали
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
          {CONSTRUCTION_STAGES.map((stage) => {
            const isActive = selectedStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  setSelectedStageId((prev) => (prev === stage.id ? null : stage.id))
                }
                className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition ${
                  isActive
                    ? 'border-ink bg-[#d8ceb8] shadow-sm'
                    : 'border-[#8c7762] bg-[#e9e3d1] hover:bg-[#e1d9c4]'
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center">
                  <StageIcon type={stage.icon} />
                </div>
                <span className="flex-1 text-center text-sm font-bold leading-snug text-ink sm:text-base">
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Керована форма пошуку + фільтрації */}
      <section aria-label="Пошук та перегляд матеріалів" className="border-t border-[#8c7762]/50 pt-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink sm:text-xl">
              {selectedStage
                ? `Матеріали для етапу: ${selectedStage.title} (${visibleMaterials.length})`
                : `Усі матеріали довідника (${visibleMaterials.length})`}
            </h2>
            {isFetching && !isLoading && (
              <span className="text-xs text-ink-muted">Оновлення...</span>
            )}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            aria-label="Пошук та фільтрація матеріалів"
            className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
          >
            <div>
              <label
                htmlFor="material-search"
                className="mb-1 block text-xs font-medium text-ink-muted"
              >
                Пошук за назвою або властивістю
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="material-search"
                  type="search"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setSubmittedSearch('');
                  }}
                  placeholder="Цегла, бетон, клінкер..."
                  className="w-full rounded-xl border border-[#8c7762] bg-[#e9e3d1] py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none sm:w-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="material-category"
                className="mb-1 block text-xs font-medium text-ink-muted"
              >
                Категорія
              </label>
              <select
                id="material-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as MaterialCategory | 'all')}
                className="w-full rounded-xl border border-[#8c7762] bg-[#e9e3d1] px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="all">Усі категорії</option>
                {(Object.keys(CATEGORY_LABELS) as MaterialCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-sand-bg transition hover:opacity-90"
            >
              Знайти
            </button>
          </form>
        </div>

        {/* Стан завантаження */}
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

        {/* Стан помилки */}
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
              onClick={() => void refetch()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-medium text-sand-bg"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Спробувати ще раз
            </button>
          </div>
        )}

        {/* Порожній результат або порожня БД */}
        {!isLoading && !isError && visibleMaterials.length === 0 && (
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
                onClick={handleResetFilters}
                className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-sand-bg"
              >
                Скинути фільтри
              </button>
            ) : (
              <button
                type="button"
                disabled={isSeeding}
                onClick={() => void handleSeedDatabase()}
                className="mt-4 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {isSeeding
                  ? 'Імпортуємо у MockAPI...'
                  : 'Імпортувати стартовий каталог (5 матеріалів)'}
              </button>
            )}
          </div>
        )}

        {/* Список матеріалів + швидкий 3D-огляд */}
        {!isLoading && !isError && visibleMaterials.length > 0 && activeMaterial && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleMaterials.map((material) => (
                <MaterialCard
                  key={material.id}
                  material={material}
                  isSelected={activeMaterial.id === material.id}
                  onPreview={handlePreview}
                />
              ))}
            </div>

            <div className="border-t border-[#8c7762]/50 pt-6">
              <h3 className="mb-1 text-center text-lg font-bold text-ink">
                Швидкий 3D-огляд: {activeMaterial.name}
              </h3>
              <Material3DViewer material={activeMaterial} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}