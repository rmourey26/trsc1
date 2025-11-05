import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Lightbulb, TrendingUp, Target, Sparkles } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  triggerCondition: string;
  showAfterDays?: number;
}

const features: Feature[] = [
  {
    id: "flowscore",
    title: "Your FlowScore",
    description: "Track your financial wellness with our AI-powered score. Higher scores mean better financial health!",
    icon: <TrendingUp className="w-5 h-5" />,
    triggerCondition: "first_visit",
    showAfterDays: 0,
  },
  {
    id: "micro-goals",
    title: "MicroGoal Automation",
    description: "Set up automatic savings rules that trigger based on your spending habits. Save effortlessly!",
    icon: <Target className="w-5 h-5" />,
    triggerCondition: "has_goals",
    showAfterDays: 1,
  },
  {
    id: "ai-insights",
    title: "AI Insights",
    description: "Get personalized financial advice based on your spending patterns. Our AI learns what works for you!",
    icon: <Sparkles className="w-5 h-5" />,
    triggerCondition: "has_transactions",
    showAfterDays: 2,
  },
  {
    id: "forecast",
    title: "Smart Forecasting",
    description: "See your financial future with AI-powered predictions. Plan ahead with confidence!",
    icon: <Lightbulb className="w-5 h-5" />,
    triggerCondition: "has_account",
    showAfterDays: 3,
  },
];

interface FeatureDiscoveryProps {
  onFeatureDiscovered?: (featureId: string) => void;
}

export function FeatureDiscovery({ onFeatureDiscovered }: FeatureDiscoveryProps) {
  const [currentFeature, setCurrentFeature] = useState<Feature | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const { data: user } = useQuery({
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

    const discoveredFeatures = user.featureDiscoveryProgress?.discoveredFeatures || [];
    const accountCreatedAt = new Date(user.createdAt);
    const daysSinceCreation = Math.floor(
      (Date.now() - accountCreatedAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Find next feature to show
    const nextFeature = features.find(
      (feature) =>
        !discoveredFeatures.includes(feature.id) &&
        (feature.showAfterDays || 0) <= daysSinceCreation
    );

    if (nextFeature) {
      // Check if we should show this feature based on trigger conditions
      const shouldShow = checkTriggerCondition(nextFeature.triggerCondition);
      if (shouldShow) {
        setCurrentFeature(nextFeature);
      }
    }
  }, [user]);

  const checkTriggerCondition = (condition: string): boolean => {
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

  if (!currentFeature) return null;

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 z-30 max-w-md"
          data-testid="feature-discovery-card"
        >
          <Card className="border-2 border-primary shadow-2xl">
            <CardContent className="p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center text-white">
                    {currentFeature.icon}
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-1">
                      <Sparkles className="w-3 h-3" />
                      New Feature
                    </div>
                    <h3 className="font-bold text-lg">{currentFeature.title}</h3>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDismiss}
                  className="h-8 w-8"
                  data-testid="button-dismiss-feature"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <p className="text-sm text-muted-foreground">
                {currentFeature.description}
              </p>

              {/* Action */}
              <Button
                onClick={handleGotIt}
                className="w-full"
                data-testid="button-got-it"
              >
                Got it!
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
