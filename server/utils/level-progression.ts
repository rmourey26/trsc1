/**
 * Level Progression System
 * 
 * Calculates user level based on total points earned.
 * Points have NO monetary value - they are purely for gamification and engagement.
 * 
 * Level definitions are imported from shared/level-constants.ts to ensure
 * consistency between frontend and backend.
 */

import { LEVEL_THRESHOLDS, MAX_LEVEL, getLevelName, getLevelDescription } from "@shared/level-constants";

export interface LevelInfo {
  level: number;
  pointsRequired: number;
  pointsToNextLevel: number;
  progressPercent: number;
  title: string;
  description: string;
}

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
