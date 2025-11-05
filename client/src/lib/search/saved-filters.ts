import type { SavedFilter, SearchFilters } from './types';

const STORAGE_KEY = 'saverflow_saved_filters';

export function getSavedFilters(): SavedFilter[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function saveFilter(name: string, filters: SearchFilters): SavedFilter {
  const saved = getSavedFilters();
  const newFilter: SavedFilter = {
    id: crypto.randomUUID(),
    name,
    filters,
    createdAt: Date.now(),
  };
  
  const updated = [newFilter, ...saved];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newFilter;
}

export function deleteSavedFilter(id: string): void {
  const saved = getSavedFilters();
  const updated = saved.filter(f => f.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function updateSavedFilter(id: string, updates: Partial<SavedFilter>): void {
  const saved = getSavedFilters();
  const updated = saved.map(f => f.id === id ? { ...f, ...updates } : f);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
