import type { VoiceCommand } from './types';

const KEYWORDS = {
  search: ['show me', 'find', 'search', 'what did i', 'how much'],
  filter: ['filter', 'only', 'exclude'],
  action: ['create', 'add', 'set', 'delete', 'remove'],
};

const CATEGORIES = ['groceries', 'coffee', 'food', 'shopping', 'transport', 'entertainment', 'utilities'];
const TIME_PATTERNS = ['this month', 'last month', 'this week', 'last week', 'today', 'yesterday'];

export function parseVoiceCommand(text: string): VoiceCommand {
  const lower = text.toLowerCase();
  
  let intent: VoiceCommand['intent'] = 'unknown';
  const params: Record<string, any> = {};
  
  for (const [key, keywords] of Object.entries(KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      intent = key as VoiceCommand['intent'];
      break;
    }
  }
  
  CATEGORIES.forEach(cat => {
    if (lower.includes(cat)) {
      params.category = cat;
    }
  });
  
  TIME_PATTERNS.forEach(pattern => {
    if (lower.includes(pattern)) {
      params.timeRange = pattern;
      params.dateFilter = getDateFilterFromTimeRange(pattern);
    }
  });
  
  const amountMatch = lower.match(/\$?(\d+(?:\.\d{2})?)/);
  if (amountMatch) {
    params.amount = parseFloat(amountMatch[1]);
  }
  
  if (lower.includes('goal') || lower.includes('save')) {
    params.relatedTo = 'goal';
  }
  
  return {
    text,
    intent,
    params,
  };
}

function getDateFilterFromTimeRange(range: string): { from: Date; to: Date } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (range) {
    case 'today':
      return { from: today, to: now };
    case 'yesterday':
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return { from: yesterday, to: today };
    case 'this week':
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      return { from: weekStart, to: now };
    case 'last week':
      const lastWeekEnd = new Date(today);
      lastWeekEnd.setDate(lastWeekEnd.getDate() - lastWeekEnd.getDay());
      const lastWeekStart = new Date(lastWeekEnd);
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);
      return { from: lastWeekStart, to: lastWeekEnd };
    case 'this month':
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: monthStart, to: now };
    case 'last month':
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      return { from: lastMonthStart, to: lastMonthEnd };
    default:
      return { from: today, to: now };
  }
}
