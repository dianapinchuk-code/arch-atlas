import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCompareStore } from '../store/useCompareStore';
import { useInspector } from '../context/InspectorContext';

export function Layout() {
  const compareCount = useCompareStore((state) => state.items.length);
  const { state, dismissToast } = useInspector();
  const location = useLocation();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-2xl px-3.5 py-1.5 text-sm sm:text-base font-bold transition-all duration-200 whitespace-nowrap ${
      isActive
        ? 'bg-[#b7aa96] text-[#1f1d1a] shadow-sm'
        : 'text-[#1f1d1a] hover:bg-[#b7aa96]/45'
    }`;

  return (
    <div className="min-h-screen bg-sand-bg text-ink">
      <header className="mx-auto max-w-6xl px-5 pt-5 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#8c7762] pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-80"
          >
            <svg
              viewBox="0 0 28 28"
              className="h-7 w-7 text-ink"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="22" height="20" rx="3" />
              <path d="M9 24V14a5 5 0 0 1 10 0v10" />
              <path d="M3 10h22" />
            </svg>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              ARCH·ATLAS
            </span>
          </Link>

          <nav
            aria-label="Головна навігація"
            className="flex flex-wrap items-center gap-2 sm:gap-4"
          >
            <NavLink to="/" end className={navLinkClass}>
              Основне
            </NavLink>
            <NavLink to="/materials" className={navLinkClass}>
              Матеріали
            </NavLink>
            <NavLink to="/companies" className={navLinkClass}>
              Порівняння{compareCount > 0 ? ` (${compareCount})` : ''}
            </NavLink>
            <NavLink to="/info" className={navLinkClass}>
              Інформація
            </NavLink>
            <NavLink to="/add" className={navLinkClass}>
              Власна будівля
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-10">
        <div key={location.pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>

      {state.toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-sand-border bg-ink px-4 py-3 text-sm text-sand-bg shadow-lg"
        >
          <span>{state.toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Закрити сповіщення"
            className="rounded p-0.5 hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}