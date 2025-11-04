import { WifiOff, Wifi } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-pwa";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function OfflineIndicator() {
  const online = useOnlineStatus();

  if (online) {
    return null;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge 
          variant="secondary" 
          className="gap-1.5 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"
          data-testid="badge-offline"
        >
          <WifiOff className="h-3 w-3" />
          Offline
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-sm">You're offline. Some features may be limited.</p>
        <p className="text-xs text-muted-foreground mt-1">Banking sync is unavailable</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function OnlineStatusIcon() {
  const online = useOnlineStatus();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5" data-testid="status-online">
          {online ? (
            <Wifi className="h-4 w-4 text-green-600 dark:text-green-400" />
          ) : (
            <WifiOff className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-sm">{online ? 'Online' : 'Offline'}</p>
      </TooltipContent>
    </Tooltip>
  );
}
