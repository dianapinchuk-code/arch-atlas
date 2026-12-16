import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/seedMaterials';
import { useCompareStore } from '../store/useCompareStore';

export function ComparePage() {
  const { items, removeItem, clearAll } = useCompareStore();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Порівняння матеріалів
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Зіставляйте щільність, головний компонент складу та галузі застосування (до 4 позицій).
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand-border bg-sand-card px-4 py-2 text-xs font-semibold text-ink hover:border-ink"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Очистити список
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sand-border bg-sand-card/60 p-10 text-center">
          <p className="text-base font-semibold text-ink">
            Список порівняння порожній
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Відкрийте будь-який матеріал у каталозі та натисніть «Порівняти».
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-sand-bg"
          >
            Перейти до каталогу
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sand-border bg-sand-card">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-sand-border bg-sand-bg/60">
                <th scope="col" className="p-4 font-semibold text-ink-muted">
                  Параметр
                </th>
                {items.map((item) => (
                  <th key={item.id} scope="col" className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/materials/${item.id}`}
                        className="font-bold text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Прибрати ${item.name} з порівняння`}
                        className="rounded p-1 text-ink-muted hover:bg-sand-bg hover:text-ink"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-border">
              <tr>
                <th scope="row" className="p-4 font-medium text-ink-muted">
                  Категорія
                </th>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-ink">
                    {CATEGORY_LABELS[item.category]}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="p-4 font-medium text-ink-muted">
                  Щільність
                </th>
                {items.map((item) => (
                  <td key={item.id} className="p-4 font-semibold text-ink">
                    {item.density}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="p-4 font-medium text-ink-muted">
                  Основний компонент складу
                </th>
                {items.map((item) => {
                  const main = [...item.composition].sort(
                    (a, b) => b.percentage - a.percentage,
                  )[0];
                  return (
                    <td key={item.id} className="p-4 text-ink">
                      {main ? `${main.component} (${main.percentage}%)` : '—'}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row" className="p-4 font-medium text-ink-muted">
                  Кількість підвидів / прикладів
                </th>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-ink">
                    {item.subtypes.length} видів · {item.buildingExamples.length} будівель
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="p-4 font-medium text-ink-muted">
                  Застосування
                </th>
                {items.map((item) => (
                  <td key={item.id} className="p-4 text-xs text-ink-muted">
                    {item.applications.join('; ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}