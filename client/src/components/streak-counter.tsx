import { Flame } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

interface StreakCounterProps {
  currentStreak: number;
  longestStreak: number;
  size?: "sm" | "md" | "lg";
}

export function StreakCounter({ currentStreak, longestStreak, size = "md" }: StreakCounterProps) {
  const isActive = currentStreak > 0;
  const iconSize = size === "sm" ? "w-6 h-6" : size === "lg" ? "w-10 h-10" : "w-8 h-8";
  const textSize = size === "sm" ? "text-xl" : size === "lg" ? "text-4xl" : "text-3xl";

  return (
    <Card className={`${size === "sm" ? "p-4" : size === "lg" ? "p-8" : "p-6"}`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <motion.div
              animate={isActive ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
            >
              <Flame
                className={`${iconSize} ${isActive ? "text-orange-500" : "text-muted-foreground"}`}
                data-testid="icon-streak-flame"
              />
            </motion.div>
            <span className="text-sm font-medium text-muted-foreground">Daily Streak</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`${textSize} font-bold`} data-testid="text-current-streak">
              {currentStreak}
            </span>
            <span className="text-sm text-muted-foreground">days</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Longest: <span className="font-medium" data-testid="text-longest-streak">{longestStreak}</span> days
          </p>
        </div>
        {currentStreak >= 7 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            data-testid="icon-streak-achievement"
          >
            <Flame className="w-10 h-10 text-orange-500 fill-orange-500" />
          </motion.div>
        )}
      </div>
    </Card>
  );
}
