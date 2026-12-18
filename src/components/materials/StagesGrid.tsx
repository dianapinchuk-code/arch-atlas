import { memo } from 'react';
import type { ConstructionStage } from '../../data/constructionStages';
import { StageIcon } from './StageIcon';

interface StagesGridProps {
  stages: ConstructionStage[];
  activeStageId: string | null;
  onSelectStage: (stageId: string) => void;
}

export const StagesGrid = memo(function StagesGrid({
  stages,
  activeStageId,
  onSelectStage,
}: StagesGridProps) {
  return (
    <section aria-labelledby="stages-heading">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stages.map((stage) => {
          const isActive = activeStageId === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(stage.id)}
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
  );
});