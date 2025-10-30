/**
 * Level Progression System
 * 
 * Defines level thresholds and calculates user level based on total points earned.
 * Points have NO monetary value - they are purely for gamification and engagement.
 */

export interface LevelInfo {
  level: number;
  pointsRequired: number;
  pointsToNextLevel: number;
  progressPercent: number;
  title: string;
  description: string;
}

/**
 * Level thresholds - exponential growth to keep progression engaging
 * 
 * Early levels: Easy to achieve, encourage new users
 * Mid levels: Moderate challenge, reward consistency
 * High levels: Significant achievement, for dedicated users
 */
export const LEVEL_THRESHOLDS = [
  { level: 1, points: 0, title: "Beginner", description: "Just getting started" },
  { level: 2, points: 100, title: "Learner", description: "Taking the first steps" },
  { level: 3, points: 250, title: "Explorer", description: "Discovering new habits" },
  { level: 4, points: 500, title: "Practitioner", description: "Building consistency" },
  { level: 5, points: 1000, title: "Strategist", description: "Planning ahead" },
  { level: 6, points: 1750, title: "Optimizer", description: "Fine-tuning finances" },
  { level: 7, points: 2750, title: "Expert", description: "Mastering the flow" },
  { level: 8, points: 4000, title: "Specialist", description: "Advanced techniques" },
  { level: 9, points: 6000, title: "Master", description: "Peak performance" },
  { level: 10, points: 8500, title: "Guru", description: "Financial wisdom achieved" },
  { level: 11, points: 11500, title: "Sage", description: "Leading by example" },
  { level: 12, points: 15000, title: "Champion", description: "Unstoppable momentum" },
  { level: 13, points: 19000, title: "Legend", description: "Inspiring others" },
  { level: 14, points: 24000, title: "Titan", description: "Exceptional dedication" },
  { level: 15, points: 30000, title: "Grandmaster", description: "Ultimate achievement" },
];

/**
 * Calculate user level and progression info based on total points
 */
export function calculateLevel(totalPoints: number): LevelInfo {
  // Find the current level based on points
  let currentLevel = 1;
  let currentThreshold = LEVEL_THRESHOLDS[0];
  
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalPoints >= LEVEL_THRESHOLDS[i].points) {
      currentLevel = LEVEL_THRESHOLDS[i].level;
      currentThreshold = LEVEL_THRESHOLDS[i];
      break;
    }
  }
  
  // Find next level threshold
  const nextLevelIndex = LEVEL_THRESHOLDS.findIndex(t => t.level === currentLevel + 1);
  const nextThreshold = nextLevelIndex >= 0 ? LEVEL_THRESHOLDS[nextLevelIndex] : null;
  
  // Calculate progress to next level
  let pointsToNextLevel = 0;
  let progressPercent = 0;
  
  if (nextThreshold) {
    const pointsInCurrentLevel = totalPoints - currentThreshold.points;
    const pointsNeededForNextLevel = nextThreshold.points - currentThreshold.points;
    pointsToNextLevel = nextThreshold.points - totalPoints;
    progressPercent = Math.min(100, (pointsInCurrentLevel / pointsNeededForNextLevel) * 100);
  } else {
    // Max level reached
    progressPercent = 100;
  }
  
  return {
    level: currentLevel,
    pointsRequired: currentThreshold.points,
    pointsToNextLevel,
    progressPercent: Math.round(progressPercent * 10) / 10, // Round to 1 decimal
    title: currentThreshold.title,
    description: currentThreshold.description,
  };
}

/**
 * Get level-up message when user advances to a new level
 */
export function getLevelUpMessage(newLevel: number): { title: string; message: string } | null {
  const levelInfo = LEVEL_THRESHOLDS.find(t => t.level === newLevel);
  
  if (!levelInfo) return null;
  
  return {
    title: `Level ${newLevel} Unlocked! 🎉`,
    message: `You've reached ${levelInfo.title} - ${levelInfo.description}`,
  };
}

/**
 * Check if points earned will cause a level up
 */
export function checkForLevelUp(currentPoints: number, pointsToAdd: number): {
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
} {
  const oldLevelInfo = calculateLevel(currentPoints);
  const newLevelInfo = calculateLevel(currentPoints + pointsToAdd);
  
  return {
    leveledUp: newLevelInfo.level > oldLevelInfo.level,
    oldLevel: oldLevelInfo.level,
    newLevel: newLevelInfo.level,
  };
}
