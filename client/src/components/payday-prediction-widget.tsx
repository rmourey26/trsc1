import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, RefreshCw, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/formatters";
import type { PaydayPrediction } from "@shared/schema";

export function PaydayPredictionWidget() {
  const { data: prediction, isLoading } = useQuery<PaydayPrediction | null>({
    queryKey: ["/api/analytics/payday"],
  });

  const analyzeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/analytics/payday", {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/payday"] });
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-medium">Next Payday</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground text-sm">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  if (!prediction) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-medium">Next Payday</CardTitle>
          </div>
          <CardDescription>AI-powered income prediction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Not enough data to predict your next payday
          </p>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
            data-testid="button-analyze-payday-widget"
          >
            <RefreshCw className={`w-3 h-3 mr-2 ${analyzeMutation.isPending ? "animate-spin" : ""}`} />
            Analyze Income
          </Button>
        </CardContent>
      </Card>
    );
  }

  const daysUntil = Math.ceil(
    (new Date(prediction.nextPaydayDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            <CardTitle className="text-sm font-medium">Next Payday</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => analyzeMutation.mutate()}
            disabled={analyzeMutation.isPending}
            data-testid="button-refresh-payday-widget"
          >
            <RefreshCw className={`w-3 h-3 ${analyzeMutation.isPending ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <CardDescription>AI-powered income prediction</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <div className="text-2xl font-bold" data-testid="text-payday-date-widget">
            {new Date(prediction.nextPaydayDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </div>
          <div className="text-sm text-muted-foreground">
            {daysUntil < 0 ? "Overdue" : `${daysUntil} days away`}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            <div className="text-xs text-muted-foreground">Expected</div>
            <div className="font-semibold text-sm">
              {formatCurrency(parseFloat(prediction.averageAmount.toString()))}
            </div>
          </div>
          <Badge
            variant={prediction.confidence >= 75 ? "default" : "secondary"}
            data-testid="badge-payday-confidence-widget"
          >
            {prediction.confidence}%
          </Badge>
        </div>

        <Link href="/dashboard/insights">
          <Button variant="ghost" size="sm" className="w-full" data-testid="button-view-insights">
            View All Insights
            <ArrowRight className="ml-2 w-3 h-3" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
