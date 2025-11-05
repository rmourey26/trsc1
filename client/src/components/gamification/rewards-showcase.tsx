import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gift, 
  Trophy, 
  Star, 
  Palette, 
  Sparkles,
  Crown,
  Zap,
  Lock,
  CheckCircle2,
  TrendingUp,
  Award,
  Heart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

interface Reward {
  id: string;
  type: "badge" | "theme" | "avatar" | "feature";
  title: string;
  description: string;
  icon: any;
  gradient: string;
  unlocked: boolean;
  requirement: string;
  pointsCost?: number;
  isEquipped?: boolean;
}

export function RewardsShowcase() {
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const { toast } = useToast();

  // Mock rewards data
  const rewards: Reward[] = [
    // Badges
    {
      id: "badge_newbie",
      type: "badge",
      title: "Newbie",
      description: "Welcome to SaverFlow!",
      icon: Star,
      gradient: "from-blue-500 to-cyan-500",
      unlocked: true,
      requirement: "Create account",
      isEquipped: true,
    },
    {
      id: "badge_saver",
      type: "badge",
      title: "Super Saver",
      description: "Saved over $1,000",
      icon: Trophy,
      gradient: "from-yellow-500 to-orange-500",
      unlocked: true,
      requirement: "Save $1,000 total",
      isEquipped: false,
    },
    {
      id: "badge_streak",
      type: "badge",
      title: "Streak Master",
      description: "30-day streak achieved",
      icon: Zap,
      gradient: "from-orange-500 to-red-500",
      unlocked: true,
      requirement: "30-day streak",
      isEquipped: false,
    },
    {
      id: "badge_legend",
      type: "badge",
      title: "Flow Legend",
      description: "Reached Level 10",
      icon: Crown,
      gradient: "from-purple-500 to-pink-500",
      unlocked: false,
      requirement: "Reach Level 10",
    },

    // Themes
    {
      id: "theme_ocean",
      type: "theme",
      title: "Ocean Breeze",
      description: "Calm blue gradient theme",
      icon: Palette,
      gradient: "from-blue-400 to-cyan-400",
      unlocked: true,
      requirement: "Level 3",
      isEquipped: false,
    },
    {
      id: "theme_sunset",
      type: "theme",
      title: "Sunset Glow",
      description: "Warm orange gradient theme",
      icon: Palette,
      gradient: "from-orange-400 to-pink-400",
      unlocked: true,
      requirement: "Level 5",
      isEquipped: true,
    },
    {
      id: "theme_forest",
      type: "theme",
      title: "Forest Green",
      description: "Natural green gradient theme",
      icon: Palette,
      gradient: "from-green-400 to-emerald-400",
      unlocked: false,
      requirement: "Level 7",
      pointsCost: 1000,
    },
    {
      id: "theme_royal",
      type: "theme",
      title: "Royal Purple",
      description: "Premium purple gradient theme",
      icon: Palette,
      gradient: "from-purple-400 to-indigo-400",
      unlocked: false,
      requirement: "Level 10",
      pointsCost: 2000,
    },

    // Avatars
    {
      id: "avatar_star",
      type: "avatar",
      title: "Gold Star",
      description: "Shine bright like a star",
      icon: Star,
      gradient: "from-yellow-400 to-orange-400",
      unlocked: true,
      requirement: "Complete first goal",
    },
    {
      id: "avatar_diamond",
      type: "avatar",
      title: "Diamond",
      description: "Unbreakable saver",
      icon: Sparkles,
      gradient: "from-cyan-400 to-blue-400",
      unlocked: false,
      requirement: "Save $5,000",
      pointsCost: 1500,
    },

    // Features
    {
      id: "feature_analytics",
      type: "feature",
      title: "Advanced Analytics",
      description: "Unlock detailed spending insights",
      icon: TrendingUp,
      gradient: "from-indigo-500 to-purple-500",
      unlocked: true,
      requirement: "Level 4",
    },
    {
      id: "feature_forecasting",
      type: "feature",
      title: "90-Day Forecasting",
      description: "Extended cash flow predictions",
      icon: Award,
      gradient: "from-pink-500 to-rose-500",
      unlocked: false,
      requirement: "Level 8",
      pointsCost: 2500,
    },
  ];

  const handleEquip = (reward: Reward) => {
    if (!reward.unlocked) return;

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#8B5CF6", "#3B82F6", "#10B981"],
    });

    toast({
      title: `${reward.title} equipped!`,
      description: `Now using ${reward.title}`,
    });

    setSelectedReward(null);
  };

  const handleRedeem = (reward: Reward) => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#F59E0B", "#EAB308", "#FDE047"],
    });

    toast({
      title: "Reward unlocked!",
      description: `You've unlocked ${reward.title} for ${reward.pointsCost} points!`,
    });

    setSelectedReward(null);
  };

  const unlockedRewards = rewards.filter(r => r.unlocked);
  const lockedRewards = rewards.filter(r => !r.unlocked);

  const stats = {
    totalUnlocked: unlockedRewards.length,
    totalRewards: rewards.length,
    badges: rewards.filter(r => r.type === "badge" && r.unlocked).length,
    themes: rewards.filter(r => r.type === "theme" && r.unlocked).length,
    avatars: rewards.filter(r => r.type === "avatar" && r.unlocked).length,
    features: rewards.filter(r => r.type === "feature" && r.unlocked).length,
  };

  const getTypeIcon = (type: Reward["type"]) => {
    switch (type) {
      case "badge":
        return Trophy;
      case "theme":
        return Palette;
      case "avatar":
        return Star;
      case "feature":
        return Zap;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-to-br from-primary/10 to-chart-2/10 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Gift className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Total Rewards</div>
                <div className="text-2xl font-bold" data-testid="text-total-rewards">
                  {stats.totalUnlocked}/{stats.totalRewards}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-500" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Badges</div>
                <div className="text-2xl font-bold text-yellow-500" data-testid="text-badges">
                  {stats.badges}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Palette className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Themes</div>
                <div className="text-2xl font-bold text-purple-500" data-testid="text-themes">
                  {stats.themes}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Features</div>
                <div className="text-2xl font-bold text-blue-500" data-testid="text-features">
                  {stats.features}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rewards Tabs */}
      <Tabs defaultValue="unlocked" className="w-full">
        <TabsList className="grid w-full grid-cols-2" data-testid="tabs-rewards">
          <TabsTrigger value="unlocked">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Unlocked ({unlockedRewards.length})
          </TabsTrigger>
          <TabsTrigger value="locked">
            <Lock className="w-4 h-4 mr-2" />
            Locked ({lockedRewards.length})
          </TabsTrigger>
        </TabsList>

        {/* Unlocked Rewards */}
        <TabsContent value="unlocked" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unlockedRewards.map((reward, index) => {
              const Icon = reward.icon;
              const TypeIcon = getTypeIcon(reward.type);

              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className="hover-elevate cursor-pointer transition-all"
                    onClick={() => setSelectedReward(reward)}
                    data-testid={`card-reward-${reward.id}`}
                  >
                    <div className={`h-2 bg-gradient-to-r ${reward.gradient} rounded-t-lg`} />
                    
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br ${reward.gradient}`}>
                          <Icon className="w-8 h-8 text-white" />
                        </div>

                        {reward.isEquipped && (
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                            Equipped
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-bold text-lg mb-2" data-testid="text-reward-title">
                        {reward.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {reward.description}
                      </p>

                      <div className="flex items-center gap-2">
                        <TypeIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground capitalize">
                          {reward.type}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>

        {/* Locked Rewards */}
        <TabsContent value="locked" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lockedRewards.map((reward, index) => {
              const Icon = reward.icon;
              const TypeIcon = getTypeIcon(reward.type);

              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className="opacity-60 hover:opacity-80 cursor-pointer transition-all"
                    onClick={() => setSelectedReward(reward)}
                    data-testid={`card-locked-reward-${reward.id}`}
                  >
                    <div className={`h-2 bg-gradient-to-r ${reward.gradient} opacity-50 rounded-t-lg`} />
                    
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-muted">
                          <Lock className="w-8 h-8 text-muted-foreground" />
                        </div>

                        {reward.pointsCost && (
                          <Badge variant="outline">
                            <Sparkles className="w-3 h-3 mr-1" />
                            {reward.pointsCost}
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-bold text-lg mb-2">{reward.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {reward.description}
                      </p>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Lock className="w-4 h-4" />
                        <span>{reward.requirement}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Reward Detail Modal */}
      <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
        <DialogContent className="sm:max-w-md" data-testid="modal-reward-details">
          {selectedReward && (
            <>
              <DialogHeader>
                <div className="flex justify-center mb-4">
                  <div className={`w-24 h-24 rounded-3xl flex items-center justify-center ${
                    selectedReward.unlocked 
                      ? `bg-gradient-to-br ${selectedReward.gradient}` 
                      : 'bg-muted'
                  }`}>
                    {selectedReward.unlocked ? (
                      <selectedReward.icon className="w-12 h-12 text-white" />
                    ) : (
                      <Lock className="w-12 h-12 text-muted-foreground" />
                    )}
                  </div>
                </div>
                <DialogTitle className="text-center text-2xl" data-testid="text-modal-reward-title">
                  {selectedReward.title}
                </DialogTitle>
                <DialogDescription className="text-center">
                  {selectedReward.description}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Requirement */}
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="text-sm text-muted-foreground mb-1">Requirement</div>
                  <div className="font-semibold">{selectedReward.requirement}</div>
                </div>

                {/* Type Badge */}
                <div className="flex justify-center">
                  <Badge variant="outline" className="capitalize">
                    {selectedReward.type}
                  </Badge>
                </div>

                {/* Actions */}
                {selectedReward.unlocked ? (
                  <Button 
                    className={`w-full ${
                      selectedReward.isEquipped 
                        ? 'opacity-50 cursor-not-allowed' 
                        : `bg-gradient-to-r ${selectedReward.gradient} hover:opacity-90`
                    }`}
                    onClick={() => !selectedReward.isEquipped && handleEquip(selectedReward)}
                    disabled={selectedReward.isEquipped}
                    data-testid="button-equip-reward"
                  >
                    {selectedReward.isEquipped ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Currently Equipped
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 mr-2" />
                        Equip {selectedReward.type}
                      </>
                    )}
                  </Button>
                ) : (
                  <>
                    {selectedReward.pointsCost && (
                      <Button 
                        className={`w-full bg-gradient-to-r ${selectedReward.gradient} hover:opacity-90`}
                        onClick={() => handleRedeem(selectedReward)}
                        data-testid="button-redeem-reward"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Redeem for {selectedReward.pointsCost} Points
                      </Button>
                    )}
                    <p className="text-xs text-center text-muted-foreground">
                      Complete the requirement to unlock this reward
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
