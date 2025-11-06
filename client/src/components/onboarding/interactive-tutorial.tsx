import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ChevronLeft, ChevronRight, Check, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetSelector: string;
  position?: "top" | "bottom" | "left" | "right";
  action?: "click" | "hover" | "none";
  actionText?: string;
}

interface InteractiveTutorialProps {
  onComplete: () => void;
  onSkip?: () => void;
}

const tutorialSteps: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to Your Dashboard",
    description: "This is your financial command center. Here you'll see your accounts, goals, and AI insights.",
    targetSelector: "[data-testid='section-dashboard-overview']",
    position: "bottom",
    action: "none",
  },
  {
    id: "accounts",
    title: "Your Accounts",
    description: "View all your connected accounts and current balances. Click to see transaction details.",
    targetSelector: "[data-testid='section-accounts']",
    position: "right",
    action: "click",
    actionText: "Try clicking an account",
  },
  {
    id: "goals",
    title: "Savings Goals",
    description: "Track your progress toward your financial goals. AI suggestions help you save faster.",
    targetSelector: "[data-testid='section-goals']",
    position: "left",
    action: "none",
  },
  {
    id: "insights",
    title: "AI-Powered Insights",
    description: "Get personalized financial advice based on your spending patterns and income.",
    targetSelector: "[data-testid='section-insights']",
    position: "top",
    action: "none",
  },
  {
    id: "quick-actions",
    title: "Quick Actions",
    description: "Access frequently used features quickly. Add transactions, create goals, or check your forecast.",
    targetSelector: "[data-testid='section-quick-actions']",
    position: "left",
    action: "hover",
    actionText: "Hover over a quick action",
  },
  {
    id: "flowscore",
    title: "Your FlowScore",
    description: "Track your overall financial wellness. Higher scores mean better financial health.",
    targetSelector: "[data-testid='card-flowscore']",
    position: "bottom",
    action: "none",
  },
];

export function InteractiveTutorial({ onComplete, onSkip }: InteractiveTutorialProps) {
  const { toast } = useToast();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [actionCompleted, setActionCompleted] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const currentStep = tutorialSteps[currentStepIndex];
  const progress = ((currentStepIndex + 1) / tutorialSteps.length) * 100;

  const completeTutorialMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/onboarding/tutorial-complete", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Tutorial Complete!",
        description: "You're all set. Start exploring SaverFlow on your own.",
      });
      onComplete();
    },
  });

  // Find and highlight target element
  useEffect(() => {
    if (!currentStep) return;

    let retryCount = 0;
    const maxRetries = 20; // Max 2 seconds of retries (20 * 100ms)
    let timeoutId: NodeJS.Timeout | null = null;
    let cleanupFn: (() => void) | null = null;

    const findElement = () => {
      const element = document.querySelector(currentStep.targetSelector) as HTMLElement;
      if (element) {
        setTargetElement(element);
        updateTooltipPosition(element);
        
        // Add spotlight class
        element.classList.add("tutorial-spotlight");
        element.scrollIntoView({ behavior: "smooth", block: "center" });

        // Set up action listeners
        if (currentStep.action === "click") {
          element.addEventListener("click", handleActionComplete);
        } else if (currentStep.action === "hover") {
          element.addEventListener("mouseenter", handleActionComplete);
        }

        // Store cleanup function
        cleanupFn = () => {
          element.classList.remove("tutorial-spotlight");
          element.removeEventListener("click", handleActionComplete);
          element.removeEventListener("mouseenter", handleActionComplete);
        };
      } else if (retryCount < maxRetries) {
        // Retry finding element after a short delay
        retryCount++;
        timeoutId = setTimeout(findElement, 100);
      } else {
        console.warn(`[Tutorial] Could not find element: ${currentStep.targetSelector}`);
      }
    };

    findElement();
    setActionCompleted(false);

    // Cleanup function
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (cleanupFn) {
        cleanupFn();
      }
    };
  }, [currentStep]);

  // Update tooltip position on scroll/resize
  useEffect(() => {
    const handleUpdate = () => {
      if (targetElement) {
        updateTooltipPosition(targetElement);
      }
    };

    window.addEventListener("scroll", handleUpdate);
    window.addEventListener("resize", handleUpdate);

    return () => {
      window.removeEventListener("scroll", handleUpdate);
      window.removeEventListener("resize", handleUpdate);
    };
  }, [targetElement]);

  const updateTooltipPosition = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const tooltipWidth = 360;
    const tooltipHeight = 200;
    const offset = 20;

    let top = 0;
    let left = 0;

    switch (currentStep.position) {
      case "top":
        top = rect.top - tooltipHeight - offset;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "bottom":
        top = rect.bottom + offset;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case "left":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - offset;
        break;
      case "right":
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + offset;
        break;
      default:
        top = rect.bottom + offset;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
    }

    // Ensure tooltip stays within viewport
    const padding = 10;
    top = Math.max(padding, Math.min(top, window.innerHeight - tooltipHeight - padding));
    left = Math.max(padding, Math.min(left, window.innerWidth - tooltipWidth - padding));

    setTooltipPosition({ top, left });
  };

  const handleActionComplete = () => {
    setActionCompleted(true);
  };

  const handleNext = () => {
    if (currentStepIndex < tutorialSteps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      completeTutorialMutation.mutate();
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    if (targetElement) {
      targetElement.classList.remove("tutorial-spotlight");
    }
    if (onSkip) {
      onSkip();
    } else {
      completeTutorialMutation.mutate();
    }
  };

  const canProceed = currentStep.action === "none" || actionCompleted;

  return (
    <>
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        data-testid="tutorial-overlay"
      />

      {/* Tooltip */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.id}
          ref={tooltipRef}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="fixed z-50"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`,
            width: "360px",
          }}
          data-testid="tutorial-tooltip"
        >
          <Card className="border-2 border-primary shadow-2xl">
            <CardContent className="p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{currentStep.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {currentStepIndex + 1} of {tutorialSteps.length}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSkip}
                  className="h-8 w-8"
                  data-testid="button-skip-tutorial"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Content */}
              <p className="text-sm text-muted-foreground">
                {currentStep.description}
              </p>

              {/* Action prompt */}
              {currentStep.action !== "none" && (
                <div className={`p-3 rounded-lg ${actionCompleted ? "bg-chart-3/10 border border-chart-3" : "bg-muted"}`}>
                  <div className="flex items-center gap-2">
                    {actionCompleted ? (
                      <Check className="w-4 h-4 text-chart-3" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                    )}
                    <p className="text-sm font-medium">
                      {actionCompleted ? "Great job!" : currentStep.actionText}
                    </p>
                  </div>
                </div>
              )}

              {/* Progress dots */}
              <div className="flex items-center justify-center gap-1.5">
                {tutorialSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all ${
                      index === currentStepIndex
                        ? "w-6 bg-primary"
                        : index < currentStepIndex
                        ? "w-1.5 bg-primary/50"
                        : "w-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBack}
                  disabled={currentStepIndex === 0}
                  data-testid="button-tutorial-back"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>

                <Button
                  size="sm"
                  onClick={handleNext}
                  disabled={!canProceed}
                  data-testid="button-tutorial-next"
                >
                  {currentStepIndex === tutorialSteps.length - 1 ? (
                    <>
                      Finish
                      <Check className="w-4 h-4 ml-1" />
                    </>
                  ) : (
                    <>
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Tutorial spotlight styles */}
      <style>{`
        .tutorial-spotlight {
          position: relative;
          z-index: 45 !important;
          box-shadow: 0 0 0 4px rgba(var(--primary), 0.5), 0 0 0 9999px rgba(0, 0, 0, 0.5);
          border-radius: 8px;
        }
      `}</style>
    </>
  );
}
