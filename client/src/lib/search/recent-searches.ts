import type { RecentSearch } from './types';

const STORAGE_KEY = 'saverflow_recent_searches';
const MAX_RECENT = 10;

export function getRecentSearches(): RecentSearch[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string, type?: string): void {
  if (!query.trim()) return;
  
  const recent = getRecentSearches();
  const newSearch: RecentSearch = {
    id: crypto.randomUUID(),
    query: query.trim(),
    timestamp: Date.now(),
    type,
  };
  
  const filtered = recent.filter(s => s.query !== newSearch.query);
  const updated = [newSearch, ...filtered].slice(0, MAX_RECENT);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function clearRecentSearches(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function removeRecentSearch(id: string): void {
  const recent = getRecentSearches();
  const updated = recent.filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
