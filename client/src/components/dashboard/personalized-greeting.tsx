import { useMemo } from "react";
import { motion } from "framer-motion";
import { Sun, Cloud, Moon, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface PersonalizedGreetingProps {
  userName: string;
  financialHealth?: "excellent" | "good" | "fair" | "poor";
}

export function PersonalizedGreeting({ userName, financialHealth = "good" }: PersonalizedGreetingProps) {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  const timeIcon = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return Sun;
    if (hour < 18) return Cloud;
    return Moon;
  }, []);

  const healthConfig = {
    excellent: {
      emoji: "🎉",
      message: "Your finances are looking fantastic!",
      color: "text-chart-4",
      icon: TrendingUp,
    },
    good: {
      emoji: "💪",
      message: "You're doing great with your money!",
      color: "text-primary",
      icon: TrendingUp,
    },
    fair: {
      emoji: "📊",
      message: "Let's work on improving your flow",
      color: "text-muted-foreground",
      icon: Minus,
    },
    poor: {
      emoji: "🎯",
      message: "Time to focus on your financial goals",
      color: "text-chart-5",
      icon: TrendingDown,
    },
  };

  const config = healthConfig[financialHealth];
  const TimeIcon = timeIcon;
  const StatusIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
      data-testid="personalized-greeting"
    >
      <div className="flex items-center gap-3">
        <TimeIcon className="w-6 h-6 text-primary" data-testid="icon-time-of-day" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          {greeting}, {userName}!
        </h1>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="text-2xl" data-testid="emoji-financial-status">{config.emoji}</span>
        <p className="text-base sm:text-lg flex items-center gap-2">
          {config.message}
          <StatusIcon className={`w-4 h-4 ${config.color}`} data-testid="icon-financial-trend" />
        </p>
      </div>
    </motion.div>
  );
}
