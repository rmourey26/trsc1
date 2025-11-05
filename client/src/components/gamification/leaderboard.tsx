import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  Flame, 
  Medal,
  Crown,
  Star,
  Award,
  ChevronUp,
  ChevronDown,
  Minus,
  Lock,
  Unlock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  value: number;
  change: number;
  isCurrentUser: boolean;
}

interface LeaderboardProps {
  currentUserId?: string;
}

export function Leaderboard({ currentUserId }: LeaderboardProps) {
  const [category, setCategory] = useState<"savers" | "levels" | "streaks" | "goals">("savers");
  const [timeframe, setTimeframe] = useState<"weekly" | "monthly" | "all-time">("all-time");
  const [optedIn, setOptedIn] = useState(true);
  const { toast } = useToast();

  // Mock leaderboard data (in real app, this would come from API)
  const mockLeaderboardData: Record<string, LeaderboardEntry[]> = {
    savers: [
      { rank: 1, userId: "1", displayName: "Anonymous User", value: 15420, change: 2, isCurrentUser: false },
      { rank: 2, userId: "2", displayName: "Anonymous User", value: 12350, change: -1, isCurrentUser: false },
      { rank: 3, userId: "3", displayName: "You", value: 8970, change: 1, isCurrentUser: true },
      { rank: 4, userId: "4", displayName: "Anonymous User", value: 7650, change: 0, isCurrentUser: false },
      { rank: 5, userId: "5", displayName: "Anonymous User", value: 6890, change: 3, isCurrentUser: false },
      { rank: 6, userId: "6", displayName: "Anonymous User", value: 5430, change: -2, isCurrentUser: false },
      { rank: 7, userId: "7", displayName: "Anonymous User", value: 4210, change: 1, isCurrentUser: false },
      { rank: 8, userId: "8", displayName: "Anonymous User", value: 3780, change: 0, isCurrentUser: false },
      { rank: 9, userId: "9", displayName: "Anonymous User", value: 2950, change: -1, isCurrentUser: false },
      { rank: 10, userId: "10", displayName: "Anonymous User", value: 2100, change: 2, isCurrentUser: false },
    ],
    levels: [
      { rank: 1, userId: "11", displayName: "Anonymous User", value: 10, change: 0, isCurrentUser: false },
      { rank: 2, userId: "12", displayName: "Anonymous User", value: 9, change: 1, isCurrentUser: false },
      { rank: 3, userId: "13", displayName: "Anonymous User", value: 8, change: -1, isCurrentUser: false },
      { rank: 4, userId: "3", displayName: "You", value: 7, change: 1, isCurrentUser: true },
      { rank: 5, userId: "14", displayName: "Anonymous User", value: 6, change: 0, isCurrentUser: false },
    ],
    streaks: [
      { rank: 1, userId: "15", displayName: "Anonymous User", value: 127, change: 1, isCurrentUser: false },
      { rank: 2, userId: "16", displayName: "Anonymous User", value: 89, change: 0, isCurrentUser: false },
      { rank: 3, userId: "3", displayName: "You", value: 45, change: 2, isCurrentUser: true },
      { rank: 4, userId: "17", displayName: "Anonymous User", value: 32, change: -1, isCurrentUser: false },
      { rank: 5, userId: "18", displayName: "Anonymous User", value: 21, change: 1, isCurrentUser: false },
    ],
    goals: [
      { rank: 1, userId: "19", displayName: "Anonymous User", value: 24, change: 2, isCurrentUser: false },
      { rank: 2, userId: "20", displayName: "Anonymous User", value: 18, change: 0, isCurrentUser: false },
      { rank: 3, userId: "3", displayName: "You", value: 12, change: 3, isCurrentUser: true },
      { rank: 4, userId: "21", displayName: "Anonymous User", value: 9, change: -1, isCurrentUser: false },
      { rank: 5, userId: "22", displayName: "Anonymous User", value: 7, change: 1, isCurrentUser: false },
    ],
  };

  const leaderboardData = mockLeaderboardData[category] || [];

  // Opt-in/out mutation
  const toggleOptInMutation = useMutation({
    mutationFn: async (optIn: boolean) => {
      return apiRequest("POST", "/api/gamification/leaderboard/opt-in", { optedIn: optIn });
    },
    onSuccess: (data: any) => {
      toast({
        title: optedIn ? "Opted out of leaderboards" : "Opted into leaderboards",
        description: optedIn 
          ? "Your ranking will no longer be visible to others"
          : "Your ranking is now visible to other users",
      });
    },
  });

  const handleOptInToggle = (checked: boolean) => {
    setOptedIn(checked);
    toggleOptInMutation.mutate(checked);
  };

  const getMedalColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "from-yellow-500 to-orange-500";
      case 2:
        return "from-gray-400 to-gray-500";
      case 3:
        return "from-amber-600 to-amber-700";
      default:
        return "from-muted to-muted";
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank <= 3) return Medal;
    return null;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <ChevronUp className="w-4 h-4 text-green-500" />;
    if (change < 0) return <ChevronDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const getCategoryIcon = () => {
    switch (category) {
      case "savers":
        return TrendingUp;
      case "levels":
        return Trophy;
      case "streaks":
        return Flame;
      case "goals":
        return Target;
    }
  };

  const getCategoryLabel = () => {
    switch (category) {
      case "savers":
        return "Total Saved";
      case "levels":
        return "Level";
      case "streaks":
        return "Days";
      case "goals":
        return "Goals";
    }
  };

  const formatValue = (value: number) => {
    if (category === "savers") {
      return `$${value.toLocaleString()}`;
    }
    return value.toString();
  };

  const CategoryIcon = getCategoryIcon();
  const currentUserEntry = leaderboardData.find(e => e.isCurrentUser);

  return (
    <div className="space-y-6">
      {/* Header Card with User Rank */}
      {currentUserEntry && optedIn && (
        <Card className="relative overflow-hidden" data-testid="card-user-rank">
          <motion.div 
            className="absolute inset-0 bg-gradient-to-br from-primary/10 via-chart-2/10 to-chart-4/10"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <CardContent className="p-6 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getMedalColor(currentUserEntry.rank)}`}>
                  {currentUserEntry.rank <= 3 ? (
                    <Medal className="w-8 h-8 text-white" />
                  ) : (
                    <Crown className="w-8 h-8 text-white" />
                  )}
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-1">Your Rank</div>
                  <div className="text-3xl font-bold" data-testid="text-user-rank">
                    #{currentUserEntry.rank}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    {getChangeIcon(currentUserEntry.change)}
                    <span className="text-sm text-muted-foreground">
                      {Math.abs(currentUserEntry.change)} {timeframe === "weekly" ? "this week" : timeframe === "monthly" ? "this month" : ""}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm text-muted-foreground mb-1">{getCategoryLabel()}</div>
                <div className="text-2xl font-bold text-primary" data-testid="text-user-value">
                  {formatValue(currentUserEntry.value)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Opt-in/out Toggle */}
      <Card data-testid="card-leaderboard-settings">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {optedIn ? (
                <Unlock className="w-5 h-5 text-primary" />
              ) : (
                <Lock className="w-5 h-5 text-muted-foreground" />
              )}
              <div>
                <Label htmlFor="opt-in" className="font-semibold">
                  Show on Leaderboards
                </Label>
                <p className="text-sm text-muted-foreground">
                  {optedIn 
                    ? "Your ranking is visible to other users (anonymously)"
                    : "Your ranking is hidden from leaderboards"
                  }
                </p>
              </div>
            </div>
            <Switch
              id="opt-in"
              checked={optedIn}
              onCheckedChange={handleOptInToggle}
              data-testid="switch-opt-in"
            />
          </div>
        </CardContent>
      </Card>

      {/* Leaderboard Tabs */}
      <Tabs value={category} onValueChange={(v) => setCategory(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-leaderboard-categories">
          <TabsTrigger value="savers">
            <TrendingUp className="w-4 h-4 mr-2" />
            Top Savers
          </TabsTrigger>
          <TabsTrigger value="levels">
            <Trophy className="w-4 h-4 mr-2" />
            Levels
          </TabsTrigger>
          <TabsTrigger value="streaks">
            <Flame className="w-4 h-4 mr-2" />
            Streaks
          </TabsTrigger>
          <TabsTrigger value="goals">
            <Target className="w-4 h-4 mr-2" />
            Goals
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          {/* Timeframe Filter */}
          <div className="flex justify-end gap-2 mb-4">
            <Button
              size="sm"
              variant={timeframe === "weekly" ? "default" : "outline"}
              onClick={() => setTimeframe("weekly")}
              data-testid="button-timeframe-weekly"
            >
              Weekly
            </Button>
            <Button
              size="sm"
              variant={timeframe === "monthly" ? "default" : "outline"}
              onClick={() => setTimeframe("monthly")}
              data-testid="button-timeframe-monthly"
            >
              Monthly
            </Button>
            <Button
              size="sm"
              variant={timeframe === "all-time" ? "default" : "outline"}
              onClick={() => setTimeframe("all-time")}
              data-testid="button-timeframe-all-time"
            >
              All Time
            </Button>
          </div>

          {/* Leaderboard List */}
          <Card data-testid="card-leaderboard-list">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CategoryIcon className="w-5 h-5" />
                {category === "savers" && "Top Savers"}
                {category === "levels" && "Highest Levels"}
                {category === "streaks" && "Longest Streaks"}
                {category === "goals" && "Most Goals Completed"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {!optedIn && (
                <div className="text-center p-8 text-muted-foreground">
                  <Lock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Enable leaderboards to see rankings</p>
                </div>
              )}

              {optedIn && leaderboardData.map((entry, index) => {
                const RankIcon = getRankIcon(entry.rank);

                return (
                  <motion.div
                    key={entry.userId}
                    className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                      entry.isCurrentUser 
                        ? 'bg-primary/10 border border-primary/20' 
                        : 'bg-muted/50 hover-elevate'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    data-testid={`leaderboard-entry-${entry.rank}`}
                  >
                    {/* Rank */}
                    <div className="w-12">
                      {RankIcon ? (
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${getMedalColor(entry.rank)}`}>
                          <RankIcon className="w-6 h-6 text-white" />
                        </div>
                      ) : (
                        <div className="text-lg font-bold text-muted-foreground text-center">
                          {entry.rank}
                        </div>
                      )}
                    </div>

                    {/* User Name */}
                    <div className="flex-1">
                      <div className={`font-semibold ${entry.isCurrentUser ? 'text-primary' : ''}`}>
                        {entry.displayName}
                      </div>
                      {entry.isCurrentUser && (
                        <Badge variant="outline" className="mt-1">
                          You
                        </Badge>
                      )}
                    </div>

                    {/* Change */}
                    <div className="flex items-center gap-1">
                      {getChangeIcon(entry.change)}
                      {entry.change !== 0 && (
                        <span className="text-xs font-medium">
                          {Math.abs(entry.change)}
                        </span>
                      )}
                    </div>

                    {/* Value */}
                    <div className="flex items-center gap-2 min-w-[100px] justify-end">
                      <CategoryIcon className="w-5 h-5 text-primary" />
                      <span className="text-lg font-bold">
                        {formatValue(entry.value)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </Tabs>
    </div>
  );
}
