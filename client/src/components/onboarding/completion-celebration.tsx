import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Target, Sparkles, ChevronRight, PartyPopper } from "lucide-react";
import confetti from "canvas-confetti";

interface CompletionCelebrationProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
  pointsEarned?: number;
  level?: number;
  achievementsUnlocked?: string[];
  onStartTutorial?: () => void;
}

export function CompletionCelebration({ 
  isOpen, 
  onClose, 
  userName,
  pointsEarned = 100,
  level = 1,
  achievementsUnlocked = [],
  onStartTutorial
}: CompletionCelebrationProps) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Trigger confetti
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.6 },
          colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.6 },
          colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };

      frame();

      // Show details after animation
      setTimeout(() => setShowDetails(true), 500);
    } else {
      setShowDetails(false);
    }
  }, [isOpen]);

  const achievements = [
    {
      icon: <Target className="w-5 h-5" />,
      title: "Goal Setter",
      description: "Created your first savings goal"
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "Quick Learner",
      description: "Completed onboarding"
    },
    {
      icon: <Star className="w-5 h-5" />,
      title: "Getting Started",
      description: "Started your savings journey"
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl border-2 border-primary" data-testid="dialog-completion-celebration">
        <div className="space-y-6 py-4">
          {/* Header with animation */}
          <AnimatePresence>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="text-center space-y-4"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary via-chart-2 to-chart-3 flex items-center justify-center mx-auto shadow-2xl">
                <Trophy className="w-10 h-10 text-white" />
              </div>

              <div>
                <h2 className="text-4xl font-bold tracking-tight mb-2">
                  🎉 Congratulations{userName ? `, ${userName}` : ""}!
                </h2>
                <p className="text-lg text-muted-foreground">
                  You've successfully set up SaverFlow
                </p>
              </div>

              {/* Points earned */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 via-chart-2/10 to-chart-3/10 border border-primary/20">
                <PartyPopper className="w-5 h-5 text-primary" />
                <span className="font-bold text-lg">+{pointsEarned} points earned!</span>
                <Badge variant="default" className="ml-1">Level {level}</Badge>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Unlocked features */}
          {showDetails && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h3 className="font-semibold text-lg mb-4">What's Unlocked</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {achievements.map((achievement, index) => (
                    <motion.div
                      key={index}
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                    >
                      <Card className="p-4 border-2 border-primary/20">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center mx-auto mb-3 text-white">
                          {achievement.icon}
                        </div>
                        <h4 className="font-semibold text-sm mb-1">{achievement.title}</h4>
                        <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Next steps */}
              <div className="p-4 rounded-lg bg-gradient-to-r from-primary/5 via-chart-2/5 to-chart-3/5 border border-primary/20">
                <h4 className="font-semibold mb-2 text-center">Ready to explore?</h4>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  Take a quick tour to discover all the powerful features SaverFlow has to offer
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  {onStartTutorial && (
                    <Button
                      onClick={() => {
                        onClose();
                        onStartTutorial();
                      }}
                      className="gap-2"
                      data-testid="button-start-tutorial"
                    >
                      <Sparkles className="w-4 h-4" />
                      Start Interactive Tour
                    </Button>
                  )}
                  
                  <Button
                    variant="outline"
                    onClick={onClose}
                    className="gap-2"
                    data-testid="button-explore-dashboard"
                  >
                    Explore Dashboard
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
