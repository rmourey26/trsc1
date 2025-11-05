import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { LayoutDashboard, Wallet, Target, Brain, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  badge?: number;
  testId: string;
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
    testId: "nav-dashboard",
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
  {
    title: "Profile",
    url: "/dashboard/profile",
    icon: User,
    testId: "nav-profile",
  },
];

interface MobileNavProps {
  className?: string;
  testId?: string;
}

export function MobileNav({ className, testId = "mobile-nav" }: MobileNavProps) {
  const [location] = useLocation();

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-40",
        "bg-card/95 backdrop-blur-lg border-t border-border",
        "md:hidden",
        "safe-area-inset-bottom",
        className
      )}
      data-testid={testId}
    >
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.url;
          const Icon = item.icon;

          return (
            <Link key={item.url} href={item.url}>
              <a
                className={cn(
                  "relative flex flex-col items-center justify-center gap-1",
                  "px-3 py-2 rounded-lg transition-all",
                  "min-w-[4rem] min-h-[2.75rem]",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
                data-testid={item.testId}
                aria-label={item.title}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-primary/10 rounded-lg"
                    transition={{ type: "spring", damping: 20, stiffness: 300 }}
                  />
                )}

                {/* Icon with Badge */}
                <div className="relative z-10">
                  <Icon
                    className={cn(
                      "w-5 h-5 transition-transform",
                      isActive && "scale-110"
                    )}
                  />
                  {item.badge && item.badge > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 min-w-[1.25rem] h-5 px-1 text-xs flex items-center justify-center"
                    >
                      {item.badge > 9 ? "9+" : item.badge}
                    </Badge>
                  )}
                </div>

                {/* Label */}
                <span
                  className={cn(
                    "text-xs font-medium transition-all relative z-10",
                    isActive && "font-semibold"
                  )}
                >
                  {item.title}
                </span>
              </a>
            </Link>
          );
        })}
      </div>

      {/* Safe area for devices with notches/home indicators */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
