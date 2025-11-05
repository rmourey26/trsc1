import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Check, X, RefreshCw, TrendingUp, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { AiSuggestion, SavingsGoal } from "@shared/schema";
import { Confetti } from "@/components/confetti";
import { AIDisclosure } from "@/components/ai-disclosure";
import { optimisticSuggestionUpdate } from "@/lib/optimistic-updates";
import { useState } from "react";

export default function Suggestions() {
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();

  const { data: suggestions, isLoading } = useQuery<AiSuggestion[]>({
    queryKey: ["/api/suggestions"],
  });

  const { data: goals } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  const updateSuggestionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/suggestions/${id}`, { status });
    },
    ...optimisticSuggestionUpdate,
    onSuccess: (_, variables) => {
      optimisticSuggestionUpdate.onSettled();
      
      if (variables.status === "approved") {
        setShowConfetti(true);
        toast({
          title: "Suggestion approved!",
          description: "Great! You earned 50 points. We'll help you save that amount.",
        });
      } else {
        toast({
          title: "Suggestion dismissed",
          description: "No problem, we'll suggest something different next time.",
        });
      }
    },
    onError: (err, variables, context) => {
      optimisticSuggestionUpdate.onError(err, variables, context);
      toast({
        title: "Error",
        description: "Failed to update suggestion. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateSuggestionsMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/suggestions/generate", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suggestions"] });
      toast({
        title: "New suggestions generated!",
        description: "Check out your personalized saving opportunities.",
      });
    },
  });

  const pendingSuggestions = suggestions?.filter(s => s.status === "pending") || [];
  const approvedSuggestions = suggestions?.filter(s => s.status === "approved") || [];

  const getGoalName = (goalId: string | null) => {
    if (!goalId) return null;
    const goal = goals?.find(g => g.id === goalId);
    return goal?.name;
  };

  return (
    <div className="space-y-8">
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">AI Suggestions</h1>
            <p className="text-muted-foreground mt-2">Smart saving opportunities just for you</p>
          </div>
          <Button
            onClick={() => generateSuggestionsMutation.mutate()}
            disabled={generateSuggestionsMutation.isPending}
            data-testid="button-generate-suggestions"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${generateSuggestionsMutation.isPending ? 'animate-spin' : ''}`} />
            Generate
          </Button>
        </div>
        <AIDisclosure variant="full" />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-6 bg-muted rounded w-3/4" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                  <div className="h-10 bg-muted rounded w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : pendingSuggestions.length === 0 && approvedSuggestions.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No suggestions yet</h3>
            <p className="text-muted-foreground mb-4">
              Generate personalized saving suggestions based on your spending patterns
            </p>
            <Button
              onClick={() => generateSuggestionsMutation.mutate()}
              disabled={generateSuggestionsMutation.isPending}
              data-testid="button-generate-first-suggestion"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generate
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {pendingSuggestions.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">Pending Suggestions</h2>
              <div className="space-y-4">
                {pendingSuggestions.map((suggestion) => {
                  const goalName = getGoalName(suggestion.goalId);
                  return (
                    <Card key={suggestion.id} className="bg-primary/5 border-primary/20">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Sparkles className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-semibold text-lg mb-1">{suggestion.suggestion}</h4>
                                {goalName && (
                                  <Badge variant="outline" className="mt-1">
                                    <Target className="w-3 h-3 mr-1" />
                                    {goalName}
                                  </Badge>
                                )}
                              </div>
                              <AIDisclosure variant="badge" />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-bold text-primary">
                                ${parseFloat(suggestion.amount).toFixed(2)}
                              </span>
                              <span className="text-sm text-muted-foreground">suggested to save</span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => updateSuggestionMutation.mutate({
                                  id: suggestion.id,
                                  status: "approved"
                                })}
                                disabled={updateSuggestionMutation.isPending}
                                data-testid={`button-approve-${suggestion.id}`}
                              >
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateSuggestionMutation.mutate({
                                  id: suggestion.id,
                                  status: "dismissed"
                                })}
                                disabled={updateSuggestionMutation.isPending}
                                data-testid={`button-dismiss-${suggestion.id}`}
                              >
                                <X className="w-4 h-4 mr-2" />
                                Dismiss
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {approvedSuggestions.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">Approved Suggestions</h2>
              <div className="space-y-4">
                {approvedSuggestions.map((suggestion) => {
                  const goalName = getGoalName(suggestion.goalId);
                  return (
                    <Card key={suggestion.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-chart-4/10 flex items-center justify-center flex-shrink-0">
                            <Check className="w-6 h-6 text-chart-4" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">{suggestion.suggestion}</h4>
                            {goalName && (
                              <Badge variant="outline" className="mt-1">
                                <TrendingUp className="w-3 h-3 mr-1" />
                                {goalName}
                              </Badge>
                            )}
                            <p className="text-sm text-muted-foreground mt-2">
                              Approved: ${parseFloat(suggestion.amount).toFixed(2)}
                            </p>
                          </div>
                          <Badge className="bg-chart-4 text-white">Approved</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            How AI Suggestions Work
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            Our AI analyzes your spending patterns, income trends, and savings goals to identify opportunities where you can save without disrupting your lifestyle.
          </p>
          <p>
            Each suggestion is personalized to your unique financial situation and helps you reach your goals faster.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
