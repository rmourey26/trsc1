import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Settings as SettingsIcon,
  Download,
  Trash2,
  Bell,
  Eye,
  Shield,
  Palette,
  Sparkles,
  PlayCircle,
} from "lucide-react";
import { useLocation } from "wouter";
import { useTheme } from "@/contexts/theme-context";
import { InteractiveTutorial } from "@/components/onboarding";

export default function Settings() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { mode, setMode } = useTheme();
  const [showTutorial, setShowTutorial] = useState(false);

  // Notification Preferences
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [savingSuggestions, setSavingSuggestions] = useState(true);
  const [accountAlerts, setAccountAlerts] = useState(true);

  // Nudge Preferences
  const [nudgesEnabled, setNudgesEnabled] = useState(true);
  const [nudgeFrequency, setNudgeFrequency] = useState("daily");
  const [savingsNudges, setSavingsNudges] = useState(true);
  const [spendingNudges, setSpendingNudges] = useState(true);
  const [goalNudges, setGoalNudges] = useState(true);

  // Privacy Preferences
  const [dataSharing, setDataSharing] = useState(false);
  const [analyticsTracking, setAnalyticsTracking] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  // Display Preferences
  const [currency, setCurrency] = useState("USD");
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY");
  const [compactView, setCompactView] = useState(false);

  // Fetch user data to hydrate preferences
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  // Update state when user data loads
  useEffect(() => {
    if (user?.nudgePreferences) {
      const prefs = user.nudgePreferences;
      setNudgesEnabled(prefs.enabled ?? true);
      setNudgeFrequency(prefs.frequency ?? "daily");
      if (prefs.types) {
        setSavingsNudges(prefs.types.savings ?? true);
        setSpendingNudges(prefs.types.spending ?? true);
        setGoalNudges(prefs.types.goals ?? true);
      }
    }
  }, [user]);

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/user/export", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        throw new Error("Failed to export data");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `saverflow-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "Data exported!",
        description: "Your data has been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/user/account", {});
    },
    onSuccess: () => {
      toast({
        title: "Account deleted",
        description: "Your account has been permanently deleted.",
      });
      navigate("/");
    },
    onError: () => {
      toast({
        title: "Deletion failed",
        description: "Failed to delete account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateNudgePreferencesMutation = useMutation({
    mutationFn: async (nudgePreferences: any) => {
      return apiRequest("PATCH", "/api/user/profile", { nudgePreferences });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Nudge preferences saved!",
        description: "Your nudge settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save nudge preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSavePreferences = () => {
    toast({
      title: "Preferences saved!",
      description: "Your settings have been updated successfully.",
    });
  };

  const handleSaveNudgePreferences = () => {
    updateNudgePreferencesMutation.mutate({
      enabled: nudgesEnabled,
      frequency: nudgeFrequency,
      types: {
        savings: savingsNudges,
        spending: spendingNudges,
        goals: goalNudges,
      },
    });
  };

  const handleRestartTutorial = () => {
    setShowTutorial(true);
  };

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    toast({
      title: "Tutorial completed!",
      description: "You're all set. Explore SaverFlow at your own pace.",
    });
  };

  const handleSkipTutorial = () => {
    setShowTutorial(false);
  };

  // Show loading state while user data is being fetched
  if (isLoadingUser) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground mt-2">Manage your account preferences and settings</p>
          </div>
          <SettingsIcon className="w-8 h-8 text-primary" />
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64 mt-2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account preferences and settings</p>
        </div>
        <SettingsIcon className="w-8 h-8 text-primary" />
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Appearance
            </CardTitle>
            <CardDescription>
              Customize how SaverFlow looks and feels
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="theme-select">Theme Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Choose between light or dark mode
                  </p>
                </div>
                <Select
                  value={mode}
                  onValueChange={(value: "light" | "dark") => setMode(value as "light" | "dark")}
                >
                  <SelectTrigger className="w-[180px]" data-testid="select-theme">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="compact-view">Compact View</Label>
                  <p className="text-sm text-muted-foreground">
                    Display more information in less space
                  </p>
                </div>
                <Switch
                  id="compact-view"
                  checked={compactView}
                  onCheckedChange={setCompactView}
                  data-testid="switch-compact-view"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Control how and when we notify you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive updates via email
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                  data-testid="switch-email-notifications"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="push-notifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Get instant updates in your browser
                  </p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                  data-testid="switch-push-notifications"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="weekly-digest">Weekly Summary</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive a weekly financial summary
                  </p>
                </div>
                <Switch
                  id="weekly-digest"
                  checked={weeklyDigest}
                  onCheckedChange={setWeeklyDigest}
                  data-testid="switch-weekly-digest"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="saving-suggestions">Saving Suggestions</Label>
                  <p className="text-sm text-muted-foreground">
                    Get AI-powered tips to save money
                  </p>
                </div>
                <Switch
                  id="saving-suggestions"
                  checked={savingSuggestions}
                  onCheckedChange={setSavingSuggestions}
                  data-testid="switch-saving-suggestions"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="account-alerts">Account Alerts</Label>
                  <p className="text-sm text-muted-foreground">
                    Important notifications about your accounts
                  </p>
                </div>
                <Switch
                  id="account-alerts"
                  checked={accountAlerts}
                  onCheckedChange={setAccountAlerts}
                  data-testid="switch-account-alerts"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Nudge Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              AI Nudge Preferences
            </CardTitle>
            <CardDescription>
              Customize AI-powered financial nudges and reminders
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="nudges-enabled">Enable AI Nudges</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive AI-powered financial reminders and suggestions
                  </p>
                </div>
                <Switch
                  id="nudges-enabled"
                  checked={nudgesEnabled}
                  onCheckedChange={setNudgesEnabled}
                  data-testid="switch-nudges-enabled"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="nudge-frequency">Nudge Frequency</Label>
                  <p className="text-sm text-muted-foreground">
                    How often you want to receive nudges
                  </p>
                </div>
                <Select value={nudgeFrequency} onValueChange={setNudgeFrequency}>
                  <SelectTrigger className="w-[180px]" data-testid="select-nudge-frequency">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="savings-nudges">Savings Nudges</Label>
                  <p className="text-sm text-muted-foreground">
                    Get reminders to save money based on your patterns
                  </p>
                </div>
                <Switch
                  id="savings-nudges"
                  checked={savingsNudges}
                  onCheckedChange={setSavingsNudges}
                  disabled={!nudgesEnabled}
                  data-testid="switch-savings-nudges"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="spending-nudges">Spending Nudges</Label>
                  <p className="text-sm text-muted-foreground">
                    Alerts when spending patterns change or exceed thresholds
                  </p>
                </div>
                <Switch
                  id="spending-nudges"
                  checked={spendingNudges}
                  onCheckedChange={setSpendingNudges}
                  disabled={!nudgesEnabled}
                  data-testid="switch-spending-nudges"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="goal-nudges">Goal Progress Nudges</Label>
                  <p className="text-sm text-muted-foreground">
                    Updates and encouragement for your savings goals
                  </p>
                </div>
                <Switch
                  id="goal-nudges"
                  checked={goalNudges}
                  onCheckedChange={setGoalNudges}
                  disabled={!nudgesEnabled}
                  data-testid="switch-goal-nudges"
                />
              </div>
            </div>

            <Button
              onClick={handleSaveNudgePreferences}
              disabled={updateNudgePreferencesMutation.isPending}
              data-testid="button-save-nudge-preferences"
            >
              {updateNudgePreferencesMutation.isPending ? "Saving..." : "Save Nudge Preferences"}
            </Button>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacy & Data
            </CardTitle>
            <CardDescription>
              Control how your data is used and shared
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="data-sharing">Anonymous Data Sharing</Label>
                  <p className="text-sm text-muted-foreground">
                    Help improve SaverFlow with anonymous usage data
                  </p>
                </div>
                <Switch
                  id="data-sharing"
                  checked={dataSharing}
                  onCheckedChange={setDataSharing}
                  data-testid="switch-data-sharing"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="analytics-tracking">Analytics</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow analytics to improve user experience
                  </p>
                </div>
                <Switch
                  id="analytics-tracking"
                  checked={analyticsTracking}
                  onCheckedChange={setAnalyticsTracking}
                  data-testid="switch-analytics-tracking"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-emails">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive updates about new features and offers
                  </p>
                </div>
                <Switch
                  id="marketing-emails"
                  checked={marketingEmails}
                  onCheckedChange={setMarketingEmails}
                  data-testid="switch-marketing-emails"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Display Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Display Preferences
            </CardTitle>
            <CardDescription>
              Customize how data is displayed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="currency-select">Currency</Label>
                  <p className="text-sm text-muted-foreground">
                    Your preferred currency format
                  </p>
                </div>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-[180px]" data-testid="select-currency">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="JPY">JPY (¥)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="date-format-select">Date Format</Label>
                  <p className="text-sm text-muted-foreground">
                    How dates are displayed
                  </p>
                </div>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger className="w-[180px]" data-testid="select-date-format">
                    <SelectValue placeholder="Select format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={handleSavePreferences}
              data-testid="button-save-preferences"
            >
              Save Preferences
            </Button>
          </CardContent>
        </Card>

        {/* Data Export */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              Data Export
            </CardTitle>
            <CardDescription>
              Download all your SaverFlow data in JSON format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Export includes your profile, accounts, transactions, savings goals, and AI suggestions. This data is yours, and you can download it anytime.
            </p>
            <Button
              variant="outline"
              onClick={() => exportDataMutation.mutate()}
              disabled={exportDataMutation.isPending}
              data-testid="button-export-data"
            >
              <Download className="w-4 h-4 mr-2" />
              {exportDataMutation.isPending ? "Exporting..." : "Export My Data"}
            </Button>
          </CardContent>
        </Card>

        {/* Restart Tutorial */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="w-5 h-5" />
              Interactive Tutorial
            </CardTitle>
            <CardDescription>
              Take a guided tour of SaverFlow features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Need a refresher? Restart the interactive tutorial to learn about SaverFlow's features with step-by-step guidance and helpful tooltips.
            </p>
            <Button
              variant="outline"
              onClick={handleRestartTutorial}
              data-testid="button-restart-tutorial"
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              Restart Tutorial
            </Button>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="w-5 h-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>
              Permanently delete your account and all associated data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Once you delete your account, there is no going back. All your data will be permanently removed from our servers.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  data-testid="button-delete-account-trigger"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your account
                    and remove all your data from our servers, including:
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="text-sm space-y-1 my-4">
                  <p>• Your profile and login credentials</p>
                  <p>• All connected bank accounts</p>
                  <p>• Transaction history</p>
                  <p>• Savings goals and progress</p>
                  <p>• AI suggestions and insights</p>
                  <p>• Gamification progress and achievements</p>
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-delete">
                    Keep My Account
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteAccountMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-confirm-delete"
                  >
                    Delete Account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>

      {/* Interactive Tutorial */}
      {showTutorial && (
        <InteractiveTutorial
          onComplete={handleTutorialComplete}
          onSkip={handleSkipTutorial}
        />
      )}
    </div>
  );
}
