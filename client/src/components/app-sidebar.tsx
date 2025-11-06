import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { LayoutDashboard, TrendingUp, Wallet, Target, Sparkles, Settings, LogOut, Link as LinkIcon, Calculator, User, CreditCard, Brain, Trophy, Flame, Users, Share2, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { useAuth } from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";

const mainMenuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Forecast",
    url: "/dashboard/forecast",
    icon: TrendingUp,
  },
  {
    title: "Accounts",
    url: "/dashboard/accounts",
    icon: Wallet,
  },
  {
    title: "Goals",
    url: "/dashboard/goals",
    icon: Target,
  },
  {
    title: "Scenarios",
    url: "/dashboard/scenarios",
    icon: Calculator,
  },
  {
    title: "Insights",
    url: "/dashboard/insights",
    icon: Brain,
  },
  {
    title: "Habits",
    url: "/dashboard/habits",
    icon: Trophy,
  },
  {
    title: "Challenges",
    url: "/dashboard/challenges",
    icon: Flame,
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
    title: "Team",
    url: "/dashboard/team",
    icon: Users,
    requiresOrganization: true, // Only show for business plan users
  },
  {
    title: "Export & Share",
    url: "/dashboard/export",
    icon: Share2,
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

interface UserData {
  id: string;
  email: string;
  organizationId: string | null;
}

export function AppSidebar() {
  const [location, navigate] = useLocation();
  const { user } = useAuth() as { user: UserData | undefined; isLoading: boolean; isAuthenticated: boolean };

  const handleLogout = async () => {
    try {
      console.log("[Sidebar Logout] Starting logout...");
      // Call logout endpoint to destroy session
      const response = await fetch("/api/logout", { method: "GET", credentials: "include" });
      console.log("[Sidebar Logout] Response:", response.status);
      
      if (response.ok) {
        // Remove auth query immediately to clear cached user data
        console.log("[Sidebar Logout] Removing auth cache...");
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
        console.log("[Sidebar Logout] Redirecting to / with full reload");
        window.location.replace("/");
      }
    } catch (error) {
      console.error("[Sidebar Logout] Error:", error);
    }
  };

  // Filter account menu items based on user's organization
  const filteredAccountMenuItems = accountMenuItems.filter(item => {
    if (item.requiresOrganization) {
      return user?.organizationId !== null && user?.organizationId !== undefined;
    }
    return true;
  });

  return (
    <Sidebar role="navigation" aria-label="Main navigation sidebar">
      <SidebarHeader className="p-4">
        <Link href="/dashboard">
          <div className="cursor-pointer" aria-label="Go to dashboard">
            <Logo size="lg" />
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu role="menu" aria-label="Main menu">
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title} role="menuitem">
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url} 
                      data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}
                      aria-label={`Navigate to ${item.title}`}
                      aria-current={location === item.url ? "page" : undefined}
                    >
                      <item.icon className="w-4 h-4" aria-hidden="true" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu role="menu" aria-label="Account menu">
              {filteredAccountMenuItems.map((item) => (
                <SidebarMenuItem key={item.title} role="menuitem">
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link 
                      href={item.url} 
                      data-testid={`link-${item.title.toLowerCase()}`}
                      aria-label={`Navigate to ${item.title}`}
                      aria-current={location === item.url ? "page" : undefined}
                    >
                      <item.icon className="w-4 h-4" aria-hidden="true" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={handleLogout}
          data-testid="button-logout-sidebar"
          aria-label="Sign out of your account"
        >
          <LogOut className="w-4 h-4 mr-2" aria-hidden="true" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
