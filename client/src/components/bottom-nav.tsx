import { Link, useLocation } from "wouter";
import { LayoutDashboard, Wallet, Target, Brain, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { TrendingUp, Sparkles, LinkIcon, Calculator, User, CreditCard, Settings, LogOut, Trophy, Accessibility } from "lucide-react";
import { useState } from "react";
import { queryClient } from "@/lib/queryClient";

const primaryNavItems = [
  {
    title: "Home",
    url: "/dashboard",
    icon: LayoutDashboard,
    testId: "nav-home",
  },
  {
    title: "Accounts",
    url: "/dashboard/accounts",
    icon: Wallet,
    testId: "nav-accounts",
  },
  {
    title: "Goals",
    url: "/dashboard/goals",
    icon: Target,
    testId: "nav-goals",
  },
  {
    title: "Insights",
    url: "/dashboard/insights",
    icon: Brain,
    testId: "nav-insights",
  },
];

const moreMenuItems = [
  {
    title: "Forecast",
    url: "/dashboard/forecast",
    icon: TrendingUp,
  },
  {
    title: "Scenarios",
    url: "/dashboard/scenarios",
    icon: Calculator,
  },
  {
    title: "Habits",
    url: "/dashboard/habits",
    icon: Trophy,
  },
  {
    title: "Suggestions",
    url: "/dashboard/suggestions",
    icon: Sparkles,
  },
  {
    title: "Connections",
    url: "/dashboard/connections",
    icon: LinkIcon,
  },
];

const accountMenuItems = [
  {
    title: "Profile",
    url: "/dashboard/profile",
    icon: User,
  },
  {
    title: "Billing",
    url: "/dashboard/billing",
    icon: CreditCard,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
  {
    title: "Accessibility",
    url: "/dashboard/accessibility",
    icon: Accessibility,
  },
];

export function BottomNav() {
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      console.log("[Mobile Logout] Starting logout...");
      // Call logout endpoint to destroy session
      const response = await fetch("/api/logout", { method: "GET", credentials: "include" });
      console.log("[Mobile Logout] Response:", response.status);
      
      if (response.ok) {
        // Remove auth query immediately to clear cached user data
        console.log("[Mobile Logout] Removing auth cache...");
        queryClient.removeQueries({ queryKey: ["/api/auth/user"] });
        
        // Unregister service worker for clean reload
        if ('serviceWorker' in navigator) {
          const registrations = await navigator.serviceWorker.getRegistrations();
          await Promise.all(registrations.map(reg => reg.unregister()));
          // Wait for service worker to fully unregister
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Set flag to prevent service worker re-registration
        sessionStorage.setItem('skipSWRegistration', 'true');
        
        // Force full page reload to landing page
        console.log("[Mobile Logout] Redirecting to / with full reload");
        window.location.replace("/");
      }
    } catch (error) {
      console.error("[Mobile Logout] Error:", error);
    }
  };

  const isMoreActive = 
    !primaryNavItems.some(item => location === item.url) &&
    (moreMenuItems.some(item => location === item.url) ||
     accountMenuItems.some(item => location === item.url));

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav 
        className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border md:hidden" 
        role="navigation" 
        aria-label="Mobile bottom navigation"
      >
        <div className="flex items-center justify-around h-16 px-2" role="menubar">
          {primaryNavItems.map((item) => {
            const isActive = location === item.url;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.url}
                href={item.url}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[4rem]",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={item.testId}
                aria-label={`Navigate to ${item.title}`}
                aria-current={isActive ? "page" : undefined}
                role="menuitem"
              >
                <Icon className={cn("w-5 h-5", isActive && "scale-110")} aria-hidden="true" />
                <span className="text-xs font-medium">{item.title}</span>
              </Link>
            );
          })}
          
          {/* More Menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                className={cn(
                  "flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[4rem]",
                  isMoreActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid="nav-more"
                aria-label="More options"
              >
                <Menu className={cn("w-5 h-5", isMoreActive && "scale-110")} />
                <span className="text-xs font-medium">More</span>
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>More Options</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {/* Features Section */}
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3 px-2">Features</h3>
                  <div className="space-y-1">
                    {moreMenuItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location === item.url;
                      
                      return (
                        <Link key={item.url} href={item.url}>
                          <a
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "hover-elevate"
                            )}
                            onClick={() => setOpen(false)}
                            data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                            aria-label={`Navigate to ${item.title}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                            <span className="font-medium">{item.title}</span>
                          </a>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Account Section */}
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3 px-2">Account</h3>
                  <div className="space-y-1">
                    {accountMenuItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location === item.url;
                      
                      return (
                        <Link key={item.url} href={item.url}>
                          <a
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left",
                              isActive
                                ? "bg-primary/10 text-primary"
                                : "hover-elevate"
                            )}
                            onClick={() => setOpen(false)}
                            data-testid={`link-${item.title.toLowerCase()}`}
                            aria-label={`Navigate to ${item.title}`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                            <span className="font-medium">{item.title}</span>
                          </a>
                        </Link>
                      );
                    })}
                    
                    {/* Logout */}
                    <button
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left hover-elevate text-destructive"
                      onClick={handleLogout}
                      data-testid="button-logout-mobile"
                      aria-label="Sign out of your account"
                    >
                      <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      <span className="font-medium">Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
}
