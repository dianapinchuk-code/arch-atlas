import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrickWall,
  Check,
  Database,
  GitCompareArrows,
  Grid2x2,
  Home,
  Layers,
  MapPin,
  Mountain,
  PaintBucket,
  RefreshCw,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { BuildingImage } from '../components/BuildingImage';
import { Material3DViewer } from '../components/Material3DViewer';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialInspector } from '../components/MaterialInspector';
import { useInspector } from '../context/InspectorContext';
import {
  CONSTRUCTION_STAGES,
  type ConstructionStage,
} from '../data/constructionStages';
import { CATEGORY_LABELS, SEED_MATERIALS } from '../data/seedMaterials';
import { useDebounce } from '../hooks/useDebounce';
import { useCreateMaterial, useMaterialsList } from '../hooks/useMaterials';
import { useCompareStore } from '../store/useCompareStore';
import type { Material, MaterialCategory } from '../types/material';

function StageIcon({ type }: { type: ConstructionStage['icon'] }) {
  const cls = 'h-8 w-8 shrink-0 text-[#595550]';
  switch (type) {
    case 'earth':
      return <Mountain className={cls} aria-hidden="true" />;
    case 'foundation':
      return <Layers className={cls} aria-hidden="true" />;
    case 'walls':
      return <BrickWall className={cls} aria-hidden="true" />;
    case 'stairs':
      return (
        <svg viewBox="0 0 36 36" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 28h24M9 28v-5h6v-5h6v-5h6v15" />
        </svg>
      );
    case 'roof':
      return <Home className={cls} aria-hidden="true" />;
    case 'facade':
      return <Grid2x2 className={cls} aria-hidden="true" />;
    case 'pipes':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'plaster':
      return (
        <svg viewBox="0 0 36 36" className={cls} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M8 26l14-14 6 6-14 14H8v-6z" />
          <path d="M19 15l4-4" />
        </svg>
      );
    case 'paint':
      return <PaintBucket className={cls} aria-hidden="true" />;
  }
}

export function MaterialsPage() {
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [modalSearch, setModalSearch] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedSubItemId, setSelectedSubItemId] = useState<string | null>(null);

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
  const { items: compareItems, toggleItem } = useCompareStore();

  const activeStage = useMemo(
    () => CONSTRUCTION_STAGES.find((s) => s.id === activeStageId) ?? null,
    [activeStageId],
  );

  const filteredGroups = useMemo(() => {
    if (!activeStage) return [];
    const q = modalSearch.trim().toLowerCase();
    if (!q) return activeStage.groups;

    return activeStage.groups
      .map((group) => {
        const groupMatches = group.title.toLowerCase().includes(q);
        const matchingItems = group.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.usage.toLowerCase().includes(q) ||
            item.composition.some((c) => c.component.toLowerCase().includes(q)),
        );
        if (groupMatches && matchingItems.length === 0) {
          return group;
        }
        return { ...group, items: matchingItems };
      })
      .filter((group) => group.items.length > 0);
  }, [activeStage, modalSearch]);

  const activeGroup = useMemo(
    () =>
      filteredGroups.find((g) => g.id === selectedGroupId) ??
      filteredGroups[0] ??
      null,
    [filteredGroups, selectedGroupId],
  );

  const activeSubItem = useMemo(
    () =>
      activeGroup?.items.find((i) => i.id === selectedSubItemId) ??
      activeGroup?.items[0] ??
      null,
    [activeGroup, selectedSubItemId],
  );

  const matchedApiMaterial = useMemo(() => {
    if (!activeSubItem) return null;
    return (
      materials.find((m) => m.category === activeSubItem.linkedCategory) ?? null
    );
  }, [activeSubItem, materials]);

  const modal3DMaterial = useMemo<Material | null>(() => {
    if (!activeSubItem) return null;
    return {
      id: matchedApiMaterial?.id ?? activeSubItem.id,
      name: activeSubItem.name,
      category: activeSubItem.linkedCategory,
      shortDescription: activeSubItem.usage,
      applications: [activeSubItem.usage],
      density: matchedApiMaterial?.density ?? 'За проєктною специфікацією',
      colorHex: activeSubItem.colorHex,
      shape: activeSubItem.shape,
      composition: activeSubItem.composition,
      subtypes: matchedApiMaterial?.subtypes ?? [],
      buildingExamples: matchedApiMaterial?.buildingExamples ?? [],
    };
  }, [activeSubItem, matchedApiMaterial]);

  const activePreviewMaterial = useMemo<Material | null>(() => {
    if (materials.length === 0) return null;
    if (previewId) {
      const found = materials.find((item) => item.id === previewId);
      if (found) return found;
    }
    return materials[0] ?? null;
  }, [materials, previewId]);

  const handleOpenStage = useCallback((stageId: string) => {
    setActiveStageId(stageId);
    setModalSearch('');
    setSelectedGroupId(null);
    setSelectedSubItemId(null);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveStageId(null);
  }, []);

  useEffect(() => {
    if (!activeStage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeStage, handleCloseModal]);

  const handleSearchSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setSubmittedSearch(searchInput.trim());
    },
    [searchInput],
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setSubmittedSearch('');
    setCategory('all');
  }, []);

  const handlePreview = useCallback((material: Material) => {
    setPreviewId(material.id);
    const matchedStage =
      CONSTRUCTION_STAGES.find((stage) =>
        stage.groups.some((g) =>
          g.items.some((item) => item.linkedCategory === material.category),
        ),
      ) ?? CONSTRUCTION_STAGES[0];
    if (matchedStage) {
      setActiveStageId(matchedStage.id);
      setModalSearch('');
      const matchedGroup = matchedStage.groups.find((g) =>
        g.items.some((i) => i.linkedCategory === material.category),
      );
      const matchedItem = matchedGroup?.items.find(
        (i) => i.linkedCategory === material.category,
      );
      setSelectedGroupId(matchedGroup?.id ?? null);
      setSelectedSubItemId(matchedItem?.id ?? null);
    }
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

  const handleToggleCompare = (material: Material) => {
    const result = toggleItem(material);
    if (result === 'added') {
      notify(`«${material.name}» додано до порівняння`, 'success');
    } else if (result === 'removed') {
      notify(`«${material.name}» прибрано з порівняння`, 'info');
    } else {
      notify('Максимум 4 матеріали у порівнянні', 'error');
    }
  };

  const hasActiveFilters = Boolean(effectiveSearch.trim()) || category !== 'all';
  const fallbackBuilding = matchedApiMaterial?.buildingExamples[0] ?? null;
  const modalImageSrc = activeSubItem?.imageUrl ?? fallbackBuilding?.imageUrl ?? '';
  const modalImageAlt = activeSubItem?.imageUrl
    ? activeSubItem.name
    : fallbackBuilding
      ? `${fallbackBuilding.title}, ${fallbackBuilding.location}`
      : activeSubItem?.name ?? 'Фото матеріалу';

  const catalogBlock = (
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
            onClick={() => void refetch()}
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

      {!isLoading && !isError && materials.length > 0 && activePreviewMaterial && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              isSelected={activePreviewMaterial.id === material.id}
              onPreview={handlePreview}
            />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-8">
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
          onSubmit={handleSearchSubmit}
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
              onChange={(e) => {
                setSearchInput(e.target.value);
                setSubmittedSearch('');
              }}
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
              onChange={(e) => setCategory(e.target.value as MaterialCategory | 'all')}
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
                onClick={handleResetFilters}
                className="rounded-xl border border-[#8c7762] bg-sand-bg px-3 py-2 text-xs font-semibold text-ink hover:bg-[#d8ceb8]"
              >
                Скинути
              </button>
            )}
          </div>
        </form>
      </section>

      {hasActiveFilters && catalogBlock}

      <section aria-labelledby="stages-heading">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CONSTRUCTION_STAGES.map((stage) => {
            const isActive = activeStageId === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleOpenStage(stage.id)}
                className={`flex items-center gap-3.5 rounded-2xl border-2 px-4 py-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                  isActive
                    ? 'border-ink bg-[#d8ceb8]'
                    : 'border-[#8c7762] bg-[#e9e3d1] hover:bg-[#e1d9c4]'
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                  {stage.imageUrl ? (
                    <img src={stage.imageUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <StageIcon type={stage.icon} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Етап {stage.order} · {stage.groups.length} категорії
                  </span>
                  <span className="mt-0.5 block text-sm font-bold leading-snug text-ink">
                    {stage.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {!hasActiveFilters && (
        <div className="border-t border-[#8c7762]/50 pt-8">{catalogBlock}</div>
      )}

      {activeStage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-sm sm:p-6"
          onClick={handleCloseModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="stage-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-enter relative max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-3xl border-2 border-[#8c7762] bg-sand-bg p-5 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#8c7762]/50 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                  Етап {activeStage.order} із 9
                </span>
                <h2 id="stage-modal-title" className="mt-0.5 text-xl font-bold text-ink sm:text-2xl">
                  {activeStage.title}
                </h2>
                <p className="mt-1 text-xs text-ink-muted sm:text-sm">
                  {activeStage.description}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Закрити вікно"
                className="rounded-xl border border-[#8c7762] bg-[#e9e3d1] p-2 text-ink transition hover:bg-[#b7aa96]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4">
              <label htmlFor="modal-stage-search" className="sr-only">
                Пошук категорій та матеріалів у межах етапу
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="modal-stage-search"
                  type="search"
                  value={modalSearch}
                  onChange={(e) => {
                    setModalSearch(e.target.value);
                    setSelectedGroupId(null);
                    setSelectedSubItemId(null);
                  }}
                  placeholder={`Пошук у розділі «${activeStage.title}» (напр.: пісок, ЕППС, цегла, вата...)`}
                  className="w-full rounded-xl border-2 border-[#8c7762] bg-[#e9e3d1] py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/75 focus:border-ink focus:outline-none"
                />
              </div>
            </div>

            {filteredGroups.length === 0 ? (
              <div className="my-10 rounded-2xl border border-dashed border-[#8c7762] bg-sand-card/60 p-8 text-center">
                <p className="text-sm font-semibold text-ink">
                  У цьому етапі нічого не знайдено за запитом «{modalSearch}»
                </p>
                <button
                  type="button"
                  onClick={() => setModalSearch('')}
                  className="mt-3 rounded-xl bg-ink px-4 py-2 text-xs font-medium text-sand-bg"
                >
                  Показати всі категорії етапу
                </button>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-5">
                  <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                      1. Оберіть категорію ({filteredGroups.length})
                    </h3>
                    <div className="space-y-2">
                      {filteredGroups.map((group) => {
                        const isSelected = activeGroup?.id === group.id;
                        return (
                          <button
                            key={group.id}
                            type="button"
                            onClick={() => {
                              setSelectedGroupId(group.id);
                              setSelectedSubItemId(null);
                            }}
                            aria-pressed={isSelected}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                              isSelected
                                ? 'border-ink bg-[#b7aa96] text-ink shadow-sm'
                                : 'border-[#8c7762] bg-[#e9e3d1] text-ink hover:bg-[#e1d9c4]'
                            }`}
                          >
                            <span>{group.title}</span>
                            <span className="shrink-0 rounded-full bg-sand-bg px-2 py-0.5 text-xs font-semibold text-ink-muted">
                              {group.items.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {activeGroup && (
                    <div>
                      <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                        2. Підкатегорії та матеріали
                      </h3>
                      <div className="space-y-2">
                        {activeGroup.items.map((item) => {
                          const isItemActive = activeSubItem?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedSubItemId(item.id)}
                              aria-pressed={isItemActive}
                              className={`w-full rounded-xl border p-3 text-left transition ${
                                isItemActive
                                  ? 'border-ink bg-sand-card shadow-sm ring-1 ring-ink'
                                  : 'border-sand-border bg-sand-card/60 hover:border-ink'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt=""
                                    className="h-10 w-10 shrink-0 rounded-lg border border-sand-border object-cover"
                                  />
                                ) : (
                                  <span
                                    className="h-5 w-5 shrink-0 rounded-full border border-sand-border"
                                    style={{ backgroundColor: item.colorHex }}
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <span className="block text-sm font-bold text-ink">
                                    {item.name}
                                  </span>
                                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                                    {item.usage}
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7">
                  {modal3DMaterial && activeSubItem && (
                    <div className="rounded-3xl border border-[#8c7762]/60 bg-sand-card/50 p-4 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                            {activeGroup?.title}
                          </span>
                          <h3 className="mt-0.5 text-xl font-bold text-ink sm:text-2xl">
                            {activeSubItem.name}
                          </h3>
                        </div>

                        {matchedApiMaterial && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleCompare(matchedApiMaterial)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8c7762] bg-[#e9e3d1] px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#d8ceb8]"
                            >
                              {compareItems.some((c) => c.id === matchedApiMaterial.id) ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  У порівнянні
                                </>
                              ) : (
                                <>
                                  <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                                  Порівняти
                                </>
                              )}
                            </button>

                            <Link
                              to={`/materials/${matchedApiMaterial.id}`}
                              onClick={handleCloseModal}
                              className="inline-flex items-center gap-1 rounded-xl bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                            >
                              Повний атлас ({matchedApiMaterial.name})
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        )}
                      </div>

                      <p className="mt-2 text-sm text-ink-muted">
                        {activeSubItem.usage}
                      </p>

                      <Material3DViewer material={modal3DMaterial} />

                      {/* Картинка матеріалу (твоя або приклад споруди) */}
                      {modalImageSrc && (
                        <div className="mt-5 overflow-hidden rounded-2xl border border-sand-border bg-sand-card">
                          <BuildingImage
                            src={modalImageSrc}
                            alt={modalImageAlt}
                            className="h-44 w-full object-cover"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                            <span className="font-semibold text-ink">
                              {activeSubItem.imageUrl
                                ? `Фото матеріалу: ${activeSubItem.name}`
                                : `Приклад у споруді: ${fallbackBuilding?.title ?? ''}`}
                            </span>
                            {!activeSubItem.imageUrl && fallbackBuilding && (
                              <span className="inline-flex items-center gap-1 text-ink-muted">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                {fallbackBuilding.location}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      <MaterialInspector defaultTab="composition">
                        <MaterialInspector.Tabs>
                          <MaterialInspector.Tab id="composition">
                            Склад матеріалу
                          </MaterialInspector.Tab>
                          <MaterialInspector.Tab id="usage">
                            Призначення на етапі
                          </MaterialInspector.Tab>
                        </MaterialInspector.Tabs>

                        <MaterialInspector.Panel id="composition">
                          <MaterialInspector.CompositionList
                            items={activeSubItem.composition}
                          />
                        </MaterialInspector.Panel>

                        <MaterialInspector.Panel id="usage">
                          <p className="rounded-xl border border-sand-border bg-sand-card p-3.5 text-sm text-ink">
                            {activeSubItem.usage}
                          </p>
                        </MaterialInspector.Panel>
                      </MaterialInspector>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}