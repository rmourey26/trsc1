// Reference: blueprint:javascript_log_in_with_replit
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { useEffect, useRef } from "react";

export function useAuth() {
  const renderCount = useRef(0);
  renderCount.current++;
  
  // FIXED: Always use /api/auth/user for consistent cache keys across dev/prod
  // Backend handles dev mode bypass via x-dev-mode header automatically
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  // Debug logging to identify stale cache issues
  useEffect(() => {
    console.log(`[useAuth RENDER #${renderCount.current}] State: hasUser=${!!user}, userEmail=${(user as any)?.email || 'N/A'}, isLoading=${isLoading}, hasError=${!!error}`);
  }, [user, isLoading, error]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
