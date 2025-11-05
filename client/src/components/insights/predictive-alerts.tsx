import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  Info, 
  AlertCircle, 
  TrendingDown, 
  TrendingUp, 
  DollarSign,
  X,
  Clock,
  CheckCircle,
  Lightbulb
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PredictiveAlert } from "@shared/schema";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/formatters";

const severityConfig = {
  info: {
    icon: Info,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    variant: "default" as const,
  },
  warning: {
    icon: AlertTriangle,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    variant: "secondary" as const,
  },
  critical: {
    icon: AlertCircle,
    color: "text-destructive",
    bg: "bg-destructive/10",
    border: "border-destructive/20",
    variant: "destructive" as const,
  },
};

const alertTypeIcons = {
  shortage: TrendingDown,
  unusual_spending: DollarSign,
  budget_exceeded: AlertCircle,
  opportunity: Lightbulb,
};

export function PredictiveAlerts() {
  const { toast } = useToast();

  const { data: alerts = [], isLoading } = useQuery<PredictiveAlert[]>({
    queryKey: ["/api/insights/alerts"],
  });

  const dismissAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/insights/alerts/${id}`, { status: "dismissed" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights/alerts"] });
      toast({
        title: "Alert dismissed",
        description: "The alert has been removed from your dashboard.",
      });
    },
  });

  const snoozeAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      const snoozedUntil = new Date();
      snoozedUntil.setHours(snoozedUntil.getHours() + 24);
      return apiRequest("PATCH", `/api/insights/alerts/${id}`, {
        status: "snoozed",
        snoozedUntil: snoozedUntil.toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights/alerts"] });
      toast({
        title: "Alert snoozed",
        description: "We'll remind you about this tomorrow.",
      });
    },
  });

  const resolveAlertMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/insights/alerts/${id}`, { status: "resolved" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights/alerts"] });
      toast({
        title: "Alert resolved",
        description: "Great job taking action!",
      });
    },
  });

  const activeAlerts = alerts.filter(a => a.status === "active");
  const dismissedAlerts = alerts.filter(a => a.status === "dismissed");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Active Alerts</CardTitle>
          <CardDescription>
            Proactive warnings and opportunities to help you stay on track
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="loader-alerts">
              Loading alerts...
            </div>
          ) : activeAlerts.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" data-testid="icon-no-alerts" />
              <p className="font-semibold mb-1">All clear!</p>
              <p className="text-sm text-muted-foreground">
                No active alerts. Your finances are looking good.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeAlerts.map((alert, index) => {
                const config = severityConfig[alert.severity];
                const Icon = config.icon;
                const TypeIcon = alertTypeIcons[alert.alertType as keyof typeof alertTypeIcons] || DollarSign;

                return (
                  <Alert
                    key={alert.id}
                    className={cn(config.bg, config.border, "border-2")}
                    data-testid={`alert-${index}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn("mt-0.5 p-2 rounded-lg", config.bg)}>
                        <Icon className={cn("w-5 h-5", config.color)} data-testid={`icon-severity-${index}`} />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <AlertTitle className="mb-0 text-base font-semibold" data-testid={`text-title-${index}`}>
                              {alert.title}
                            </AlertTitle>
                            <Badge variant={config.variant} className="text-xs" data-testid={`badge-severity-${index}`}>
                              {alert.severity}
                            </Badge>
                          </div>
                          <AlertDescription className="text-sm" data-testid={`text-message-${index}`}>
                            {alert.message}
                          </AlertDescription>
                        </div>

                        {Array.isArray(alert.recommendations) && alert.recommendations.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                              Recommendations
                            </p>
                            <div className="space-y-2">
                              {alert.recommendations.map((rec: any, recIndex: number) => (
                                <div
                                  key={recIndex}
                                  className="flex items-start gap-2 text-sm"
                                  data-testid={`recommendation-${index}-${recIndex}`}
                                >
                                  <TypeIcon className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                  <div>
                                    <p className="font-medium">{rec.action}</p>
                                    <p className="text-xs text-muted-foreground">{rec.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => resolveAlertMutation.mutate(alert.id)}
                            disabled={resolveAlertMutation.isPending}
                            data-testid={`button-resolve-${index}`}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Mark Resolved
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => snoozeAlertMutation.mutate(alert.id)}
                            disabled={snoozeAlertMutation.isPending}
                            data-testid={`button-snooze-${index}`}
                          >
                            <Clock className="w-3 h-3 mr-1" />
                            Snooze 24h
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => dismissAlertMutation.mutate(alert.id)}
                            disabled={dismissAlertMutation.isPending}
                            data-testid={`button-dismiss-${index}`}
                          >
                            <X className="w-3 h-3 mr-1" />
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Alert>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {dismissedAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alert History</CardTitle>
            <CardDescription>Recently dismissed alerts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dismissedAlerts.slice(0, 5).map((alert, index) => (
                <div
                  key={alert.id}
                  className="flex items-center justify-between p-3 rounded-lg border text-sm"
                  data-testid={`history-${index}`}
                >
                  <div className="flex-1">
                    <p className="font-medium" data-testid={`text-history-title-${index}`}>
                      {alert.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {alert.dismissedAt ? new Date(alert.dismissedAt).toLocaleDateString() : "Recently"}
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs" data-testid={`badge-history-type-${index}`}>
                    {alert.alertType.replace("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
