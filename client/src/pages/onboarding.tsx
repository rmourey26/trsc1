import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { OnboardingFlow } from "@/components/onboarding";

export default function Onboarding() {
  const [, navigate] = useLocation();

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Redirect to landing page if not authenticated
  useEffect(() => {
    if (!userLoading && !user) {
      navigate("/");
    }
  }, [user, userLoading, navigate]);

  // Redirect to dashboard if onboarding is already completed
  useEffect(() => {
    if (user && (user as any).onboardingCompleted) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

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
    navigate("/dashboard");
  };

  const handleSkip = () => {
    navigate("/dashboard");
  };

  return <OnboardingFlow onComplete={handleComplete} onSkip={handleSkip} />;
}
