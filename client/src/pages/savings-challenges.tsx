import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Flame, Trophy, Target, Calendar, CheckCircle2, Coins, Plus, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SavingsChallenge, UserSavingsChallenge, SavingsMilestone, UserStats } from "@shared/schema";
import { format, differenceInDays } from "date-fns";

const iconMap: Record<string, any> = {
  flame: Flame,
  trophy: Trophy,
  target: Target,
  calendar: Calendar,
  "check-circle": CheckCircle2,
  coins: Coins,
};

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  hard: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

function getRequirements(challenge: SavingsChallenge): { description?: string; icon?: string } {
  return (challenge.requirements as any) || {};
}

export default function SavingsChallenges() {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<UserSavingsChallenge | null>(null);
  const [saveAmount, setSaveAmount] = useState("");
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [hotStreakInfo, setHotStreakInfo] = useState<any>(null);
  const { toast } = useToast();

  const { data: stats } = useQuery<UserStats>({
    queryKey: ["/api/gamification/stats"],
  });

  const { data: challenges, isLoading: challengesLoading } = useQuery<SavingsChallenge[]>({
    queryKey: ["/api/savings-challenges"],
  });

  const { data: userChallenges, isLoading: userChallengesLoading } = useQuery<UserSavingsChallenge[]>({
    queryKey: ["/api/savings-challenges/mine"],
  });

  const { data: milestones, isLoading: milestonesLoading } = useQuery<SavingsMilestone[]>({
    queryKey: ["/api/savings-challenges/milestones"],
  });

  const isLoading = challengesLoading || userChallengesLoading || milestonesLoading;

  // Seed challenges on first load if none exist
  useEffect(() => {
    if (challenges && challenges.length === 0) {
      fetch("/api/savings-challenges/seed", { method: "POST" })
        .then(() => queryClient.invalidateQueries({ queryKey: ["/api/savings-challenges"] }))
        .catch(console.error);
    }
  }, [challenges]);

  const enrollMutation = useMutation({
    mutationFn: async ({ challengeId, targetAmount }: { challengeId: string; targetAmount?: string }) => {
      return apiRequest("POST", `/api/savings-challenges/${challengeId}/enroll`, { targetAmount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/savings-challenges/mine"] });
      toast({
        title: "Enrolled!",
        description: "You've joined the challenge. Start saving today!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not enroll in challenge",
        variant: "destructive",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: string }) => {
      return apiRequest("POST", `/api/savings-challenges/${id}/save`, { amount });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/savings-challenges/mine"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/savings-challenges/milestones"] });
      
      setSaveDialogOpen(false);
      setSaveAmount("");
      
      const pointsMsg = `+${data.pointsEarned} points`;
      const streakMsg = data.hotStreakActive ? ` 🔥 ${data.hotStreakDays}-day hot streak (${data.hotStreakMultiplier}x points!)` : "";
      setSuccessMessage(`${pointsMsg}${streakMsg}`);
      setHotStreakInfo(data);
      setSuccessDialogOpen(true);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not save progress",
        variant: "destructive",
      });
    },
  });

  const handleEnroll = (challengeId: string) => {
    enrollMutation.mutate({ challengeId });
  };

  const handleSave = (challenge: UserSavingsChallenge) => {
    setSelectedChallenge(challenge);
    setSaveDialogOpen(true);
  };

  const handleSubmitSave = () => {
    if (selectedChallenge && saveAmount) {
      saveMutation.mutate({ id: selectedChallenge.id, amount: saveAmount });
    }
  };

  const getChallengeDetails = (challengeId: string) => {
    return challenges?.find(c => c.id === challengeId);
  };

  const activeChallenges = userChallenges?.filter(c => c.status === "active") || [];
  const completedChallenges = userChallenges?.filter(c => c.status === "completed") || [];
  const availableChallenges = challenges?.filter(c => 
    !userChallenges?.some(uc => uc.challengeId === c.id && uc.status === "active")
  ) || [];

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Savings Challenges</h1>
          <p className="text-muted-foreground mt-2">Build habits, earn rewards, save more</p>
        </div>
        <div className="text-muted-foreground">Loading challenges...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Savings Challenges</h1>
          <p className="text-muted-foreground mt-2">Build habits, earn rewards, save more</p>
        </div>
        {stats?.hotStreakActive && (
          <Badge variant="secondary" className="gap-2" data-testid="badge-hot-streak">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>{stats.hotStreakDays}-day streak</span>
          </Badge>
        )}
      </div>

      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Your Challenge Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-2xl font-bold">{activeChallenges.length}</div>
                <div className="text-sm text-muted-foreground">Active Challenges</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{completedChallenges.length}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.longestHotStreak || 0}</div>
                <div className="text-sm text-muted-foreground">Longest Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" data-testid="tab-active">Active</TabsTrigger>
          <TabsTrigger value="available" data-testid="tab-available">Available</TabsTrigger>
          <TabsTrigger value="milestones" data-testid="tab-milestones">Milestones</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeChallenges.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Trophy className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center mb-4">
                  You're not enrolled in any challenges yet.
                </p>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  Browse available challenges to get started!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {activeChallenges.map((userChallenge) => {
                const challenge = getChallengeDetails(userChallenge.challengeId);
                if (!challenge) return null;

                const requirements = getRequirements(challenge);
                const Icon = iconMap[requirements.icon || "target"] || Target;
                const progress = userChallenge.targetAmount
                  ? (parseFloat(userChallenge.currentAmount.toString()) / parseFloat(userChallenge.targetAmount.toString())) * 100
                  : 0;
                const daysLeft = userChallenge.endDate ? differenceInDays(new Date(userChallenge.endDate), new Date()) : 0;

                return (
                  <Card key={userChallenge.id} data-testid={`challenge-active-${userChallenge.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle>{challenge.title}</CardTitle>
                            <CardDescription>{challenge.description}</CardDescription>
                          </div>
                        </div>
                        <Badge className={difficultyColors[challenge.difficulty]} data-testid={`badge-difficulty-${challenge.difficulty}`}>
                          {challenge.difficulty}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span className="font-medium">
                            ${parseFloat(userChallenge.currentAmount.toString()).toFixed(2)} / ${parseFloat(userChallenge.targetAmount?.toString() || "0").toFixed(2)}
                          </span>
                        </div>
                        <Progress value={progress} className="h-2" data-testid="progress-challenge" />
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Days Left</div>
                          <div className="font-medium">{daysLeft}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Streak</div>
                          <div className="font-medium flex items-center gap-1">
                            {userChallenge.streakDays > 0 && (
                              <Flame 
                                className={`w-4 h-4 ${userChallenge.hotStreakActive ? 'text-orange-500' : 'text-muted-foreground'}`}
                                data-testid="icon-streak-flame"
                              />
                            )}
                            {userChallenge.streakDays} days
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Points</div>
                          <div className="font-medium">{userChallenge.pointsEarned}</div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        onClick={() => handleSave(userChallenge)}
                        className="w-full"
                        data-testid={`button-save-${userChallenge.id}`}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Savings
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="available" className="space-y-4">
          <div className="grid gap-4">
            {availableChallenges.map((challenge) => {
              const requirements = getRequirements(challenge);
              const Icon = iconMap[requirements.icon || "target"] || Target;
              
              return (
                <Card key={challenge.id} data-testid={`challenge-available-${challenge.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle>{challenge.title}</CardTitle>
                          <CardDescription>{challenge.description}</CardDescription>
                        </div>
                      </div>
                      <Badge className={difficultyColors[challenge.difficulty]} data-testid={`badge-difficulty-${challenge.difficulty}`}>
                        {challenge.difficulty}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-sm font-medium">Requirements</div>
                      <div className="text-sm text-muted-foreground">{requirements.description || "Complete the challenge"}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Duration</div>
                        <div className="font-medium">{challenge.durationDays} days</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Target</div>
                        <div className="font-medium">
                          {challenge.targetAmount ? `$${parseFloat(challenge.targetAmount.toString()).toFixed(0)}` : "Variable"}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Reward</div>
                        <div className="font-medium">{challenge.basePoints} pts</div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      onClick={() => handleEnroll(challenge.id)}
                      disabled={enrollMutation.isPending}
                      className="w-full"
                      data-testid={`button-enroll-${challenge.id}`}
                    >
                      <Trophy className="w-4 h-4 mr-2" />
                      Join Challenge
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-4">
          {milestones && milestones.length > 0 ? (
            <div className="grid gap-4">
              {milestones.map((milestone) => (
                <Card key={milestone.id} data-testid={`milestone-${milestone.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Trophy className="w-5 h-5 text-primary" />
                          {milestone.title}
                        </CardTitle>
                        <CardDescription>{milestone.description}</CardDescription>
                      </div>
                      <Badge variant="secondary" data-testid="badge-points">
                        +{milestone.pointsAwarded} pts
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground">
                      Completed {format(new Date(milestone.createdAt), "MMM d, yyyy")}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Trophy className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center">
                  Complete challenges to earn milestones!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Savings</DialogTitle>
            <DialogDescription>
              How much did you save today?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={saveAmount}
                onChange={(e) => setSaveAmount(e.target.value)}
                data-testid="input-save-amount"
              />
            </div>
            <Button 
              onClick={handleSubmitSave}
              disabled={!saveAmount || saveMutation.isPending}
              className="w-full"
              data-testid="button-submit-save"
            >
              Save Progress
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
              Great job!
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <div className="text-lg font-semibold">{successMessage}</div>
              {hotStreakInfo?.hotStreakActive && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span>Keep your streak going tomorrow for bonus points!</span>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogAction data-testid="button-close-success">Close</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
