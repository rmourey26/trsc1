import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Flame, 
  Trophy, 
  Shield, 
  Calendar as CalendarIcon, 
  TrendingUp,
  Award,
  Star,
  Zap
} from "lucide-react";
import confetti from "canvas-confetti";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { optimisticCheckIn } from "@/lib/optimistic-updates";
import type { UserStats } from "@shared/schema";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subDays } from "date-fns";

interface StreakTrackerProps {
  stats?: UserStats;
}

interface MilestoneReward {
  days: number;
  title: string;
  icon: any;
  gradient: string;
  points: number;
  unlocked: boolean;
}

export function StreakTracker({ stats }: StreakTrackerProps) {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const { toast } = useToast();

  const currentStreak = stats?.currentStreak || 0;
  const longestStreak = stats?.longestStreak || 0;
  const lastCheckIn = stats?.lastCheckIn ? new Date(stats.lastCheckIn) : null;

  // Check if user can check in today
  const canCheckInToday = useMemo(() => {
    if (!lastCheckIn) return true;
    return !isSameDay(lastCheckIn, new Date());
  }, [lastCheckIn]);

  // Mock check-in history (in real app, this would come from database)
  const checkInHistory = useMemo(() => {
    const history: Date[] = [];
    if (currentStreak > 0) {
      for (let i = 0; i < currentStreak; i++) {
        history.push(subDays(new Date(), i));
      }
    }
    return history;
  }, [currentStreak]);

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/gamification/checkin", {});
    },
    ...optimisticCheckIn,
    onSuccess: (data: any) => {
      optimisticCheckIn.onSettled();
      
      // Celebration confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#F97316", "#FB923C", "#FDBA74"],
      });

      toast({
        title: "Daily check-in complete! 🔥",
        description: `${data.pointsEarned || 0} XP earned! Current streak: ${data.newStreak || 0} days`,
      });
    },
    onError: (err, variables, context) => {
      optimisticCheckIn.onError(err, variables, context);
      toast({
        title: "Check-in failed",
        description: "You may have already checked in today",
        variant: "destructive",
      });
    },
  });

  // Milestone rewards
  const milestones: MilestoneReward[] = [
    {
      days: 7,
      title: "Week Warrior",
      icon: Flame,
      gradient: "from-orange-500 to-red-500",
      points: 100,
      unlocked: currentStreak >= 7,
    },
    {
      days: 30,
      title: "Monthly Master",
      icon: Trophy,
      gradient: "from-yellow-500 to-orange-500",
      points: 300,
      unlocked: currentStreak >= 30,
    },
    {
      days: 100,
      title: "Century Streak",
      icon: Award,
      gradient: "from-purple-500 to-pink-500",
      points: 1000,
      unlocked: currentStreak >= 100,
    },
    {
      days: 365,
      title: "Yearly Legend",
      icon: Star,
      gradient: "from-blue-500 to-cyan-500",
      points: 5000,
      unlocked: currentStreak >= 365,
    },
  ];

  // Calendar view
  const monthStart = startOfMonth(selectedMonth);
  const monthEnd = endOfMonth(selectedMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const hasCheckedIn = (date: Date) => {
    return checkInHistory.some(d => isSameDay(d, date));
  };

  // Leaderboard data (mock - would come from API)
  const leaderboardData = [
    { rank: 1, name: "Anonymous User", streak: 127, isCurrentUser: false },
    { rank: 2, name: "Anonymous User", streak: 89, isCurrentUser: false },
    { rank: 3, name: "You", streak: currentStreak, isCurrentUser: true },
    { rank: 4, name: "Anonymous User", streak: 45, isCurrentUser: false },
    { rank: 5, name: "Anonymous User", streak: 32, isCurrentUser: false },
  ];

  // Streak protection (allow 1 miss per week)
  const protectionAvailable = currentStreak >= 7 && (currentStreak % 7) > 0;

  return (
    <div className="space-y-6">
      {/* Streak Header Card */}
      <Card className="relative overflow-hidden" data-testid="card-streak-main">
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-red-500/10 to-yellow-500/10"
          animate={{
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <CardContent className="p-8 relative">
          <div className="flex items-center justify-between mb-6">
            {/* Streak Counter */}
            <div className="flex items-center gap-4">
              <motion.div
                className="relative"
                animate={{
                  scale: currentStreak > 0 ? [1, 1.1, 1] : 1,
                }}
                transition={{
                  duration: 1.5,
                  repeat: currentStreak > 0 ? Infinity : 0,
                  ease: "easeInOut",
                }}
              >
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <Flame className="w-12 h-12 text-white" />
                </div>
                <motion.div 
                  className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white text-sm font-bold"
                  animate={{
                    boxShadow: [
                      "0 0 10px rgba(251, 146, 60, 0.5)",
                      "0 0 20px rgba(251, 146, 60, 0.8)",
                      "0 0 10px rgba(251, 146, 60, 0.5)",
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  {currentStreak}
                </motion.div>
              </motion.div>

              <div>
                <h3 className="text-3xl font-bold mb-1" data-testid="text-current-streak">
                  {currentStreak} Day{currentStreak !== 1 ? 's' : ''}
                </h3>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <div className="flex items-center gap-2 mt-2">
                  <Trophy className="w-4 h-4 text-chart-4" />
                  <span className="text-sm">
                    Best: <span className="font-semibold" data-testid="text-longest-streak">{longestStreak}</span> days
                  </span>
                </div>
              </div>
            </div>

            {/* Check-in Button */}
            <Button
              size="lg"
              disabled={!canCheckInToday || checkInMutation.isPending}
              onClick={() => checkInMutation.mutate()}
              className={`${
                canCheckInToday 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:opacity-90' 
                  : 'opacity-50'
              }`}
              data-testid="button-daily-checkin"
            >
              <Zap className="w-5 h-5 mr-2" />
              {canCheckInToday ? "Check In Today" : "Checked In!"}
            </Button>
          </div>

          {/* Streak Protection */}
          {protectionAvailable && (
            <motion.div
              className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Shield className="w-5 h-5 text-blue-500" />
              <span className="text-sm font-medium">
                Streak Protection Active - You can miss 1 day this week!
              </span>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Calendar and Leaderboard */}
      <Tabs defaultValue="calendar" className="w-full">
        <TabsList className="grid w-full grid-cols-3" data-testid="tabs-streak-views">
          <TabsTrigger value="calendar">
            <CalendarIcon className="w-4 h-4 mr-2" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="milestones">
            <Trophy className="w-4 h-4 mr-2" />
            Milestones
          </TabsTrigger>
          <TabsTrigger value="leaderboard">
            <TrendingUp className="w-4 h-4 mr-2" />
            Leaderboard
          </TabsTrigger>
        </TabsList>

        {/* Calendar View */}
        <TabsContent value="calendar" className="space-y-4">
          <Card data-testid="card-calendar-view">
            <CardHeader>
              <CardTitle className="text-lg">
                {format(selectedMonth, "MMMM yyyy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2">
                {/* Weekday headers */}
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-muted-foreground p-2">
                    {day}
                  </div>
                ))}

                {/* Calendar days */}
                {daysInMonth.map((date, index) => {
                  const isChecked = hasCheckedIn(date);
                  const isToday = isSameDay(date, new Date());

                  return (
                    <motion.div
                      key={index}
                      className={`aspect-square p-2 rounded-lg flex items-center justify-center text-sm ${
                        isChecked 
                          ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white font-bold' 
                          : isToday
                          ? 'border-2 border-primary'
                          : 'bg-muted/50'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      data-testid={`calendar-day-${format(date, "yyyy-MM-dd")}`}
                    >
                      {format(date, "d")}
                      {isChecked && (
                        <Flame className="absolute w-3 h-3 text-white" />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Milestones View */}
        <TabsContent value="milestones" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {milestones.map((milestone, index) => {
              const Icon = milestone.icon;
              const progress = Math.min(100, (currentStreak / milestone.days) * 100);

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className={`relative overflow-hidden ${
                      milestone.unlocked ? 'border-primary/40' : 'opacity-60'
                    }`}
                    data-testid={`card-milestone-${milestone.days}`}
                  >
                    {milestone.unlocked && (
                      <div className={`absolute inset-0 bg-gradient-to-br ${milestone.gradient} opacity-10`} />
                    )}

                    <CardContent className="p-6 relative">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                          milestone.unlocked 
                            ? `bg-gradient-to-br ${milestone.gradient}` 
                            : 'bg-muted'
                        }`}>
                          <Icon className={`w-8 h-8 ${milestone.unlocked ? 'text-white' : 'text-muted-foreground'}`} />
                        </div>

                        {milestone.unlocked && (
                          <Badge className={`bg-gradient-to-r ${milestone.gradient} text-white border-0`}>
                            Unlocked!
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-bold text-lg mb-2">{milestone.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {milestone.days} day streak
                      </p>

                      {!milestone.unlocked && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold">{currentStreak}/{milestone.days}</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full bg-gradient-to-r ${milestone.gradient}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 1 }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-1 mt-4">
                        <Star className={`w-4 h-4 ${milestone.unlocked ? 'text-chart-4' : 'text-muted-foreground'}`} />
                        <span className={`text-sm font-semibold ${milestone.unlocked ? 'text-chart-4' : 'text-muted-foreground'}`}>
                          +{milestone.points} points
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        {/* Leaderboard View */}
        <TabsContent value="leaderboard" className="space-y-4">
          <Card data-testid="card-streak-leaderboard">
            <CardHeader>
              <CardTitle className="text-lg">Streak Leaderboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {leaderboardData.map((entry) => (
                <motion.div
                  key={entry.rank}
                  className={`flex items-center gap-4 p-4 rounded-lg ${
                    entry.isCurrentUser 
                      ? 'bg-primary/10 border border-primary/20' 
                      : 'bg-muted/50'
                  }`}
                  whileHover={{ scale: 1.01 }}
                  data-testid={`leaderboard-entry-${entry.rank}`}
                >
                  {/* Rank */}
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    entry.rank <= 3 
                      ? 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white font-bold' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {entry.rank <= 3 ? <Trophy className="w-5 h-5" /> : `#${entry.rank}`}
                  </div>

                  {/* Name */}
                  <div className="flex-1">
                    <div className={`font-semibold ${entry.isCurrentUser ? 'text-primary' : ''}`}>
                      {entry.name}
                    </div>
                  </div>

                  {/* Streak */}
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <span className="font-bold text-lg">{entry.streak}</span>
                    <span className="text-xs text-muted-foreground">days</span>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
