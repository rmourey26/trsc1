// Reference: blueprint:javascript_log_in_with_replit
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { useEffect } from "react";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // Debug logging to identify stale cache issues
  useEffect(() => {
    console.log(`[useAuth] State: hasUser=${!!user}, userEmail=${(user as any)?.email || 'N/A'}, isLoading=${isLoading}, hasError=${!!error}`);
  }, [user, isLoading, error]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
  };
}
