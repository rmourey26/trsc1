import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Badge } from "@/components/ui/badge";
import type { Transaction, SavingsGoal } from "@shared/schema";
import type { SearchResult } from "@/lib/search/types";
import { getRecentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } from "@/lib/search/recent-searches";
import Fuse from "fuse.js";
import {
  DollarSign,
  Target,
  Lightbulb,
  FileText,
  Zap,
  TrendingUp,
  TrendingDown,
  Search,
  Clock,
  X,
  Calendar,
  BarChart,
  Settings,
  CreditCard,
  PieChart,
  Sparkles,
} from "lucide-react";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const RESULT_ICONS = {
  transaction: DollarSign,
  goal: Target,
  insight: Lightbulb,
  page: FileText,
  action: Zap,
};

const PAGE_RESULTS: SearchResult[] = [
  {
    id: 'page-dashboard',
    type: 'page',
    title: 'Dashboard',
    description: 'Your financial overview',
    icon: 'home',
  },
  {
    id: 'page-forecast',
    type: 'page',
    title: 'Forecast',
    description: '30, 60, 90 day predictions',
    icon: 'chart',
  },
  {
    id: 'page-accounts',
    type: 'page',
    title: 'Accounts',
    description: 'Manage your bank accounts',
    icon: 'credit-card',
  },
  {
    id: 'page-goals',
    type: 'page',
    title: 'Savings Goals',
    description: 'Track your savings progress',
    icon: 'target',
  },
  {
    id: 'page-insights',
    type: 'page',
    title: 'Insights',
    description: 'AI-powered financial insights',
    icon: 'lightbulb',
  },
  {
    id: 'page-scenarios',
    type: 'page',
    title: 'Scenarios',
    description: 'What-if financial planning',
    icon: 'pie-chart',
  },
  {
    id: 'page-settings',
    type: 'page',
    title: 'Settings',
    description: 'Account preferences',
    icon: 'settings',
  },
  {
    id: 'page-spending-habits',
    type: 'page',
    title: 'Spending Habits',
    description: 'Track your spending patterns',
    icon: 'bar-chart',
  },
];

const ACTION_RESULTS: SearchResult[] = [
  {
    id: 'action-new-goal',
    type: 'action',
    title: 'Create Savings Goal',
    description: 'Set a new financial target',
    icon: 'plus',
  },
  {
    id: 'action-export',
    type: 'action',
    title: 'Export Transactions',
    description: 'Download your transaction history',
    icon: 'download',
  },
  {
    id: 'action-advanced-search',
    type: 'action',
    title: 'Advanced Search',
    description: 'Open advanced search with filters',
    icon: 'search',
  },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [, navigate] = useLocation();
  const [recentSearches, setRecentSearches] = useState(getRecentSearches());

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: goals } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setRecentSearches(getRecentSearches());
    }
  }, [open]);

  const allSearchableData = useMemo(() => {
    const results: SearchResult[] = [];
    
    if (transactions) {
      transactions.forEach(t => {
        results.push({
          id: t.id,
          type: 'transaction',
          title: t.description,
          description: `${t.category} • ${new Date(t.date).toLocaleDateString()} • $${Math.abs(parseFloat(t.amount)).toFixed(2)}`,
          metadata: {
            amount: t.amount,
            category: t.category,
            date: t.date,
            type: t.type,
          },
        });
      });
    }
    
    if (goals) {
      goals.forEach(g => {
        const progress = (parseFloat(g.currentAmount) / parseFloat(g.targetAmount)) * 100;
        results.push({
          id: g.id,
          type: 'goal',
          title: g.name,
          description: `${progress.toFixed(0)}% complete • $${parseFloat(g.currentAmount).toFixed(0)} of $${parseFloat(g.targetAmount).toFixed(0)}`,
          metadata: {
            current: g.currentAmount,
            target: g.targetAmount,
            deadline: g.deadline,
          },
        });
      });
    }
    
    results.push(...PAGE_RESULTS, ...ACTION_RESULTS);
    
    return results;
  }, [transactions, goals]);

  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return {
        pages: PAGE_RESULTS.slice(0, 5),
        actions: ACTION_RESULTS,
        transactions: [],
        goals: [],
      };
    }

    const fuse = new Fuse(allSearchableData, {
      keys: ['title', 'description', 'metadata.category'],
      threshold: 0.3,
      includeScore: true,
    });

    const results = fuse.search(searchQuery).map(r => r.item);
    
    return {
      pages: results.filter(r => r.type === 'page').slice(0, 5),
      actions: results.filter(r => r.type === 'action').slice(0, 3),
      transactions: results.filter(r => r.type === 'transaction').slice(0, 5),
      goals: results.filter(r => r.type === 'goal').slice(0, 3),
    };
  }, [searchQuery, allSearchableData]);

  const handleSelect = (result: SearchResult) => {
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery, result.type);
    }
    
    if (result.type === 'page') {
      const routes: Record<string, string> = {
        'page-dashboard': '/dashboard',
        'page-forecast': '/dashboard/forecast',
        'page-accounts': '/dashboard/accounts',
        'page-goals': '/dashboard/savings-goals',
        'page-insights': '/dashboard/insights',
        'page-scenarios': '/dashboard/scenarios',
        'page-settings': '/dashboard/settings',
        'page-spending-habits': '/dashboard/spending-habits',
      };
      navigate(routes[result.id] || '/dashboard');
    } else if (result.type === 'action') {
      if (result.id === 'action-new-goal') {
        navigate('/dashboard/savings-goals');
      } else if (result.id === 'action-advanced-search') {
        onOpenChange(false);
      }
    } else if (result.type === 'transaction') {
      navigate('/dashboard/accounts');
    } else if (result.type === 'goal') {
      navigate('/dashboard/savings-goals');
    }
    
    onOpenChange(false);
    setSearchQuery("");
  };

  const handleRecentSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleRemoveRecent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeRecentSearch(id);
    setRecentSearches(getRecentSearches());
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const getPageIcon = (iconName?: string) => {
    const icons: Record<string, any> = {
      'home': BarChart,
      'chart': TrendingUp,
      'credit-card': CreditCard,
      'target': Target,
      'lightbulb': Lightbulb,
      'pie-chart': PieChart,
      'settings': Settings,
      'bar-chart': BarChart,
    };
    return icons[iconName || 'file'] || FileText;
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Search transactions, goals, pages, and more..."
        value={searchQuery}
        onValueChange={setSearchQuery}
        data-testid="command-palette-input"
      />
      
      <CommandList>
        <CommandEmpty data-testid="command-empty">
          <div className="text-center py-6">
            <Search className="w-8 h-8 mx-auto mb-2 text-muted-foreground opacity-50" />
            <p className="text-sm text-muted-foreground">No results found</p>
          </div>
        </CommandEmpty>

        {!searchQuery && recentSearches.length > 0 && (
          <>
            <CommandGroup heading={
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  Recent Searches
                </span>
                <button
                  onClick={handleClearRecent}
                  className="text-xs text-muted-foreground hover:text-foreground"
                  data-testid="button-clear-recent"
                >
                  Clear
                </button>
              </div>
            }>
              {recentSearches.slice(0, 5).map((recent) => (
                <CommandItem
                  key={recent.id}
                  onSelect={() => handleRecentSearch(recent.query)}
                  data-testid={`recent-search-${recent.id}`}
                  className="flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{recent.query}</span>
                    {recent.type && (
                      <Badge variant="outline" className="text-xs">
                        {recent.type}
                      </Badge>
                    )}
                  </div>
                  <button
                    onClick={(e) => handleRemoveRecent(recent.id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`remove-recent-${recent.id}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {filteredResults.pages.length > 0 && (
          <CommandGroup heading="Pages" data-testid="group-pages">
            {filteredResults.pages.map((result) => {
              const Icon = getPageIcon(result.icon);
              return (
                <CommandItem
                  key={result.id}
                  onSelect={() => handleSelect(result)}
                  data-testid={`page-${result.id}`}
                >
                  <Icon className="w-4 h-4 mr-2 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="font-medium">{result.title}</div>
                    {result.description && (
                      <div className="text-xs text-muted-foreground">{result.description}</div>
                    )}
                  </div>
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {filteredResults.actions.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Actions" data-testid="group-actions">
              {filteredResults.actions.map((result) => (
                <CommandItem
                  key={result.id}
                  onSelect={() => handleSelect(result)}
                  data-testid={`action-${result.id}`}
                >
                  <Zap className="w-4 h-4 mr-2 text-primary" />
                  <div className="flex-1">
                    <div className="font-medium">{result.title}</div>
                    {result.description && (
                      <div className="text-xs text-muted-foreground">{result.description}</div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {filteredResults.transactions.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Transactions" data-testid="group-transactions">
              {filteredResults.transactions.map((result) => (
                <CommandItem
                  key={result.id}
                  onSelect={() => handleSelect(result)}
                  data-testid={`transaction-${result.id}`}
                >
                  {result.metadata?.type === 'income' ? (
                    <TrendingUp className="w-4 h-4 mr-2 text-chart-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4 mr-2 text-destructive" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{result.title}</div>
                    {result.description && (
                      <div className="text-xs text-muted-foreground truncate">{result.description}</div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {filteredResults.goals.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Savings Goals" data-testid="group-goals">
              {filteredResults.goals.map((result) => (
                <CommandItem
                  key={result.id}
                  onSelect={() => handleSelect(result)}
                  data-testid={`goal-${result.id}`}
                >
                  <Target className="w-4 h-4 mr-2 text-primary" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{result.title}</div>
                    {result.description && (
                      <div className="text-xs text-muted-foreground truncate">{result.description}</div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {!searchQuery && (
          <>
            <CommandSeparator />
            <div className="p-2 text-xs text-muted-foreground text-center" data-testid="keyboard-hint">
              Press{" "}
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                <span className="text-xs">⌘</span>K
              </kbd>{" "}
              to open • Use{" "}
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                ↑↓
              </kbd>{" "}
              to navigate
            </div>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
