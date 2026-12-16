import {
  createContext,
  memo,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CompositionItem } from '../types/material';

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error('Компоненти MaterialInspector.* повинні бути всередині <MaterialInspector>');
  }
  return ctx;
}

interface MaterialInspectorProps {
  defaultTab: string;
  children: ReactNode;
}

function MaterialInspectorRoot({ defaultTab, children }: MaterialInspectorProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const value = useMemo(() => ({ activeTab, setActiveTab }), [activeTab]);

  return (
    <TabsContext.Provider value={value}>
      <div className="mt-6 border-t border-sand-border pt-5">{children}</div>
    </TabsContext.Provider>
  );
}

function Tabs({ children }: { children: ReactNode }) {
  return (
    <div role="tablist" aria-label="Розділи довідника матеріалу" className="flex flex-wrap gap-2">
      {children}
    </div>
  );
}

function Tab({ id, children }: { id: string; children: ReactNode }) {
  const { activeTab, setActiveTab } = useTabsContext();
  const isSelected = activeTab === id;

  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={isSelected}
      aria-controls={`panel-${id}`}
      onClick={() => setActiveTab(id)}
      className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
        isSelected
          ? 'bg-ink text-sand-bg'
          : 'border border-sand-border bg-sand-card text-ink hover:border-ink'
      }`}
    >
      {children}
    </button>
  );
}

function Panel({ id, children }: { id: string; children: ReactNode }) {
  const { activeTab } = useTabsContext();
  const isSelected = activeTab === id;

  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      hidden={!isSelected}
      className="mt-4"
    >
      {children}
    </div>
  );
}

const CompositionList = memo(function CompositionList({
  items,
}: {
  items: CompositionItem[];
}) {
  const sortedItems = useMemo(
    () => [...items].sort((a, b) => b.percentage - a.percentage),
    [items],
  );

  const totalPercent = useMemo(
    () => sortedItems.reduce((sum, item) => sum + item.percentage, 0),
    [sortedItems],
  );

  return (
    <div className="space-y-3">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-sand-border" aria-hidden="true">
        {sortedItems.map((item) => (
          <div
            key={item.component}
            style={{
              width: `${(item.percentage / Math.max(totalPercent, 1)) * 100}%`,
              backgroundColor: item.color,
            }}
            title={`${item.component}: ${item.percentage}%`}
          />
        ))}
      </div>

      <ul className="space-y-2.5">
        {sortedItems.map((item) => (
          <li
            key={item.component}
            className="rounded-xl border border-sand-border bg-sand-card p-3"
          >
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-ink">
                  {item.component}
                </span>
                {item.formula && (
                  <code className="rounded bg-sand-bg px-1.5 py-0.5 text-xs text-ink-muted">
                    {item.formula}
                  </code>
                )}
              </div>
              <span className="text-sm font-bold text-ink">{item.percentage}%</span>
            </div>
            <p className="mt-1 pl-5 text-xs leading-relaxed text-ink-muted">
              {item.role}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
});

export const MaterialInspector = Object.assign(MaterialInspectorRoot, {
  Tabs,
  Tab,
  Panel,
  CompositionList,
});