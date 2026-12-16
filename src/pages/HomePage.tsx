import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BuildingImage } from '../components/BuildingImage';

export function HomePage() {
  return (
    <section className="grid grid-cols-1 items-start gap-10 pt-2 lg:grid-cols-12">
      {/* Ліва колонка: Про сайт */}
      <div className="lg:col-span-6 lg:pr-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Про сайт</h1>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink sm:text-base">
          <p>
            Цей архітектурний довідник створено для наочного вивчення будівельних
            матеріалів — від етапу земляних робіт і фундаменту до тримальних стін,
            покрівлі та чистового оздоблення.
          </p>
          <p>
            Обирайте етап будівництва або конкретний матеріал (цегла, бетон,
            деревина, природний камінь, скло), щоб покрутити його 3D-зразок,
            розібрати хімічний та мінеральний склад, порівняти різновиди та
            побачити реальні архітектурні пам’ятки й сучасні споруди.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/materials"
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#8c7762] bg-[#e9e3d1] px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-[#b7aa96]"
          >
            Перейти до матеріалів
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            to="/add"
            className="inline-flex items-center gap-2 rounded-2xl border border-[#8c7762] px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-[#e9e3d1]"
          >
            Додати власну будівлю
          </Link>
        </div>

        <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#8c7762]/40 pt-6">
          <div>
            <dt className="text-xs text-ink-muted">Етапів будівництва</dt>
            <dd className="mt-1 text-xl font-bold text-ink">8</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">3D-огляд</dt>
            <dd className="mt-1 text-xl font-bold text-ink">360°</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Склад і види</dt>
            <dd className="mt-1 text-xl font-bold text-ink">REST API</dd>
          </div>
        </dl>
      </div>

      {/* Права колонка: архітектурне креслення + нахилений міні-план зверху зліва */}
      <div className="relative mx-auto w-full max-w-md pt-6 lg:col-span-6 lg:ml-auto">
        {/* Нахилене синє креслення (як у твоєму макеті) */}
        <div
          aria-hidden="true"
          className="absolute -left-4 top-0 z-10 w-32 -rotate-6 rounded-sm border border-[#4d79b3] bg-[#f7f9fc] p-2 shadow-md sm:-left-8 sm:w-40"
        >
          <svg viewBox="0 0 120 90" className="w-full stroke-[#2d5da6] fill-none">
            <rect x="6" y="6" width="108" height="52" strokeWidth="1.5" />
            <line x1="48" y1="6" x2="48" y2="58" strokeWidth="1.2" />
            <line x1="48" y1="32" x2="114" y2="32" strokeWidth="1.2" />
            <line x1="80" y1="6" x2="80" y2="32" strokeWidth="1" strokeDasharray="3 2" />
            <polygon points="14,82 60,64 106,82" strokeWidth="1.5" />
            <rect x="24" y="82" width="72" height="5" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="overflow-hidden border border-[#8c7762]/50 bg-[#e9e3d1] shadow-sm">
          <BuildingImage
            src="homepage.jpg"
            alt="Архітектурне креслення фасаду будівлі"
            className="h-[420px] w-full object-cover object-top sm:h-[480px]"
          />
        </div>
      </div>
    </section>
  );
}