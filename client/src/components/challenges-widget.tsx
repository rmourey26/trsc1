import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Flame, ArrowRight, Trophy } from "lucide-react";
import { Link } from "wouter";
import type { UserSavingsChallenge, SavingsChallenge, UserStats } from "@shared/schema";

export function ChallengesWidget() {
  const { data: userChallenges = [], isLoading: challengesLoading } = useQuery<UserSavingsChallenge[]>({
    queryKey: ["/api/savings-challenges/active"],
  });

  const { data: allChallenges = [] } = useQuery<SavingsChallenge[]>({
    queryKey: ["/api/savings-challenges"],
  });

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["/api/gamification/stats"],
  });

  const getChallengeDetails = (challengeId: string) => {
    return allChallenges.find(c => c.id === challengeId);
  };

  const calculateProgress = (userChallenge: UserSavingsChallenge) => {
    if (!userChallenge.targetAmount) return 0;
    const target = parseFloat(userChallenge.targetAmount.toString());
    const current = parseFloat(userChallenge.currentAmount.toString());
    return Math.min((current / target) * 100, 100);
  };

  if (challengesLoading) {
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
              <Flame className="w-5 h-5 text-primary" />
              Savings Challenges
            </CardTitle>
            <CardDescription>
              {stats?.hotStreakActive ? (
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-500" />
                  {stats.hotStreakDays}-day hot streak!
                </span>
              ) : (
                "Active challenges"
              )}
            </CardDescription>
          </div>
          <Link href="/dashboard/challenges">
            <Button variant="ghost" size="sm" data-testid="button-view-all-challenges">
              View All
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {userChallenges.length === 0 ? (
          <div className="text-center py-8 space-y-3" data-testid="empty-challenges">
            <div className="w-12 h-12 rounded-lg bg-muted mx-auto flex items-center justify-center">
              <Trophy className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium mb-1">No active challenges</p>
              <p className="text-sm text-muted-foreground">
                Join a challenge to earn rewards and build saving habits
              </p>
            </div>
            <Link href="/dashboard/challenges">
              <Button variant="default" className="mt-2" data-testid="button-join-challenge">
                Browse Challenges
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {userChallenges.slice(0, 3).map((userChallenge, index) => {
              const challenge = getChallengeDetails(userChallenge.challengeId);
              const progress = calculateProgress(userChallenge);
              
              return (
                <div key={userChallenge.id} className="space-y-2" data-testid={`challenge-${index}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate flex items-center gap-1" data-testid={`text-challenge-title-${index}`}>
                        {challenge?.title || "Challenge"}
                        {userChallenge.hotStreakActive && (
                          <Flame className="w-3 h-3 text-orange-500" />
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ${parseFloat(userChallenge.currentAmount.toString()).toFixed(0)} / $
                        {parseFloat(userChallenge.targetAmount?.toString() || "0").toFixed(0)}
                        {userChallenge.streakDays > 0 && ` · ${userChallenge.streakDays} day streak`}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge variant="secondary" className="text-xs" data-testid={`badge-points-${index}`}>
                        {userChallenge.pointsEarned} pts
                      </Badge>
                    </div>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </div>
              );
            })}
            {userChallenges.length > 3 && (
              <p className="text-xs text-center text-muted-foreground pt-2">
                +{userChallenges.length - 3} more challenges
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
