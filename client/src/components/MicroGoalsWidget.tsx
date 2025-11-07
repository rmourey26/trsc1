import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { TrendingUp, Plus, Lightbulb, Check, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface MicroGoalRecommendation {
  name: string;
  triggerType: string;
  triggerCondition: any;
  saveAmount: string;
  description: string;
  potentialSavings: number;
}

export default function MicroGoalsWidget() {
  const { toast } = useToast();

  const { data: recommendations } = useQuery<MicroGoalRecommendation[]>({
    queryKey: ["/api/micro-goals/recommendations"],
  });

  const createMutation = useMutation({
    mutationFn: async (recommendation: MicroGoalRecommendation) => {
      return apiRequest("POST", "/api/micro-goals", {
        name: recommendation.name,
        triggerType: recommendation.triggerType,
        triggerCondition: recommendation.triggerCondition,
        saveAmount: recommendation.saveAmount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/micro-goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/micro-goals/recommendations"] });
      toast({
        title: "Micro goal created",
        description: "Your automated savings rule is now active!",
      });
    },
  });

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <CardTitle>MicroGoal™ Automation</CardTitle>
          </div>
          <CardDescription>Effortless behavior-based savings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 space-y-2">
            <div className="w-12 h-12 rounded-lg bg-primary/10 mx-auto flex items-center justify-center">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              We're analyzing your spending patterns...
            </p>
            <Link href="/dashboard/goals">
              <Button variant="outline" size="sm" className="mt-2" data-testid="button-view-goals">
                View Goals
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  const topRecommendation = recommendations[0];

  return (
    <Card className="border-chart-4/20 bg-gradient-to-br from-chart-4/5 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-chart-4" />
              <CardTitle>Smart Savings Automation</CardTitle>
            </div>
            <CardDescription>Set it and forget it—we save based on YOUR patterns</CardDescription>
          </div>
          <Badge variant="outline" className="bg-chart-4/10 border-chart-4/20 text-chart-4">
            <Lightbulb className="w-3 h-3 mr-1" />
            Auto-Pilot
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 rounded-lg bg-muted/30 border border-chart-4/20">
          <div className="flex items-start gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">Permission-based</Badge>
          </div>
          <h4 className="font-semibold mb-2">{topRecommendation.name}</h4>
          <p className="text-sm text-muted-foreground mb-3">{topRecommendation.description}</p>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-sm">
              <p className="text-xs text-muted-foreground mb-1">Saves you automatically:</p>
              <span className="font-bold text-lg text-chart-4">
                ${topRecommendation.potentialSavings.toFixed(2)}/mo
              </span>
            </div>
            <Button
              size="sm"
              onClick={() => createMutation.mutate(topRecommendation)}
              disabled={createMutation.isPending}
              className="bg-chart-4 hover:bg-chart-4/90"
              data-testid="button-activate-microgoal"
            >
              <Zap className="w-3 h-3 mr-1" />
              Automate This →
            </Button>
          </div>
        </div>
        <div className="text-xs text-center text-muted-foreground px-2">
          ✨ Once activated, this runs automatically. No daily decisions needed.
        </div>
        {recommendations.length > 1 && (
          <Link href="/dashboard/goals">
            <Button variant="outline" size="sm" className="w-full" data-testid="button-view-all-recommendations">
              View {recommendations.length - 1} more automation opportunities
            </Button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
