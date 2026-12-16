import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Material } from '../types/material';

interface CompareStore {
  items: Material[];
  toggleItem: (material: Material) => 'added' | 'removed' | 'limit';
  removeItem: (id: string) => void;
  clearAll: () => void;
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (material) => {
        const exists = get().items.some((item) => item.id === material.id);
        if (exists) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== material.id),
          }));
          return 'removed';
        }
        if (get().items.length >= 4) {
          return 'limit';
        }
        set((state) => ({ items: [...state.items, material] }));
        return 'added';
      },
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      clearAll: () => set({ items: [] }),
    }),
    {
      name: 'arch-atlas-compare',
    },
  ),
);