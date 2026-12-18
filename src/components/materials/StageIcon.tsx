import {
  BrickWall,
  Grid2x2,
  Home,
  Layers,
  Mountain,
  PaintBucket,
  Wrench,
} from 'lucide-react';
import type { ConstructionStage } from '../../data/constructionStages';

interface StageIconProps {
  type: ConstructionStage['icon'];
}

export function StageIcon({ type }: StageIconProps) {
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
        <svg
          viewBox="0 0 36 36"
          className={cls}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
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
        <svg
          viewBox="0 0 36 36"
          className={cls}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M8 26l14-14 6 6-14 14H8v-6z" />
          <path d="M19 15l4-4" />
        </svg>
      );
    case 'paint':
      return <PaintBucket className={cls} aria-hidden="true" />;
  }
}