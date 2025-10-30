import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Zap, Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { UserStats } from "@shared/schema";
import { LEVEL_THRESHOLDS, MAX_LEVEL, getLevelName, getPointsForLevel } from "@shared/level-constants";

interface GamificationStatsProps {
  stats?: UserStats;
}

export function GamificationStats({ stats }: GamificationStatsProps) {
  if (!stats) {
    return null;
  }

  const currentLevel = stats.level;
  const totalPoints = stats.totalPointsEarned;
  const levelName = getLevelName(currentLevel);
  
  // Calculate progress to next level
  const currentThreshold = getPointsForLevel(currentLevel);
  const nextThreshold = currentLevel >= MAX_LEVEL ? currentThreshold : getPointsForLevel(currentLevel + 1);
  const pointsInCurrentLevel = totalPoints - currentThreshold;
  const pointsNeededForNextLevel = nextThreshold - currentThreshold;
  const pointsToNextLevel = nextThreshold - totalPoints;
  const progress = pointsNeededForNextLevel > 0 
    ? (pointsInCurrentLevel / pointsNeededForNextLevel) * 100 
    : 100;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {/* Level Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20 hover-elevate transition-all" data-testid="card-level">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Level {currentLevel}</div>
                <div className="text-xl font-bold" data-testid="text-level-name">{levelName}</div>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center mb-1">
              <div className="text-xs text-muted-foreground">
                {currentLevel >= MAX_LEVEL ? "Max Level!" : `Next: ${getLevelName(currentLevel + 1)}`}
              </div>
              <div className="text-xs font-semibold text-primary">
                {currentLevel >= MAX_LEVEL ? "Complete" : `${pointsToNextLevel} pts`}
              </div>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{pointsInCurrentLevel.toLocaleString()} pts</span>
              <span>{pointsNeededForNextLevel.toLocaleString()} pts</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Points Card */}
      <Card className="bg-gradient-to-br from-chart-4/10 to-chart-2/10 border-chart-4/20 hover-elevate transition-all" data-testid="card-points">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-chart-4/20 flex items-center justify-center">
              <Star className="w-5 h-5 text-chart-4" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Total Points</div>
              <div className="text-2xl font-bold text-chart-4" data-testid="text-total-points">
                {totalPoints.toLocaleString()}
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-chart-4 to-chart-2 transition-all"
                style={{ width: `${Math.min(100, (totalPoints / nextThreshold) * 100)}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Streak Card */}
      <Card className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border-orange-500/20 hover-elevate transition-all" data-testid="card-streak-summary">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Current Streak</div>
              <div className="text-2xl font-bold text-orange-500" data-testid="text-streak-summary">
                {stats.currentStreak} days
              </div>
            </div>
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            Best: <span className="font-semibold text-foreground">{stats.longestStreak}</span> days
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
