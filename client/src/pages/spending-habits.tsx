import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { 
  Target, 
  TrendingDown, 
  Calendar, 
  Trophy, 
  Sparkles,
  CheckCircle2,
  XCircle,
  Clock
} from "lucide-react";
import type { SpendingHabitChallenge } from "@shared/schema";

interface HabitRecommendation {
  challengeType: string;
  title: string;
  description: string;
  targetCategory: string;
  targetAmount: number;
  durationDays: number;
  potentialSavings: number;
  difficulty: "easy" | "medium" | "hard";
  reasoning: string;
}

export default function SpendingHabits() {
  const { toast } = useToast();

  const { data: challenges = [], isLoading: loadingChallenges } = useQuery<SpendingHabitChallenge[]>({
    queryKey: ["/api/habits/challenges"],
  });

  const { data: recommendations = [], isLoading: loadingRecommendations } = useQuery<HabitRecommendation[]>({
    queryKey: ["/api/habits/recommendations"],
  });

  const activeChallenges = challenges.filter(c => c.status === "active");
  const completedChallenges = challenges.filter(c => c.status === "completed");
  const failedChallenges = challenges.filter(c => c.status === "failed");

  const createChallengeMutation = useMutation({
    mutationFn: async (recommendation: HabitRecommendation) => {
      return await apiRequest("/api/habits/challenges", "POST", {
        challengeType: recommendation.challengeType,
        title: recommendation.title,
        description: recommendation.description,
        targetCategory: recommendation.targetCategory,
        targetAmount: recommendation.targetAmount.toString(),
        currentAmount: "0",
        durationDays: recommendation.durationDays,
        startDate: new Date(),
        status: "active",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits/challenges"] });
      toast({
        title: "Challenge accepted!",
        description: "You've started a new spending habit challenge. Keep it up!",
      });
    },
  });

  const updateChallengeMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest(`/api/habits/challenges/${id}`, "PATCH", { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Challenge updated",
        description: "Your progress has been saved.",
      });
    },
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "text-green-600 dark:text-green-400";
      case "medium": return "text-yellow-600 dark:text-yellow-400";
      case "hard": return "text-red-600 dark:text-red-400";
      default: return "";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <Clock className="w-4 h-4" />;
      case "completed": return <CheckCircle2 className="w-4 h-4" />;
      case "failed": return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300";
      case "completed": return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300";
      case "failed": return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300";
      default: return "";
    }
  };

  const calculateProgress = (challenge: SpendingHabitChallenge) => {
    if (!challenge.targetAmount) return 0;
    const target = parseFloat(challenge.targetAmount.toString());
    const current = parseFloat(challenge.currentAmount.toString());
    return Math.min((current / target) * 100, 100);
  };

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="container max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center gap-2">
            <Target className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Spending Habits™</h1>
          </div>
          <p className="text-muted-foreground">
            Build healthier spending patterns with personalized challenges. Small changes today lead to big savings tomorrow.
          </p>
        </motion.div>

        {loadingChallenges ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            {activeChallenges.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="space-y-4"
              >
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-primary" />
                  Active Challenges
                </h2>
                <div className="grid gap-4">
                  {activeChallenges.map((challenge) => (
                    <Card key={challenge.id} data-testid={`card-challenge-${challenge.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg mb-1">{challenge.title}</CardTitle>
                            <CardDescription className="line-clamp-2">
                              {challenge.description}
                            </CardDescription>
                          </div>
                          <Badge className={getStatusColor(challenge.status)}>
                            <span className="flex items-center gap-1">
                              {getStatusIcon(challenge.status)}
                              {challenge.status}
                            </span>
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium" data-testid={`text-progress-${challenge.id}`}>
                              ${parseFloat(challenge.currentAmount.toString()).toFixed(2)} / $
                              {challenge.targetAmount ? parseFloat(challenge.targetAmount.toString()).toFixed(2) : "0.00"}
                            </span>
                          </div>
                          <Progress value={calculateProgress(challenge)} className="h-2" />
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            {challenge.durationDays} days
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <TrendingDown className="w-4 h-4" />
                            {challenge.targetCategory}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => updateChallengeMutation.mutate({ 
                              id: challenge.id, 
                              status: "completed" 
                            })}
                            disabled={updateChallengeMutation.isPending}
                            data-testid={`button-complete-${challenge.id}`}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateChallengeMutation.mutate({ 
                              id: challenge.id, 
                              status: "failed" 
                            })}
                            disabled={updateChallengeMutation.isPending}
                            data-testid={`button-abandon-${challenge.id}`}
                          >
                            Abandon
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {activeChallenges.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No active challenges</h3>
                  <p className="text-muted-foreground mb-4">
                    Start a new challenge from our AI-powered recommendations below
                  </p>
                </CardContent>
              </Card>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Recommendations
              </h2>

              {loadingRecommendations ? (
                <div className="space-y-4">
                  <Skeleton className="h-40 w-full" />
                  <Skeleton className="h-40 w-full" />
                </div>
              ) : recommendations.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {recommendations.map((rec, index) => (
                    <Card key={index} data-testid={`card-recommendation-${index}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-lg">{rec.title}</CardTitle>
                          <Badge variant="outline" className={getDifficultyColor(rec.difficulty)}>
                            {rec.difficulty}
                          </Badge>
                        </div>
                        <CardDescription>{rec.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Target category:</span>
                            <span className="font-medium">{rec.targetCategory}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Duration:</span>
                            <span className="font-medium">{rec.durationDays} days</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Potential savings:</span>
                            <span className="font-medium text-green-600 dark:text-green-400">
                              ${rec.potentialSavings.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-muted/50">
                          <p className="text-sm text-muted-foreground">
                            <strong className="text-foreground">Why this helps:</strong> {rec.reasoning}
                          </p>
                        </div>

                        <Button
                          className="w-full"
                          onClick={() => createChallengeMutation.mutate(rec)}
                          disabled={createChallengeMutation.isPending}
                          data-testid={`button-start-${index}`}
                        >
                          <Target className="w-4 h-4 mr-2" />
                          Start Challenge
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">No recommendations yet</h3>
                    <p className="text-muted-foreground">
                      Add some transactions to get personalized challenge recommendations
                    </p>
                  </CardContent>
                </Card>
              )}
            </motion.div>

            {(completedChallenges.length > 0 || failedChallenges.length > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-4"
              >
                <h2 className="text-xl font-semibold">Challenge History</h2>
                <div className="grid gap-4">
                  {[...completedChallenges, ...failedChallenges].map((challenge) => (
                    <Card key={challenge.id} className="opacity-75" data-testid={`card-history-${challenge.id}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base">{challenge.title}</CardTitle>
                            <CardDescription className="line-clamp-1 text-xs">
                              {challenge.description}
                            </CardDescription>
                          </div>
                          <Badge className={getStatusColor(challenge.status)} variant="outline">
                            <span className="flex items-center gap-1">
                              {getStatusIcon(challenge.status)}
                              {challenge.status}
                            </span>
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          {challenge.status === "completed" && challenge.pointsAwarded && (
                            <div className="flex items-center gap-1.5">
                              <Trophy className="w-4 h-4" />
                              +{challenge.pointsAwarded} points
                            </div>
                          )}
                          {challenge.savingsAchieved && (
                            <div className="flex items-center gap-1.5">
                              <TrendingDown className="w-4 h-4" />
                              ${parseFloat(challenge.savingsAchieved.toString()).toFixed(2)} saved
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
