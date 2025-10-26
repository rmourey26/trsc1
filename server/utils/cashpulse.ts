import type { Account } from "@shared/schema";

export interface SyncResult {
  success: boolean;
  latencyMs: number;
  errorReason?: string;
  newBalance?: string;
}

export async function simulateAccountSync(account: Account): Promise<SyncResult> {
  const startTime = Date.now();
  
  try {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    
    // Simulate 95% success rate
    if (Math.random() > 0.05) {
      // Simulate small balance fluctuation
      const currentBalance = parseFloat(account.balance);
      const fluctuation = (Math.random() - 0.5) * 100; // -$50 to +$50
      const newBalance = (currentBalance + fluctuation).toFixed(2);
      
      const latencyMs = Date.now() - startTime;
      
      return {
        success: true,
        latencyMs,
        newBalance,
      };
    } else {
      // Simulate error
      const errors = [
        "Connection timeout",
        "Invalid credentials",
        "Bank maintenance",
        "Rate limit exceeded"
      ];
      
      return {
        success: false,
        latencyMs: Date.now() - startTime,
        errorReason: errors[Math.floor(Math.random() * errors.length)],
      };
    }
  } catch (error) {
    return {
      success: false,
      latencyMs: Date.now() - startTime,
      errorReason: "Unexpected error occurred",
    };
  }
}

export function getSyncHealthStatus(account: Account): {
  status: "healthy" | "warning" | "error";
  message: string;
} {
  if (account.syncStatus === "error") {
    return {
      status: "error",
      message: account.syncErrorReason || "Sync failed"
    };
  }
  
  if (!account.lastSyncedAt) {
    return {
      status: "warning",
      message: "Never synced"
    };
  }
  
  const hoursSinceSync = (Date.now() - new Date(account.lastSyncedAt).getTime()) / (1000 * 60 * 60);
  
  if (hoursSinceSync > 24) {
    return {
      status: "warning",
      message: "Last synced over 24 hours ago"
    };
  }
  
  if (account.syncLatencyMs && account.syncLatencyMs > 5000) {
    return {
      status: "warning",
      message: "Slow sync performance"
    };
  }
  
  return {
    status: "healthy",
    message: "All systems operational"
  };
}
