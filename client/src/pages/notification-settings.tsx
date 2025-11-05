import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Bell, Clock, Mail, Smartphone, Volume2, VolumeX } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function NotificationSettings() {
  const { toast } = useToast();

  const { data: preferences, isLoading } = useQuery<any>({
    queryKey: ["/api/user/preferences"],
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates: any) => {
      return apiRequest("PATCH", "/api/user/preferences", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/preferences"] });
      toast({
        title: "Preferences updated",
        description: "Your notification settings have been saved.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to save notification settings.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const notificationPrefs = preferences?.notificationPreferences || {
    alerts: true,
    achievements: true,
    insights: true,
    system: true,
  };

  const quietHoursStart = preferences?.quietHoursStart ?? 22;
  const quietHoursEnd = preferences?.quietHoursEnd ?? 7;
  const notificationFrequency = preferences?.notificationFrequency || "immediate";
  const emailNotificationsEnabled = preferences?.emailNotificationsEnabled ?? false;
  const pushNotificationsEnabled = preferences?.pushNotificationsEnabled ?? true;

  const handleCategoryToggle = (category: string, enabled: boolean) => {
    const updated = {
      ...notificationPrefs,
      [category]: enabled,
    };
    updatePreferencesMutation.mutate({
      notificationPreferences: updated,
    });
  };

  const handleQuietHoursChange = (start: number, end: number) => {
    updatePreferencesMutation.mutate({
      quietHoursStart: start,
      quietHoursEnd: end,
    });
  };

  const handleFrequencyChange = (frequency: string) => {
    updatePreferencesMutation.mutate({
      notificationFrequency: frequency,
    });
  };

  const handleEmailToggle = (enabled: boolean) => {
    updatePreferencesMutation.mutate({
      emailNotificationsEnabled: enabled,
    });
  };

  const handlePushToggle = (enabled: boolean) => {
    updatePreferencesMutation.mutate({
      pushNotificationsEnabled: enabled,
    });

    // Request push permission if enabling
    if (enabled && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          toast({
            title: "Push notifications enabled",
            description: "You'll now receive push notifications when the app is closed.",
          });
        }
      });
    }
  };

  const formatHour = (hour: number) => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:00 ${period}`;
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight mb-2">Notification Settings</h1>
        <p className="text-muted-foreground">
          Customize when and how you receive notifications from SaverFlow
        </p>
      </div>

      <div className="space-y-6">
        {/* Notification Categories */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary" />
              <CardTitle>Notification Categories</CardTitle>
            </div>
            <CardDescription>
              Choose which types of notifications you want to receive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="alerts">🚨 Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Important warnings about your finances (shortages, unusual spending)
                </p>
              </div>
              <Switch
                id="alerts"
                checked={notificationPrefs.alerts}
                onCheckedChange={(checked) => handleCategoryToggle("alerts", checked)}
                data-testid="switch-alerts"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="achievements">🏆 Achievements</Label>
                <p className="text-sm text-muted-foreground">
                  Celebrate your savings milestones and accomplishments
                </p>
              </div>
              <Switch
                id="achievements"
                checked={notificationPrefs.achievements}
                onCheckedChange={(checked) => handleCategoryToggle("achievements", checked)}
                data-testid="switch-achievements"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="insights">💡 Insights</Label>
                <p className="text-sm text-muted-foreground">
                  Smart tips and personalized recommendations
                </p>
              </div>
              <Switch
                id="insights"
                checked={notificationPrefs.insights}
                onCheckedChange={(checked) => handleCategoryToggle("insights", checked)}
                data-testid="switch-insights"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="system">⚙️ System</Label>
                <p className="text-sm text-muted-foreground">
                  Updates about your account and app features
                </p>
              </div>
              <Switch
                id="system"
                checked={notificationPrefs.system}
                onCheckedChange={(checked) => handleCategoryToggle("system", checked)}
                data-testid="switch-system"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quiet Hours */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              <CardTitle>Quiet Hours</CardTitle>
            </div>
            <CardDescription>
              Set hours when you don't want to be disturbed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Start Time</Label>
                <span className="text-sm font-medium">{formatHour(quietHoursStart)}</span>
              </div>
              <Slider
                value={[quietHoursStart]}
                onValueChange={([value]) => handleQuietHoursChange(value, quietHoursEnd)}
                min={0}
                max={23}
                step={1}
                data-testid="slider-quiet-start"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>End Time</Label>
                <span className="text-sm font-medium">{formatHour(quietHoursEnd)}</span>
              </div>
              <Slider
                value={[quietHoursEnd]}
                onValueChange={([value]) => handleQuietHoursChange(quietHoursStart, value)}
                min={0}
                max={23}
                step={1}
                data-testid="slider-quiet-end"
              />
            </div>

            <p className="text-sm text-muted-foreground">
              During quiet hours ({formatHour(quietHoursStart)} - {formatHour(quietHoursEnd)}), 
              we'll batch non-urgent notifications and deliver them when quiet hours end.
            </p>
          </CardContent>
        </Card>

        {/* Notification Frequency */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-primary" />
              <CardTitle>Notification Frequency</CardTitle>
            </div>
            <CardDescription>
              How often you want to receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="frequency">Delivery Method</Label>
                <Select
                  value={notificationFrequency}
                  onValueChange={handleFrequencyChange}
                >
                  <SelectTrigger className="w-48" id="frequency" data-testid="select-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="daily_digest">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <p className="text-sm text-muted-foreground">
                {notificationFrequency === "immediate" && 
                  "Get notified right away when something important happens"}
                {notificationFrequency === "daily_digest" && 
                  "Receive a summary of your notifications once per day"}
                {notificationFrequency === "weekly" && 
                  "Get a weekly roundup of your financial activity"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Channels */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-primary" />
              <CardTitle>Notification Channels</CardTitle>
            </div>
            <CardDescription>
              Choose how you want to receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-2">
                <Bell className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label htmlFor="push">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications even when the app is closed
                  </p>
                </div>
              </div>
              <Switch
                id="push"
                checked={pushNotificationsEnabled}
                onCheckedChange={handlePushToggle}
                data-testid="switch-push"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label htmlFor="email">Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Get important updates sent to your email
                  </p>
                </div>
              </div>
              <Switch
                id="email"
                checked={emailNotificationsEnabled}
                onCheckedChange={handleEmailToggle}
                data-testid="switch-email"
              />
            </div>

            {"Notification" in window && Notification.permission !== "granted" && pushNotificationsEnabled && (
              <div className="bg-muted p-4 rounded-md">
                <p className="text-sm">
                  <strong>Note:</strong> Push notifications are currently blocked in your browser. 
                  Please allow notifications in your browser settings to receive push notifications.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => Notification.requestPermission()}
                  data-testid="button-request-permission"
                >
                  Request Permission
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Test Notification */}
        <Card>
          <CardHeader>
            <CardTitle>Test Notifications</CardTitle>
            <CardDescription>
              Send a test notification to see how it looks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={() => {
                if ("Notification" in window && Notification.permission === "granted") {
                  new Notification("SaverFlow Test", {
                    body: "This is a test notification from SaverFlow!",
                    icon: "/pwa-192x192.png",
                    badge: "/pwa-192x192.png",
                  });
                  toast({
                    title: "Test notification sent!",
                    description: "Check your browser notifications.",
                  });
                } else {
                  toast({
                    title: "In-app test notification",
                    description: "This is what a notification looks like!",
                  });
                }
              }}
              data-testid="button-test-notification"
            >
              <Bell className="w-4 h-4 mr-2" />
              Send Test Notification
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
