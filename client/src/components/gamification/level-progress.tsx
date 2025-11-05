import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Trophy, 
  Star, 
  Sparkles, 
  Gift, 
  Share2, 
  Crown,
  Zap,
  TrendingUp
} from "lucide-react";
import confetti from "canvas-confetti";
import { useToast } from "@/hooks/use-toast";
import type { UserStats } from "@shared/schema";
import { 
  LEVEL_THRESHOLDS, 
  MAX_LEVEL, 
  getLevelName, 
  getLevelDescription,
  getPointsForLevel 
} from "@shared/level-constants";

interface LevelProgressProps {
  stats?: UserStats;
  showLevelUpModal?: boolean;
  onCloseLevelUpModal?: () => void;
}

export function LevelProgress({ stats, showLevelUpModal = false, onCloseLevelUpModal }: LevelProgressProps) {
  const [displayedPoints, setDisplayedPoints] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const { toast } = useToast();

  const currentLevel = stats?.level || 1;
  const totalPoints = stats?.totalPointsEarned || 0;
  const levelName = getLevelName(currentLevel);
  const levelDescription = getLevelDescription(currentLevel);

  // Calculate progress to next level
  const currentThreshold = getPointsForLevel(currentLevel);
  const nextThreshold = currentLevel >= MAX_LEVEL ? currentThreshold : getPointsForLevel(currentLevel + 1);
  const pointsInCurrentLevel = totalPoints - currentThreshold;
  const pointsNeededForNextLevel = nextThreshold - currentThreshold;
  const pointsToNextLevel = nextThreshold - totalPoints;
  const progress = pointsNeededForNextLevel > 0 
    ? (pointsInCurrentLevel / pointsNeededForNextLevel) * 100 
    : 100;

  // Animated XP counter
  useEffect(() => {
    if (totalPoints === 0) return;
    
    setIsAnimating(true);
    const duration = 1500;
    const steps = 60;
    const increment = totalPoints / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayedPoints(totalPoints);
        setIsAnimating(false);
        clearInterval(timer);
      } else {
        setDisplayedPoints(Math.floor(increment * currentStep));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [totalPoints]);

  const handleShare = () => {
    const text = `I'm Level ${currentLevel} (${levelName}) on SaverFlow with ${totalPoints} XP! 🎮`;
    
    if (navigator.share) {
      navigator.share({
        title: "SaverFlow Progress",
        text: text,
        url: window.location.origin,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text + " " + window.location.origin);
      toast({
        title: "Copied to clipboard!",
        description: "Share your progress on social media",
      });
    }

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#8B5CF6", "#3B82F6", "#10B981"],
    });
  };

  const triggerLevelUpCelebration = () => {
    // Confetti burst
    const count = 200;
    const defaults = {
      origin: { y: 0.7 }
    };

    function fire(particleRatio: number, opts: any) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
        colors: ["#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });

    fire(0.2, {
      spread: 60,
    });

    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2
    });

    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  useEffect(() => {
    if (showLevelUpModal) {
      triggerLevelUpCelebration();
    }
  }, [showLevelUpModal]);

  // Rewards for current level
  const levelRewards = [
    { icon: Gift, text: `${levelName} badge unlocked` },
    { icon: Sparkles, text: `+${getPointsForLevel(currentLevel)} XP milestone reached` },
    { icon: Star, text: "New achievements available" },
  ];

  return (
    <>
      <Card className="relative overflow-hidden" data-testid="card-level-progress">
        {/* Animated gradient background */}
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

        <CardContent className="p-8 relative">
          {/* Current Level Badge with Glow */}
          <div className="flex items-center justify-between mb-6">
            <motion.div
              className="flex items-center gap-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center"
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(139, 92, 246, 0.3)",
                    "0 0 30px rgba(139, 92, 246, 0.5)",
                    "0 0 20px rgba(139, 92, 246, 0.3)",
                  ],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Crown className="w-10 h-10 text-white" />
                <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-chart-4 to-chart-2 flex items-center justify-center text-white text-xs font-bold">
                  {currentLevel}
                </div>
              </motion.div>

              <div>
                <div className="text-sm text-muted-foreground font-medium">Current Level</div>
                <motion.h3 
                  className="text-3xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent"
                  data-testid="text-current-level-name"
                >
                  {levelName}
                </motion.h3>
                <p className="text-sm text-muted-foreground mt-1">{levelDescription}</p>
              </div>
            </motion.div>

            {/* XP Counter with Animation */}
            <div className="text-right">
              <div className="text-sm text-muted-foreground mb-1">Total XP</div>
              <motion.div 
                className="flex items-center gap-2 justify-end"
                key={displayedPoints}
              >
                <Sparkles className="w-5 h-5 text-chart-4" />
                <span className="text-3xl font-bold text-chart-4" data-testid="text-total-xp">
                  {displayedPoints.toLocaleString()}
                </span>
              </motion.div>
            </div>
          </div>

          {/* Progress to Next Level */}
          {currentLevel < MAX_LEVEL ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    Next: {getLevelName(currentLevel + 1)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-primary" data-testid="text-points-to-next-level">
                    {pointsToNextLevel.toLocaleString()} XP
                  </span>
                  <span className="text-xs text-muted-foreground">to go</span>
                </div>
              </div>

              {/* Animated Progress Bar */}
              <div className="relative">
                <Progress 
                  value={progress} 
                  className="h-4"
                  data-testid="progress-level"
                />
                <motion.div
                  className="absolute inset-0 h-4 rounded-full overflow-hidden pointer-events-none"
                  style={{
                    background: `linear-gradient(90deg, 
                      rgba(139, 92, 246, 0.3) 0%, 
                      rgba(59, 130, 246, 0.3) 50%, 
                      rgba(16, 185, 129, 0.3) 100%
                    )`,
                    width: `${progress}%`,
                  }}
                  animate={{
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>

              {/* Progress Details */}
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{pointsInCurrentLevel.toLocaleString()} XP</span>
                <span className="font-semibold">{Math.round(progress)}%</span>
                <span>{pointsNeededForNextLevel.toLocaleString()} XP</span>
              </div>
            </div>
          ) : (
            <motion.div
              className="text-center p-6 rounded-lg bg-gradient-to-r from-chart-4/20 to-chart-2/20"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <Trophy className="w-12 h-12 mx-auto mb-3 text-chart-4" />
              <h4 className="text-xl font-bold mb-2">Maximum Level Reached!</h4>
              <p className="text-sm text-muted-foreground">
                You've mastered SaverFlow! Keep building wealth! 🎉
              </p>
            </motion.div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{currentLevel}</div>
              <div className="text-xs text-muted-foreground">Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-2">{Math.round(progress)}%</div>
              <div className="text-xs text-muted-foreground">Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-4">{MAX_LEVEL - currentLevel}</div>
              <div className="text-xs text-muted-foreground">Levels Left</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Level Up Celebration Modal */}
      <Dialog open={showLevelUpModal} onOpenChange={onCloseLevelUpModal}>
        <DialogContent className="sm:max-w-md overflow-hidden" data-testid="modal-level-up">
          {/* Animated Background */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-primary/20 via-chart-2/20 to-chart-4/20"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          <div className="relative">
            <DialogHeader>
              {/* Pulsing Level Badge */}
              <motion.div 
                className="flex justify-center mb-6"
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="relative">
                  <motion.div 
                    className="w-32 h-32 rounded-3xl bg-gradient-to-br from-primary to-chart-2 flex flex-col items-center justify-center"
                    animate={{
                      boxShadow: [
                        "0 0 30px rgba(139, 92, 246, 0.5)",
                        "0 0 50px rgba(139, 92, 246, 0.8)",
                        "0 0 30px rgba(139, 92, 246, 0.5)",
                      ],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Trophy className="w-12 h-12 text-white mb-2" />
                    <span className="text-4xl font-bold text-white" data-testid="text-level-up-number">
                      {currentLevel}
                    </span>
                  </motion.div>

                  {/* Sparkle Effects */}
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute"
                      style={{
                        left: "50%",
                        top: "50%",
                      }}
                      animate={{
                        x: [0, (Math.cos(i * 45 * Math.PI / 180) * 60)],
                        y: [0, (Math.sin(i * 45 * Math.PI / 180) * 60)],
                        opacity: [1, 0],
                        scale: [1, 0],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                        ease: "easeOut",
                      }}
                    >
                      <Sparkles className="w-4 h-4 text-chart-4" />
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <DialogTitle className="text-center text-3xl mb-2">
                Level Up!
              </DialogTitle>
              <motion.p 
                className="text-center text-xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {levelName}
              </motion.p>
              <p className="text-center text-sm text-muted-foreground mt-2">
                {levelDescription}
              </p>
            </DialogHeader>

            {/* Rewards List */}
            <div className="space-y-3 my-6">
              <h4 className="font-semibold text-center mb-4">Rewards Unlocked</h4>
              {levelRewards.map((reward, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
                    <reward.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-medium">{reward.text}</span>
                </motion.div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleShare}
                data-testid="button-share-level"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button 
                className="flex-1 bg-gradient-to-r from-primary to-chart-2 hover:opacity-90"
                onClick={onCloseLevelUpModal}
                data-testid="button-close-level-up"
              >
                Continue
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
