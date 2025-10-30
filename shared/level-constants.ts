/**
 * Shared Level Progression Constants
 * 
 * Defines level thresholds and names used across both frontend and backend.
 * Points have NO monetary value - they are purely for gamification and engagement.
 * 
 * Design Philosophy:
 * - 10 levels total for simplicity and achievability
 * - Exponential growth curve to maintain engagement
 * - Financial wellness terminology that's approachable and motivating
 */

export interface LevelThreshold {
  level: number;
  points: number;
  title: string;
  description: string;
}

/**
 * Level thresholds - exponential growth to keep progression engaging
 * 
 * Early levels (1-3): Easy to achieve, encourage new users (0-500 points)
 * Mid levels (4-7): Moderate challenge, reward consistency (500-5500 points)
 * High levels (8-10): Significant achievement, for dedicated users (5500-20000 points)
 */
export const LEVEL_THRESHOLDS: readonly LevelThreshold[] = [
  { level: 1, points: 0, title: "Newbie", description: "Just getting started with SaverFlow" },
  { level: 2, points: 100, title: "Money Aware", description: "Learning the basics of flow" },
  { level: 3, points: 250, title: "Budget Builder", description: "Taking control of spending" },
  { level: 4, points: 500, title: "Flow Finder", description: "Understanding cash patterns" },
  { level: 5, points: 1000, title: "Savings Starter", description: "Building financial cushion" },
  { level: 6, points: 2000, title: "Cash Flow Pro", description: "Mastering money movement" },
  { level: 7, points: 3500, title: "Financial Guru", description: "Optimizing every dollar" },
  { level: 8, points: 5500, title: "Money Master", description: "Advanced financial wisdom" },
  { level: 9, points: 8000, title: "Wealth Wizard", description: "Exceptional flow control" },
  { level: 10, points: 12000, title: "Flow Legend", description: "Ultimate financial mastery" },
] as const;

/**
 * Maximum points threshold (for level 10+)
 */
export const MAX_LEVEL = 10;
export const MAX_POINTS_THRESHOLD = 20000;

/**
 * Get level name for a given level number
 */
export function getLevelName(level: number): string {
  if (level < 1 || level > MAX_LEVEL) return "Unknown";
  const threshold = LEVEL_THRESHOLDS.find(t => t.level === level);
  return threshold?.title || "Unknown";
}

/**
 * Get level description for a given level number
 */
export function getLevelDescription(level: number): string {
  if (level < 1 || level > MAX_LEVEL) return "";
  const threshold = LEVEL_THRESHOLDS.find(t => t.level === level);
  return threshold?.description || "";
}

/**
 * Get the points required to reach a specific level
 */
export function getPointsForLevel(level: number): number {
  if (level < 1) return 0;
  if (level > MAX_LEVEL) return MAX_POINTS_THRESHOLD;
  const threshold = LEVEL_THRESHOLDS.find(t => t.level === level);
  return threshold?.points || 0;
}
