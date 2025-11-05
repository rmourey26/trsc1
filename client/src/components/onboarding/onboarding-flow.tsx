import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  Database, 
  Sparkles, 
  Check, 
  ChevronRight, 
  ChevronLeft,
  X,
  Calendar,
  DollarSign
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface OnboardingFlowProps {
  onComplete: () => void;
  onSkip?: () => void;
}

interface Goal {
  name: string;
  targetAmount: string;
  deadline: string;
}

export function OnboardingFlow({ onComplete, onSkip }: OnboardingFlowProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [skippable, setSkippable] = useState(true);
  
  // Step 1: Welcome (shown)
  // Step 2: Goals Setup
  const [goals, setGoals] = useState<Goal[]>([
    { name: "", targetAmount: "", deadline: "" }
  ]);
  
  // Step 3: Privacy Preferences
  const [dataSharing, setDataSharing] = useState(false);
  const [analyticsTracking, setAnalyticsTracking] = useState(true);
  const [nudgesEnabled, setNudgesEnabled] = useState(true);
  
  // Step 4: Sample Data Option
  const [useSampleData, setUseSampleData] = useState(false);
  
  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  // Load saved progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem("onboarding_progress");
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        setCurrentStep(parsed.currentStep || 1);
        setGoals(parsed.goals || [{ name: "", targetAmount: "", deadline: "" }]);
        setDataSharing(parsed.dataSharing || false);
        setAnalyticsTracking(parsed.analyticsTracking ?? true);
        setNudgesEnabled(parsed.nudgesEnabled ?? true);
        setUseSampleData(parsed.useSampleData || false);
      } catch (error) {
        console.error("Failed to load onboarding progress:", error);
      }
    }
  }, []);

  // Save progress to localStorage
  const saveProgress = () => {
    const progress = {
      currentStep,
      goals,
      dataSharing,
      analyticsTracking,
      nudgesEnabled,
      useSampleData,
    };
    localStorage.setItem("onboarding_progress", JSON.stringify(progress));
  };

  useEffect(() => {
    saveProgress();
  }, [currentStep, goals, dataSharing, analyticsTracking, nudgesEnabled, useSampleData]);

  // Create goals mutation
  const createGoalsMutation = useMutation({
    mutationFn: async (goalsData: Goal[]) => {
      const validGoals = goalsData.filter(g => g.name && g.targetAmount);
      for (const goal of validGoals) {
        await apiRequest("POST", "/api/goals", {
          name: goal.name,
          targetAmount: goal.targetAmount,
          currentAmount: "0",
          deadline: goal.deadline ? new Date(goal.deadline) : null,
        });
      }
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (preferences: any) => {
      return apiRequest("PATCH", "/api/user/profile", preferences);
    },
  });

  // Generate sample data mutation
  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/onboarding/sample-data", {});
    },
  });

  // Complete onboarding mutation
  const completeOnboardingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/onboarding/complete", {});
    },
    onSuccess: () => {
      localStorage.removeItem("onboarding_progress");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome to SaverFlow!",
        description: "Your account is all set up. Let's start building your financial future.",
      });
      onComplete();
    },
  });

  const handleNext = async () => {
    if (currentStep === 2) {
      const validGoals = goals.filter(g => g.name && g.targetAmount);
      if (validGoals.length > 0) {
        await createGoalsMutation.mutateAsync(validGoals);
      }
    }

    if (currentStep === 3) {
      await updatePreferencesMutation.mutateAsync({
        nudgePreferences: {
          enabled: nudgesEnabled,
          frequency: "daily",
        },
      });
    }

    if (currentStep === totalSteps) {
      if (useSampleData) {
        await generateSampleDataMutation.mutateAsync();
      }
      await completeOnboardingMutation.mutateAsync();
    } else {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      completeOnboardingMutation.mutate();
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

  const isLoading = createGoalsMutation.isPending || 
                    updatePreferencesMutation.isPending || 
                    generateSampleDataMutation.isPending ||
                    completeOnboardingMutation.isPending;

  const canProceed = () => {
    if (currentStep === 2) {
      return goals.some(g => g.name && g.targetAmount);
    }
    return true;
  };

  return (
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
                {currentStep === 1 && (
                  <>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-center text-3xl">
                      Welcome to SaverFlow
                    </CardTitle>
                    <CardDescription className="text-center text-lg">
                      Let's get you set up in just a few quick steps. This will only take 2 minutes.
                    </CardDescription>
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-3 to-chart-4 flex items-center justify-center mx-auto mb-4">
                      <Target className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-center text-2xl">
                      Set Your Financial Goals
                    </CardTitle>
                    <CardDescription className="text-center">
                      Add 1-3 savings goals to get started. You can always add more later.
                    </CardDescription>
                  </>
                )}

                {currentStep === 3 && (
                  <>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center mx-auto mb-4">
                      <Shield className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-center text-2xl">
                      Privacy & Preferences
                    </CardTitle>
                    <CardDescription className="text-center">
                      Control how SaverFlow works for you
                    </CardDescription>
                  </>
                )}

                {currentStep === 4 && (
                  <>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-chart-2 to-chart-3 flex items-center justify-center mx-auto mb-4">
                      <Database className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-center text-2xl">
                      Explore with Sample Data
                    </CardTitle>
                    <CardDescription className="text-center">
                      Try SaverFlow with realistic sample data before connecting your accounts
                    </CardDescription>
                  </>
                )}
              </CardHeader>

              <CardContent className="space-y-6">
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <Target className="w-8 h-8 text-primary mx-auto mb-2" />
                        <h3 className="font-semibold mb-1">Smart Goals</h3>
                        <p className="text-sm text-muted-foreground">
                          AI-powered savings suggestions
                        </p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <Sparkles className="w-8 h-8 text-chart-3 mx-auto mb-2" />
                        <h3 className="font-semibold mb-1">AI Insights</h3>
                        <p className="text-sm text-muted-foreground">
                          Personalized financial guidance
                        </p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-muted/50">
                        <Shield className="w-8 h-8 text-chart-4 mx-auto mb-2" />
                        <h3 className="font-semibold mb-1">Bank-Level Security</h3>
                        <p className="text-sm text-muted-foreground">
                          Your data is always protected
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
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

                {currentStep === 3 && (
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

                    <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                      <div className="space-y-0.5">
                        <Label htmlFor="data-sharing">Data Sharing</Label>
                        <p className="text-sm text-muted-foreground">
                          Share anonymized data for research purposes
                        </p>
                      </div>
                      <Switch
                        id="data-sharing"
                        checked={dataSharing}
                        onCheckedChange={setDataSharing}
                        data-testid="switch-data-sharing"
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

                {currentStep === 4 && (
                  <div className="space-y-4">
                    <div 
                      className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                        useSampleData 
                          ? "border-primary bg-primary/5" 
                          : "border-border hover-elevate"
                      }`}
                      onClick={() => setUseSampleData(!useSampleData)}
                      data-testid="card-sample-data-option"
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          useSampleData ? "bg-primary" : "bg-muted"
                        }`}>
                          <Database className={`w-6 h-6 ${useSampleData ? "text-white" : "text-muted-foreground"}`} />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">Try with Sample Data</h3>
                            {useSampleData && (
                              <Check className="w-5 h-5 text-primary" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            We'll create 3 months of realistic transactions and 2 savings goals. 
                            Perfect for exploring SaverFlow's features before connecting your bank.
                          </p>
                          <div className="flex flex-wrap gap-2 mt-3">
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-chart-3/10 text-chart-3 text-xs font-medium">
                              <Check className="w-3 h-3" />
                              90 Days of Transactions
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-chart-4/10 text-chart-4 text-xs font-medium">
                              <Check className="w-3 h-3" />
                              2 Savings Goals
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                              <Check className="w-3 h-3" />
                              AI Insights
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {useSampleData && (
                      <div className="p-4 rounded-lg bg-muted/50 border border-border">
                        <div className="flex items-start gap-3">
                          <Sparkles className="w-5 h-5 text-chart-3 flex-shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <h4 className="font-semibold text-sm">Sample Data Features</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              <li>• Clear "Sample Data" indicators throughout the app</li>
                              <li>• Easy one-click delete when you're ready</li>
                              <li>• Can add real accounts anytime</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-center text-sm text-muted-foreground">
                      You can skip this and connect your bank directly on the next screen
                    </p>
                  </div>
                )}

                <Separator />

                {/* Navigation */}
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
                    {skippable && currentStep < totalSteps && (
                      <Button
                        variant="ghost"
                        onClick={handleSkip}
                        disabled={isLoading}
                        data-testid="button-skip"
                      >
                        Skip for now
                      </Button>
                    )}
                  </div>

                  <Button
                    onClick={handleNext}
                    disabled={isLoading || !canProceed()}
                    data-testid="button-next"
                  >
                    {isLoading ? (
                      "Processing..."
                    ) : currentStep === totalSteps ? (
                      <>
                        Complete Setup
                        <Check className="w-4 h-4 ml-2" />
                      </>
                    ) : (
                      <>
                        Next
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
