import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { RefreshCw, Check, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Account {
  id: string;
  syncStatus?: "synced" | "syncing" | "error" | "never";
  lastSyncedAt?: string;
  syncLatencyMs?: number;
  syncErrorReason?: string;
}

interface CashPulseSyncProps {
  account: Account;
}

export default function CashPulseSync({ account }: CashPulseSyncProps) {
  const { toast } = useToast();

  const syncMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/accounts/${account.id}/sync`, {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      if (data.success) {
        toast({
          title: "Account synced",
          description: `Updated in ${data.latency || data.latencyMs}ms`,
        });
      } else {
        toast({
          title: "Sync failed",
          description: data.error || "Unable to sync account",
          variant: "destructive",
        });
      }
    },
  });

  const getSyncBadge = () => {
    const status = account.syncStatus || "never";
    
    switch (status) {
      case "synced":
        return (
          <Badge variant="outline" className="border-chart-4/30 text-chart-4">
            <Check className="w-3 h-3 mr-1" />
            Synced
          </Badge>
        );
      case "syncing":
        return (
          <Badge variant="outline">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Syncing...
          </Badge>
        );
      case "error":
        return (
          <Badge variant="outline" className="border-destructive/30 text-destructive">
            <AlertCircle className="w-3 h-3 mr-1" />
            Error
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            Never synced
          </Badge>
        );
    }
  };

  const getLastSyncText = () => {
    if (!account.lastSyncedAt) return null;
    
    const date = new Date(account.lastSyncedAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div className="flex items-center gap-2">
      {getSyncBadge()}
      {getLastSyncText() && (
        <span className="text-xs text-muted-foreground">{getLastSyncText()}</span>
      )}
      <Button
        size="sm"
        variant="ghost"
        onClick={() => syncMutation.mutate()}
        disabled={syncMutation.isPending || account.syncStatus === "syncing"}
        data-testid={`button-sync-${account.id}`}
      >
        <RefreshCw className={`w-3 h-3 ${syncMutation.isPending ? "animate-spin" : ""}`} />
      </Button>
    </div>
  );
}
