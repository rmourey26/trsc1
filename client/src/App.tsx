// Reference: blueprint:javascript_log_in_with_replit
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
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
import { useEffect, useRef } from "react";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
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
      <div className="flex h-screen w-full overflow-x-hidden">
        {/* Desktop Sidebar - hidden on mobile */}
        <div className="hidden md:block">
          <AppSidebar />
        </div>
        
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Simplified Header */}
          <header className="flex items-center justify-between p-4 h-16 bg-sidebar/95 backdrop-blur-sm border-b border-sidebar-border sticky top-0 z-30">
            <div className="flex items-center gap-3">
              {/* Desktop: Show sidebar trigger */}
              <div className="hidden md:block">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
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
              <a href="/api/logout">
                <Button variant="ghost" size="default" className="text-sidebar-foreground hover:text-sidebar-foreground" data-testid="button-logout">
                  Sign Out
                </Button>
              </a>
              <ThemeToggle />
            </div>
          </header>
          
          {/* Main Content with bottom padding for mobile nav */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden pb-0 md:pb-0">
            <main className="p-4 sm:p-6 md:p-8 max-w-[1600px] mx-auto w-full pb-20 md:pb-8">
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
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const isInstalled = useIsInstalled();
  const hasRedirected = useRef(false);

  useEffect(() => {
    // Prevent infinite loops by only redirecting once
    if (hasRedirected.current || isLoading) return;
    
    if (isAuthenticated) {
      // Authenticated users always go to dashboard
      hasRedirected.current = true;
      setLocation("/dashboard");
      return;
    }
    
    if (isInstalled) {
      // Installed PWA users (not authenticated) go straight to login
      hasRedirected.current = true;
      window.location.replace("/api/login");
    }
    // Web browser users (not installed, not authenticated) see landing page
  }, [isAuthenticated, isLoading, isInstalled, setLocation]);

  // Show loading state while checking auth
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

  // Only show landing page to web browser users (not installed PWA)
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
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
            <PWAInstallPrompt />
            <PWAUpdateNotification />
          </TooltipProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
