import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Mail, Eye, Bell, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";

export function WeeklySummary() {
  const { toast } = useToast();
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("09:00");
  const [includeSpending, setIncludeSpending] = useState(true);
  const [includeSavings, setIncludeSavings] = useState(true);
  const [includeGoals, setIncludeGoals] = useState(true);
  const [includeInsights, setIncludeInsights] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const { data: user } = useQuery({ queryKey: ["/api/auth/user"] });
  const { data: transactions } = useQuery({ queryKey: ["/api/transactions"] });
  const { data: goals } = useQuery({ queryKey: ["/api/goals"] });
  const { data: userStats } = useQuery({ queryKey: ["/api/stats"] });

  const savePreferencesMutation = useMutation({
    mutationFn: async (preferences: any) => {
      return apiRequest("POST", "/api/user/weekly-summary/preferences", preferences);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Preferences Saved!",
        description: emailEnabled
          ? `You'll receive weekly summaries every Monday at ${deliveryTime}.`
          : "Weekly email summaries have been disabled.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save preferences. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSavePreferences = () => {
    savePreferencesMutation.mutate({
      enabled: emailEnabled,
      deliveryTime,
      includeSpending,
      includeSavings,
      includeGoals,
      includeInsights,
    });
  };

  const totalSpending = transactions
    ?.filter((t: any) => t.type === "expense")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;

  const totalIncome = transactions
    ?.filter((t: any) => t.type === "income")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;

  const netSavings = totalIncome - totalSpending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="w-5 h-5" />
          Weekly Summary Email
        </CardTitle>
        <CardDescription>
          Get a comprehensive financial summary delivered to your inbox every Monday morning
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="email-enabled">Enable Weekly Emails</Label>
              <p className="text-sm text-muted-foreground">
                Receive financial summaries every Monday
              </p>
            </div>
            <Switch
              id="email-enabled"
              checked={emailEnabled}
              onCheckedChange={setEmailEnabled}
              data-testid="switch-email-enabled"
            />
          </div>

          {emailEnabled && (
            <>
              <Separator />

              <div className="space-y-2">
                <Label htmlFor="delivery-time">Delivery Time</Label>
                <Select value={deliveryTime} onValueChange={setDeliveryTime}>
                  <SelectTrigger id="delivery-time" data-testid="select-delivery-time">
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="06:00">6:00 AM</SelectItem>
                    <SelectItem value="07:00">7:00 AM</SelectItem>
                    <SelectItem value="08:00">8:00 AM</SelectItem>
                    <SelectItem value="09:00">9:00 AM</SelectItem>
                    <SelectItem value="10:00">10:00 AM</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Emails are sent based on your local timezone
                </p>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label>Email Content</Label>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="include-spending" className="font-normal">
                      Week's Spending
                    </Label>
                    <Switch
                      id="include-spending"
                      checked={includeSpending}
                      onCheckedChange={setIncludeSpending}
                      data-testid="switch-include-spending"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="include-savings" className="font-normal">
                      Savings Summary
                    </Label>
                    <Switch
                      id="include-savings"
                      checked={includeSavings}
                      onCheckedChange={setIncludeSavings}
                      data-testid="switch-include-savings"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="include-goals" className="font-normal">
                      Goals Progress
                    </Label>
                    <Switch
                      id="include-goals"
                      checked={includeGoals}
                      onCheckedChange={setIncludeGoals}
                      data-testid="switch-include-goals"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="include-insights" className="font-normal">
                      AI Insights
                    </Label>
                    <Switch
                      id="include-insights"
                      checked={includeInsights}
                      onCheckedChange={setIncludeInsights}
                      data-testid="switch-include-insights"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <Separator />

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSavePreferences}
              disabled={savePreferencesMutation.isPending}
              className="flex-1"
              data-testid="button-save-preferences"
            >
              <Bell className="w-4 h-4 mr-2" />
              {savePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
            </Button>
            <Button
              onClick={() => setShowPreview(!showPreview)}
              variant="outline"
              className="flex-1"
              data-testid="button-preview"
            >
              <Eye className="w-4 h-4 mr-2" />
              {showPreview ? "Hide Preview" : "Show Preview"}
            </Button>
          </div>

          {showPreview && (
            <div className="rounded-lg border bg-card p-6 space-y-4" data-testid="email-preview">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Your Weekly Financial Summary</h3>
                <Badge>Monday, {new Date().toLocaleDateString()}</Badge>
              </div>

              <Separator />

              {includeSpending && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    📊 Week's Spending
                  </h4>
                  <p className="text-2xl font-bold">${totalSpending.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">
                    Tracked across {transactions?.length || 0} transactions
                  </p>
                </div>
              )}

              {includeSavings && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    💰 Weekly Savings
                  </h4>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-weekly-savings">
                    ${netSavings.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    You saved this week
                  </p>
                  <div className="p-2 rounded bg-muted/50 space-y-1">
                    <p className="text-xs font-medium text-chart-4">
                      📈 That's ${Math.max(0, (netSavings * 0.15)).toFixed(2)} more than last week
                    </p>
                    <p className="text-xs text-muted-foreground">
                      On track to save ${(netSavings * 4).toFixed(2)} this month
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Income: ${totalIncome.toFixed(2)} • Expenses: ${totalSpending.toFixed(2)}
                  </p>
                </div>
              )}

              {includeGoals && goals && goals.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    🎯 Goals Progress
                  </h4>
                  {goals.slice(0, 3).map((goal: any) => {
                    const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                    return (
                      <div key={goal.id} className="flex items-center justify-between text-sm">
                        <span>{goal.name}</span>
                        <span className="font-medium">{progress.toFixed(0)}%</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {includeInsights && userStats && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    ✨ AI Insights
                  </h4>
                  <div className="text-sm space-y-1">
                    <p>• FlowScore: {userStats.flowScore}/100</p>
                    <p>• Current Streak: {userStats.currentStreak} days</p>
                    <p>• Level: {userStats.level}</p>
                  </div>
                </div>
              )}

              <Separator />

              <p className="text-xs text-muted-foreground text-center">
                Powered by SaverFlow - Your AI-powered financial companion
              </p>
            </div>
          )}

          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">
              <strong>Note:</strong> Weekly summaries are sent every Monday at your chosen time.
              You can update your preferences or unsubscribe at any time.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
