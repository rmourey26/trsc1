import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Scroll, 
  Star, 
  Trophy, 
  Target, 
  Zap,
  Gift,
  Clock,
  CheckCircle2,
  Circle,
  Sparkles,
  Flame,
  Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

interface QuestStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  progress?: number;
  maxProgress?: number;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  category: "beginner" | "intermediate" | "advanced";
  rotation: "daily" | "weekly" | "monthly";
  steps: QuestStep[];
  rewards: {
    xp: number;
    achievement?: string;
    unlocks?: string;
  };
  expiresIn?: string;
  isActive: boolean;
  completedSteps: number;
  totalSteps: number;
}

export function QuestBoard() {
  const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
  const { toast } = useToast();

  // Mock quest data
  const quests: Quest[] = [
    {
      id: "daily_1",
      title: "First Steps to Wealth",
      description: "Complete your daily financial check-in and start building good habits",
      category: "beginner",
      rotation: "daily",
      steps: [
        { id: "1", title: "Check in today", description: "Maintain your streak", completed: true },
        { id: "2", title: "Review transactions", description: "Look at your recent spending", completed: true },
        { id: "3", title: "Add a savings goal", description: "Set your first target", completed: false },
      ],
      rewards: {
        xp: 100,
        achievement: "Daily Warrior",
      },
      expiresIn: "6h 23m",
      isActive: true,
      completedSteps: 2,
      totalSteps: 3,
    },
    {
      id: "weekly_1",
      title: "Savings Sprint",
      description: "Build momentum by saving consistently throughout the week",
      category: "intermediate",
      rotation: "weekly",
      steps: [
        { id: "1", title: "Save $50 this week", description: "", completed: true, progress: 50, maxProgress: 50 },
        { id: "2", title: "Approve 3 AI suggestions", description: "", completed: true, progress: 3, maxProgress: 3 },
        { id: "3", title: "Complete 5 daily check-ins", description: "", completed: false, progress: 3, maxProgress: 5 },
        { id: "4", title: "No spend day", description: "One full day without expenses", completed: false },
      ],
      rewards: {
        xp: 500,
        achievement: "Savings Champion",
        unlocks: "Custom avatar",
      },
      expiresIn: "3d 12h",
      isActive: true,
      completedSteps: 2,
      totalSteps: 4,
    },
    {
      id: "monthly_1",
      title: "Financial Mastery",
      description: "Achieve advanced financial wellness goals over the month",
      category: "advanced",
      rotation: "monthly",
      steps: [
        { id: "1", title: "Save $500 this month", description: "", completed: false, progress: 320, maxProgress: 500 },
        { id: "2", title: "30-day streak", description: "", completed: false, progress: 18, maxProgress: 30 },
        { id: "3", title: "Complete 3 savings goals", description: "", completed: false, progress: 1, maxProgress: 3 },
        { id: "4", title: "Build $1000 emergency fund", description: "", completed: false, progress: 650, maxProgress: 1000 },
        { id: "5", title: "Reduce spending by 10%", description: "", completed: false, progress: 7, maxProgress: 10 },
      ],
      rewards: {
        xp: 2000,
        achievement: "Flow Legend",
        unlocks: "Premium themes + Advanced analytics",
      },
      expiresIn: "18d 5h",
      isActive: true,
      completedSteps: 0,
      totalSteps: 5,
    },
    {
      id: "daily_2",
      title: "Budget Explorer",
      description: "Understand where your money goes",
      category: "beginner",
      rotation: "daily",
      steps: [
        { id: "1", title: "View spending breakdown", description: "", completed: false },
        { id: "2", title: "Categorize 5 transactions", description: "", completed: false, progress: 2, maxProgress: 5 },
        { id: "3", title: "Set budget for one category", description: "", completed: false },
      ],
      rewards: {
        xp: 150,
      },
      expiresIn: "12h 45m",
      isActive: false,
      completedSteps: 0,
      totalSteps: 3,
    },
  ];

  const activeQuests = quests.filter(q => q.isActive);
  const availableQuests = quests.filter(q => !q.isActive);

  const handleStartQuest = (quest: Quest) => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#8B5CF6", "#3B82F6", "#10B981"],
    });

    toast({
      title: "Quest Started!",
      description: `Begin "${quest.title}" and earn ${quest.rewards.xp} XP`,
    });
  };

  const getCategoryColor = (category: Quest["category"]) => {
    switch (category) {
      case "beginner":
        return "from-green-500 to-emerald-500";
      case "intermediate":
        return "from-blue-500 to-cyan-500";
      case "advanced":
        return "from-purple-500 to-pink-500";
    }
  };

  const getCategoryIcon = (category: Quest["category"]) => {
    switch (category) {
      case "beginner":
        return Star;
      case "intermediate":
        return Target;
      case "advanced":
        return Trophy;
    }
  };

  const getRotationIcon = (rotation: Quest["rotation"]) => {
    switch (rotation) {
      case "daily":
        return Clock;
      case "weekly":
        return Flame;
      case "monthly":
        return Award;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Scroll className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Active Quests</div>
                <div className="text-2xl font-bold" data-testid="text-active-quests">
                  {activeQuests.length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-4/10 to-chart-2/10 border-chart-4/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-chart-4/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-chart-4" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Completed</div>
                <div className="text-2xl font-bold text-chart-4" data-testid="text-completed-quests">
                  7
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border-orange-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Quest XP</div>
                <div className="text-2xl font-bold text-orange-500" data-testid="text-quest-xp">
                  2,450
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quest Tabs */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-2" data-testid="tabs-quest-views">
          <TabsTrigger value="active">
            <Zap className="w-4 h-4 mr-2" />
            Active Quests
          </TabsTrigger>
          <TabsTrigger value="available">
            <Gift className="w-4 h-4 mr-2" />
            Available
          </TabsTrigger>
        </TabsList>

        {/* Active Quests */}
        <TabsContent value="active" className="space-y-4 mt-6">
          {activeQuests.map((quest, index) => {
            const CategoryIcon = getCategoryIcon(quest.category);
            const RotationIcon = getRotationIcon(quest.rotation);
            const progress = (quest.completedSteps / quest.totalSteps) * 100;

            return (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="hover-elevate cursor-pointer transition-all"
                  onClick={() => setSelectedQuest(quest)}
                  data-testid={`card-quest-${quest.id}`}
                >
                  <div className={`h-2 bg-gradient-to-r ${getCategoryColor(quest.category)} rounded-t-lg`} />
                  
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br ${getCategoryColor(quest.category)}`}>
                          <CategoryIcon className="w-6 h-6 text-white" />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-lg" data-testid="text-quest-title">
                              {quest.title}
                            </CardTitle>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {quest.description}
                          </p>

                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="capitalize">
                              <CategoryIcon className="w-3 h-3 mr-1" />
                              {quest.category}
                            </Badge>
                            <Badge variant="secondary">
                              <RotationIcon className="w-3 h-3 mr-1" />
                              {quest.rotation}
                            </Badge>
                            {quest.expiresIn && (
                              <Badge variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20">
                                <Clock className="w-3 h-3 mr-1" />
                                {quest.expiresIn}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Sparkles className="w-4 h-4 text-chart-4" />
                          <span className="font-bold text-chart-4">
                            +{quest.rewards.xp} XP
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Quest Progress</span>
                        <span className="font-semibold">
                          {quest.completedSteps}/{quest.totalSteps} steps
                        </span>
                      </div>
                      <Progress value={progress} className="h-3" data-testid="progress-quest" />
                    </div>

                    {/* Quest Steps */}
                    <div className="space-y-2">
                      {quest.steps.slice(0, 3).map((step, stepIndex) => (
                        <div 
                          key={step.id} 
                          className="flex items-center gap-3 text-sm"
                          data-testid={`quest-step-${stepIndex}`}
                        >
                          {step.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                          )}
                          <span className={step.completed ? 'line-through text-muted-foreground' : ''}>
                            {step.title}
                          </span>
                          {step.progress !== undefined && step.maxProgress && (
                            <span className="ml-auto text-xs text-muted-foreground">
                              {step.progress}/{step.maxProgress}
                            </span>
                          )}
                        </div>
                      ))}
                      {quest.steps.length > 3 && (
                        <div className="text-xs text-muted-foreground text-center">
                          +{quest.steps.length - 3} more steps...
                        </div>
                      )}
                    </div>

                    {/* Rewards Preview */}
                    {(quest.rewards.achievement || quest.rewards.unlocks) && (
                      <div className="pt-4 border-t space-y-2">
                        <div className="text-sm font-semibold mb-2">Rewards:</div>
                        {quest.rewards.achievement && (
                          <div className="flex items-center gap-2 text-sm">
                            <Trophy className="w-4 h-4 text-chart-4" />
                            <span>{quest.rewards.achievement} achievement</span>
                          </div>
                        )}
                        {quest.rewards.unlocks && (
                          <div className="flex items-center gap-2 text-sm">
                            <Gift className="w-4 h-4 text-primary" />
                            <span>{quest.rewards.unlocks}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}

          {activeQuests.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Scroll className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No Active Quests</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Start a quest to begin earning rewards!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Available Quests */}
        <TabsContent value="available" className="space-y-4 mt-6">
          {availableQuests.map((quest, index) => {
            const CategoryIcon = getCategoryIcon(quest.category);
            const RotationIcon = getRotationIcon(quest.rotation);

            return (
              <motion.div
                key={quest.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="hover-elevate transition-all"
                  data-testid={`card-available-quest-${quest.id}`}
                >
                  <div className={`h-2 bg-gradient-to-r ${getCategoryColor(quest.category)} opacity-50 rounded-t-lg`} />
                  
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br ${getCategoryColor(quest.category)} opacity-50`}>
                          <CategoryIcon className="w-6 h-6 text-white" />
                        </div>

                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{quest.title}</CardTitle>
                          <p className="text-sm text-muted-foreground mb-3">
                            {quest.description}
                          </p>

                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="capitalize">
                              <CategoryIcon className="w-3 h-3 mr-1" />
                              {quest.category}
                            </Badge>
                            <Badge variant="secondary">
                              <RotationIcon className="w-3 h-3 mr-1" />
                              {quest.rotation}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <Button
                        className={`bg-gradient-to-r ${getCategoryColor(quest.category)}`}
                        onClick={() => handleStartQuest(quest)}
                        data-testid="button-start-quest"
                      >
                        Start Quest
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-chart-4" />
                        <span className="font-semibold">+{quest.rewards.xp} XP</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Target className="w-4 h-4" />
                        <span>{quest.totalSteps} steps</span>
                      </div>
                      {quest.expiresIn && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>Expires in {quest.expiresIn}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
