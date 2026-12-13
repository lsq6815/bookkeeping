import { create } from 'zustand';
import type { Category } from '@/lib/db/schema';
import type { TransactionType } from '@/lib/constants/categories';

interface CategoryStore {
  categories: Category[];
  isLoaded: boolean;
  isLoading: boolean;
  error: string | null;
  setCategories: (categories: Category[]) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  upsertCategory: (category: Category) => void;
  removeCategory: (type: TransactionType, id: string) => void;
}

function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort(
    (a, b) =>
      a.type.localeCompare(b.type) ||
      a.sortOrder - b.sortOrder ||
      a.id.localeCompare(b.id)
  );
}

function isSameCategory(a: Category, b: Category): boolean {
  return a.type === b.type && a.id === b.id;
}

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  isLoaded: false,
  isLoading: false,
  error: null,
  setCategories: (categories) =>
    set({
      categories: sortCategories(categories),
      isLoaded: true,
      error: null,
    }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  upsertCategory: (category) =>
    set((state) => {
      const exists = state.categories.some((item) =>
        isSameCategory(item, category)
      );
      const next = exists
        ? state.categories.map((item) =>
            isSameCategory(item, category) ? category : item
          )
        : [...state.categories, category];

      return { categories: sortCategories(next) };
    }),
  removeCategory: (type, id) =>
    set((state) => ({
      categories: state.categories.filter(
        (item) => !(item.type === type && item.id === id)
      ),
    })),
}));
