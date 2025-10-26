import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/formatters";
import type { ShortageAlert } from "@shared/schema";

export function ShortageAlertsWidget() {
  const { data: alerts = [], isLoading } = useQuery<ShortageAlert[]>({
    queryKey: ["/api/analytics/shortages"],
  });

  const analyzeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/shortages", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/shortages"] });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            <CardTitle className="text-sm font-medium">Shortage Alerts</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground text-sm">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const topAlerts = alerts.slice(0, 2);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            <CardTitle className="text-sm font-medium">Shortage Alerts</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
            data-testid="button-refresh-shortages-widget"
          >
            <RefreshCw className={`w-3 h-3 ${analyzeMutation.isPending ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <CardDescription>Upcoming cash flow issues</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {topAlerts.length > 0 ? (
          <>
            <div className="space-y-2">
              {topAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-2 rounded-lg border border-destructive/20 bg-destructive/5"
                  data-testid={`alert-shortage-widget-${alert.id}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {new Date(alert.alertDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {alert.reason}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-destructive whitespace-nowrap">
                      {formatCurrency(parseFloat(alert.projectedShortfall.toString()))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/dashboard/insights">
              <Button variant="ghost" size="sm" className="w-full" data-testid="button-view-all-alerts">
                View All Alerts
                <ArrowRight className="ml-2 w-3 h-3" />
              </Button>
            </Link>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground py-2">
              No shortage alerts detected. Your cash flow looks stable!
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => analyzeMutation.mutate()}
              disabled={analyzeMutation.isPending}
              data-testid="button-analyze-shortages-widget"
            >
              <RefreshCw className={`w-3 h-3 mr-2 ${analyzeMutation.isPending ? "animate-spin" : ""}`} />
              Analyze Cash Flow
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
