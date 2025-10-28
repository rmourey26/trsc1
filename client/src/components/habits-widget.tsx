import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, ArrowRight, Target } from "lucide-react";
import { Link } from "wouter";
import type { SpendingHabitChallenge } from "@shared/schema";

export function HabitsWidget() {
  const { data: challenges = [], isLoading } = useQuery<SpendingHabitChallenge[]>({
    queryKey: ["/api/habits/challenges/active"],
  });

  const calculateProgress = (challenge: SpendingHabitChallenge) => {
    if (!challenge.targetAmount) return 0;
    const target = parseFloat(challenge.targetAmount.toString());
    const current = parseFloat(challenge.currentAmount.toString());
    return Math.min((current / target) * 100, 100);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Spending Habits
            </CardTitle>
            <CardDescription>Active challenges</CardDescription>
          </div>
          <Link href="/dashboard/habits">
            <Button variant="ghost" size="sm" data-testid="button-view-all-habits">
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {challenges.length === 0 ? (
          <div className="text-center py-8 space-y-3" data-testid="empty-habits">
            <div className="w-12 h-12 rounded-lg bg-muted mx-auto flex items-center justify-center">
              <Target className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium mb-1">No active challenges</p>
              <p className="text-sm text-muted-foreground">
                Start a habit challenge to build healthier spending patterns
              </p>
            </div>
            <Link href="/dashboard/habits">
              <Button variant="default" className="mt-2" data-testid="button-start-challenge">
                Start Challenge
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {challenges.slice(0, 3).map((challenge, index) => (
              <div key={challenge.id} className="space-y-2" data-testid={`habit-challenge-${index}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate" data-testid={`text-challenge-title-${index}`}>
                      {challenge.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {challenge.targetCategory} · {challenge.durationDays} days
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-medium" data-testid={`text-challenge-progress-${index}`}>
                      {calculateProgress(challenge).toFixed(0)}%
                    </p>
                  </div>
                </div>
                <Progress value={calculateProgress(challenge)} className="h-1.5" />
              </div>
            ))}
            {challenges.length > 3 && (
              <p className="text-xs text-center text-muted-foreground pt-2">
                +{challenges.length - 3} more challenges
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
