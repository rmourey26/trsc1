import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SearchResults } from "./search-results";
import { SmartFilters } from "./smart-filters";
import { VoiceSearch } from "./voice-search";
import type { SearchFilters, SearchResult, VoiceCommand } from "@/lib/search/types";
import { addRecentSearch } from "@/lib/search/recent-searches";
import { debounce } from "@/lib/search/debounce";
import { useQuery } from "@tanstack/react-query";
import type { Transaction, SavingsGoal } from "@shared/schema";
import Fuse from "fuse.js";
import { 
  Search, 
  Download, 
  X, 
  Mic,
  Filter,
  DollarSign,
  Calendar,
  Tag,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface AdvancedSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CATEGORIES = [
  'groceries',
  'dining',
  'transportation',
  'entertainment',
  'utilities',
  'shopping',
  'healthcare',
  'subscriptions',
  'other',
];

export function AdvancedSearch({ open, onOpenChange }: AdvancedSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("search");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [amountRange, setAmountRange] = useState<[number, number]>([0, 1000]);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: goals } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  const allSearchableData = useMemo(() => {
    const results: SearchResult[] = [];
    
    if (transactions) {
      transactions.forEach(t => {
        results.push({
          id: t.id,
          type: 'transaction',
          title: t.description,
          description: `${t.category} • ${new Date(t.date).toLocaleDateString()}`,
          metadata: {
            amount: t.amount,
            category: t.category,
            date: t.date,
            type: t.type,
          },
          onClick: () => {
            navigate('/dashboard/accounts');
            onOpenChange(false);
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
          onClick: () => {
            navigate('/dashboard/savings-goals');
            onOpenChange(false);
          },
        });
      });
    }
    
    const pages: SearchResult[] = [
      {
        id: 'page-dashboard',
        type: 'page',
        title: 'Dashboard',
        description: 'Your financial overview',
        onClick: () => { navigate('/dashboard'); onOpenChange(false); },
      },
      {
        id: 'page-forecast',
        type: 'page',
        title: 'Forecast',
        description: '30, 60, 90 day predictions',
        onClick: () => { navigate('/dashboard/forecast'); onOpenChange(false); },
      },
      {
        id: 'page-goals',
        type: 'page',
        title: 'Savings Goals',
        description: 'Track your savings progress',
        onClick: () => { navigate('/dashboard/savings-goals'); onOpenChange(false); },
      },
      {
        id: 'page-insights',
        type: 'page',
        title: 'Insights',
        description: 'AI-powered financial insights',
        onClick: () => { navigate('/dashboard/insights'); onOpenChange(false); },
      },
      {
        id: 'page-scenarios',
        type: 'page',
        title: 'Scenarios',
        description: 'What-if financial planning',
        onClick: () => { navigate('/dashboard/scenarios'); onOpenChange(false); },
      },
    ];
    
    results.push(...pages);
    
    return results;
  }, [transactions, goals, navigate, onOpenChange]);

  const filteredResults = useMemo(() => {
    let filtered = [...allSearchableData];
    
    if (filters.type && filters.type !== 'all') {
      filtered = filtered.filter(r => r.metadata?.type === filters.type);
    }
    
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(r => 
        selectedCategories.includes(r.metadata?.category)
      );
    }
    
    if (filters.amountMin !== undefined) {
      filtered = filtered.filter(r => {
        const amount = Math.abs(parseFloat(r.metadata?.amount || '0'));
        return amount >= (filters.amountMin || 0);
      });
    }
    
    if (filters.amountMax !== undefined) {
      filtered = filtered.filter(r => {
        const amount = Math.abs(parseFloat(r.metadata?.amount || '0'));
        return amount <= (filters.amountMax || Infinity);
      });
    }
    
    if (filters.dateFrom) {
      filtered = filtered.filter(r => {
        if (!r.metadata?.date) return true;
        return new Date(r.metadata.date) >= new Date(filters.dateFrom!);
      });
    }
    
    if (filters.dateTo) {
      filtered = filtered.filter(r => {
        if (!r.metadata?.date) return true;
        return new Date(r.metadata.date) <= new Date(filters.dateTo!);
      });
    }
    
    if (searchTerm.trim()) {
      const fuse = new Fuse(filtered, {
        keys: ['title', 'description', 'metadata.category'],
        threshold: 0.3,
        includeScore: true,
      });
      
      const results = fuse.search(searchTerm);
      filtered = results.map(r => r.item);
      
      addRecentSearch(searchTerm, 'advanced');
    }
    
    return filtered;
  }, [allSearchableData, searchTerm, filters, selectedCategories]);

  const debouncedSearch = useMemo(
    () => debounce((value: string) => {
      setSearchTerm(value);
    }, 300),
    []
  );

  const handleVoiceCommand = (command: VoiceCommand) => {
    if (command.intent === 'search') {
      setSearchTerm(command.text);
      
      if (command.params.category) {
        setSelectedCategories([command.params.category]);
      }
      
      if (command.params.dateFilter) {
        setFilters({
          ...filters,
          dateFrom: command.params.dateFilter.from.toISOString(),
          dateTo: command.params.dateFilter.to.toISOString(),
        });
      }
    }
  };

  const handleExport = async () => {
    try {
      const csvContent = [
        ['Type', 'Title', 'Description', 'Amount', 'Category', 'Date'],
        ...filteredResults.map(r => [
          r.type,
          r.title,
          r.description || '',
          r.metadata?.amount || '',
          r.metadata?.category || '',
          r.metadata?.date ? new Date(r.metadata.date).toLocaleDateString() : '',
        ]),
      ]
        .map(row => row.join(','))
        .join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `search-results-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export complete",
        description: `${filteredResults.length} results exported to CSV`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export search results",
        variant: "destructive",
      });
    }
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const clearAll = () => {
    setSearchTerm("");
    setFilters({});
    setSelectedCategories([]);
    setAmountRange([0, 1000]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden" data-testid="advanced-search-dialog">
        <div className="flex h-full overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            <DialogHeader className="p-6 pb-4 border-b">
              <div className="flex items-center justify-between gap-4">
                <DialogTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  Advanced Search
                </DialogTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    disabled={filteredResults.length === 0}
                    data-testid="button-export"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export ({filteredResults.length})
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenChange(false)}
                    data-testid="button-close"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </DialogHeader>

            <div className="p-6 border-b">
              <Input
                placeholder="Search transactions, goals, insights, and more..."
                className="w-full"
                onChange={(e) => debouncedSearch(e.target.value)}
                data-testid="input-search"
              />
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="px-6 pt-4 border-b">
                <TabsList className="w-full grid grid-cols-3" data-testid="search-tabs">
                  <TabsTrigger value="search" data-testid="tab-search">
                    <Search className="w-4 h-4 mr-2" />
                    Results
                  </TabsTrigger>
                  <TabsTrigger value="filters" data-testid="tab-filters">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </TabsTrigger>
                  <TabsTrigger value="voice" data-testid="tab-voice">
                    <Mic className="w-4 h-4 mr-2" />
                    Voice
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="search" className="flex-1 overflow-hidden p-6 mt-0">
                <SearchResults
                  results={filteredResults}
                  searchTerm={searchTerm}
                  onResultClick={(result) => {
                    result.onClick?.();
                  }}
                  showPagination
                />
              </TabsContent>

              <TabsContent value="filters" className="flex-1 overflow-hidden mt-0">
                <ScrollArea className="h-full">
                  <div className="p-6 space-y-6">
                    <SmartFilters
                      currentFilters={filters}
                      onFiltersChange={setFilters}
                    />

                    <Separator />

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium">Manual Filters</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearAll}
                          data-testid="button-clear-all"
                        >
                          Clear All
                        </Button>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <DollarSign className="w-4 h-4" />
                            Amount Range
                          </Label>
                          <div className="space-y-2">
                            <Slider
                              value={amountRange}
                              onValueChange={(value) => {
                                setAmountRange(value as [number, number]);
                                setFilters({
                                  ...filters,
                                  amountMin: value[0],
                                  amountMax: value[1],
                                });
                              }}
                              min={0}
                              max={1000}
                              step={10}
                              data-testid="slider-amount-range"
                            />
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span data-testid="text-amount-min">${amountRange[0]}</span>
                              <span data-testid="text-amount-max">${amountRange[1]}+</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <Calendar className="w-4 h-4" />
                            Date Range
                          </Label>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1">From</Label>
                              <Input
                                type="date"
                                value={filters.dateFrom?.split('T')[0] || ''}
                                onChange={(e) => setFilters({
                                  ...filters,
                                  dateFrom: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                                })}
                                data-testid="input-date-from"
                              />
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground mb-1">To</Label>
                              <Input
                                type="date"
                                value={filters.dateTo?.split('T')[0] || ''}
                                onChange={(e) => setFilters({
                                  ...filters,
                                  dateTo: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                                })}
                                data-testid="input-date-to"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label className="flex items-center gap-2 mb-2">
                            <Tag className="w-4 h-4" />
                            Categories
                          </Label>
                          <div className="flex flex-wrap gap-2">
                            {CATEGORIES.map(category => (
                              <Badge
                                key={category}
                                variant={selectedCategories.includes(category) ? "default" : "outline"}
                                className="cursor-pointer hover-elevate"
                                onClick={() => toggleCategory(category)}
                                data-testid={`category-${category}`}
                              >
                                {category}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label>Transaction Type</Label>
                          <Select
                            value={filters.type || 'all'}
                            onValueChange={(value) => setFilters({ ...filters, type: value as any })}
                          >
                            <SelectTrigger data-testid="select-type">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All</SelectItem>
                              <SelectItem value="income">Income Only</SelectItem>
                              <SelectItem value="expense">Expenses Only</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="voice" className="flex-1 overflow-hidden p-6 mt-0">
                <VoiceSearch
                  onCommand={handleVoiceCommand}
                  onTranscript={(text) => setSearchTerm(text)}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
