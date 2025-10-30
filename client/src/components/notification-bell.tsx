import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

interface Nudge {
  id: string;
  nudgeType: string;
  title: string;
  message: string;
  priority: string;
  status: string;
  sendAt: string;
  sentAt?: string;
  createdAt: string;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);

  // Fetch pending and sent nudges
  const { data: nudges = [] } = useQuery<Nudge[]>({
    queryKey: ["/api/nudges"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Filter to show only sent/pending nudges (not dismissed or acted)
  const activeNudges = nudges.filter(
    (n) => n.status === "sent" || n.status === "pending"
  );

  const unreadCount = activeNudges.filter((n) => n.status === "sent").length;

  // Dismiss nudge
  const dismissMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/nudges/${id}/status`, { status: "dismissed" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/nudges"] });
    },
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700";
      case "high":
        return "bg-orange-100 dark:bg-orange-900/30 border-orange-300 dark:border-orange-700";
      case "medium":
        return "bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700";
      default:
        return "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700";
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-500 text-white";
      case "high":
        return "bg-orange-500 text-white";
      case "medium":
        return "bg-blue-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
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
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end" data-testid="popover-notifications">
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Badge variant="secondary" data-testid="text-unread-count">
              {unreadCount} new
            </Badge>
          )}
        </div>
        <ScrollArea className="h-96">
          {activeNudges.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground" data-testid="text-no-notifications">
              <Bell className="mx-auto h-12 w-12 opacity-20 mb-2" />
              <p>No new notifications</p>
            </div>
          ) : (
            <div className="divide-y">
              {activeNudges.map((nudge) => (
                <div
                  key={nudge.id}
                  className={`p-4 border-l-4 ${getPriorityColor(nudge.priority)}`}
                  data-testid={`notification-${nudge.id}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-medium text-sm">{nudge.title}</h4>
                    <Badge
                      className={`${getPriorityBadgeColor(nudge.priority)} text-xs no-default-hover-elevate no-default-active-elevate`}
                    >
                      {nudge.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {nudge.message}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {nudge.sentAt
                        ? formatDistanceToNow(new Date(nudge.sentAt), {
                            addSuffix: true,
                          })
                        : "Pending"}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => dismissMutation.mutate(nudge.id)}
                      disabled={dismissMutation.isPending}
                      data-testid={`button-dismiss-${nudge.id}`}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
