import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, GitCompareArrows, MapPin, Search, X } from 'lucide-react';
import { useInspector } from '../../context/InspectorContext';
import type { ConstructionStage } from '../../data/constructionStages';
import { useCompareStore } from '../../store/useCompareStore';
import type { Material } from '../../types/material';
import { BuildingImage } from '../BuildingImage';
import { Material3DViewer } from '../Material3DViewer';
import { MaterialInspector } from '../MaterialInspector';

interface StageExplorerModalProps {
  stage: ConstructionStage;
  materials: Material[];
  initialGroupId?: string | null;
  initialSubItemId?: string | null;
  initialSearch?: string;
  onClose: () => void;
}

export function StageExplorerModal({
  stage,
  materials,
  initialGroupId = null,
  initialSubItemId = null,
  initialSearch = '',
  onClose,
}: StageExplorerModalProps) {
  const [modalSearch, setModalSearch] = useState(initialSearch);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(initialGroupId);
  const [selectedSubItemId, setSelectedSubItemId] = useState<string | null>(initialSubItemId);

  const { notify } = useInspector();
  const { items: compareItems, toggleItem } = useCompareStore();

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const filteredGroups = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    if (!q) return stage.groups;

    return stage.groups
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
  }, [stage, modalSearch]);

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

  const fallbackBuilding = matchedApiMaterial?.buildingExamples[0] ?? null;
  const modalImageSrc = activeSubItem?.imageUrl ?? fallbackBuilding?.imageUrl ?? '';
  const modalImageAlt = activeSubItem?.imageUrl
    ? activeSubItem.name
    : fallbackBuilding
      ? `${fallbackBuilding.title}, ${fallbackBuilding.location}`
      : activeSubItem?.name ?? 'Фото матеріалу';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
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
              Етап {stage.order} із 9
            </span>
            <h2 id="stage-modal-title" className="mt-0.5 text-xl font-bold text-ink sm:text-2xl">
              {stage.title}
            </h2>
            <p className="mt-1 text-xs text-ink-muted sm:text-sm">
              {stage.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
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
              placeholder={`Пошук у розділі «${stage.title}» (напр.: пісок, ЕППС, цегла, вата...)`}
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
                          onClick={onClose}
                          className="inline-flex items-center gap-1 rounded-xl bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          Повний атлас ({matchedApiMaterial.name})
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-ink-muted">{activeSubItem.usage}</p>

                  <Material3DViewer material={modal3DMaterial} />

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
  );
}