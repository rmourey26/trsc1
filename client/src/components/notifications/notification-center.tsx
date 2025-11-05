import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Bell, Check, CheckCheck, X, Clock, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

export interface Notification {
  id: string;
  userId: string;
  category: "alert" | "achievement" | "insight" | "system";
  title: string;
  message: string;
  priority: "urgent" | "high" | "normal" | "low";
  isRead: boolean;
  actionUrl?: string | null;
  actionLabel?: string | null;
  metadata?: any;
  snoozedUntil?: string | null;
  dismissedAt?: string | null;
  createdAt: string;
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [clearAllDialog, setClearAllDialog] = useState(false);
  const { toast } = useToast();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const { data: userPreferences } = useQuery<any>({
    queryKey: ["/api/user/preferences"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/notifications/${id}/read`, { isRead: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAsUnreadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/notifications/${id}/read`, { isRead: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const snoozeMutation = useMutation({
    mutationFn: async ({ id, hours }: { id: string; hours: number }) => {
      const snoozeUntil = new Date();
      snoozeUntil.setHours(snoozeUntil.getHours() + hours);
      return apiRequest("PATCH", `/api/notifications/${id}/snooze`, {
        snoozedUntil: snoozeUntil.toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "Notification snoozed",
        description: "We'll remind you later.",
      });
    },
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/notifications/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/notifications/mark-all-read", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "All notifications marked as read",
      });
    },
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/notifications/clear-all", {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      setClearAllDialog(false);
      toast({
        title: "All notifications cleared",
      });
    },
  });

  const activeNotifications = notifications.filter(n => !n.dismissedAt && (!n.snoozedUntil || new Date(n.snoozedUntil) <= new Date()));
  const unreadCount = activeNotifications.filter(n => !n.isRead).length;

  const filteredNotifications = activeTab === "all"
    ? activeNotifications
    : activeNotifications.filter(n => n.category === activeTab);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "alert": return "🚨";
      case "achievement": return "🏆";
      case "insight": return "💡";
      case "system": return "⚙️";
      default: return "📬";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "text-red-600 dark:text-red-400";
      case "high": return "text-orange-600 dark:text-orange-400";
      case "normal": return "text-blue-600 dark:text-blue-400";
      case "low": return "text-gray-600 dark:text-gray-400";
      default: return "";
    }
  };

  // Check quiet hours
  const isQuietHours = () => {
    if (!userPreferences?.quietHoursStart || !userPreferences?.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentHour = now.getHours();
    const quietStart = userPreferences.quietHoursStart;
    const quietEnd = userPreferences.quietHoursEnd;

    if (quietStart > quietEnd) {
      // Quiet hours span midnight
      return currentHour >= quietStart || currentHour < quietEnd;
    } else {
      return currentHour >= quietStart && currentHour < quietEnd;
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            data-testid="button-notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <Badge
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                variant="destructive"
                data-testid="badge-notification-count"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-96 p-0" align="end" data-testid="popover-notifications">
          <div className="flex items-center justify-between border-b p-4">
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markAllAsReadMutation.mutate()}
                  disabled={markAllAsReadMutation.isPending}
                  data-testid="button-mark-all-read"
                >
                  <CheckCheck className="w-4 h-4 mr-2" />
                  Mark all read
                </Button>
              )}
              {activeNotifications.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setClearAllDialog(true)}
                  data-testid="button-clear-all"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {isQuietHours() && (
            <div className="bg-muted p-3 border-b flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Quiet hours active</span>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full grid grid-cols-5 rounded-none border-b">
              <TabsTrigger value="all" className="text-xs" data-testid="tab-all">All</TabsTrigger>
              <TabsTrigger value="alert" className="text-xs" data-testid="tab-alerts">Alerts</TabsTrigger>
              <TabsTrigger value="achievement" className="text-xs" data-testid="tab-achievements">Wins</TabsTrigger>
              <TabsTrigger value="insight" className="text-xs" data-testid="tab-insights">Insights</TabsTrigger>
              <TabsTrigger value="system" className="text-xs" data-testid="tab-system">System</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-96">
              <TabsContent value={activeTab} className="m-0">
                {filteredNotifications.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground" data-testid="text-no-notifications">
                    <Bell className="mx-auto h-12 w-12 opacity-20 mb-2" />
                    <p>No notifications</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {filteredNotifications.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onMarkRead={() => markAsReadMutation.mutate(notification.id)}
                        onMarkUnread={() => markAsUnreadMutation.mutate(notification.id)}
                        onSnooze={(hours) => snoozeMutation.mutate({ id: notification.id, hours })}
                        onDismiss={() => dismissMutation.mutate(notification.id)}
                        getPriorityColor={getPriorityColor}
                        getCategoryIcon={getCategoryIcon}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <div className="border-t p-3">
            <Link href="/notification-settings">
              <Button variant="ghost" size="sm" className="w-full" onClick={() => setOpen(false)} data-testid="button-notification-settings">
                Notification Settings
              </Button>
            </Link>
          </div>
        </PopoverContent>
      </Popover>

      <AlertDialog open={clearAllDialog} onOpenChange={setClearAllDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all notifications?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all your notifications. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => clearAllMutation.mutate()}
              disabled={clearAllMutation.isPending}
            >
              Clear All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: () => void;
  onMarkUnread: () => void;
  onSnooze: (hours: number) => void;
  onDismiss: () => void;
  getPriorityColor: (priority: string) => string;
  getCategoryIcon: (category: string) => string;
}

function NotificationItem({
  notification,
  onMarkRead,
  onMarkUnread,
  onSnooze,
  onDismiss,
  getPriorityColor,
  getCategoryIcon,
}: NotificationItemProps) {
  return (
    <div
      className={`p-4 ${!notification.isRead ? "bg-muted/50" : ""}`}
      data-testid={`notification-${notification.id}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-start gap-2 flex-1">
          <span className="text-lg">{getCategoryIcon(notification.category)}</span>
          <div className="flex-1">
            <h4 className={`font-medium text-sm ${getPriorityColor(notification.priority)}`}>
              {notification.title}
            </h4>
            <p className="text-sm text-muted-foreground mt-1">
              {notification.message}
            </p>
            <span className="text-xs text-muted-foreground mt-2 block">
              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>
        {!notification.isRead && (
          <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />
        )}
      </div>

      {notification.actionUrl && notification.actionLabel && (
        <Link href={notification.actionUrl}>
          <Button variant="outline" size="sm" className="w-full mt-2" data-testid={`button-action-${notification.id}`}>
            <ExternalLink className="w-3 h-3 mr-2" />
            {notification.actionLabel}
          </Button>
        </Link>
      )}

      <div className="flex items-center gap-1 mt-3">
        {!notification.isRead ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onMarkRead}
            data-testid={`button-mark-read-${notification.id}`}
          >
            <Check className="w-3 h-3 mr-1" />
            Mark read
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onMarkUnread}
            data-testid={`button-mark-unread-${notification.id}`}
          >
            <Bell className="w-3 h-3 mr-1" />
            Unread
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onSnooze(1)}
          data-testid={`button-snooze-${notification.id}`}
        >
          <Clock className="w-3 h-3 mr-1" />
          Snooze 1h
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          data-testid={`button-dismiss-${notification.id}`}
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}
