import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { FilterCategory } from '@/types/tutoring';

type Filters = {
  query: string;
  category: FilterCategory;
  setQuery: (query: string) => void;
  setCategory: (category: FilterCategory) => void;
  clear: () => void;
};
export const useFilterStore = create<Filters>()(persist(set => ({
  query: '', category: 'All',
  setQuery: query => set({ query }),
  setCategory: category => set({ category }),
  clear: () => set({ query: '', category: 'All' }),
}), {
  name: 'tutorhub:filter:v1',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: s => ({ query: s.query, category: s.category }),
  skipHydration: true,
}));

type Profile = { photos: Record<string, string | null>; setPhoto: (userId: string, photo: string | null) => void };
export const useProfileStore = create<Profile>()(persist(set => ({
  photos: {}, setPhoto: (userId, photo) => set(s => ({ photos: { ...s.photos, [userId]: photo } })),
}), {
  name: 'tutorhub:profile:v2',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: s => ({ photos: s.photos }),
  skipHydration: true,
}));
