import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Target, 
  Shield, 
  Sparkles, 
  Check, 
  ChevronRight, 
  ChevronLeft,
  X,
  Calendar,
  DollarSign,
  Bell,
  Mail,
  MessageSquare,
  TrendingUp,
  Building2,
  Loader2
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BankConnectionStep } from "./bank-connection-step";
import { CompletionCelebration } from "./completion-celebration";
import { ForecastRevealStep } from "./forecast-reveal-step";

interface OnboardingFlowProps {
  onComplete: () => void;
  onSkip?: () => void;
  onStartTutorial?: () => void;
  userName?: string;
  onCelebrationChange?: (isShowing: boolean) => void;
}

interface Goal {
  name: string;
  targetAmount: string;
  deadline: string;
}

export function OnboardingFlow({ onComplete, onSkip, onStartTutorial, userName, onCelebrationChange }: OnboardingFlowProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [showCelebration, setShowCelebration] = useState(false);
  const [completionData, setCompletionData] = useState<any>(null);
  const isSkippingRef = useRef(false);
  
  // Step 2: Bank Connection (handled by BankConnectionStep)
  const [bankConnected, setBankConnected] = useState(false);
  const [accountsConnected, setAccountsConnected] = useState(0);
  
  // Step 3: Forecast Reveal (no state needed - fetched by component)
  
  // Step 4: Goals Setup
  const [goals, setGoals] = useState<Goal[]>([
    { name: "", targetAmount: "", deadline: "" }
  ]);
  
  // Step 5: Notifications
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  
  // Step 6: Privacy Preferences
  const [analyticsTracking, setAnalyticsTracking] = useState(true);
  const [nudgesEnabled, setNudgesEnabled] = useState(true);
  
  const totalSteps = 6;
  const progress = (currentStep / totalSteps) * 100;

  // Ref for auto-advance timeouts (to clean them up on unmount)
  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Notify parent when celebration state changes
  useEffect(() => {
    onCelebrationChange?.(showCelebration);
  }, [showCelebration, onCelebrationChange]);

  // Load saved progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem("onboarding_progress");
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        setCurrentStep(parsed.currentStep || 1);
        setGoals(parsed.goals || [{ name: "", targetAmount: "", deadline: "" }]);
        setBankConnected(parsed.bankConnected || false);
        setEmailNotifications(parsed.emailNotifications ?? true);
        setPushNotifications(parsed.pushNotifications ?? true);
        setSmsNotifications(parsed.smsNotifications ?? false);
        setWeeklyDigest(parsed.weeklyDigest ?? true);
        setAnalyticsTracking(parsed.analyticsTracking ?? true);
        setNudgesEnabled(parsed.nudgesEnabled ?? true);
      } catch (error) {
        console.error("Failed to load onboarding progress:", error);
      }
    }
  }, []);

  // Save progress to localStorage (memoized to prevent recreating on every render)
  const saveProgress = useCallback(() => {
    const progress = {
      currentStep,
      goals,
      bankConnected,
      emailNotifications,
      pushNotifications,
      smsNotifications,
      weeklyDigest,
      analyticsTracking,
      nudgesEnabled,
    };
    localStorage.setItem("onboarding_progress", JSON.stringify(progress));
  }, [currentStep, goals, bankConnected, emailNotifications, pushNotifications, smsNotifications, weeklyDigest, analyticsTracking, nudgesEnabled]);

  useEffect(() => {
    saveProgress();
  }, [saveProgress]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current);
      }
    };
  }, []);

  // Create goals mutation
  const createGoalsMutation = useMutation({
    mutationFn: async (goalsData: Goal[]) => {
      const validGoals = goalsData.filter(g => g.name && g.targetAmount);
      for (const goal of validGoals) {
        const res = await apiRequest("POST", "/api/goals", {
          name: goal.name,
          targetAmount: goal.targetAmount,
          currentAmount: "0",
          deadline: goal.deadline ? new Date(goal.deadline) : null,
        });
        await res.json(); // Ensure response is consumed
      }
    },
    onError: (error: any) => {
      console.error("Failed to create goals:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to save your goals. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (preferences: any) => {
      const res = await apiRequest("PATCH", "/api/user/profile", preferences);
      return await res.json();
    },
    onError: (error: any) => {
      console.error("Failed to update preferences:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to save your preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Generate sample data mutation
  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/onboarding/sample-data", {});
      return await res.json();
    },
    onError: (error: any) => {
      console.error("Failed to generate sample data:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to load sample data. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Complete onboarding mutation
  const completeOnboardingMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/onboarding/complete", {});
      return await res.json();
    },
    onSuccess: async (data) => {
      localStorage.removeItem("onboarding_progress");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setCompletionData(data);
      if (!isSkippingRef.current) {
        // Show celebration modal (onCelebrationChange callback notifies parent)
        setShowCelebration(true);
      }
    },
    onError: (error: any) => {
      console.error("Failed to complete onboarding:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to complete setup. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNext = async () => {
    try {
      // Step 4: Save goals (moved from step 2)
      if (currentStep === 4) {
        const validGoals = goals.filter(g => g.name && g.targetAmount);
        if (validGoals.length > 0) {
          await createGoalsMutation.mutateAsync(validGoals);
        }
        // Advance to next step
        setCurrentStep(prev => Math.min(prev + 1, totalSteps));
        return;
      }

      // Step 5: Save notification preferences
      if (currentStep === 5) {
        await updatePreferencesMutation.mutateAsync({
          notificationPreferences: {
            email: emailNotifications,
            push: pushNotifications,
            sms: smsNotifications,
            weeklyDigest,
          },
        });
        // Advance to next step
        setCurrentStep(prev => Math.min(prev + 1, totalSteps));
        return;
      }

      // Step 6: Save privacy preferences and complete
      if (currentStep === 6) {
        await updatePreferencesMutation.mutateAsync({
          nudgePreferences: {
            enabled: nudgesEnabled,
          },
        });
        // Complete onboarding
        await completeOnboardingMutation.mutateAsync();
        // Don't advance - celebration modal will be shown
        return;
      }

      // For steps without mutations, just advance
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    } catch (error) {
      // Error is already handled by mutation's onError callback
      // Just log it here for debugging
      console.error("Error in onboarding step:", error);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSkipAll = async () => {
    try {
      isSkippingRef.current = true;
      localStorage.removeItem("onboarding_progress");
      await completeOnboardingMutation.mutateAsync();
      sessionStorage.setItem("skip_to_landing", "true");
      if (onSkip) {
        onSkip();
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Error completing onboarding:", error);
      isSkippingRef.current = false;
      toast({
        title: "Error",
        description: "Failed to save your progress. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAddGoal = () => {
    if (goals.length < 3) {
      setGoals([...goals, { name: "", targetAmount: "", deadline: "" }]);
    }
  };

  const handleRemoveGoal = (index: number) => {
    if (goals.length > 1) {
      setGoals(goals.filter((_, i) => i !== index));
    }
  };

  const handleGoalChange = (index: number, field: keyof Goal, value: string) => {
    const newGoals = [...goals];
    newGoals[index] = { ...newGoals[index], [field]: value };
    setGoals(newGoals);
  };

  const handleBankConnected = (count: number) => {
    setBankConnected(true);
    setAccountsConnected(count);
    toast({
      title: "Bank Connected!",
      description: `${count} account${count > 1 ? 's' : ''} connected successfully. Generating your forecast...`,
    });
    // Auto-advance to forecast reveal step (step 3)
    if (autoAdvanceTimeoutRef.current) {
      clearTimeout(autoAdvanceTimeoutRef.current);
    }
    autoAdvanceTimeoutRef.current = setTimeout(() => {
      setCurrentStep(3);
      autoAdvanceTimeoutRef.current = null;
    }, 1000);
  };

  const handleUseSampleData = async () => {
    try {
      await generateSampleDataMutation.mutateAsync();
      toast({
        title: "Sample Data Loaded",
        description: "Generating your 90-day forecast...",
      });
      // Auto-advance to forecast reveal step (step 3)
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current);
      }
      autoAdvanceTimeoutRef.current = setTimeout(() => {
        setCurrentStep(3);
        autoAdvanceTimeoutRef.current = null;
      }, 1000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load sample data",
        variant: "destructive",
      });
    }
  };

  const handleSkipBankConnection = () => {
    handleSkipAll();
  };

  const isLoading = createGoalsMutation.isPending || 
                    updatePreferencesMutation.isPending || 
                    generateSampleDataMutation.isPending ||
                    completeOnboardingMutation.isPending;

  const canProceed = () => {
    // Goals step is now step 4
    if (currentStep === 4) {
      return goals.some(g => g.name && g.targetAmount);
    }
    return true;
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-chart-2/5">
        <div className="max-w-2xl w-full space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              <span>Step {currentStep} of {totalSteps}</span>
            </div>
            <Progress value={progress} className="h-2" data-testid="progress-onboarding" />
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  {/* Step 1: Welcome */}
                  {currentStep === 1 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-4">
                        <Sparkles className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-3xl">
                        Let's see where your money is headed
                      </CardTitle>
                      <CardDescription className="text-center text-lg">
                        Connect your bank (read-only) or use sample data. Either way, you'll see your 90-day forecast in under 60 seconds.
                      </CardDescription>
                    </>
                  )}

                  {/* Step 2: Bank Connection */}
                  {currentStep === 2 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-4">
                        <Building2 className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-2xl">
                        Connect Your Bank
                      </CardTitle>
                      <CardDescription className="text-center">
                        Almost there... your forecast is generating
                      </CardDescription>
                    </>
                  )}

                  {/* Step 3: Forecast Reveal (NEW) */}
                  {currentStep === 3 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-3 to-chart-4 flex items-center justify-center mx-auto mb-4">
                        <TrendingUp className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-2xl">
                        Your 90-Day Money Forecast
                      </CardTitle>
                      <CardDescription className="text-center">
                        Here's what the next 90 days look like
                      </CardDescription>
                    </>
                  )}

                  {/* Step 4: Goals Setup */}
                  {currentStep === 4 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-4">
                        <Target className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-2xl">
                        Want to improve this forecast? Set your first goal
                      </CardTitle>
                      <CardDescription className="text-center">
                        Small goals = big impact over 90 days. Add 1-3 to get started.
                      </CardDescription>
                    </>
                  )}

                  {/* Step 5: Notifications */}
                  {currentStep === 5 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center mx-auto mb-4">
                        <Bell className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-2xl">
                        Stay Updated (Optional)
                      </CardTitle>
                      <CardDescription className="text-center">
                        Choose how you'd like to receive savings tips and financial insights
                      </CardDescription>
                    </>
                  )}

                  {/* Step 6: Privacy */}
                  {currentStep === 6 && (
                    <>
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-2 to-chart-3 flex items-center justify-center mx-auto mb-4">
                        <Shield className="w-8 h-8 text-white" />
                      </div>
                      <CardTitle className="text-center text-2xl">
                        Privacy & Preferences (Optional)
                      </CardTitle>
                      <CardDescription className="text-center">
                        Control how SaverFlow works for you
                      </CardDescription>
                    </>
                  )}
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Step 1 Content - Simplified Welcome */}
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      <div className="p-6 rounded-lg bg-gradient-to-r from-primary/10 to-chart-2/10 border border-primary/20 text-center">
                        <Sparkles className="w-12 h-12 text-primary mx-auto mb-3" />
                        <h3 className="font-bold text-lg mb-2">Ready to see your financial future?</h3>
                        <p className="text-sm text-muted-foreground">
                          In just two clicks, you'll see exactly where your money will be 30, 60, and 90 days from now.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Step 2 Content - Bank Connection */}
                  {currentStep === 2 && (
                    <BankConnectionStep
                      onConnected={handleBankConnected}
                      onSkip={handleSkipBankConnection}
                      onUseSampleData={handleUseSampleData}
                    />
                  )}

                  {/* Step 3 Content - Forecast Reveal (NEW) */}
                  {currentStep === 3 && (
                    <ForecastRevealStep 
                      onContinue={handleNext}
                    />
                  )}

                  {/* Step 4 Content - Goals Setup */}
                  {currentStep === 4 && (
                    <div className="space-y-4">
                      {goals.map((goal, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex items-start justify-between mb-4">
                            <h3 className="font-semibold text-sm text-muted-foreground">
                              Goal {index + 1}
                            </h3>
                            {goals.length > 1 && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveGoal(index)}
                                data-testid={`button-remove-goal-${index}`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                          <div className="space-y-3">
                            <div>
                              <Label htmlFor={`goal-name-${index}`}>Goal Name</Label>
                              <Input
                                id={`goal-name-${index}`}
                                placeholder="e.g., Emergency Fund"
                                value={goal.name}
                                onChange={(e) => handleGoalChange(index, "name", e.target.value)}
                                data-testid={`input-goal-name-${index}`}
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label htmlFor={`goal-amount-${index}`}>Target Amount</Label>
                                <div className="relative">
                                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input
                                    id={`goal-amount-${index}`}
                                    type="number"
                                    placeholder="1000"
                                    className="pl-9"
                                    value={goal.targetAmount}
                                    onChange={(e) => handleGoalChange(index, "targetAmount", e.target.value)}
                                    data-testid={`input-goal-amount-${index}`}
                                  />
                                </div>
                              </div>
                              <div>
                                <Label htmlFor={`goal-deadline-${index}`}>Deadline (Optional)</Label>
                                <div className="relative">
                                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                  <Input
                                    id={`goal-deadline-${index}`}
                                    type="date"
                                    className="pl-9"
                                    value={goal.deadline}
                                    onChange={(e) => handleGoalChange(index, "deadline", e.target.value)}
                                    data-testid={`input-goal-deadline-${index}`}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                      
                      {goals.length < 3 && (
                        <Button
                          variant="outline"
                          onClick={handleAddGoal}
                          className="w-full"
                          data-testid="button-add-goal"
                        >
                          <Target className="w-4 h-4 mr-2" />
                          Add Another Goal
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Step 5 Content - Notifications */}
                  {currentStep === 5 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <Mail className="w-5 h-5 text-primary" />
                          <div className="space-y-0.5">
                            <Label htmlFor="email-notif">Email Notifications</Label>
                            <p className="text-sm text-muted-foreground">
                              Receive savings tips and account updates via email
                            </p>
                          </div>
                        </div>
                        <Switch
                          id="email-notif"
                          checked={emailNotifications}
                          onCheckedChange={setEmailNotifications}
                          data-testid="switch-email-notifications"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <Bell className="w-5 h-5 text-chart-3" />
                          <div className="space-y-0.5">
                            <Label htmlFor="push-notif">Push Notifications</Label>
                            <p className="text-sm text-muted-foreground">
                              Get real-time alerts for important account activity
                            </p>
                          </div>
                        </div>
                        <Switch
                          id="push-notif"
                          checked={pushNotifications}
                          onCheckedChange={setPushNotifications}
                          data-testid="switch-push-notifications"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <MessageSquare className="w-5 h-5 text-chart-4" />
                          <div className="space-y-0.5">
                            <Label htmlFor="sms-notif">SMS Notifications</Label>
                            <p className="text-sm text-muted-foreground">
                              Receive text messages for urgent alerts
                            </p>
                          </div>
                        </div>
                        <Switch
                          id="sms-notif"
                          checked={smsNotifications}
                          onCheckedChange={setSmsNotifications}
                          data-testid="switch-sms-notifications"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                          <TrendingUp className="w-5 h-5 text-chart-5" />
                          <div className="space-y-0.5">
                            <Label htmlFor="weekly-digest">Weekly Digest</Label>
                            <p className="text-sm text-muted-foreground">
                              Summary of your financial progress every week
                            </p>
                          </div>
                        </div>
                        <Switch
                          id="weekly-digest"
                          checked={weeklyDigest}
                          onCheckedChange={setWeeklyDigest}
                          data-testid="switch-weekly-digest"
                        />
                      </div>

                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <div className="flex items-start gap-3">
                          <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-semibold text-sm">Stay in Control</h4>
                            <p className="text-sm text-muted-foreground">
                              You can customize these preferences anytime in your settings
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 6 Content - Privacy */}
                  {currentStep === 6 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="space-y-0.5">
                          <Label htmlFor="analytics">Anonymous Analytics</Label>
                          <p className="text-sm text-muted-foreground">
                            Help us improve SaverFlow with anonymous usage data
                          </p>
                        </div>
                        <Switch
                          id="analytics"
                          checked={analyticsTracking}
                          onCheckedChange={setAnalyticsTracking}
                          data-testid="switch-analytics"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                        <div className="space-y-0.5">
                          <Label htmlFor="nudges">AI Nudges</Label>
                          <p className="text-sm text-muted-foreground">
                            Receive smart savings reminders and financial tips
                          </p>
                        </div>
                        <Switch
                          id="nudges"
                          checked={nudgesEnabled}
                          onCheckedChange={setNudgesEnabled}
                          data-testid="switch-nudges"
                        />
                      </div>

                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <div className="flex items-start gap-3">
                          <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-semibold text-sm">Your Privacy Matters</h4>
                            <p className="text-sm text-muted-foreground">
                              We use bank-level encryption and never share your personal financial data. 
                              You can change these preferences anytime in settings.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Navigation - only show if not on bank connection step (step 2) */}
                  {currentStep !== 2 && (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        {currentStep > 1 && (
                          <Button
                            variant="outline"
                            onClick={handleBack}
                            disabled={isLoading}
                            data-testid="button-back"
                          >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                          </Button>
                        )}
                        {/* Show skip button prominently for steps 5 and 6 */}
                        {(currentStep === 5 || currentStep === 6) && (
                          <Button
                            variant="ghost"
                            onClick={handleSkipAll}
                            disabled={isLoading}
                            data-testid="button-skip"
                          >
                            I'll do this later
                          </Button>
                        )}
                      </div>

                      <Button
                        onClick={handleNext}
                        disabled={isLoading || !canProceed()}
                        data-testid="button-next"
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : currentStep === totalSteps ? (
                          <>
                            Complete Setup
                            <Check className="w-4 h-4 ml-2" />
                          </>
                        ) : currentStep === 3 ? (
                          <>
                            See how to improve this →
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </>
                        ) : (
                          <>
                            Continue
                            <ChevronRight className="w-4 h-4 ml-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          {/* Skip all button */}
          {currentStep < totalSteps && (
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={handleSkipAll}
                disabled={isLoading}
                className="text-sm text-muted-foreground"
                data-testid="button-skip-all"
              >
                Skip all and explore on my own
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Completion Celebration */}
      <CompletionCelebration
        isOpen={showCelebration}
        onClose={() => {
          setShowCelebration(false);
          onComplete();
        }}
        userName={userName}
        pointsEarned={completionData?.pointsEarned}
        level={completionData?.level}
        achievementsUnlocked={completionData?.achievements}
        onStartTutorial={onStartTutorial}
      />
    </>
  );
}
