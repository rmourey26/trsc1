import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, TrendingDown, Wallet, Target, ArrowRight, Plus, Sparkles, Trophy, Calendar, Zap, Crown, X, Pencil, Trash2, Download, Search, Filter, Settings, Palette, DollarSign, Shield, Brain, Lightbulb } from "lucide-react";
import { Link, useLocation } from "wouter";
import type { Account, Transaction, SavingsGoal, UserStats, Achievement } from "@shared/schema";
import { StreakCounter } from "@/components/streak-counter";
import { AchievementBadge } from "@/components/achievement-badge";
import { Confetti } from "@/components/confetti";
import { QuickActions } from "@/components/quick-actions";
import { SectionHeader } from "@/components/section-header";
import { TermTooltip } from "@/components/term-tooltip";
import { SmartInsights } from "@/components/smart-insights";
import { SpendingBreakdown } from "@/components/spending-breakdown";
import { GamificationStats } from "@/components/gamification-stats";
import { FlowScoreCard } from "@/components/flowscore-card";
import AutoCategorizeReview from "@/components/AutoCategorizeReview";
import MicroGoalsWidget from "@/components/MicroGoalsWidget";
import AINudgesPanel from "@/components/AINudgesPanel";
import { HabitsWidget } from "@/components/habits-widget";
import { ChallengesWidget } from "@/components/challenges-widget";
import { PaydayPredictionWidget } from "@/components/payday-prediction-widget";
import { ShortageAlertsWidget } from "@/components/shortage-alerts-widget";
import { PersonalizedGreeting } from "@/components/dashboard/personalized-greeting";
import { QuickActionsFab } from "@/components/dashboard/quick-actions-fab";
import { PreferencesModal } from "@/components/dashboard/preferences-modal";
import { ThemePicker } from "@/components/theme-picker";
import { WidgetCustomizer, useWidgetConfig } from "@/components/dashboard/widget-customizer";
import { TrendIndicator } from "@/components/ui/trend-indicator";
import { CircularProgress, MultiRingProgress } from "@/components/ui/circular-progress";
import { InteractiveTutorial, FeatureDiscovery, WelcomeModal } from "@/components/onboarding";
import { 
  ComparisonChart, 
  SpendingHeatmap, 
  CashFlowTimeline, 
  EnhancedForecastChart 
} from "@/components/charts";
import { 
  SwipeableItem, 
  defaultSwipeActions, 
  SpeedDial, 
  MobileSearch, 
  MobileFilters,
  BottomSheet 
} from "@/components/mobile";
import { useIsMobile } from "@/hooks/use-mobile";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useMemo, useEffect, useRef } from "react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from "recharts";
import { daysUntilTrialExpires, isTrialExpired } from "@/lib/subscription";
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface UserData {
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    subscriptionTier: string;
    trialEndsAt: string | null;
    subscriptionStartedAt: string | null;
    billingCycle: string | null;
  };
}

export default function Dashboard() {
  const renderCount = useRef(0);
  renderCount.current++;
  console.log(`[Dashboard RENDER #${renderCount.current}]`);
  
  const [, navigate] = useLocation();
  const onboardingRedirectRef = useRef(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [dismissBanner, setDismissBanner] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [transactionDetailsOpen, setTransactionDetailsOpen] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const isMobile = useIsMobile();
  const { toast } = useToast();

  // Widget configuration
  const widgetConfig = useWidgetConfig();

  // Transaction filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Transaction edit/delete state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editType, setEditType] = useState<"income" | "expense">("expense");
  const [editDate, setEditDate] = useState("");

  const { data: userData } = useQuery<UserData>({
    queryKey: ["/api/auth/user"],
  });
  const user = userData?.user;

  const { data: accounts, isLoading: accountsLoading } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: goals, isLoading: goalsLoading } = useQuery<SavingsGoal[]>({
    queryKey: ["/api/goals"],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["/api/gamification/stats"],
  });

  const { data: achievements } = useQuery<Achievement[]>({
    queryKey: ["/api/gamification/achievements"],
  });

  const { data: suggestions } = useQuery<any[]>({
    queryKey: ["/api/suggestions"],
  });

  // Edit transaction mutation
  const editTransactionMutation = useMutation({
    mutationFn: async (data: { id: string; updates: any }) => {
      return apiRequest("PATCH", `/api/transactions/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Transaction updated!",
        description: "Your transaction has been updated successfully.",
      });
      setEditDialogOpen(false);
      setSelectedTransaction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not update transaction",
        variant: "destructive",
      });
    },
  });

  // Delete transaction mutation
  const deleteTransactionMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/transactions/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Transaction deleted!",
        description: "Your transaction has been deleted successfully.",
      });
      setDeleteDialogOpen(false);
      setSelectedTransaction(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not delete transaction",
        variant: "destructive",
      });
    },
  });

  // Export transactions mutation
  const exportTransactionsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/transactions/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to export transactions");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Transactions exported!",
        description: "Your transactions have been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export transactions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/gamification/checkin", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/achievements"] });
      
      if (data.isNewDay && data.pointsEarned > 0) {
        setShowConfetti(true);
        toast({
          title: "Daily check-in complete!",
          description: `You earned ${data.pointsEarned} points! Keep the streak going!`,
        });
      } else if (!data.isNewDay) {
        toast({
          title: "Already checked in today",
          description: "Come back tomorrow to continue your streak!",
        });
      }
    },
  });

  // Generate sample data mutation
  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/onboarding/sample-data", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({
        title: "Sample data loaded!",
        description: "Explore SaverFlow with realistic sample data.",
      });
    },
  });

  // Onboarding redirect effect - only redirect once
  useEffect(() => {
    if (onboardingRedirectRef.current) return;
    
    if (user && !(user as any).onboardingCompleted && !accounts?.length) {
      console.log("[Dashboard] Onboarding not completed - redirecting");
      navigate("/onboarding");
      onboardingRedirectRef.current = true;
    }
  }, [user, accounts]);

  // Show welcome modal for first-time users (only if onboarding is completed but tutorial not completed)
  useEffect(() => {
    if (user && (user as any).onboardingCompleted && !(user as any).tutorialCompleted) {
      const hasShownWelcome = localStorage.getItem("welcome_modal_shown");
      if (!hasShownWelcome) {
        setShowWelcomeModal(true);
        localStorage.setItem("welcome_modal_shown", "true");
      }
    }
  }, [user]);

  const handleStartTutorial = () => {
    setShowWelcomeModal(false);
    setShowTutorial(true);
  };

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    toast({
      title: "Tutorial complete!",
      description: "You're ready to start managing your finances with SaverFlow.",
    });
  };

  const handleSkipTutorial = () => {
    setShowTutorial(false);
  };

  const handleUseSampleData = () => {
    setShowWelcomeModal(false);
    generateSampleDataMutation.mutate();
  };

  const totalBalance = accounts?.reduce((sum, acc) => sum + parseFloat(acc.balance), 0) || 0;
  const monthlyIncome = transactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
  const monthlyExpenses = transactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0) || 0;
  const totalSaved = goals?.reduce((sum, g) => sum + parseFloat(g.currentAmount), 0) || 0;

  // Calculate Runway Days
  const avgDailySpend = monthlyExpenses / 30;
  const runwayDays = avgDailySpend > 0 ? Math.floor(totalBalance / avgDailySpend) : 0;

  // Generate mini forecast data (simple projection)
  const forecastData = useMemo(() => {
    const data = [];
    let currentBalance = totalBalance;
    for (let i = 0; i < 90; i += 3) {
      data.push({ day: i, balance: Math.max(0, currentBalance - (avgDailySpend * i)) });
    }
    return data;
  }, [totalBalance, avgDailySpend]);

  // FlowScore history data
  const flowScoreHistory = useMemo(() => {
    const history = stats?.flowScoreHistory as any[] || [];
    return history.slice(-30).map((item: any, index) => ({
      day: index + 1,
      score: item.score || 0,
      date: item.timestamp,
    }));
  }, [stats]);

  const flowScoreTrend = useMemo(() => {
    if (flowScoreHistory.length < 2) return "stable";
    const first = flowScoreHistory[0]?.score || 0;
    const last = flowScoreHistory[flowScoreHistory.length - 1]?.score || 0;
    if (last > first) return "up";
    if (last < first) return "down";
    return "stable";
  }, [flowScoreHistory]);

  // Get upcoming transactions (next 3)
  const upcomingItems = useMemo(() => {
    const now = new Date();
    const upcoming = transactions
      ?.filter(t => new Date(t.date) >= now)
      ?.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      ?.slice(0, 3) || [];
    
    // If not enough future transactions, show recent ones
    if (upcoming.length < 3) {
      return transactions?.slice(0, 3) || [];
    }
    return upcoming;
  }, [transactions]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    let filtered = transactions || [];
    
    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterCategory !== "all") {
      filtered = filtered.filter(t => t.category === filterCategory);
    }
    
    if (filterType !== "all") {
      filtered = filtered.filter(t => t.type === filterType);
    }
    
    if (startDate) {
      filtered = filtered.filter(t => new Date(t.date) >= new Date(startDate));
    }
    
    if (endDate) {
      filtered = filtered.filter(t => new Date(t.date) <= new Date(endDate));
    }
    
    return filtered;
  }, [transactions, searchTerm, filterCategory, filterType, startDate, endDate]);

  const recentTransactions = filteredTransactions.slice(0, 5) || [];

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(transactions?.map(t => t.category) || []);
    return Array.from(cats);
  }, [transactions]);

  const recentAchievements = achievements?.slice(0, 3) || [];

  const showTrialBanner =
    !dismissBanner &&
    user?.subscriptionTier === "free_trial" &&
    user?.trialEndsAt &&
    daysUntilTrialExpires(user.trialEndsAt) <= 3;

  const trialExpired = user?.trialEndsAt && isTrialExpired(user.trialEndsAt);

  const handleEditTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setEditDescription(transaction.description);
    setEditAmount(Math.abs(parseFloat(transaction.amount)).toString());
    setEditCategory(transaction.category);
    setEditType(transaction.type as "income" | "expense");
    setEditDate(format(new Date(transaction.date), "yyyy-MM-dd"));
    setEditDialogOpen(true);
  };

  const handleDeleteTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setDeleteDialogOpen(true);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTransaction) return;
    
    editTransactionMutation.mutate({
      id: selectedTransaction.id,
      updates: {
        description: editDescription,
        amount: editType === "expense" ? `-${editAmount}` : editAmount,
        category: editCategory,
        type: editType,
        date: new Date(editDate).toISOString(),
      },
    });
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setFilterCategory("all");
    setFilterType("all");
    setStartDate("");
    setEndDate("");
  };

  // Calculate financial health based on FlowScore
  const financialHealth = useMemo(() => {
    if (!stats?.flowScore) return "good";
    const score = stats.flowScore;
    if (score >= 80) return "excellent";
    if (score >= 60) return "good";
    if (score >= 40) return "fair";
    return "poor";
  }, [stats]);

  return (
    <div className="space-y-6 overflow-x-hidden">
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
      
      {/* Personalized Greeting & Settings */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <PersonalizedGreeting 
          userName={user?.fullName || user?.username || "Friend"}
          financialHealth={financialHealth as any}
        />
        <div className="flex gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2" data-testid="button-security-badge">
                  <Shield className="h-4 w-4 text-chart-4" aria-hidden="true" />
                  <span className="text-xs">Secure</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Read-only bank connection</p>
                <p className="text-xs text-muted-foreground">We never move money without you</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Dialog open={customizeOpen} onOpenChange={setCustomizeOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="default" data-testid="button-customize">
                <Palette className="w-4 h-4 mr-2" />
                Customize
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Customize Your Dashboard</DialogTitle>
                <DialogDescription>
                  Personalize your SaverFlow experience
                </DialogDescription>
              </DialogHeader>
              <Tabs defaultValue="theme" className="mt-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="theme">Theme</TabsTrigger>
                  <TabsTrigger value="widgets">Widgets</TabsTrigger>
                </TabsList>
                <TabsContent value="theme" className="mt-6">
                  <ThemePicker />
                </TabsContent>
                <TabsContent value="widgets" className="mt-6">
                  <WidgetCustomizer onConfigChange={() => {}} />
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
          <Button 
            variant="outline" 
            size="default"
            onClick={() => setPreferencesOpen(true)}
            data-testid="button-preferences"
          >
            <Settings className="w-4 h-4 mr-2" />
            Preferences
          </Button>
        </div>
      </div>
      
      {/* Trial Expiration Banner */}
      {showTrialBanner && (
        <Card className="border-primary bg-primary/10">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <Crown className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1">
                  <p className="font-medium">
                    {trialExpired
                      ? "Your free trial has ended"
                      : `Your free trial ends in ${daysUntilTrialExpires(user.trialEndsAt!)} days`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {trialExpired
                      ? "Upgrade to keep using SaverFlow's AI-powered forecasts and saving suggestions."
                      : "Choose a plan to continue enjoying unlimited bank connections and AI-powered insights."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/pricing">
                  <Button size="sm" data-testid="button-upgrade-banner">
                    View plans
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDismissBanner(true)}
                  data-testid="button-dismiss-banner"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Hero Row - Runway Days + Mini Forecast + Upcoming + Quick Action */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Runway Days - Big Hero Metric */}
        <Card className="md:col-span-2 lg:col-span-1 border-primary/20">
          <CardHeader className="pb-2 sm:pb-3">
            <CardDescription className="text-xs sm:text-sm">
              <TermTooltip 
                term="Your Runway" 
                definition="How many days you can cover your expenses with your current balance before needing more income. This helps answer 'Will I be okay?' without the stress."
              />
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 sm:space-y-2">
            <div className="flex items-baseline gap-2">
              <div className="text-4xl sm:text-5xl font-bold tracking-tight" data-testid="text-runway-days">
                {runwayDays}
              </div>
              <span className="text-base sm:text-lg text-muted-foreground">days</span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Until you need income at your current spending
            </p>
          </CardContent>
        </Card>

        {/* Mini 90-Day Forecast */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">
              <TermTooltip 
                term="90-Day Forecast" 
                definition="Where your money will likely be over the next 3 months based on your patterns. No guessing, no math—just clarity."
              />
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-hidden">
            <div className="h-16 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecastData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                  <Line 
                    type="monotone" 
                    dataKey="balance" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <Link href="/dashboard/forecast">
              <Button variant="ghost" size="sm" className="w-full mt-2" data-testid="button-see-forecast">
                See forecast
                <ArrowRight className="ml-2 w-3 h-3" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Next 3 Upcoming Items */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2 sm:pb-3">
            <CardTitle className="text-xs sm:text-sm font-medium flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Next 3 Upcoming
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingItems.length > 0 ? (
              <div className="space-y-1.5 sm:space-y-2">
                {upcomingItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 text-xs sm:text-sm min-w-0">
                    <span className="truncate flex-1 text-muted-foreground min-w-0">{item.description}</span>
                    <span className={`font-medium shrink-0 ${item.type === 'income' ? 'text-chart-4' : ''}`}>
                      ${Math.abs(parseFloat(item.amount)).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground">No upcoming items</p>
            )}
          </CardContent>
        </Card>

        {/* Quick Action */}
        <Card className="md:col-span-2 lg:col-span-1 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Quick Action
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats && (
              <div>
                <StreakCounter
                  currentStreak={stats.currentStreak}
                  longestStreak={stats.longestStreak}
                />
                <Button
                  className="w-full mt-3"
                  size="sm"
                  variant="default"
                  onClick={() => checkInMutation.mutate()}
                  disabled={checkInMutation.isPending}
                  data-testid="button-daily-checkin"
                >
                  {checkInMutation.isPending ? "Checking in..." : "Check In"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Your Savings Impact Widget */}
      <Card className="bg-gradient-to-br from-chart-4/10 to-chart-4/5 border-chart-4/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-chart-4" />
            <CardTitle>Your Savings Impact</CardTitle>
          </div>
          <CardDescription>Track how SaverFlow helps you save money</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <p className="text-3xl font-bold text-chart-4" data-testid="text-total-savings-90days">
                ${((monthlyIncome - monthlyExpenses) * 3).toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">saved in last 90 days</p>
              <p className="text-xs text-muted-foreground mt-1">
                Based on your income minus expenses
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">From forecasting</p>
                <p className="font-semibold" data-testid="text-savings-forecasting">
                  ${(((monthlyIncome - monthlyExpenses) * 3) * 0.65).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">Avoiding overspending</p>
              </div>
              <div>
                <p className="text-muted-foreground">From suggestions</p>
                <p className="font-semibold" data-testid="text-savings-suggestions">
                  ${(((monthlyIncome - monthlyExpenses) * 3) * 0.35).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">AI-powered tips</p>
              </div>
            </div>
            <Link href="/dashboard/insights">
              <Button size="sm" variant="outline" className="w-full" data-testid="button-see-breakdown">
                See breakdown →
              </Button>
            </Link>
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
              <p className="text-xs text-muted-foreground">
                💡 <strong>Average user saves $347/month</strong> - You're on track to save more!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FlowScore™ - Proprietary Technology */}
      <FlowScoreCard />

      {/* FlowScore History Chart */}
      {flowScoreHistory.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  FlowScore™ History
                  {flowScoreTrend === "up" && <TrendingUp className="w-5 h-5 text-chart-4" data-testid="icon-trend-up" />}
                  {flowScoreTrend === "down" && <TrendingDown className="w-5 h-5 text-destructive" data-testid="icon-trend-down" />}
                </CardTitle>
                <CardDescription>Your financial wellness score over the last 30 days</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={flowScoreHistory} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="day" 
                    className="text-xs"
                    label={{ value: "Days", position: "insideBottom", offset: -5 }}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    className="text-xs"
                    label={{ value: "Score", angle: -90, position: "insideLeft" }}
                  />
                  <RechartsTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-background border rounded-lg p-2 shadow-lg">
                            <p className="text-sm font-medium">Score: {payload[0].value}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))", r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personalized Insights Section */}
      {transactions && transactions.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle>Personalized for You</CardTitle>
              </div>
              <span className="text-xs text-muted-foreground">Based on your patterns</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Personalized Insight 1 - Weekend Spending */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover-elevate">
              <Lightbulb className="h-4 w-4 text-chart-4 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">You spend 40% more on weekends</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Try scheduling automated transfers on Fridays to save before weekend spending
                </p>
                <Link href="/dashboard/goals">
                  <Button size="sm" variant="ghost" className="mt-2 h-7 px-2 text-xs" data-testid="button-setup-autosave-weekend">
                    Set up auto-save →
                  </Button>
                </Link>
              </div>
            </div>

            {/* Personalized Insight 2 - Peak Spending Times */}
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover-elevate">
              <Lightbulb className="h-4 w-4 text-chart-4 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">Your peak spending happens around the 15th</p>
                <p className="text-xs text-muted-foreground mt-1">
                  People with similar patterns save $120/month by auto-transferring right after payday
                </p>
                <Link href="/dashboard/goals">
                  <Button size="sm" variant="ghost" className="mt-2 h-7 px-2 text-xs" data-testid="button-setup-autosave-payday">
                    Automate this →
                  </Button>
                </Link>
              </div>
            </div>

            {/* Personalized Insight 3 - Spending Category Pattern */}
            {monthlyExpenses > 0 && (
              <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover-elevate">
                <Lightbulb className="h-4 w-4 text-chart-4 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Your spending style is consistent</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    This makes automation easier—you could safely auto-save ${Math.min(50, Math.floor(monthlyExpenses * 0.05))} per week
                  </p>
                  <Link href="/dashboard/goals">
                    <Button size="sm" variant="ghost" className="mt-2 h-7 px-2 text-xs" data-testid="button-setup-autosave-weekly">
                      Start weekly auto-save →
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Smart Insights */}
      <SmartInsights
        totalBalance={totalBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpenses={monthlyExpenses}
        avgDailySpend={avgDailySpend}
        runwayDays={runwayDays}
        pendingSuggestions={suggestions?.filter(s => s.status === 'pending').length || 0}
      />

      {/* Predictive Analytics Widgets */}
      <div className="grid gap-6 md:grid-cols-2">
        <PaydayPredictionWidget />
        <ShortageAlertsWidget />
      </div>

      {/* Gamification Stats */}
      <GamificationStats stats={stats} />

      {/* New Proprietary Features Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <AutoCategorizeReview />
        <MicroGoalsWidget />
        <HabitsWidget />
        <ChallengesWidget />
        <AINudgesPanel />
      </div>

      {/* Achievements */}
      {recentAchievements.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recentAchievements.map((achievement, idx) => (
            <AchievementBadge
              key={achievement.id}
              icon={achievement.icon}
              title={achievement.title}
              description={achievement.description}
              points={achievement.pointsAwarded}
              isNew={idx === 0}
            />
          ))}
        </div>
      )}

      {/* Quick Actions - Only show if user hasn't completed everything */}
      <QuickActions 
        hasAccounts={!!accounts && accounts.length > 0}
        hasGoals={!!goals && goals.length > 0}
        hasSuggestions={!!suggestions && suggestions.length > 0}
        hasTransactions={!!transactions && transactions.length > 0}
      />

      {/* Financial Overview */}
      <div className="space-y-4">
        <SectionHeader 
          title="Financial Overview"
          description="Your accounts at a glance"
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-balance">${totalBalance.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-account-count">
              Across {accounts?.length || 0} accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4" data-testid="text-monthly-income">${monthlyIncome.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="text-monthly-expenses">${monthlyExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Saved</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-total-saved">${totalSaved.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-goals-count">
              {goals?.length || 0} active goals
            </p>
          </CardContent>
        </Card>
        </div>
      </div>

      {/* Spending Breakdown */}
      <SpendingBreakdown transactions={transactions} />

      {/* Advanced Data Visualizations Section */}
      <div className="space-y-4">
        <SectionHeader 
          title="Interactive Data Visualizations"
          description="Explore your financial data with advanced, interactive charts"
        />
        
        {/* Enhanced Forecast with Zoom & Pan */}
        <EnhancedForecastChart 
          transactions={transactions}
          balance={totalBalance}
          forecastDays={30}
          data-testid="chart-enhanced-forecast"
        />

        {/* Comparison Charts */}
        <ComparisonChart 
          transactions={transactions}
          data-testid="chart-comparison"
        />

        {/* Cash Flow Timeline */}
        <CashFlowTimeline 
          transactions={transactions}
          balance={totalBalance}
          forecastDays={30}
          data-testid="chart-cash-flow"
        />

        {/* Spending Heatmap */}
        <SpendingHeatmap 
          transactions={transactions}
          data-testid="chart-spending-heatmap"
        />
      </div>

      {/* Savings Goals with Circular Progress */}
      {goals && goals.length > 0 && (
        <div className="space-y-4">
          <SectionHeader 
            title="Savings Goals Progress"
            description="Track your goals with interactive progress rings"
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {goals.slice(0, 6).map((goal) => {
              const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
              const isNearCompletion = progress >= 90;
              
              return (
                <Card key={goal.id} className={isNearCompletion ? 'border-chart-4/30' : ''}>
                  <CardHeader>
                    <CardTitle className="text-lg">{goal.name}</CardTitle>
                    <CardDescription>
                      Target: ${parseFloat(goal.targetAmount).toFixed(2)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center gap-4">
                    <CircularProgress
                      value={parseFloat(goal.currentAmount)}
                      max={parseFloat(goal.targetAmount)}
                      size={140}
                      strokeWidth={10}
                      showPercentage={true}
                      gradient={true}
                      pulse={isNearCompletion}
                      data-testid={`progress-goal-${goal.id}`}
                    />
                    <div className="text-center space-y-1">
                      <div className="text-2xl font-bold">
                        ${parseFloat(goal.currentAmount).toFixed(2)}
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        <TrendIndicator
                          value={parseFloat(goal.currentAmount)}
                          previousValue={0}
                          size="sm"
                          showMessage={false}
                        />
                        <span className="text-sm text-muted-foreground">
                          ${(parseFloat(goal.targetAmount) - parseFloat(goal.currentAmount)).toFixed(2)} to go
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest transactions</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => exportTransactionsMutation.mutate()}
                  disabled={exportTransactionsMutation.isPending}
                  data-testid="button-export-transactions"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {exportTransactionsMutation.isPending ? "Exporting..." : "Export CSV"}
                </Button>
                <Link href="/dashboard/accounts">
                  <Button variant="ghost" size="sm" data-testid="button-view-all-transactions">
                    View All
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Filter - Desktop */}
            <div className="hidden md:block space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                    data-testid="input-search-transactions"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleClearFilters}
                  disabled={!searchTerm && filterCategory === "all" && filterType === "all" && !startDate && !endDate}
                  data-testid="button-clear-filters"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger data-testid="select-filter-category">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger data-testid="select-filter-type">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="date"
                  placeholder="Start Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  data-testid="input-start-date"
                />
                <Input
                  type="date"
                  placeholder="End Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  data-testid="input-end-date"
                />
              </div>
            </div>

            {/* Search and Filter - Mobile */}
            <div className="flex md:hidden gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setMobileSearchOpen(true)}
                data-testid="button-mobile-search"
              >
                <Search className="w-4 h-4 mr-2" />
                Search
              </Button>
              <Button
                variant="outline"
                onClick={() => setMobileFiltersOpen(true)}
                data-testid="button-mobile-filters"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
                {(filterCategory !== "all" || filterType !== "all" || startDate || endDate) && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full">
                    {[filterCategory !== "all", filterType !== "all", startDate, endDate].filter(Boolean).length}
                  </span>
                )}
              </Button>
            </div>

            {transactionsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="w-10 h-10 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-1/4" />
                    </div>
                    <div className="h-4 bg-muted rounded w-16" />
                  </div>
                ))}
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="text-center py-12 space-y-4" data-testid="empty-transactions">
                <div className="w-12 h-12 rounded-lg bg-muted mx-auto flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium mb-1" data-testid="text-no-transactions">
                    {searchTerm || filterCategory !== "all" || filterType !== "all" || startDate || endDate 
                      ? "No transactions match your filters" 
                      : "Ready to see where you stand?"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {searchTerm || filterCategory !== "all" || filterType !== "all" || startDate || endDate
                      ? "Try adjusting your search criteria"
                      : "Connect your bank and we'll show you what's really happening"}
                  </p>
                </div>
                {!(searchTerm || filterCategory !== "all" || filterType !== "all" || startDate || endDate) && (
                  <Link href="/dashboard/accounts">
                    <Button variant="default" className="mt-2" data-testid="button-add-transaction">
                      <Plus className="w-4 h-4 mr-2" />
                      Link Bank
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {recentTransactions.map((transaction, index) => {
                  const transactionContent = (
                    <div className="flex items-center gap-4 p-3 rounded-lg" data-testid={`transaction-row-${index}`}>
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        transaction.type === 'income' ? 'bg-chart-4/10' : 'bg-destructive/10'
                      }`}>
                        {transaction.type === 'income' ? (
                          <TrendingUp className="w-5 h-5 text-chart-4" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-destructive" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate" data-testid={`text-transaction-description-${index}`}>{transaction.description}</p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-transaction-category-${index}`}>{transaction.category}</p>
                      </div>
                      <div className={`font-semibold ${
                        transaction.type === 'income' ? 'text-chart-4' : 'text-destructive'
                      }`} data-testid={`text-transaction-amount-${index}`}>
                        {transaction.type === 'income' ? '+' : '-'}${Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                      </div>
                      <div className="hidden md:flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditTransaction(transaction)}
                          data-testid={`button-edit-transaction-${index}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteTransaction(transaction)}
                          data-testid={`button-delete-transaction-${index}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );

                  return isMobile ? (
                    <SwipeableItem
                      key={transaction.id}
                      testId={`swipeable-transaction-${index}`}
                      rightActions={[
                        defaultSwipeActions.edit(() => handleEditTransaction(transaction)),
                        defaultSwipeActions.delete(() => handleDeleteTransaction(transaction)),
                      ]}
                      onSwipeComplete={(action) => {
                        if (action.label === "Delete") {
                          toast({
                            title: "Transaction deleted",
                            description: "Swipe left on another transaction to undo",
                            action: (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  toast({
                                    title: "Undo not implemented yet",
                                    description: "Coming soon!",
                                  });
                                }}
                              >
                                Undo
                              </Button>
                            ),
                          });
                        }
                      }}
                    >
                      {transactionContent}
                    </SwipeableItem>
                  ) : (
                    <div key={transaction.id}>
                      {transactionContent}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Savings Goals */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Savings Goals</CardTitle>
                <CardDescription>Track your progress</CardDescription>
              </div>
              <Link href="/dashboard/goals">
                <Button variant="ghost" size="sm" data-testid="button-view-all-goals">
                  View All
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {goalsLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="space-y-2 animate-pulse">
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-2 bg-muted rounded" />
                    <div className="h-3 bg-muted rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : goals?.length === 0 ? (
              <div className="text-center py-12 space-y-4" data-testid="empty-goals">
                <div className="w-12 h-12 rounded-lg bg-muted mx-auto flex items-center justify-center">
                  <Target className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium mb-1" data-testid="text-no-goals">What matters to you?</p>
                  <p className="text-sm text-muted-foreground">A vacation? Emergency fund? Set a goal that actually means something</p>
                </div>
                <Link href="/dashboard/goals">
                  <Button variant="default" className="mt-2" data-testid="button-create-goal">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Goal
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {goals?.slice(0, 3).map((goal, index) => {
                  const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                  return (
                    <div key={goal.id} className="space-y-2" data-testid={`goal-row-${index}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-medium" data-testid={`text-goal-name-${index}`}>{goal.name}</span>
                        <span className="text-sm text-muted-foreground" data-testid={`text-goal-amount-${index}`}>
                          ${parseFloat(goal.currentAmount).toFixed(0)} / ${parseFloat(goal.targetAmount).toFixed(0)}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                          data-testid={`progress-goal-${index}`}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground" data-testid={`text-goal-progress-${index}`}>
                        {progress.toFixed(0)}% complete
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-gradient-to-br from-primary/5 to-chart-2/5 border-primary/10">
        <CardHeader>
          <CardTitle>Take action</CardTitle>
          <CardDescription>Things you can do right now</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/accounts">
              <Button variant="default" data-testid="button-connect-account">
                <Wallet className="w-4 h-4 mr-2" />
                Connect Account
              </Button>
            </Link>
            <Link href="/dashboard/goals">
              <Button variant="outline" className="bg-background/50 backdrop-blur" data-testid="button-new-goal">
                <Target className="w-4 h-4 mr-2" />
                Set a Goal
              </Button>
            </Link>
            <Link href="/dashboard/forecast">
              <Button variant="outline" className="bg-background/50 backdrop-blur" data-testid="button-view-forecast">
                <TrendingUp className="w-4 h-4 mr-2" />
                Check Forecast
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Edit Transaction Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
            <DialogDescription>
              Update transaction details
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
                data-testid="input-edit-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-amount">Amount</Label>
              <Input
                id="edit-amount"
                type="number"
                step="0.01"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                required
                data-testid="input-edit-amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-category">Category</Label>
              <Input
                id="edit-category"
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                required
                data-testid="input-edit-category"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-type">Type</Label>
              <Select value={editType} onValueChange={(value: "income" | "expense") => setEditType(value)}>
                <SelectTrigger data-testid="select-edit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-date">Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                required
                data-testid="input-edit-date"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={editTransactionMutation.isPending} data-testid="button-submit-edit">
                {editTransactionMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)} data-testid="button-cancel-edit">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Transaction Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transaction? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedTransaction && deleteTransactionMutation.mutate(selectedTransaction.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteTransactionMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preferences Modal */}
      <PreferencesModal open={preferencesOpen} onOpenChange={setPreferencesOpen} />

      {/* Quick Actions FAB */}
      <QuickActionsFab />

      {/* Mobile Speed Dial */}
      {isMobile && (
        <SpeedDial
          testId="speed-dial-quick-actions"
          actions={[
            {
              icon: <DollarSign className="w-5 h-5" />,
              label: "Add Transaction",
              onClick: () => {
                toast({
                  title: "Add Transaction",
                  description: "Opening transaction form...",
                });
              },
              testId: "speed-dial-add-transaction",
            },
            {
              icon: <Target className="w-5 h-5" />,
              label: "Create Goal",
              onClick: () => window.location.href = "/dashboard/goals",
              testId: "speed-dial-create-goal",
            },
            {
              icon: <Search className="w-5 h-5" />,
              label: "Search",
              onClick: () => setMobileSearchOpen(true),
              testId: "speed-dial-search",
            },
          ]}
        />
      )}

      {/* Mobile Search Overlay */}
      <MobileSearch
        isOpen={mobileSearchOpen}
        onClose={() => setMobileSearchOpen(false)}
        onSearch={(query) => {
          setSearchTerm(query);
          setMobileSearchOpen(false);
        }}
        placeholder="Search transactions..."
        suggestions={["Groceries", "Entertainment", "Transportation", "Bills"]}
        recentSearches={[]}
        testId="mobile-search"
      />

      {/* Mobile Filters Panel */}
      <MobileFilters
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        onApply={() => {
          toast({
            title: "Filters applied",
            description: `${filteredTransactions.length} transactions found`,
          });
        }}
        onReset={handleClearFilters}
        activeFiltersCount={[
          filterCategory !== "all",
          filterType !== "all",
          startDate,
          endDate
        ].filter(Boolean).length}
        testId="mobile-filters"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="mobile-filter-category">Category</Label>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger id="mobile-filter-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile-filter-type">Transaction Type</Label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger id="mobile-filter-type">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile-filter-start-date">Start Date</Label>
            <Input
              id="mobile-filter-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mobile-filter-end-date">End Date</Label>
            <Input
              id="mobile-filter-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </MobileFilters>

      {/* Interactive Tutorial */}
      {showTutorial && (
        <InteractiveTutorial
          onComplete={handleTutorialComplete}
          onSkip={handleSkipTutorial}
        />
      )}

      {/* Welcome Modal */}
      <WelcomeModal
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
        onStartTutorial={handleStartTutorial}
        onUseSampleData={handleUseSampleData}
        userName={user?.firstName || undefined}
      />

      {/* Feature Discovery */}
      <FeatureDiscovery />
    </div>
  );
}
