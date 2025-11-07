import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { OnboardingFlow } from "@/components/onboarding";

export default function Onboarding() {
  const renderCount = useRef(0);
  renderCount.current++;
  console.log(`[Onboarding RENDER #${renderCount.current}]`);
  
  const [, navigate] = useLocation();
  const redirectedRef = useRef(false);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // FIXED: Guard handles deep-links, but now uses unified cache key to prevent ping-pong
  // Both Home and Onboarding now share ['/api/auth/user'] cache, eliminating race conditions
  useEffect(() => {
    console.log(`[Onboarding EFFECT] userLoading=${userLoading}, hasUser=${!!user}, onboardingCompleted=${(user as any)?.onboardingCompleted}, redirected=${redirectedRef.current}`);
    
    if (redirectedRef.current) return;
    if (userLoading) return;
    
    if (!user) {
      console.log("[Onboarding] Not authenticated - redirecting to /");
      navigate("/");
      redirectedRef.current = true;
    } else if ((user as any).onboardingCompleted) {
      // FIXED: Check if we JUST completed (celebration showing) vs. stale visit
      // If celebrating, let the modal handle navigation to avoid interrupting UX
      const justCompleted = sessionStorage.getItem('onboarding_just_completed');
      
      if (justCompleted) {
        console.log("[Onboarding] Just completed - letting celebration modal handle navigation");
        sessionStorage.removeItem('onboarding_just_completed'); // Clear flag
        return; // Don't redirect - modal will handle it
      }
      
      console.log("[Onboarding] Already completed (stale visit) - redirecting to /dashboard");
      navigate("/dashboard");
      redirectedRef.current = true;
    }
  }, [user, userLoading]);

  // Show loading while checking auth or when redirecting
  if (userLoading || (user && (user as any).onboardingCompleted)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {(user && (user as any).onboardingCompleted) ? "Redirecting to dashboard..." : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleComplete = () => {
    navigate("/dashboard/profile");
  };

  const handleSkip = () => {
    navigate("/");
  };

  return <OnboardingFlow onComplete={handleComplete} onSkip={handleSkip} />;
}
