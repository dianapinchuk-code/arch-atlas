import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/seedMaterials';
import type { Material } from '../types/material';
import { BuildingImage } from './BuildingImage';

interface MaterialCardProps {
  material: Material;
  isSelected: boolean;
  onPreview: (material: Material) => void;
}

export const MaterialCard = memo(function MaterialCard({
  material,
  isSelected,
  onPreview,
}: MaterialCardProps) {
  const previewImage = material.buildingExamples[0]?.imageUrl;

  return (
    <article
      className={`group rounded-2xl border p-4 transition ${
        isSelected
          ? 'border-ink bg-sand-card shadow-sm'
          : 'border-sand-border bg-sand-card/70 hover:border-ink'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            {CATEGORY_LABELS[material.category]}
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-ink">{material.name}</h2>
        </div>

        <span
          className="h-6 w-6 shrink-0 rounded-full border border-sand-border"
          style={{ backgroundColor: material.colorHex }}
          aria-hidden="true"
        />
      </div>

      {previewImage && (
        <div className="mt-3 h-32 w-full overflow-hidden rounded-xl border border-sand-border bg-sand-bg">
          <BuildingImage
            src={previewImage}
            alt={`Приклад споруди з матеріалу ${material.name}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      )}

      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink-muted">
        {material.shortDescription}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sand-border/70 pt-3">
        <button
          type="button"
          onClick={() => onPreview(material)}
          className="rounded-lg border border-sand-border bg-sand-bg px-2.5 py-1 text-xs font-medium text-ink transition hover:border-ink"
        >
          Покрутити в 3D
        </button>

        <Link
          to={`/materials/${material.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
        >
          Види, склад і будівлі
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
});