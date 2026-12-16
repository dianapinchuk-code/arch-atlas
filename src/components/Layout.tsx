import { NavLink, Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCompareStore } from '../store/useCompareStore';
import { useInspector } from '../context/InspectorContext';

export function Layout() {
  const compareCount = useCompareStore((state) => state.items.length);
  const { state, dismissToast } = useInspector();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-2xl px-4 py-1.5 text-sm sm:text-base font-bold transition whitespace-nowrap ${
      isActive
        ? 'bg-[#b7aa96] text-[#1f1d1a]'
        : 'text-[#1f1d1a] hover:bg-[#b7aa96]/40'
    }`;

  return (
    <div className="min-h-screen bg-sand-bg text-ink">
      <header className="mx-auto max-w-6xl px-5 pt-6 sm:px-10">
        <nav
          aria-label="Головна навігація"
          className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#8c7762] pb-4"
        >
          <NavLink to="/" end className={navLinkClass}>
            Основне
          </NavLink>
          <NavLink to="/materials" className={navLinkClass}>
            Матеріали
          </NavLink>
          <NavLink to="/companies" className={navLinkClass}>
            Компанії{compareCount > 0 ? ` (${compareCount})` : ''}
          </NavLink>
          <NavLink to="/info" className={navLinkClass}>
            Інформація
          </NavLink>
          <NavLink to="/add" className={navLinkClass}>
            Власна будівля
          </NavLink>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-10 sm:py-10">
        <Outlet />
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