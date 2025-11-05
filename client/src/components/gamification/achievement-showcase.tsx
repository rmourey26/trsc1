import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  Lock, 
  Share2, 
  Sparkles, 
  Target, 
  Zap, 
  Heart, 
  Award,
  TrendingUp,
  Users,
  Star,
  Gift
} from "lucide-react";
import confetti from "canvas-confetti";
import { useToast } from "@/hooks/use-toast";
import type { Achievement } from "@shared/schema";

interface AchievementShowcaseProps {
  achievements?: Achievement[];
  isLoading?: boolean;
}

interface AchievementDefinition {
  id: string;
  type: string;
  title: string;
  description: string;
  category: "savings" | "engagement" | "social" | "challenges";
  icon: any;
  gradientFrom: string;
  gradientTo: string;
  maxProgress: number;
  points: number;
}

const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // Savings Achievements
  {
    id: "first_goal",
    type: "first_goal",
    title: "First Steps",
    description: "Create your first savings goal",
    category: "savings",
    icon: Target,
    gradientFrom: "from-blue-500",
    gradientTo: "to-cyan-500",
    maxProgress: 1,
    points: 50,
  },
  {
    id: "save_100",
    type: "save_100",
    title: "Century Saver",
    description: "Save $100 in total",
    category: "savings",
    icon: TrendingUp,
    gradientFrom: "from-green-500",
    gradientTo: "to-emerald-500",
    maxProgress: 100,
    points: 100,
  },
  {
    id: "save_1000",
    type: "save_1000",
    title: "Four Figures",
    description: "Save $1,000 in total",
    category: "savings",
    icon: Trophy,
    gradientFrom: "from-yellow-500",
    gradientTo: "to-orange-500",
    maxProgress: 1000,
    points: 500,
  },
  {
    id: "goal_completed",
    type: "goal_completed",
    title: "Goal Crusher",
    description: "Complete your first savings goal",
    category: "savings",
    icon: Award,
    gradientFrom: "from-purple-500",
    gradientTo: "to-pink-500",
    maxProgress: 1,
    points: 150,
  },
  
  // Engagement Achievements
  {
    id: "streak_7",
    type: "streak_7",
    title: "Week Warrior",
    description: "Maintain a 7-day streak",
    category: "engagement",
    icon: Zap,
    gradientFrom: "from-orange-500",
    gradientTo: "to-red-500",
    maxProgress: 7,
    points: 100,
  },
  {
    id: "streak_30",
    type: "streak_30",
    title: "Monthly Master",
    description: "Maintain a 30-day streak",
    category: "engagement",
    icon: Sparkles,
    gradientFrom: "from-pink-500",
    gradientTo: "to-rose-500",
    maxProgress: 30,
    points: 300,
  },
  {
    id: "suggestions_10",
    type: "suggestions_10",
    title: "AI Adopter",
    description: "Approve 10 AI suggestions",
    category: "engagement",
    icon: Heart,
    gradientFrom: "from-indigo-500",
    gradientTo: "to-purple-500",
    maxProgress: 10,
    points: 150,
  },
  {
    id: "daily_checkin_100",
    type: "daily_checkin_100",
    title: "Century Consistency",
    description: "Check in 100 days total",
    category: "engagement",
    icon: Star,
    gradientFrom: "from-cyan-500",
    gradientTo: "to-blue-500",
    maxProgress: 100,
    points: 400,
  },

  // Social Achievements
  {
    id: "share_achievement",
    type: "share_achievement",
    title: "Show Off",
    description: "Share your first achievement",
    category: "social",
    icon: Share2,
    gradientFrom: "from-teal-500",
    gradientTo: "to-green-500",
    maxProgress: 1,
    points: 50,
  },
  {
    id: "invite_friend",
    type: "invite_friend",
    title: "Friend Finder",
    description: "Invite a friend to SaverFlow",
    category: "social",
    icon: Users,
    gradientFrom: "from-violet-500",
    gradientTo: "to-purple-500",
    maxProgress: 1,
    points: 100,
  },

  // Challenge Achievements
  {
    id: "no_spend_day",
    type: "no_spend_day",
    title: "Zero Day",
    description: "Complete a no-spend day",
    category: "challenges",
    icon: Gift,
    gradientFrom: "from-amber-500",
    gradientTo: "to-yellow-500",
    maxProgress: 1,
    points: 75,
  },
  {
    id: "challenge_complete",
    type: "challenge_complete",
    title: "Challenge Champion",
    description: "Complete your first savings challenge",
    category: "challenges",
    icon: Trophy,
    gradientFrom: "from-fuchsia-500",
    gradientTo: "to-pink-500",
    maxProgress: 1,
    points: 200,
  },
];

export function AchievementShowcase({ achievements = [], isLoading }: AchievementShowcaseProps) {
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementDefinition | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  const handleShare = (achievement: AchievementDefinition) => {
    const text = `I just unlocked "${achievement.title}" on SaverFlow! 🎉`;
    
    if (navigator.share) {
      navigator.share({
        title: "SaverFlow Achievement",
        text: text,
        url: window.location.origin,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text + " " + window.location.origin);
      toast({
        title: "Copied to clipboard!",
        description: "Share your achievement on social media",
      });
    }

    // Confetti celebration
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#8B5CF6", "#3B82F6", "#10B981"],
    });
  };

  const getUserAchievement = (definition: AchievementDefinition) => {
    return achievements.find(a => a.achievementType === definition.type);
  };

  const isUnlocked = (definition: AchievementDefinition) => {
    return !!getUserAchievement(definition);
  };

  const getProgress = (definition: AchievementDefinition): number => {
    // Mock progress for demo - in real app, this would come from user stats
    if (isUnlocked(definition)) return 100;
    
    // Show partial progress for some achievements
    if (definition.type === "save_100") return 65;
    if (definition.type === "streak_7") return 43;
    if (definition.type === "suggestions_10") return 70;
    
    return 0;
  };

  const filteredAchievements = selectedCategory === "all" 
    ? ACHIEVEMENT_DEFINITIONS 
    : ACHIEVEMENT_DEFINITIONS.filter(a => a.category === selectedCategory);

  const categories = [
    { value: "all", label: "All", count: ACHIEVEMENT_DEFINITIONS.length },
    { value: "savings", label: "Savings", count: ACHIEVEMENT_DEFINITIONS.filter(a => a.category === "savings").length },
    { value: "engagement", label: "Engagement", count: ACHIEVEMENT_DEFINITIONS.filter(a => a.category === "engagement").length },
    { value: "social", label: "Social", count: ACHIEVEMENT_DEFINITIONS.filter(a => a.category === "social").length },
    { value: "challenges", label: "Challenges", count: ACHIEVEMENT_DEFINITIONS.filter(a => a.category === "challenges").length },
  ];

  const stats = {
    totalUnlocked: achievements.length,
    totalAchievements: ACHIEVEMENT_DEFINITIONS.length,
    totalPoints: achievements.reduce((sum, a) => sum + a.pointsAwarded, 0),
  };

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Unlocked</div>
                <div className="text-2xl font-bold" data-testid="text-achievements-unlocked">
                  {stats.totalUnlocked}/{stats.totalAchievements}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-4/10 to-chart-2/10 border-chart-4/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-chart-4/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-4" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Points</div>
                <div className="text-2xl font-bold text-chart-4" data-testid="text-achievement-points">
                  {stats.totalPoints}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Completion</div>
                <div className="text-2xl font-bold text-green-500" data-testid="text-achievement-completion">
                  {Math.round((stats.totalUnlocked / stats.totalAchievements) * 100)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <TabsList className="w-full justify-start gap-2" data-testid="tabs-achievement-categories">
          {categories.map((cat) => (
            <TabsTrigger 
              key={cat.value} 
              value={cat.value}
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-chart-2"
              data-testid={`tab-category-${cat.value}`}
            >
              {cat.label}
              <Badge variant="secondary" className="ml-2 text-xs">
                {cat.count}
              </Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {/* Achievement Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((achievement) => {
              const unlocked = isUnlocked(achievement);
              const progress = getProgress(achievement);
              const Icon = achievement.icon;

              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ scale: 1.02 }}
                  data-testid={`card-achievement-${achievement.id}`}
                >
                  <Card 
                    className={`relative overflow-hidden cursor-pointer transition-all ${
                      unlocked 
                        ? 'hover-elevate border-primary/40' 
                        : 'opacity-60 hover:opacity-80'
                    }`}
                    onClick={() => setSelectedAchievement(achievement)}
                  >
                    {/* Gradient Background */}
                    {unlocked && (
                      <div className={`absolute inset-0 bg-gradient-to-br ${achievement.gradientFrom} ${achievement.gradientTo} opacity-10`} />
                    )}
                    
                    <CardContent className="p-6 relative">
                      {/* Icon */}
                      <div className="flex items-start justify-between mb-4">
                        <div 
                          className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                            unlocked 
                              ? `bg-gradient-to-br ${achievement.gradientFrom} ${achievement.gradientTo}` 
                              : 'bg-muted'
                          }`}
                        >
                          {unlocked ? (
                            <Icon className="w-8 h-8 text-white" />
                          ) : (
                            <Lock className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                        
                        {unlocked && (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 260, damping: 20 }}
                          >
                            <Badge 
                              variant="default" 
                              className={`bg-gradient-to-r ${achievement.gradientFrom} ${achievement.gradientTo} text-white border-0`}
                              data-testid="badge-unlocked"
                            >
                              Unlocked!
                            </Badge>
                          </motion.div>
                        )}
                      </div>

                      {/* Title & Description */}
                      <h3 className="font-bold text-lg mb-2" data-testid="text-achievement-title">
                        {achievement.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4" data-testid="text-achievement-description">
                        {achievement.description}
                      </p>

                      {/* Progress Bar */}
                      {!unlocked && progress > 0 && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-semibold">{progress}%</span>
                          </div>
                          <Progress value={progress} className="h-2" data-testid="progress-achievement" />
                        </div>
                      )}

                      {/* Points */}
                      <div className="flex items-center gap-1 mt-4">
                        <Sparkles className={`w-4 h-4 ${unlocked ? 'text-chart-4' : 'text-muted-foreground'}`} />
                        <span className={`text-sm font-semibold ${unlocked ? 'text-chart-4' : 'text-muted-foreground'}`}>
                          {achievement.points} points
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Achievement Detail Modal */}
      <Dialog open={!!selectedAchievement} onOpenChange={() => setSelectedAchievement(null)}>
        <DialogContent className="sm:max-w-md" data-testid="modal-achievement-details">
          {selectedAchievement && (
            <>
              <DialogHeader>
                <div className="flex justify-center mb-4">
                  <div 
                    className={`w-24 h-24 rounded-3xl flex items-center justify-center bg-gradient-to-br ${selectedAchievement.gradientFrom} ${selectedAchievement.gradientTo}`}
                  >
                    <selectedAchievement.icon className="w-12 h-12 text-white" />
                  </div>
                </div>
                <DialogTitle className="text-center text-2xl" data-testid="text-modal-achievement-title">
                  {selectedAchievement.title}
                </DialogTitle>
                <DialogDescription className="text-center">
                  {selectedAchievement.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Points Earned */}
                <div className="flex items-center justify-center gap-2 p-4 rounded-lg bg-muted/50">
                  <Sparkles className="w-5 h-5 text-chart-4" />
                  <span className="text-lg font-bold text-chart-4">
                    +{selectedAchievement.points} Points
                  </span>
                </div>

                {/* Category Badge */}
                <div className="flex justify-center">
                  <Badge variant="outline" className="capitalize">
                    {selectedAchievement.category}
                  </Badge>
                </div>

                {/* Share Button */}
                {isUnlocked(selectedAchievement) && (
                  <Button 
                    className={`w-full bg-gradient-to-r ${selectedAchievement.gradientFrom} ${selectedAchievement.gradientTo} hover:opacity-90`}
                    onClick={() => handleShare(selectedAchievement)}
                    data-testid="button-share-achievement"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share Achievement
                  </Button>
                )}

                {/* Progress for locked achievements */}
                {!isUnlocked(selectedAchievement) && getProgress(selectedAchievement) > 0 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Your Progress</span>
                      <span className="font-semibold">{getProgress(selectedAchievement)}%</span>
                    </div>
                    <Progress value={getProgress(selectedAchievement)} className="h-3" />
                    <p className="text-xs text-center text-muted-foreground">
                      Keep going! You're making great progress!
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
