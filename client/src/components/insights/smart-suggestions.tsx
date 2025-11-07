import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb, 
  TrendingUp, 
  Target, 
  PiggyBank, 
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  X,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { SmartSuggestion } from "@shared/schema";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/formatters";

const suggestionTypeIcons = {
  savings_opportunity: PiggyBank,
  spending_reduction: TrendingUp,
  goal_suggestion: Target,
  habit_improvement: Sparkles,
};

const suggestionTypeColors = {
  savings_opportunity: "text-green-500 bg-green-500/10",
  spending_reduction: "text-amber-500 bg-amber-500/10",
  goal_suggestion: "text-blue-500 bg-blue-500/10",
  habit_improvement: "text-purple-500 bg-purple-500/10",
};

export function SmartSuggestions() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const { toast } = useToast();

  const { data: suggestions = [], isLoading } = useQuery<SmartSuggestion[]>({
    queryKey: ["/api/insights/suggestions"],
  });

  const activeSuggestions = suggestions.filter(s => s.status === "active");
  const currentSuggestion = activeSuggestions[currentIndex];

  // Auto-rotate suggestions
  useEffect(() => {
    if (!autoRotate || activeSuggestions.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSuggestions.length);
    }, 8000); // Rotate every 8 seconds

    return () => clearInterval(interval);
  }, [autoRotate, activeSuggestions.length]);

  const acceptSuggestionMutation = useMutation({
    mutationFn: async ({ id, feedback }: { id: string; feedback?: string }) => {
      return apiRequest("PATCH", `/api/insights/suggestions/${id}`, {
        status: "accepted",
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights/suggestions"] });
      toast({
        title: "Suggestion accepted!",
        description: "We'll help you take action on this recommendation.",
      });
      // Move to next suggestion
      handleNext();
    },
  });

  const dismissSuggestionMutation = useMutation({
    mutationFn: async ({ id, feedback }: { id: string; feedback?: string }) => {
      return apiRequest("PATCH", `/api/insights/suggestions/${id}`, {
        status: "dismissed",
        feedback,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights/suggestions"] });
      toast({
        title: "Suggestion dismissed",
        description: "We'll show you other recommendations.",
      });
      // Move to next suggestion
      handleNext();
    },
  });

  const handlePrevious = () => {
    setAutoRotate(false);
    setCurrentIndex((prev) => (prev - 1 + activeSuggestions.length) % activeSuggestions.length);
  };

  const handleNext = () => {
    setAutoRotate(false);
    setCurrentIndex((prev) => (prev + 1) % activeSuggestions.length);
  };

  const handleAccept = (suggestion: SmartSuggestion) => {
    acceptSuggestionMutation.mutate({
      id: suggestion.id,
      feedback: "helpful",
    });
  };

  const handleDismiss = (suggestion: SmartSuggestion, helpful: boolean) => {
    dismissSuggestionMutation.mutate({
      id: suggestion.id,
      feedback: helpful ? "somewhat_helpful" : "not_helpful",
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground" data-testid="loader-suggestions">
            Loading smart suggestions...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (activeSuggestions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Lightbulb className="w-12 h-12 mx-auto mb-4 text-muted-foreground" data-testid="icon-no-suggestions" />
            <p className="font-semibold mb-1">No suggestions yet</p>
            <p className="text-sm text-muted-foreground">
              We're analyzing your spending patterns to find personalized recommendations
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentSuggestion) {
    return null;
  }

  const Icon = suggestionTypeIcons[currentSuggestion.suggestionType as keyof typeof suggestionTypeIcons] || Lightbulb;
  const colorClass = suggestionTypeColors[currentSuggestion.suggestionType as keyof typeof suggestionTypeColors];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Smart Suggestions</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs" data-testid="badge-suggestion-count">
            {currentIndex + 1} of {activeSuggestions.length}
          </Badge>
        </div>
        <CardDescription>Personalized tips to improve your financial health</CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Suggestion Content */}
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className={cn("p-3 rounded-xl", colorClass)}>
                <Icon className="w-6 h-6" data-testid="icon-suggestion-type" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">
                      Based on YOUR spending patterns
                    </p>
                    <h3 className="font-semibold text-lg" data-testid="text-suggestion-title">
                      {currentSuggestion.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentSuggestion.potentialSavings && parseFloat(currentSuggestion.potentialSavings) > 0 && (
                      <div className="text-right">
                        <p className="text-lg font-bold text-chart-4" data-testid="text-potential-savings">
                          +${parseFloat(currentSuggestion.potentialSavings).toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">/month</p>
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDismiss(currentSuggestion, false)}
                      disabled={dismissSuggestionMutation.isPending}
                      data-testid="button-close-suggestion"
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-suggestion-description">
                  {currentSuggestion.description}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Badge variant="outline" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Personalized for you
                  </Badge>
                </div>
              </div>
            </div>

            {/* Priority indicator */}
            {currentSuggestion.priority > 7 && (
              <Badge variant="destructive" className="text-xs" data-testid="badge-high-priority">
                High Priority
              </Badge>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 pt-4 border-t">
            {currentSuggestion.actionLabel && (
              <Button
                onClick={() => handleAccept(currentSuggestion)}
                disabled={acceptSuggestionMutation.isPending}
                className="w-full"
                size="lg"
                data-testid="button-accept-suggestion"
              >
                Automate this →
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDismiss(currentSuggestion, true)}
                disabled={dismissSuggestionMutation.isPending}
                className="flex-1"
                data-testid="button-helpful"
              >
                <ThumbsUp className="w-3 h-3 mr-1" />
                Helpful
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDismiss(currentSuggestion, false)}
                disabled={dismissSuggestionMutation.isPending}
                className="flex-1"
                data-testid="button-not-helpful"
              >
                <ThumbsDown className="w-3 h-3 mr-1" />
                Not for me
              </Button>
            </div>
            
            <p className="text-xs text-center text-muted-foreground">
              💡 This works for people with similar spending patterns
            </p>
          </div>

          {/* Navigation */}
          {activeSuggestions.length > 1 && (
            <div className="flex items-center justify-between pt-4 border-t">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrevious}
                data-testid="button-previous"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <div className="flex gap-1">
                {activeSuggestions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCurrentIndex(index);
                      setAutoRotate(false);
                    }}
                    className={cn(
                      "w-2 h-2 rounded-full transition-all",
                      index === currentIndex
                        ? "bg-primary w-6"
                        : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                    )}
                    data-testid={`dot-${index}`}
                  />
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNext}
                data-testid="button-next"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
