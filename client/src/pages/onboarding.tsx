import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link2, FileText, Shield, Check, TrendingUp, Sparkles } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Account, Transaction } from "@shared/schema";

export default function Onboarding() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);
  const [choice, setChoice] = useState<"bank" | "manual" | null>(null);
  const [showAha, setShowAha] = useState(false);
  const { toast } = useToast();
  
  // Manual entry form state
  const [manualForm, setManualForm] = useState({
    accountName: "",
    accountType: "checking",
    balance: "",
    institution: "",
  });

  // Check authentication
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const { data: accounts } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
    enabled: !!user,
  });

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  // Check if user has stats (onboarding complete)
  const { data: userStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/gamification/stats"],
    enabled: !!user,
    retry: false,
    refetchOnMount: true,
  });

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const connectBankMutation = useMutation({
    mutationFn: async () => {
      // Create account
      const accountResponse = await apiRequest("POST", "/api/accounts", {
        accountName: "Main Checking",
        accountType: "checking",
        balance: "2450.75",
        institution: "Mock Bank",
        lastFour: "4321",
        isConnected: true,
      });

      const account: any = await accountResponse.json();

      if (!account || !account.id) {
        throw new Error("Failed to create account");
      }

      // Create sample transactions for the new account
      const sampleTransactions = [
        {
          accountId: account.id,
          amount: "3200.00",
          description: "Monthly Salary",
          category: "Income",
          type: "income",
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          amount: "-1200.00",
          description: "Rent Payment",
          category: "Housing",
          type: "expense",
          date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          amount: "-85.50",
          description: "Grocery Store",
          category: "Food & Dining",
          type: "expense",
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          amount: "-45.00",
          description: "Gas Station",
          category: "Transportation",
          type: "expense",
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          amount: "500.00",
          description: "Freelance Project",
          category: "Income",
          type: "income",
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ];

      // Create transactions sequentially to avoid race conditions
      for (const t of sampleTransactions) {
        try {
          await apiRequest("POST", "/api/transactions", t);
        } catch (error) {
          console.error("Failed to create transaction:", error, t);
          throw error;
        }
      }

      return account;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: "Bank connected successfully",
        description: "We're analyzing your transactions now...",
      });
      setTimeout(() => setShowAha(true), 1500);
    },
    onError: (error) => {
      console.error("Connect bank error:", error);
      toast({
        title: "Connection failed",
        description: "Unable to connect your bank. Please try again.",
        variant: "destructive",
      });
      setStep(1);
      setChoice(null);
    },
  });

  // Manual entry mutation
  const manualEntryMutation = useMutation({
    mutationFn: async () => {
      const accountResponse = await apiRequest("POST", "/api/accounts", {
        accountName: manualForm.accountName,
        accountType: manualForm.accountType,
        balance: manualForm.balance,
        institution: manualForm.institution || "Manual Entry",
        lastFour: "",
        isConnected: false,
      });

      const account: any = await accountResponse.json();
      return account;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
      toast({
        title: "Account added successfully",
        description: "Your account has been created. Welcome to SaverFlow!",
      });
      navigate("/dashboard");
    },
    onError: (error) => {
      console.error("Manual entry error:", error);
      toast({
        title: "Failed to create account",
        description: "Please check your information and try again.",
        variant: "destructive",
      });
    },
  });

  // Auth redirect effect
  useEffect(() => {
    if (!userLoading && !user) {
      navigate("/login");
    }
  }, [user, userLoading, navigate]);

  // Onboarding complete redirect effect
  useEffect(() => {
    console.log("[Onboarding] Redirect check:", { hasUser: !!user, hasUserStats: !!userStats, statsLoading });
    if (user && userStats && !statsLoading) {
      console.log("[Onboarding] User has stats, redirecting to dashboard");
      navigate("/dashboard");
    }
  }, [user, userStats, statsLoading, navigate]);

  // Event handlers
  const handleConnectBank = () => {
    setChoice("bank");
    setStep(2);
    connectBankMutation.mutate();
  };

  const handleManualEntry = () => {
    setChoice("manual");
    setStep(2);
  };

  const handleCompleteAha = () => {
    navigate("/dashboard");
  };

  // Show loading while checking auth
  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Aha moment after bank connection
  if (showAha && accounts && accounts.length > 0) {
    const balance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
    const avgMonthlySpend = 1800; // Mock calculation
    const runwayDays = Math.floor((balance / avgMonthlySpend) * 30);

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-chart-2/5">
        <div className="max-w-2xl w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-chart-4/10 text-chart-4 text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              <span>Your first insight</span>
            </div>
            <h1 className="text-4xl font-bold">Here's where you stand</h1>
            <p className="text-lg text-muted-foreground">No guessing. No stress. Just clarity.</p>
          </div>

          <Card className="border-primary/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-3xl font-bold">{runwayDays} days</CardTitle>
                  <CardDescription>Your runway until you need income</CardDescription>
                </div>
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/50 space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Sparkles className="w-4 h-4 text-chart-3" />
                  <span>AI Suggestion</span>
                </div>
                <p className="font-medium">Move $25 today → reach goal 2 weeks faster → safe because income hits Friday</p>
                <p className="text-sm text-muted-foreground">
                  You'll still have {runwayDays - 1} days of runway after moving this amount.
                </p>
              </div>
              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleCompleteAha} data-testid="button-save-now">
                  Save now
                </Button>
                <Button variant="outline" onClick={handleCompleteAha} data-testid="button-view-dashboard">
                  See forecast
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Your full 90-day forecast is ready on your dashboard
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Manual entry form (Step 2)
  if (choice === "manual" && step === 2) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-2xl w-full space-y-8">
          {/* Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Step 2 of 2</span>
              <span className="text-muted-foreground">Add your first account</span>
            </div>
            <Progress value={100} className="h-2" />
          </div>

          {/* Header */}
          <div className="text-center space-y-3">
            <h1 className="text-4xl font-bold">Add your first account</h1>
            <p className="text-lg text-muted-foreground">We'll start with one account to get you going</p>
          </div>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle>Account Details</CardTitle>
              <CardDescription>You can add more accounts later from your dashboard</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="accountName">Account Name *</Label>
                <Input
                  id="accountName"
                  placeholder="e.g., Main Checking"
                  value={manualForm.accountName}
                  onChange={(e) => setManualForm({...manualForm, accountName: e.target.value})}
                  data-testid="input-account-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountType">Account Type *</Label>
                <Select
                  value={manualForm.accountType}
                  onValueChange={(value) => setManualForm({...manualForm, accountType: value})}
                >
                  <SelectTrigger id="accountType" data-testid="select-account-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="checking">Checking</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="credit">Credit Card</SelectItem>
                    <SelectItem value="investment">Investment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="balance">Current Balance *</Label>
                <Input
                  id="balance"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={manualForm.balance}
                  onChange={(e) => setManualForm({...manualForm, balance: e.target.value})}
                  data-testid="input-balance"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="institution">Institution (Optional)</Label>
                <Input
                  id="institution"
                  placeholder="e.g., Chase, Bank of America"
                  value={manualForm.institution}
                  onChange={(e) => setManualForm({...manualForm, institution: e.target.value})}
                  data-testid="input-institution"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep(1);
                    setChoice(null);
                  }}
                  data-testid="button-back"
                >
                  Back
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => manualEntryMutation.mutate()}
                  disabled={!manualForm.accountName || !manualForm.balance || manualEntryMutation.isPending}
                  data-testid="button-create-account"
                >
                  {manualEntryMutation.isPending ? "Creating..." : "Create Account"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Step 1: Choose connection method
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Step {step} of 2</span>
            <span className="text-muted-foreground">{step === 1 ? "Choose how to connect" : "Connecting..."}</span>
          </div>
          <Progress value={step * 50} className="h-2" />
        </div>

        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold">Let's get you set up</h1>
          <p className="text-lg text-muted-foreground">Choose how you'd like to connect your accounts</p>
        </div>

        {/* Options */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Connect Bank */}
          <Card className="hover-elevate transition-all cursor-pointer group relative overflow-hidden" onClick={handleConnectBank}>
            <div className="absolute top-0 right-0 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-bl-lg">
              Recommended
            </div>
            <CardHeader className="pb-4">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Link2 className="w-7 h-7 text-primary" />
              </div>
              <CardTitle className="text-2xl">Connect bank</CardTitle>
              <CardDescription className="text-base">
                2 min • Read-only • Automatic updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Securely connect your bank for automatic transaction tracking and real-time forecasts.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>Instant 90-day forecast</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>AI suggestions based on your patterns</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>Automatic transaction updates</span>
                </div>
              </div>
              <div className="pt-4 border-t space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium">We never move your money.</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Bank-level encryption. Read-only access. Disconnect anytime.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Enter Manually */}
          <Card className="hover-elevate transition-all cursor-pointer group" onClick={handleManualEntry}>
            <CardHeader className="pb-4">
              <div className="w-14 h-14 rounded-xl bg-chart-2/10 flex items-center justify-center mb-4 group-hover:bg-chart-2/20 transition-colors">
                <FileText className="w-7 h-7 text-chart-2" />
              </div>
              <CardTitle className="text-2xl">Enter manually</CardTitle>
              <CardDescription className="text-base">
                Your own pace • Full control • No bank connection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Add your income and expenses manually. Perfect if you prefer not to connect your bank.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>Complete control over your data</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>No bank connection required</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-chart-4" />
                  <span>Still get forecasts and suggestions</span>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  You'll add your accounts and transactions yourself. Takes a bit longer, but you're in full control.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Security Summary & Legal Links */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="space-y-3 flex-1">
                <p className="text-sm font-medium">How we protect your data</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  SaverFlow uses read-only access to view your transactions. We never store your bank credentials or move your money. You can disconnect anytime, and your password is encrypted with industry-standard bcrypt hashing. All connections are secured with HTTPS.
                </p>
                <div className="flex flex-wrap gap-4 text-xs">
                  <Link href="/privacy">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-privacy-onboarding">
                      Privacy Policy
                    </span>
                  </Link>
                  <span className="text-muted-foreground">•</span>
                  <Link href="/terms">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-terms-onboarding">
                      Terms of Service
                    </span>
                  </Link>
                  <span className="text-muted-foreground">•</span>
                  <Link href="/security">
                    <span className="text-primary hover:underline cursor-pointer" data-testid="link-security-onboarding">
                      Security Practices
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
