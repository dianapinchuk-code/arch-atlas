import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sand-border bg-sand-card p-8 text-center">
      <h1 className="text-4xl font-bold text-ink">404</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Такої сторінки в архітектурному атласі немає.
      </p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-xl bg-ink px-5 py-2.5 text-sm font-medium text-sand-bg"
      >
        Повернутися до каталогу
      </Link>
    </div>
  );
}