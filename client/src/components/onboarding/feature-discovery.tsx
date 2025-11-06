import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { X, Lightbulb, TrendingUp, Target, Sparkles, Zap, Brain, Calendar, ChevronRight } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { User } from "@shared/schema";

interface FeatureDiscoveryProgress {
  discoveredFeatures: string[];
  lastShownAt?: string;
}

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  triggerCondition: string;
  showAfterDays?: number;
  category: "beginner" | "intermediate" | "advanced";
  actionCta?: string;
  actionPath?: string;
}

const features: Feature[] = [
  {
    id: "flowscore",
    title: "Your FlowScore",
    description: "Track your overall financial wellness with our AI-powered score. Higher scores mean better financial health!",
    icon: <TrendingUp className="w-5 h-5" />,
    triggerCondition: "first_visit",
    showAfterDays: 0,
    category: "beginner",
    actionCta: "View FlowScore",
    actionPath: "/dashboard",
  },
  {
    id: "quick-actions",
    title: "Quick Actions",
    description: "Access your most-used features instantly. Add transactions, create goals, or check forecasts in one click!",
    icon: <Zap className="w-5 h-5" />,
    triggerCondition: "first_visit",
    showAfterDays: 1,
    category: "beginner",
    actionCta: "Try Quick Actions",
    actionPath: "/dashboard",
  },
  {
    id: "micro-goals",
    title: "MicroGoal Automation",
    description: "Set up automatic savings rules that trigger based on your spending habits. Save effortlessly!",
    icon: <Target className="w-5 h-5" />,
    triggerCondition: "has_goals",
    showAfterDays: 2,
    category: "intermediate",
    actionCta: "Create MicroGoal",
    actionPath: "/goals",
  },
  {
    id: "ai-insights",
    title: "AI Insights",
    description: "Get personalized financial advice based on your spending patterns. Our AI learns what works for you!",
    icon: <Sparkles className="w-5 h-5" />,
    triggerCondition: "has_transactions",
    showAfterDays: 3,
    category: "intermediate",
    actionCta: "View Insights",
    actionPath: "/insights",
  },
  {
    id: "forecast",
    title: "Smart Forecasting",
    description: "See your financial future with AI-powered predictions. Plan ahead with confidence using 30, 60, and 90-day forecasts!",
    icon: <Brain className="w-5 h-5" />,
    triggerCondition: "has_account",
    showAfterDays: 4,
    category: "advanced",
    actionCta: "View Forecast",
    actionPath: "/forecast",
  },
  {
    id: "scenarios",
    title: "Scenario Builder",
    description: "Model \"what-if\" scenarios to see how life changes affect your finances. Plan for rent increases, salary changes, and more!",
    icon: <Lightbulb className="w-5 h-5" />,
    triggerCondition: "has_transactions",
    showAfterDays: 7,
    category: "advanced",
    actionCta: "Build Scenario",
    actionPath: "/scenarios",
  },
  {
    id: "savings-challenges",
    title: "Savings Challenges",
    description: "Join fun challenges to boost your savings. Build hot streaks and compete on the leaderboard!",
    icon: <Calendar className="w-5 h-5" />,
    triggerCondition: "has_goals",
    showAfterDays: 10,
    category: "advanced",
    actionCta: "View Challenges",
    actionPath: "/savings-challenges",
  },
];

interface FeatureDiscoveryProps {
  onFeatureDiscovered?: (featureId: string) => void;
}

export function FeatureDiscovery({ onFeatureDiscovered }: FeatureDiscoveryProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [currentFeature, setCurrentFeature] = useState<Feature | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const updateFeatureProgressMutation = useMutation({
    mutationFn: async (featureId: string) => {
      return apiRequest("POST", "/api/onboarding/feature-discovered", { featureId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  useEffect(() => {
    if (!user) return;

    const progress = user.featureDiscoveryProgress as FeatureDiscoveryProgress | null;
    const discoveredFeatures = progress?.discoveredFeatures || [];
    const accountCreatedAt = new Date(user.createdAt);
    const daysSinceCreation = Math.floor(
      (Date.now() - accountCreatedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Find next feature to show based on progressive disclosure
    const nextFeature = features.find(
      (feature) =>
        !discoveredFeatures.includes(feature.id) &&
        (feature.showAfterDays || 0) <= daysSinceCreation &&
        checkTriggerCondition(feature.triggerCondition)
    );

    if (nextFeature) {
      setCurrentFeature(nextFeature);
    }
  }, [user]);

  const checkTriggerCondition = (condition: string): boolean => {
    // In a real implementation, you'd check actual user data
    switch (condition) {
      case "first_visit":
        return true;
      case "has_goals":
        return true; // Could check if user has goals
      case "has_transactions":
        return true; // Could check if user has transactions
      case "has_account":
        return true; // Could check if user has accounts
      default:
        return false;
    }
  };

  const handleGotIt = () => {
    if (currentFeature) {
      updateFeatureProgressMutation.mutate(currentFeature.id);
      if (onFeatureDiscovered) {
        onFeatureDiscovered(currentFeature.id);
      }
      toast({
        title: "Feature Unlocked!",
        description: `${currentFeature.title} is now available`,
      });
      setDismissed(true);
      setTimeout(() => {
        setCurrentFeature(null);
        setDismissed(false);
      }, 300);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    setTimeout(() => {
      setCurrentFeature(null);
      setDismissed(false);
    }, 300);
  };

  const handleTryNow = () => {
    if (currentFeature) {
      handleGotIt();
      // Navigate to the feature if actionPath exists (using SPA navigation)
      if (currentFeature.actionPath) {
        navigate(currentFeature.actionPath);
      }
    }
  };

  if (!currentFeature) return null;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "beginner":
        return "from-chart-3 to-chart-4";
      case "intermediate":
        return "from-primary to-chart-2";
      case "advanced":
        return "from-chart-5 to-chart-2";
      default:
        return "from-primary to-chart-2";
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "beginner":
        return { label: "Getting Started", variant: "default" as const };
      case "intermediate":
        return { label: "Level Up", variant: "secondary" as const };
      case "advanced":
        return { label: "Pro Feature", variant: "outline" as const };
      default:
        return { label: "New", variant: "default" as const };
    }
  };

  const progress = user?.featureDiscoveryProgress as FeatureDiscoveryProgress | null | undefined;
  const discoveredCount = (progress?.discoveredFeatures || []).length;
  const totalFeatures = features.length;
  const progressPercentage = (discoveredCount / totalFeatures) * 100;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
          className="fixed bottom-6 right-6 z-30 max-w-md"
          data-testid="feature-discovery-card"
        >
          <Card className="border-2 border-primary shadow-2xl overflow-hidden">
            {/* Progress bar */}
            <div className="h-1 bg-muted">
              <Progress value={progressPercentage} className="h-full" />
            </div>

            <CardContent className="p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className={`w-12 h-12 rounded-full bg-gradient-to-br ${getCategoryColor(currentFeature.category)} flex items-center justify-center text-white shadow-lg`}
                  >
                    {currentFeature.icon}
                  </motion.div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge {...getCategoryBadge(currentFeature.category)} className="text-xs">
                        {getCategoryBadge(currentFeature.category).label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {discoveredCount + 1}/{totalFeatures}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg leading-tight">{currentFeature.title}</h3>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDismiss}
                  className="h-8 w-8 flex-shrink-0"
                  data-testid="button-dismiss-feature"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {currentFeature.description}
                </p>
              </motion.div>

              {/* Achievement indicator */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="p-3 rounded-lg bg-gradient-to-r from-primary/5 to-chart-2/5 border border-primary/20"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                  <p className="text-xs font-medium">
                    Unlocking new features • +5 XP
                  </p>
                </div>
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex gap-2 pt-2"
              >
                {currentFeature.actionCta && (
                  <Button
                    onClick={handleTryNow}
                    className="flex-1 gap-2"
                    data-testid="button-try-feature"
                  >
                    {currentFeature.actionCta}
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  onClick={handleGotIt}
                  variant="outline"
                  className={currentFeature.actionCta ? "" : "flex-1"}
                  data-testid="button-got-it"
                >
                  Got it!
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
