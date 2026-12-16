export function InfoPage() {
  return (
    <section className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        Довідкова інформація та маркування
      </h1>
      <p className="text-sm leading-relaxed text-ink-muted">
        Основні технічні показники, які використовуються у картках матеріалів
        та при порівнянні будівельних конструкцій:
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-[#8c7762] bg-[#e9e3d1] p-5">
          <h2 className="text-base font-bold text-ink">Міцність (M / B / C)</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Для цегли позначається маркою (напр. M150 — витримує 150 кг/см²),
            для бетону — класом міцності на стиск (B25), для деревини — класом
            C18–C24 або D30 для твердих порід.
          </p>
        </article>

        <article className="rounded-2xl border border-[#8c7762] bg-[#e9e3d1] p-5">
          <h2 className="text-base font-bold text-ink">Морозостійкість (F)</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Показує кількість циклів повного заморожування та відтавання у
            вологому стані без втрати міцності (напр. F150–F300 для клінкеру й граніту).
          </p>
        </article>

        <article className="rounded-2xl border border-[#8c7762] bg-[#e9e3d1] p-5">
          <h2 className="text-base font-bold text-ink">Теплопровідність (λ)</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Вимірюється у Вт/(м·К). Чим нижче число — тим краще матеріал
            утримує тепло (газобетон 0.10, деревина 0.12, клінкерна цегла 0.70).
          </p>
        </article>

        <article className="rounded-2xl border border-[#8c7762] bg-[#e9e3d1] p-5">
          <h2 className="text-base font-bold text-ink">Хімічний склад</h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Кварц (SiO₂) відповідає за твердість і каркас, глина (каолініт) — за
            пластичність при формуванні, а оксиди заліза (Fe₂O₃) надають
            теракотового кольору цеглі.
          </p>
        </article>
      </div>
    </section>
  );
}