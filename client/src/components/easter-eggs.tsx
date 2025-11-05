import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Confetti } from "@/components/confetti";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "KeyB",
  "KeyA",
];

const CONSOLE_MESSAGES = [
  "💰 SaverFlow tip: The best time to save was yesterday. The second best time is now!",
  "🚀 You're doing great! Keep up the financial momentum!",
  "✨ Easter egg discovered! You found the secret developer console messages!",
  "🎯 Pro tip: Small consistent savings beat large sporadic ones!",
  "🌟 Financial wisdom: It's not about timing the market, it's about time in the market.",
  "💎 Remember: A budget is telling your money where to go instead of wondering where it went.",
  "🎉 Congrats on checking the console! Here's a virtual high-five! ✋",
];

export function EasterEggs() {
  const [konamiProgress, setKonamiProgress] = useState(0);
  const [konamiActivated, setKonamiActivated] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { toast } = useToast();

  const unlockAchievementMutation = useMutation({
    mutationFn: async (achievementType: string) => {
      return apiRequest("POST", "/api/gamification/achievements/unlock", {
        achievementType,
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/achievements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/stats"] });
    },
  });

  useEffect(() => {
    // Log console messages on load
    const randomMessage = CONSOLE_MESSAGES[Math.floor(Math.random() * CONSOLE_MESSAGES.length)];
    console.log(
      "%c" + randomMessage,
      "color: hsl(var(--primary)); font-size: 14px; font-weight: bold; padding: 10px;"
    );

    // Log ASCII art
    console.log(
      `%c
  ____                      _____ _               
 / ___|  __ ___   _____ _ _|  ___| | _____      __
 \\___ \\ / _\` \\ \\ / / _ \\ '__| |_  | |/ _ \\ \\ /\\ / /
  ___) | (_| |\\ V /  __/ |  |  _| | | (_) \\ V  V / 
 |____/ \\__,_| \\_/ \\___|_|  |_|   |_|\\___/ \\_/\\_/  
                                                    
    Making finance fun, one save at a time! 💰
    `,
      "color: hsl(var(--primary)); font-weight: bold;"
    );

    console.log(
      "%cHey there, curious developer! 👋\nTry entering the Konami code for a surprise! 🎮",
      "color: hsl(var(--accent)); font-size: 13px; padding: 5px;"
    );

    // Easter egg: Special message on specific dates
    const today = new Date();
    const isNewYear = today.getMonth() === 0 && today.getDate() === 1;
    const isHalloween = today.getMonth() === 9 && today.getDate() === 31;
    const isChristmas = today.getMonth() === 11 && today.getDate() === 25;

    if (isNewYear) {
      console.log(
        "%c🎆 Happy New Year! Start fresh with new financial goals!",
        "color: gold; font-size: 16px; font-weight: bold;"
      );
    } else if (isHalloween) {
      console.log(
        "%c🎃 Happy Halloween! Don't let scary spending haunt your budget!",
        "color: orange; font-size: 16px; font-weight: bold;"
      );
    } else if (isChristmas) {
      console.log(
        "%c🎄 Merry Christmas! The best gift is financial security!",
        "color: green; font-size: 16px; font-weight: bold;"
      );
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const expectedKey = KONAMI_CODE[konamiProgress];

      if (e.code === expectedKey) {
        const nextProgress = konamiProgress + 1;
        setKonamiProgress(nextProgress);

        if (nextProgress === KONAMI_CODE.length && !konamiActivated) {
          setKonamiActivated(true);
          setShowConfetti(true);
          
          toast({
            title: "🎮 Konami Code Activated!",
            description: "You've unlocked a hidden achievement! Keep being awesome!",
          });

          console.log(
            "%c🎉 KONAMI CODE ACTIVATED! 🎉\nYou're a true gamer at heart!",
            "color: hsl(var(--primary)); font-size: 20px; font-weight: bold; padding: 15px; background: hsl(var(--primary) / 0.1); border-radius: 5px;"
          );

          // Unlock hidden achievement
          unlockAchievementMutation.mutate("konami_code");

          // Reset after activation
          setTimeout(() => {
            setKonamiProgress(0);
          }, 1000);
        }
      } else {
        setKonamiProgress(0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [konamiProgress, konamiActivated, toast, unlockAchievementMutation]);

  // Check for special click combinations
  useEffect(() => {
    let clickCount = 0;
    let clickTimer: NodeJS.Timeout;

    const handleTripleClick = () => {
      clickCount++;

      if (clickCount === 1) {
        clickTimer = setTimeout(() => {
          clickCount = 0;
        }, 1000);
      }

      if (clickCount === 7) {
        console.log(
          "%c🌟 Secret Click Combo! You're persistent!",
          "color: hsl(var(--accent)); font-size: 16px; font-weight: bold;"
        );
        unlockAchievementMutation.mutate("secret_clicker");
        clickCount = 0;
        clearTimeout(clickTimer);
      }
    };

    // Add to logo or a specific element
    document.addEventListener("click", handleTripleClick);

    return () => {
      document.removeEventListener("click", handleTripleClick);
      clearTimeout(clickTimer);
    };
  }, [unlockAchievementMutation]);

  return (
    <>
      <Confetti show={showConfetti} onComplete={() => setShowConfetti(false)} />
    </>
  );
}

// Developer console greeting
export function initializeEasterEggs() {
  const styles = {
    header: "color: hsl(var(--primary)); font-size: 24px; font-weight: bold;",
    subheader: "color: hsl(var(--accent)); font-size: 14px;",
    message: "color: hsl(var(--foreground)); font-size: 12px;",
  };

  console.clear();
  console.log("%cWelcome to SaverFlow! 💰", styles.header);
  console.log("%cMaking personal finance delightful", styles.subheader);
  console.log("%c\nLooking for easter eggs? Try these:", styles.message);
  console.log("  • Enter the Konami code 🎮");
  console.log("  • Click around to find secret combos 🖱️");
  console.log("  • Check back on special dates 📅");
  console.log("  • Keep exploring... there's more! ✨\n");
}
