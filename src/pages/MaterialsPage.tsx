import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { MaterialsCatalog } from '../components/materials/MaterialsCatalog';
import { MaterialsSearchBar } from '../components/materials/MaterialsSearchBar';
import { StageExplorerModal } from '../components/materials/StageExplorerModal';
import { StagesGrid } from '../components/materials/StagesGrid';
import { useInspector } from '../context/InspectorContext';
import { CONSTRUCTION_STAGES } from '../data/constructionStages';
import { CATEGORY_LABELS, SEED_MATERIALS } from '../data/seedMaterials';
import { useDebounce } from '../hooks/useDebounce';
import { useCreateMaterial, useMaterialsList } from '../hooks/useMaterials';
import type { Material, MaterialCategory } from '../types/material';

function matchesMaterial(
  material: Material,
  query: string,
  category: MaterialCategory | 'all',
): boolean {
  if (category !== 'all' && material.category !== category) {
    return false;
  }
  if (!query) return true;

  return (
    material.name.toLowerCase().includes(query) ||
    CATEGORY_LABELS[material.category].toLowerCase().includes(query) ||
    material.composition.some((c) => c.component.toLowerCase().includes(query)) ||
    material.subtypes.some((s) => s.name.toLowerCase().includes(query)) ||
    material.buildingExamples.some((b) => b.title.toLowerCase().includes(query))
  );
}

export function MaterialsPage() {
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [initialSelection, setInitialSelection] = useState<{
    groupId: string | null;
    subItemId: string | null;
    search: string;
  }>({ groupId: null, subItemId: null, search: '' });

  const [searchInput, setSearchInput] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [category, setCategory] = useState<MaterialCategory | 'all'>('all');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 350);
  const effectiveSearch = submittedSearch || debouncedSearch;
  const normalizedQuery = effectiveSearch.trim().toLowerCase();
  const hasActiveFilters = Boolean(normalizedQuery) || category !== 'all';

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

  const filteredMaterials = useMemo(() => {
    if (!hasActiveFilters) return materials;
    return materials.filter((m) => matchesMaterial(m, normalizedQuery, category));
  }, [materials, hasActiveFilters, normalizedQuery, category]);

  const filteredStages = useMemo(() => {
    if (!hasActiveFilters) return CONSTRUCTION_STAGES;

    return CONSTRUCTION_STAGES.filter((stage) => {
      const matchesCategory =
        category === 'all' ||
        stage.groups.some((g) => g.items.some((i) => i.linkedCategory === category));

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        stage.title.toLowerCase().includes(normalizedQuery) ||
        stage.groups.some(
          (g) =>
            g.title.toLowerCase().includes(normalizedQuery) ||
            g.items.some(
              (item) =>
                item.name.toLowerCase().includes(normalizedQuery) ||
                item.composition.some((c) =>
                  c.component.toLowerCase().includes(normalizedQuery),
                ),
            ),
        )
      );
    });
  }, [hasActiveFilters, normalizedQuery, category]);

  const activeStage = useMemo(
    () => CONSTRUCTION_STAGES.find((s) => s.id === activeStageId) ?? null,
    [activeStageId],
  );

  const activePreviewId = previewId ?? filteredMaterials[0]?.id ?? null;

  const handleOpenStage = useCallback(
    (stageId: string) => {
      setInitialSelection({
        groupId: null,
        subItemId: null,
        search: normalizedQuery,
      });
      setActiveStageId(stageId);
    },
    [normalizedQuery],
  );

  const handleCloseModal = useCallback(() => {
    setActiveStageId(null);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setSubmittedSearch('');
  }, []);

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
      const matchedGroup = matchedStage.groups.find((g) =>
        g.items.some((i) => i.linkedCategory === material.category),
      );
      const matchedItem = matchedGroup?.items.find(
        (i) => i.linkedCategory === material.category,
      );
      setInitialSelection({
        groupId: matchedGroup?.id ?? null,
        subItemId: matchedItem?.id ?? null,
        search: '',
      });
      setActiveStageId(matchedStage.id);
    }
  }, []);

  const handleSeedDatabase = useCallback(async () => {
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
  }, [createMutation, notify, refetch]);

  const showCatalogBlock =
    !hasActiveFilters ||
    isLoading ||
    isError ||
    filteredMaterials.length > 0 ||
    filteredStages.length === 0;

  return (
    <div className="space-y-8">
      <MaterialsSearchBar
        searchInput={searchInput}
        category={category}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={handleSearchChange}
        onCategoryChange={setCategory}
        onSubmit={handleSearchSubmit}
        onReset={handleResetFilters}
      />

      {hasActiveFilters && showCatalogBlock && (
        <MaterialsCatalog
          materials={filteredMaterials}
          activePreviewId={activePreviewId}
          isLoading={isLoading}
          isFetching={isFetching}
          isError={isError}
          error={error}
          hasActiveFilters={hasActiveFilters}
          isSeeding={isSeeding}
          onRefetch={() => void refetch()}
          onResetFilters={handleResetFilters}
          onSeedDatabase={() => void handleSeedDatabase()}
          onPreview={handlePreview}
        />
      )}

      {filteredStages.length > 0 && (
        <div className="space-y-3">
          {hasActiveFilters && (
            <h2 className="text-base font-bold text-ink sm:text-lg">
              Відповідні етапи будівництва ({filteredStages.length})
            </h2>
          )}
          <StagesGrid
            stages={filteredStages}
            activeStageId={activeStageId}
            onSelectStage={handleOpenStage}
          />
        </div>
      )}

      {!hasActiveFilters && (
        <div className="border-t border-[#8c7762]/50 pt-8">
          <MaterialsCatalog
            materials={filteredMaterials}
            activePreviewId={activePreviewId}
            isLoading={isLoading}
            isFetching={isFetching}
            isError={isError}
            error={error}
            hasActiveFilters={hasActiveFilters}
            isSeeding={isSeeding}
            onRefetch={() => void refetch()}
            onResetFilters={handleResetFilters}
            onSeedDatabase={() => void handleSeedDatabase()}
            onPreview={handlePreview}
          />
        </div>
      )}

      {activeStage && (
        <StageExplorerModal
          key={`${activeStage.id}-${initialSelection.subItemId ?? 'default'}-${initialSelection.search}`}
          stage={activeStage}
          materials={materials}
          initialGroupId={initialSelection.groupId}
          initialSubItemId={initialSelection.subItemId}
          initialSearch={initialSelection.search}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}