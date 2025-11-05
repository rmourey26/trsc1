import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { SearchResult } from "@/lib/search/types";
import { 
  DollarSign, 
  Target, 
  Lightbulb, 
  FileText, 
  Zap,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useMemo } from "react";

interface SearchResultsProps {
  results: SearchResult[];
  searchTerm: string;
  onResultClick: (result: SearchResult) => void;
  maxResults?: number;
  showPagination?: boolean;
}

const RESULT_ICONS = {
  transaction: DollarSign,
  goal: Target,
  insight: Lightbulb,
  page: FileText,
  action: Zap,
};

export function SearchResults({
  results,
  searchTerm,
  onResultClick,
  maxResults = 50,
  showPagination = false,
}: SearchResultsProps) {
  const categorizedResults = useMemo(() => {
    const grouped: Record<string, SearchResult[]> = {
      transaction: [],
      goal: [],
      insight: [],
      page: [],
      action: [],
    };
    
    results.forEach(result => {
      if (grouped[result.type]) {
        grouped[result.type].push(result);
      }
    });
    
    return Object.entries(grouped)
      .filter(([_, items]) => items.length > 0)
      .map(([type, items]) => ({
        type: type as SearchResult['type'],
        items: items.slice(0, maxResults),
      }));
  }, [results, maxResults]);

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-primary/20 text-foreground font-medium rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const getTypeLabel = (type: SearchResult['type']) => {
    const labels = {
      transaction: 'Transactions',
      goal: 'Savings Goals',
      insight: 'Insights',
      page: 'Pages',
      action: 'Actions',
    };
    return labels[type];
  };

  if (results.length === 0) {
    return (
      <div className="py-12 text-center" data-testid="search-no-results">
        <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
        <h3 className="text-lg font-semibold mb-2">No results found</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Try adjusting your search or filters
        </p>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground font-medium">Suggestions:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge variant="outline" className="cursor-pointer hover-elevate" data-testid="suggestion-all-transactions">
              View all transactions
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover-elevate" data-testid="suggestion-recent">
              Recent activity
            </Badge>
            <Badge variant="outline" className="cursor-pointer hover-elevate" data-testid="suggestion-goals">
              Your goals
            </Badge>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full" data-testid="search-results-container">
      <div className="space-y-6 p-1">
        {categorizedResults.map(({ type, items }) => {
          const Icon = RESULT_ICONS[type];
          
          return (
            <div key={type} className="space-y-3" data-testid={`results-category-${type}`}>
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Icon className="w-4 h-4" />
                <span>{getTypeLabel(type)}</span>
                <Badge variant="secondary" className="ml-auto" data-testid={`count-${type}`}>
                  {items.length}
                </Badge>
              </div>
              
              <div className="space-y-2">
                {items.map((result) => (
                  <Card
                    key={result.id}
                    className="cursor-pointer hover-elevate active-elevate-2 transition-all"
                    onClick={() => onResultClick(result)}
                    data-testid={`result-${type}-${result.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium truncate">
                              {highlightText(result.title, searchTerm)}
                            </h4>
                            {result.metadata?.type === 'income' && (
                              <TrendingUp className="w-4 h-4 text-chart-4 shrink-0" />
                            )}
                            {result.metadata?.type === 'expense' && (
                              <TrendingDown className="w-4 h-4 text-destructive shrink-0" />
                            )}
                          </div>
                          
                          {result.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {highlightText(result.description, searchTerm)}
                            </p>
                          )}
                          
                          {result.metadata && (
                            <div className="flex flex-wrap gap-2 mt-2">
                              {result.metadata.category && (
                                <Badge variant="outline" className="text-xs" data-testid={`category-${result.id}`}>
                                  {result.metadata.category}
                                </Badge>
                              )}
                              {result.metadata.date && (
                                <Badge variant="outline" className="text-xs" data-testid={`date-${result.id}`}>
                                  {new Date(result.metadata.date).toLocaleDateString()}
                                </Badge>
                              )}
                              {result.metadata.amount && (
                                <Badge 
                                  variant={result.metadata.type === 'income' ? 'default' : 'secondary'}
                                  className="text-xs font-mono"
                                  data-testid={`amount-${result.id}`}
                                >
                                  ${Math.abs(parseFloat(result.metadata.amount)).toFixed(2)}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                        
                        <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
        
        {showPagination && results.length >= maxResults && (
          <div className="text-center py-4">
            <Button variant="outline" data-testid="button-load-more">
              Load more results
            </Button>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
