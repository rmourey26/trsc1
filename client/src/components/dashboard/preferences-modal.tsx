import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Layout, Bell, DollarSign, BarChart3 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface DashboardPreferences {
  defaultView: "overview" | "transactions" | "savings" | "insights";
  widgetDensity: "compact" | "comfortable" | "spacious";
  chartType: "line" | "bar" | "area";
  currencyFormat: "USD" | "EUR" | "GBP" | "JPY";
  notifications: {
    dailyCheckin: boolean;
    goalProgress: boolean;
    budgetAlerts: boolean;
    aiSuggestions: boolean;
  };
}

const defaultPreferences: DashboardPreferences = {
  defaultView: "overview",
  widgetDensity: "comfortable",
  chartType: "line",
  currencyFormat: "USD",
  notifications: {
    dailyCheckin: true,
    goalProgress: true,
    budgetAlerts: true,
    aiSuggestions: true,
  },
};

interface PreferencesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PreferencesModal({ open, onOpenChange }: PreferencesModalProps) {
  const { toast } = useToast();
  const [preferences, setPreferences] = useState<DashboardPreferences>(() => {
    const saved = localStorage.getItem("dashboard-preferences");
    return saved ? JSON.parse(saved) : defaultPreferences;
  });

  const handleSave = () => {
    localStorage.setItem("dashboard-preferences", JSON.stringify(preferences));
    toast({
      title: "Preferences saved!",
      description: "Your dashboard preferences have been updated.",
    });
    onOpenChange(false);
  };

  const handleReset = () => {
    setPreferences(defaultPreferences);
    localStorage.setItem("dashboard-preferences", JSON.stringify(defaultPreferences));
    toast({
      title: "Preferences reset",
      description: "Dashboard preferences have been reset to defaults.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-preferences">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Dashboard Preferences
          </DialogTitle>
          <DialogDescription>
            Customize your dashboard experience
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general" data-testid="tab-general">
              <Layout className="w-4 h-4 mr-2" />
              General
            </TabsTrigger>
            <TabsTrigger value="display" data-testid="tab-display">
              <BarChart3 className="w-4 h-4 mr-2" />
              Display
            </TabsTrigger>
            <TabsTrigger value="notifications" data-testid="tab-notifications">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="currency" data-testid="tab-currency">
              <DollarSign className="w-4 h-4 mr-2" />
              Currency
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 mt-6">
            <div className="space-y-3">
              <Label>Default View</Label>
              <RadioGroup
                value={preferences.defaultView}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, defaultView: value as any })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="overview" id="overview" data-testid="radio-view-overview" />
                  <Label htmlFor="overview" className="font-normal cursor-pointer">
                    Overview - Complete dashboard view
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="transactions" id="transactions" data-testid="radio-view-transactions" />
                  <Label htmlFor="transactions" className="font-normal cursor-pointer">
                    Transactions - Recent activity first
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="savings" id="savings" data-testid="radio-view-savings" />
                  <Label htmlFor="savings" className="font-normal cursor-pointer">
                    Savings - Goals and progress
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="insights" id="insights" data-testid="radio-view-insights" />
                  <Label htmlFor="insights" className="font-normal cursor-pointer">
                    Insights - AI suggestions
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>Widget Density</Label>
              <RadioGroup
                value={preferences.widgetDensity}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, widgetDensity: value as any })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="compact" id="compact" data-testid="radio-density-compact" />
                  <Label htmlFor="compact" className="font-normal cursor-pointer">
                    Compact - More widgets, less spacing
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="comfortable" id="comfortable" data-testid="radio-density-comfortable" />
                  <Label htmlFor="comfortable" className="font-normal cursor-pointer">
                    Comfortable - Balanced spacing
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="spacious" id="spacious" data-testid="radio-density-spacious" />
                  <Label htmlFor="spacious" className="font-normal cursor-pointer">
                    Spacious - Maximum breathing room
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </TabsContent>

          <TabsContent value="display" className="space-y-6 mt-6">
            <div className="space-y-3">
              <Label htmlFor="chart-type">Default Chart Type</Label>
              <Select
                value={preferences.chartType}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, chartType: value as any })
                }
              >
                <SelectTrigger id="chart-type" data-testid="select-chart-type">
                  <SelectValue placeholder="Select chart type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="line">Line Chart</SelectItem>
                  <SelectItem value="bar">Bar Chart</SelectItem>
                  <SelectItem value="area">Area Chart</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose your preferred chart visualization style
              </p>
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notif-checkin">Daily Check-in Reminders</Label>
                  <p className="text-xs text-muted-foreground">
                    Get reminded to check in daily
                  </p>
                </div>
                <Switch
                  id="notif-checkin"
                  checked={preferences.notifications.dailyCheckin}
                  onCheckedChange={(checked) =>
                    setPreferences({
                      ...preferences,
                      notifications: { ...preferences.notifications, dailyCheckin: checked },
                    })
                  }
                  data-testid="switch-notif-checkin"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notif-goals">Goal Progress Updates</Label>
                  <p className="text-xs text-muted-foreground">
                    Notifications when you reach milestones
                  </p>
                </div>
                <Switch
                  id="notif-goals"
                  checked={preferences.notifications.goalProgress}
                  onCheckedChange={(checked) =>
                    setPreferences({
                      ...preferences,
                      notifications: { ...preferences.notifications, goalProgress: checked },
                    })
                  }
                  data-testid="switch-notif-goals"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notif-budget">Budget Alerts</Label>
                  <p className="text-xs text-muted-foreground">
                    Alerts when approaching spending limits
                  </p>
                </div>
                <Switch
                  id="notif-budget"
                  checked={preferences.notifications.budgetAlerts}
                  onCheckedChange={(checked) =>
                    setPreferences({
                      ...preferences,
                      notifications: { ...preferences.notifications, budgetAlerts: checked },
                    })
                  }
                  data-testid="switch-notif-budget"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notif-ai">AI Suggestions</Label>
                  <p className="text-xs text-muted-foreground">
                    Smart savings recommendations
                  </p>
                </div>
                <Switch
                  id="notif-ai"
                  checked={preferences.notifications.aiSuggestions}
                  onCheckedChange={(checked) =>
                    setPreferences({
                      ...preferences,
                      notifications: { ...preferences.notifications, aiSuggestions: checked },
                    })
                  }
                  data-testid="switch-notif-ai"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="currency" className="space-y-6 mt-6">
            <div className="space-y-3">
              <Label htmlFor="currency-format">Currency Format</Label>
              <Select
                value={preferences.currencyFormat}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, currencyFormat: value as any })
                }
              >
                <SelectTrigger id="currency-format" data-testid="select-currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar ($)</SelectItem>
                  <SelectItem value="EUR">EUR - Euro (€)</SelectItem>
                  <SelectItem value="GBP">GBP - British Pound (£)</SelectItem>
                  <SelectItem value="JPY">JPY - Japanese Yen (¥)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Display format for all monetary values
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-preferences">
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} data-testid="button-save-preferences">
            Save Preferences
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function useDashboardPreferences(): DashboardPreferences {
  const [preferences, setPreferences] = useState<DashboardPreferences>(() => {
    const saved = localStorage.getItem("dashboard-preferences");
    return saved ? JSON.parse(saved) : defaultPreferences;
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem("dashboard-preferences");
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return preferences;
}
