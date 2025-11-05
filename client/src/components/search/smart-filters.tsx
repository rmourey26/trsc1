import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SearchFilters, SavedFilter } from "@/lib/search/types";
import { getSavedFilters, saveFilter, deleteSavedFilter } from "@/lib/search/saved-filters";
import { 
  Filter, 
  Plus, 
  X, 
  DollarSign, 
  Calendar, 
  Tag,
  TrendingUp,
  TrendingDown,
  Save,
  Trash2,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SmartFiltersProps {
  onFiltersChange: (filters: SearchFilters) => void;
  currentFilters: SearchFilters;
}

const PRESET_FILTERS: Array<{ id: string; name: string; icon: any; filters: SearchFilters }> = [
  {
    id: 'large-purchases',
    name: 'Large purchases this month',
    icon: TrendingUp,
    filters: {
      type: 'expense',
      amountMin: 100,
      dateFrom: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
    },
  },
  {
    id: 'recurring',
    name: 'Recurring subscriptions',
    icon: Calendar,
    filters: {
      type: 'expense',
      category: ['subscriptions', 'utilities'],
    },
  },
  {
    id: 'uncategorized',
    name: 'Uncategorized transactions',
    icon: Tag,
    filters: {
      category: ['uncategorized', 'other'],
    },
  },
  {
    id: 'income',
    name: 'All income',
    icon: TrendingDown,
    filters: {
      type: 'income',
    },
  },
];

export function SmartFilters({ onFiltersChange, currentFilters }: SmartFiltersProps) {
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(getSavedFilters());
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [filterName, setFilterName] = useState("");
  const { toast } = useToast();

  const [customFilters, setCustomFilters] = useState<SearchFilters>({
    category: [],
    type: 'all',
  });

  const activeFilterCount = Object.values(currentFilters).filter(v => {
    if (Array.isArray(v)) return v.length > 0;
    return v !== undefined && v !== 'all' && v !== '';
  }).length;

  const applyPresetFilter = (preset: typeof PRESET_FILTERS[0]) => {
    onFiltersChange(preset.filters);
    toast({
      title: "Filter applied",
      description: `Showing: ${preset.name}`,
    });
  };

  const applySavedFilter = (filter: SavedFilter) => {
    onFiltersChange(filter.filters);
    toast({
      title: "Filter applied",
      description: `Showing: ${filter.name}`,
    });
  };

  const handleSaveCurrentFilters = () => {
    if (!filterName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter a name for this filter",
        variant: "destructive",
      });
      return;
    }

    const saved = saveFilter(filterName, currentFilters);
    setSavedFilters(getSavedFilters());
    setFilterName("");
    setSaveDialogOpen(false);
    
    toast({
      title: "Filter saved",
      description: `"${filterName}" has been saved`,
    });
  };

  const handleDeleteFilter = (id: string) => {
    deleteSavedFilter(id);
    setSavedFilters(getSavedFilters());
    toast({
      title: "Filter deleted",
      description: "Custom filter has been removed",
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
    toast({
      title: "Filters cleared",
      description: "All filters have been removed",
    });
  };

  const applyCustomFilters = () => {
    onFiltersChange(customFilters);
    setCustomDialogOpen(false);
    toast({
      title: "Custom filter applied",
      description: "Your custom filter is now active",
    });
  };

  return (
    <div className="space-y-4" data-testid="smart-filters-container">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-medium">Smart Filters</h3>
          {activeFilterCount > 0 && (
            <Badge variant="default" data-testid="active-filter-count">
              {activeFilterCount} active
            </Badge>
          )}
        </div>
        
        <div className="flex gap-2">
          {activeFilterCount > 0 && (
            <>
              <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-save-filter">
                    <Save className="w-3 h-3 mr-2" />
                    Save
                  </Button>
                </DialogTrigger>
                <DialogContent data-testid="save-filter-dialog">
                  <DialogHeader>
                    <DialogTitle>Save Filter</DialogTitle>
                    <DialogDescription>
                      Give your filter a name to save it for later
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="filter-name">Filter Name</Label>
                      <Input
                        id="filter-name"
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                        placeholder="e.g., My Monthly Review"
                        data-testid="input-filter-name"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setSaveDialogOpen(false)} data-testid="button-cancel-save">
                      Cancel
                    </Button>
                    <Button onClick={handleSaveCurrentFilters} data-testid="button-confirm-save">
                      Save Filter
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearFilters}
                data-testid="button-clear-filters"
              >
                <X className="w-3 h-3 mr-2" />
                Clear
              </Button>
            </>
          )}
          
          <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-custom-filter">
                <Plus className="w-3 h-3 mr-2" />
                Custom
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md" data-testid="custom-filter-dialog">
              <DialogHeader>
                <DialogTitle>Custom Filter</DialogTitle>
                <DialogDescription>
                  Build your own filter combination
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Transaction Type</Label>
                  <Select
                    value={customFilters.type || 'all'}
                    onValueChange={(value) => setCustomFilters({ ...customFilters, type: value as any })}
                  >
                    <SelectTrigger data-testid="select-transaction-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Amount</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={customFilters.amountMin || ''}
                      onChange={(e) => setCustomFilters({ ...customFilters, amountMin: parseFloat(e.target.value) || undefined })}
                      data-testid="input-amount-min"
                    />
                  </div>
                  <div>
                    <Label>Max Amount</Label>
                    <Input
                      type="number"
                      placeholder="Any"
                      value={customFilters.amountMax || ''}
                      onChange={(e) => setCustomFilters({ ...customFilters, amountMax: parseFloat(e.target.value) || undefined })}
                      data-testid="input-amount-max"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>From Date</Label>
                    <Input
                      type="date"
                      value={customFilters.dateFrom?.split('T')[0] || ''}
                      onChange={(e) => setCustomFilters({ ...customFilters, dateFrom: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                      data-testid="input-date-from"
                    />
                  </div>
                  <div>
                    <Label>To Date</Label>
                    <Input
                      type="date"
                      value={customFilters.dateTo?.split('T')[0] || ''}
                      onChange={(e) => setCustomFilters({ ...customFilters, dateTo: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                      data-testid="input-date-to"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCustomDialogOpen(false)} data-testid="button-cancel-custom">
                  Cancel
                </Button>
                <Button onClick={applyCustomFilters} data-testid="button-apply-custom">
                  Apply Filter
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="space-y-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Quick Filters</p>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_FILTERS.map((preset) => {
              const Icon = preset.icon;
              return (
                <Card
                  key={preset.id}
                  className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => applyPresetFilter(preset)}
                  data-testid={`preset-filter-${preset.id}`}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-sm font-medium truncate">{preset.name}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
        
        {savedFilters.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Saved Filters</p>
            <ScrollArea className="max-h-48">
              <div className="space-y-2">
                {savedFilters.map((filter) => (
                  <Card
                    key={filter.id}
                    className="cursor-pointer hover-elevate transition-all"
                    data-testid={`saved-filter-${filter.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div 
                          className="flex items-center gap-2 flex-1 min-w-0"
                          onClick={() => applySavedFilter(filter)}
                        >
                          <Sparkles className="w-4 h-4 text-primary shrink-0" />
                          <span className="text-sm font-medium truncate">{filter.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFilter(filter.id);
                          }}
                          data-testid={`button-delete-${filter.id}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
      
      {activeFilterCount > 0 && (
        <Card className="bg-primary/5 border-primary/20" data-testid="active-filters-summary">
          <CardContent className="p-3">
            <div className="flex items-start gap-2">
              <Filter className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium mb-2">Active Filters:</p>
                <div className="flex flex-wrap gap-2">
                  {currentFilters.type && currentFilters.type !== 'all' && (
                    <Badge variant="default" className="text-xs" data-testid="active-type">
                      {currentFilters.type}
                    </Badge>
                  )}
                  {currentFilters.category && currentFilters.category.length > 0 && (
                    <Badge variant="default" className="text-xs" data-testid="active-category">
                      {currentFilters.category.join(', ')}
                    </Badge>
                  )}
                  {currentFilters.amountMin !== undefined && (
                    <Badge variant="default" className="text-xs" data-testid="active-amount-min">
                      ≥ ${currentFilters.amountMin}
                    </Badge>
                  )}
                  {currentFilters.amountMax !== undefined && (
                    <Badge variant="default" className="text-xs" data-testid="active-amount-max">
                      ≤ ${currentFilters.amountMax}
                    </Badge>
                  )}
                  {currentFilters.dateFrom && (
                    <Badge variant="default" className="text-xs" data-testid="active-date-from">
                      From {new Date(currentFilters.dateFrom).toLocaleDateString()}
                    </Badge>
                  )}
                  {currentFilters.dateTo && (
                    <Badge variant="default" className="text-xs" data-testid="active-date-to">
                      To {new Date(currentFilters.dateTo).toLocaleDateString()}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
