export interface SearchResult {
  id: string;
  type: 'transaction' | 'goal' | 'insight' | 'page' | 'action';
  title: string;
  description?: string;
  metadata?: Record<string, any>;
  icon?: string;
  onClick?: () => void;
}

export interface RecentSearch {
  id: string;
  query: string;
  timestamp: number;
  type?: string;
}

export interface SavedFilter {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: number;
}

export interface SearchFilters {
  category?: string[];
  type?: 'income' | 'expense' | 'all';
  dateFrom?: string;
  dateTo?: string;
  amountMin?: number;
  amountMax?: number;
  merchant?: string;
  searchTerm?: string;
}

export interface VoiceCommand {
  text: string;
  intent: 'search' | 'filter' | 'action' | 'unknown';
  params: Record<string, any>;
}
