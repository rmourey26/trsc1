import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Trophy,
  Target,
  Zap,
  TrendingUp,
  Award,
  Star,
  Heart,
  Sparkles,
} from "lucide-react";

interface AchievementBadgeProps {
  icon: string;
  title: string;
  description: string;
  points: number;
  isNew?: boolean;
  size?: "sm" | "md" | "lg";
}

const iconMap: Record<string, any> = {
  trophy: Trophy,
  target: Target,
  zap: Zap,
  trending: TrendingUp,
  award: Award,
  star: Star,
  heart: Heart,
  sparkles: Sparkles,
};

export function AchievementBadge({
  icon,
  title,
  description,
  points,
  isNew = false,
  size = "md",
}: AchievementBadgeProps) {
  const Icon = iconMap[icon] || Trophy;
  const iconSize = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-8 h-8" : "w-6 h-6";
  const cardPadding = size === "sm" ? "p-3" : size === "lg" ? "p-6" : "p-4";

  return (
    <motion.div
      initial={isNew ? { scale: 0, rotate: -180 } : {}}
      animate={isNew ? { scale: 1, rotate: 0 } : {}}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      data-testid={`achievement-badge-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <Card className={`${cardPadding} relative overflow-hidden hover-elevate`}>
        {isNew && (
          <div className="absolute top-2 right-2">
            <Badge variant="default" className="bg-chart-5 text-xs" data-testid="badge-new">
              New!
            </Badge>
          </div>
        )}
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className={`${iconSize} text-primary`} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm truncate" data-testid={`text-achievement-title`}>
              {title}
            </h4>
            <p className="text-xs text-muted-foreground line-clamp-2" data-testid="text-achievement-description">
              {description}
            </p>
            <div className="mt-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-chart-4" />
              <span className="text-xs font-medium text-chart-4" data-testid="text-achievement-points">
                +{points} points
              </span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
