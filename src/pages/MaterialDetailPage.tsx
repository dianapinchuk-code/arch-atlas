import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, GitCompareArrows, MapPin } from 'lucide-react';
import { BuildingImage } from '../components/BuildingImage';
import { Material3DViewer } from '../components/Material3DViewer';
import { MaterialInspector } from '../components/MaterialInspector';
import { useInspector } from '../context/InspectorContext';
import { CATEGORY_LABELS } from '../data/seedMaterials';
import { useMaterialDetail } from '../hooks/useMaterials';
import { useCompareStore } from '../store/useCompareStore';

export function MaterialDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: material, isLoading, isError, error, refetch } = useMaterialDetail(id);

  const [selectedSubtypeId, setSelectedSubtypeId] = useState<string | null>(null);
  const { items: compareItems, toggleItem } = useCompareStore();
  const { notify } = useInspector();

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Завантаження деталей матеріалу">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-sand-card" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-[480px] animate-pulse rounded-3xl bg-sand-card lg:col-span-7" />
          <div className="h-[480px] animate-pulse rounded-3xl bg-sand-card lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !material) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-sand-border bg-sand-card p-8 text-center">
        <h1 className="text-xl font-bold text-ink">Не вдалося відкрити матеріал</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {error instanceof Error ? error.message : 'Запис відсутній'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl border border-sand-border bg-sand-bg px-4 py-2 text-sm font-medium text-ink"
          >
            До каталогу
          </Link>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-xl bg-ink px-4 py-2 text-sm font-medium text-sand-bg"
          >
            Повторити
          </button>
        </div>
      </div>
    );
  }

  const activeSubtype =
    material.subtypes.find((s) => s.id === selectedSubtypeId) ??
    material.subtypes[0] ??
    null;

  const isCompared = compareItems.some((item) => item.id === material.id);

  const handleToggleCompare = () => {
    const result = toggleItem(material);
    if (result === 'added') {
      notify(`«${material.name}» додано до порівняння`, 'success');
    } else if (result === 'removed') {
      notify(`«${material.name}» прибрано з порівняння`, 'info');
    } else {
      notify('Максимум 4 матеріали у порівнянні', 'error');
    }
  };

  return (
    <div>
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Назад до каталогу
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Ліва колонка: 3D-зразок + Склад + Застосування */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-sand-border bg-sand-bg p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {CATEGORY_LABELS[material.category]} · Щільність {material.density}
                </span>
                <h1 className="mt-1 text-3xl font-bold text-ink">{material.name}</h1>
              </div>

              <button
                type="button"
                onClick={handleToggleCompare}
                aria-pressed={isCompared}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  isCompared
                    ? 'bg-ink text-sand-bg'
                    : 'border border-sand-border bg-sand-card text-ink hover:border-ink'
                }`}
              >
                {isCompared ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    У порівнянні
                  </>
                ) : (
                  <>
                    <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                    Порівняти
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {material.shortDescription}
            </p>

            <Material3DViewer
              material={material}
              activeColorHex={activeSubtype?.colorHex}
              activeRoughness={activeSubtype?.roughness}
              activeLabel={activeSubtype?.name}
            />

            <MaterialInspector defaultTab="composition">
              <MaterialInspector.Tabs>
                <MaterialInspector.Tab id="composition">
                  Хімічний та матеріальний склад
                </MaterialInspector.Tab>
                <MaterialInspector.Tab id="applications">
                  Де використовується у будівництві
                </MaterialInspector.Tab>
              </MaterialInspector.Tabs>

              <MaterialInspector.Panel id="composition">
                <MaterialInspector.CompositionList items={material.composition} />
              </MaterialInspector.Panel>

              <MaterialInspector.Panel id="applications">
                <ul className="space-y-2">
                  {material.applications.map((item) => (
                    <li
                      key={item}
                      className="rounded-xl border border-sand-border bg-sand-card px-4 py-3 text-sm text-ink"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </MaterialInspector.Panel>
            </MaterialInspector>
          </div>
        </div>

        {/* Права колонка: Різновиди + Приклади будівель */}
        <aside className="space-y-8 lg:col-span-5">
          <section aria-labelledby="subtypes-heading">
            <h2 id="subtypes-heading" className="mb-3 text-lg font-bold text-ink">
              Види та варіації ({material.subtypes.length})
            </h2>
            <p className="mb-3 text-xs text-ink-muted">
              Оберіть різновид, щоб побачити його колір і фактуру на 3D-зразку:
            </p>

            <div className="space-y-3">
              {material.subtypes.map((subtype) => {
                const isSelected = activeSubtype?.id === subtype.id;
                return (
                  <button
                    key={subtype.id}
                    type="button"
                    onClick={() => setSelectedSubtypeId(subtype.id)}
                    aria-pressed={isSelected}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-ink bg-sand-card shadow-sm'
                        : 'border-sand-border bg-sand-card/60 hover:border-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{subtype.name}</span>
                      <span
                        className="h-5 w-5 rounded-full border border-sand-border"
                        style={{ backgroundColor: subtype.colorHex }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-ink-muted">{subtype.usage}</p>
                    <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-sand-border/70 pt-2.5 text-xs">
                      <div>
                        <dt className="text-ink-muted">Міцність</dt>
                        <dd className="font-semibold text-ink">{subtype.strength}</dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">Морозостійкість</dt>
                        <dd className="font-semibold text-ink">
                          {subtype.frostResistance}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-muted">Теплопровідн.</dt>
                        <dd className="font-semibold text-ink">
                          {subtype.thermalConductivity}
                        </dd>
                      </div>
                    </dl>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="buildings-heading">
            <h2 id="buildings-heading" className="mb-3 text-lg font-bold text-ink">
              Приклади будівель ({material.buildingExamples.length})
            </h2>

            <div className="space-y-4">
              {material.buildingExamples.map((building) => (
                <article
                  key={building.id}
                  className="overflow-hidden rounded-2xl border border-sand-border bg-sand-card"
                >
                  <BuildingImage
                    src={building.imageUrl}
                    alt={`${building.title}, ${building.location}`}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">{building.title}</h3>
                      <span className="shrink-0 rounded-md bg-sand-bg px-2 py-0.5 text-xs font-medium text-ink">
                        {building.year}
                      </span>
                    </div>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {building.location}
                    </p>
                    <p className="mt-2 rounded-lg bg-sand-bg px-2.5 py-1.5 text-xs font-medium text-terracotta">
                      Застосовано: {building.subtypeUsed}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {building.fact}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}