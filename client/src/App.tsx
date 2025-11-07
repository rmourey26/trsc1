// Reference: blueprint:javascript_log_in_with_replit
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
import { AccessibilityProvider } from "@/contexts/accessibility-context";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notification-bell";
import { Logo } from "@/components/logo";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { PWAInstallPrompt } from "@/components/pwa-install-prompt";
import { PWAUpdateNotification } from "@/components/pwa-update-notification";
import { OfflineIndicator } from "@/components/offline-indicator";
import { PlatformIndicator } from "@/components/platform-indicator";
import { useIsInstalled } from "@/hooks/use-platform";
import { CookieConsent } from "@/components/cookie-consent";
import { CommandPalette } from "@/components/search";
import { SkipLink } from "@/components/accessibility/skip-link";
import { KeyboardShortcutsDialog } from "@/components/accessibility/keyboard-shortcuts-dialog";
import { HighContrastToggle } from "@/components/accessibility/high-contrast-toggle";
import { TextSizeControls } from "@/components/accessibility/text-size-controls";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Onboarding from "@/pages/onboarding";
import Dashboard from "@/pages/dashboard";
import Forecast from "@/pages/forecast";
import Accounts from "@/pages/accounts";
import SavingsGoals from "@/pages/savings-goals";
import Suggestions from "@/pages/goals";
import Connections from "@/pages/connections";
import Settings from "@/pages/settings";
import Profile from "@/pages/profile";
import Billing from "@/pages/billing";
import Scenarios from "@/pages/scenarios";
import About from "@/pages/about";
import HowItWorks from "@/pages/how-it-works";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import Contact from "@/pages/contact";
import Pricing from "@/pages/pricing";
import Security from "@/pages/security";
import Blog from "@/pages/blog";
import Careers from "@/pages/careers";
import Press from "@/pages/press";
import Insights from "@/pages/insights";
import SpendingHabits from "@/pages/spending-habits";
import SavingsChallenges from "@/pages/savings-challenges";
import Cookies from "@/pages/cookies";
import Compliance from "@/pages/compliance";
import DataProtection from "@/pages/data-protection";
import Team from "@/pages/team";
import ExportShare from "@/pages/export-share";
import AccessibilitySettings from "@/pages/accessibility-settings";
import { useEffect, useRef, useState } from "react";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const renderCount = useRef(0);
  renderCount.current++;
  console.log(`[DashboardLayout RENDER #${renderCount.current}]`);
  
  const { user, isLoading, isAuthenticated } = useAuth();
  const [location, navigate] = useLocation();
  const redirectedRef = useRef(false);

  useEffect(() => {
    console.log(`[DashboardLayout EFFECT] isLoading=${isLoading}, isAuthenticated=${isAuthenticated}, redirected=${redirectedRef.current}`);
    
    if (redirectedRef.current) return;
    
    if (!isLoading && !isAuthenticated) {
      console.log("[DashboardLayout] Not authenticated - redirecting to /");
      navigate("/");
      redirectedRef.current = true;
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <SkipLink />
      <div className="flex h-screen w-full overflow-x-hidden">
        {/* Desktop Sidebar - hidden on mobile */}
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Simplified Header */}
          <header 
            className="flex items-center justify-between p-4 h-16 bg-slate-950 border-b border-slate-800 sticky top-0 z-30"
            role="banner"
            aria-label="Main navigation"
          >
            <div className="flex items-center gap-3">
              {/* Desktop: Show sidebar trigger */}
              <div className="hidden md:block">
                <SidebarTrigger data-testid="button-sidebar-toggle" aria-label="Toggle sidebar navigation" />
              </div>
              
              {/* Logo - Show on all screens */}
              <Link href="/dashboard">
                <div className="cursor-pointer inline-block" data-testid="link-logo">
                  <Logo size="lg" />
                </div>
              </Link>
            </div>
            
            <div className="flex items-center gap-3">
              <PlatformIndicator />
              <OfflineIndicator />
              <NotificationBell />
              <TextSizeControls />
              <HighContrastToggle />
              <ThemeToggle />
              <Button 
                variant="ghost" 
                size="default" 
                className="text-sidebar-foreground hover:text-sidebar-foreground" 
                data-testid="button-logout-header" 
                aria-label="Sign out of your account"
                onClick={async () => {
                  console.log("[Header Logout] Starting logout...");
                  try {
                    // Call logout API
                    await fetch("/api/logout", { method: "GET", credentials: "include" });
                    // Immediately clear auth state
                    queryClient.setQueryData(['/api/auth/user'], null);
                    queryClient.clear();
                    sessionStorage.setItem('skipSWRegistration', 'true');
                    // Client-side navigation (not hard redirect)
                    window.location.href = "/?logout=success";
                  } catch (error) {
                    console.error("Logout error:", error);
                    // Still clear and navigate even if API fails
                    queryClient.setQueryData(['/api/auth/user'], null);
                    queryClient.clear();
                    window.location.href = "/?logout=success";
                  }
                }}
              >
                Sign Out
              </Button>
            </div>
          </header>
          
          {/* Main Content with bottom padding for mobile nav */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden pb-0 md:pb-0">
            <main id="main-content" className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto w-full pb-20 md:pb-8" role="main">
              {children}
            </main>
            <Footer />
          </div>
        </div>
      </div>
      
      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </SidebarProvider>
  );
}

function Home() {
  const renderCount = useRef(0);
  renderCount.current++;
  
  const { user, isAuthenticated, isLoading } = useAuth();
  const [location, navigate] = useLocation();
  const isInstalled = useIsInstalled();
  const redirectedRef = useRef(false);

  // Only redirect once per component mount
  useEffect(() => {
    // Check if we just logged out via URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const justLoggedOut = urlParams.has('logout');
    
    console.log(`[Home RENDER #${renderCount.current}] Auth state check:`, { 
      isLoading, 
      isAuthenticated, 
      hasUser: !!user,
      userEmail: (user as any)?.email,
      onboardingCompleted: (user as any)?.onboardingCompleted,
      justLoggedOut,
      redirectedRef: redirectedRef.current
    });
    
    if (redirectedRef.current) return;
    
    if (justLoggedOut) {
      console.log("[Home] Logout detected - setting flag and staying on landing");
      // Set flag to prevent auto-login
      sessionStorage.setItem('skipSWRegistration', 'true');
      // Clean up URL without reload
      window.history.replaceState({}, '', '/');
      redirectedRef.current = true;
      return;
    }
    
    if (isLoading) {
      console.log("[Home] Still loading auth state, waiting...");
      return;
    }
    
    // AUTO-REDIRECT AUTHENTICATED USERS TO DASHBOARD
    if (isAuthenticated && user) {
      // Check if user explicitly skipped onboarding to land here
      const skipToLanding = sessionStorage.getItem('skip_to_landing');
      
      if (skipToLanding) {
        console.log("[Home] User skipped onboarding - staying on landing page");
        sessionStorage.removeItem('skip_to_landing');
        redirectedRef.current = true;
        return;
      }
      
      // User is logged in - clear the logout flag so PWA features work
      sessionStorage.removeItem('skipSWRegistration');
      
      // Check if user has completed onboarding
      const hasCompletedOnboarding = (user as any).onboardingCompleted;
      
      if (hasCompletedOnboarding) {
        console.log("[Home] User authenticated - redirecting to dashboard");
        navigate("/dashboard");
      } else {
        console.log("[Home] User authenticated - redirecting to onboarding");
        navigate("/onboarding");
      }
      
      redirectedRef.current = true;
    } else {
      console.log("[Home] User NOT authenticated - staying on landing page");
    }
  }, [isAuthenticated, isLoading, user]);

  return <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/about" component={About} />
      <Route path="/how-it-works" component={HowItWorks} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/contact" component={Contact} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/security" component={Security} />
      <Route path="/blog" component={Blog} />
      <Route path="/careers" component={Careers} />
      <Route path="/press" component={Press} />
      <Route path="/cookies" component={Cookies} />
      <Route path="/compliance" component={Compliance} />
      <Route path="/data-protection" component={DataProtection} />
      <Route path="/dashboard">
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/forecast">
        <DashboardLayout>
          <Forecast />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/accounts">
        <DashboardLayout>
          <Accounts />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/goals">
        <DashboardLayout>
          <SavingsGoals />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/suggestions">
        <DashboardLayout>
          <Suggestions />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/connections">
        <DashboardLayout>
          <Connections />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/scenarios">
        <DashboardLayout>
          <Scenarios />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/insights">
        <DashboardLayout>
          <Insights />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/habits">
        <DashboardLayout>
          <SpendingHabits />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/challenges">
        <DashboardLayout>
          <SavingsChallenges />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/profile">
        <DashboardLayout>
          <Profile />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/billing">
        <DashboardLayout>
          <Billing />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/settings">
        <DashboardLayout>
          <Settings />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/team">
        <DashboardLayout>
          <Team />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/export">
        <DashboardLayout>
          <ExportShare />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard/accessibility">
        <DashboardLayout>
          <AccessibilitySettings />
        </DashboardLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AccessibilityProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
              <CommandPalette open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen} />
              <KeyboardShortcutsDialog />
              <PWAInstallPrompt />
              <PWAUpdateNotification />
              <CookieConsent />
            </TooltipProvider>
          </AccessibilityProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
