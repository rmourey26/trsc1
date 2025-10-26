import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Bell, Check, X, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Nudge {
  id: string;
  userId: string;
  nudgeType: string;
  priority: "low" | "medium" | "high";
  title: string;
  message: string;
  actionLabel?: string;
  actionLink?: string;
  status: "pending" | "seen" | "acted" | "dismissed";
  createdAt: string;
}

export default function AINudgesPanel() {
  const { toast } = useToast();

  const { data: pendingNudges } = useQuery<Nudge[]>({
    queryKey: ["/api/nudges/pending"],
  });

  const actMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/nudges/${id}/act`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/nudges/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nudges"] });
    },
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/nudges/${id}/status`, { status: "dismissed" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/nudges/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nudges"] });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/nudges/generate", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/nudges/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nudges"] });
      if (data.generated > 0) {
        toast({
          title: "Smart nudges generated",
          description: `${data.generated} personalized tip${data.generated > 1 ? 's' : ''} for you!`,
        });
      }
    },
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "border-destructive/30 text-destructive";
      case "medium": return "border-chart-5/30 text-chart-5";
      default: return "border-chart-4/30 text-chart-4";
    }
  };

  if (!pendingNudges || pendingNudges.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary" />
                <CardTitle>AI Nudges System™</CardTitle>
              </div>
              <CardDescription>Smart financial reminders</CardDescription>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
              data-testid="button-generate-nudges"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              Generate Tips
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-2">
            <div className="w-12 h-12 rounded-lg bg-primary/10 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">All caught up! No new nudges.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <CardTitle>AI Nudges System™</CardTitle>
            </div>
            <CardDescription>{pendingNudges.length} smart reminder{pendingNudges.length > 1 ? 's' : ''}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pendingNudges.slice(0, 3).map((nudge) => (
            <div
              key={nudge.id}
              className="p-4 rounded-lg bg-muted/30 hover-elevate space-y-2"
              data-testid={`nudge-${nudge.id}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{nudge.title}</h4>
                    <Badge variant="outline" className={getPriorityColor(nudge.priority)}>
                      {nudge.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{nudge.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {nudge.actionLabel && (
                  <Button
                    size="sm"
                    onClick={() => actMutation.mutate(nudge.id)}
                    disabled={actMutation.isPending}
                    data-testid={`button-act-${nudge.id}`}
                  >
                    <Check className="w-3 h-3 mr-1" />
                    {nudge.actionLabel}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => dismissMutation.mutate(nudge.id)}
                  disabled={dismissMutation.isPending}
                  data-testid={`button-dismiss-${nudge.id}`}
                >
                  <X className="w-3 h-3 mr-1" />
                  Dismiss
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
