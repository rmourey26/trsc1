import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, 
  Download, 
  Search, 
  Filter, 
  MessageSquare, 
  AlertTriangle, 
  Lightbulb, 
  BarChart3,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { InsightHistory } from "@shared/schema";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const insightTypeConfig = {
  alert: {
    icon: AlertTriangle,
    label: "Alert",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  suggestion: {
    icon: Lightbulb,
    label: "Suggestion",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  conversation: {
    icon: MessageSquare,
    label: "Conversation",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
  analysis: {
    icon: BarChart3,
    label: "Analysis",
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
};

export function InsightsTimeline() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const { toast } = useToast();

  const { data: insights = [], isLoading } = useQuery<InsightHistory[]>({
    queryKey: ["/api/insights/timeline"],
  });

  const exportTimelineMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/insights/timeline/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to export timeline");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `insights-timeline-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Timeline exported!",
        description: "Your insights timeline has been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export timeline. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Filter and search insights
  const filteredInsights = useMemo(() => {
    return insights.filter((insight) => {
      // Type filter
      if (filterType !== "all" && insight.insightType !== filterType) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          insight.title.toLowerCase().includes(query) ||
          insight.content.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [insights, filterType, searchQuery]);

  // Group insights by date
  const groupedInsights = useMemo(() => {
    const groups: Record<string, InsightHistory[]> = {};

    filteredInsights.forEach((insight) => {
      const date = format(new Date(insight.createdAt), "MMMM d, yyyy");
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(insight);
    });

    return Object.entries(groups).sort((a, b) => {
      return new Date(b[1][0].createdAt).getTime() - new Date(a[1][0].createdAt).getTime();
    });
  }, [filteredInsights]);

  return (
    <Card className="h-[800px] flex flex-col">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between mb-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Insights Timeline
            </CardTitle>
            <CardDescription>Chronological view of all your financial insights</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportTimelineMutation.mutate()}
            disabled={exportTimelineMutation.isPending || insights.length === 0}
            data-testid="button-export"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search insights..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40" data-testid="select-filter">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="alert">Alerts</SelectItem>
              <SelectItem value="suggestion">Suggestions</SelectItem>
              <SelectItem value="conversation">Conversations</SelectItem>
              <SelectItem value="analysis">Analysis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="flex gap-6 text-sm pt-3">
          <div>
            <span className="text-muted-foreground">Total Insights:</span>
            <span className="font-semibold ml-2" data-testid="text-total-count">
              {insights.length}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Filtered:</span>
            <span className="font-semibold ml-2" data-testid="text-filtered-count">
              {filteredInsights.length}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full px-6 py-4">
          {isLoading ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="loader-timeline">
              Loading timeline...
            </div>
          ) : filteredInsights.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" data-testid="icon-empty-timeline" />
              <p className="font-semibold mb-1">
                {searchQuery || filterType !== "all" ? "No matching insights" : "No insights yet"}
              </p>
              <p className="text-sm text-muted-foreground">
                {searchQuery || filterType !== "all"
                  ? "Try adjusting your search or filters"
                  : "Your insights will appear here as they're generated"}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {groupedInsights.map(([date, dayInsights], groupIndex) => (
                <div key={date} className="space-y-4" data-testid={`group-${groupIndex}`}>
                  {/* Date Header */}
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-border" />
                    <h3 className="text-sm font-semibold text-muted-foreground" data-testid={`text-date-${groupIndex}`}>
                      {date}
                    </h3>
                    <div className="h-px flex-1 bg-border" />
                  </div>

                  {/* Insights */}
                  <div className="relative pl-6 space-y-4">
                    {/* Timeline line */}
                    <div className="absolute left-2.5 top-0 bottom-0 w-px bg-border" />

                    {dayInsights.map((insight, insightIndex) => {
                      const config = insightTypeConfig[insight.insightType as keyof typeof insightTypeConfig];
                      const Icon = config.icon;

                      return (
                        <div
                          key={insight.id}
                          className="relative"
                          data-testid={`insight-${groupIndex}-${insightIndex}`}
                        >
                          {/* Timeline dot */}
                          <div className={cn(
                            "absolute -left-[1.1rem] top-2 w-5 h-5 rounded-full border-2 border-background flex items-center justify-center",
                            config.bg
                          )}>
                            <Icon className={cn("w-2.5 h-2.5", config.color)} />
                          </div>

                          {/* Insight card */}
                          <div className="rounded-lg border p-4 space-y-2 hover-elevate">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-semibold text-sm" data-testid={`text-title-${groupIndex}-${insightIndex}`}>
                                    {insight.title}
                                  </h4>
                                  <Badge variant="outline" className="text-xs" data-testid={`badge-type-${groupIndex}-${insightIndex}`}>
                                    {config.label}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground" data-testid={`text-content-${groupIndex}-${insightIndex}`}>
                                  {insight.content}
                                </p>
                              </div>
                              <span className="text-xs text-muted-foreground whitespace-nowrap" data-testid={`text-time-${groupIndex}-${insightIndex}`}>
                                {format(new Date(insight.createdAt), "h:mm a")}
                              </span>
                            </div>

                            {/* Metadata */}
                            {insight.metadata && Object.keys(insight.metadata).length > 0 && (
                              <div className="pt-2 border-t">
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(insight.metadata as Record<string, any>).slice(0, 3).map(([key, value]) => (
                                    <div
                                      key={key}
                                      className="text-xs px-2 py-1 rounded-md bg-muted"
                                      data-testid={`metadata-${key}`}
                                    >
                                      <span className="text-muted-foreground">{key}:</span>{" "}
                                      <span className="font-medium">{String(value)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
