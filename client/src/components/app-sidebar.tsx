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
import { LayoutDashboard, TrendingUp, Wallet, Target, Sparkles, Settings, LogOut, Link as LinkIcon, Calculator, User, CreditCard, Brain, Trophy, Flame, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { useAuth } from "@/hooks/useAuth";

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
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
];

interface UserData {
  id: string;
  email: string;
  organizationId: string | null;
}

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth() as { user: UserData | undefined; isLoading: boolean; isAuthenticated: boolean };

  const handleLogout = () => {
    // The logout endpoint is a GET request that handles session destruction and redirect
    window.location.href = "/api/logout";
  };

  // Filter account menu items based on user's organization
  const filteredAccountMenuItems = accountMenuItems.filter(item => {
    if (item.requiresOrganization) {
      return user?.organizationId !== null && user?.organizationId !== undefined;
    }
    return true;
  });

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/dashboard">
          <div className="cursor-pointer">
            <Logo size="lg" />
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="w-4 h-4" />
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
            <SidebarMenu>
              {filteredAccountMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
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
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
