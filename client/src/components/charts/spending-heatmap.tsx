import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { Transaction } from "@shared/schema";
import { startOfMonth, endOfMonth, eachDayOfInterval, format, addMonths, subMonths, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface SpendingHeatmapProps {
  transactions?: Transaction[];
  "data-testid"?: string;
}

type DayData = {
  date: Date;
  amount: number;
  count: number;
  formatted: string;
  intensity: number;
};

export function SpendingHeatmap({ transactions, "data-testid": testId }: SpendingHeatmapProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const heatmapData = useMemo(() => {
    if (!transactions) return [];

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // Calculate spending for each day
    const dailySpending = days.map(day => {
      const dayTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return isSameDay(transactionDate, day) && t.type === 'expense';
      });

      const amount = dayTransactions.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      const count = dayTransactions.length;

      return {
        date: day,
        amount,
        count,
        formatted: format(day, 'MMM d, yyyy'),
      };
    });

    // Find max for color scaling
    const maxAmount = Math.max(...dailySpending.map(d => d.amount), 1);

    return dailySpending.map(day => ({
      ...day,
      intensity: day.amount / maxAmount,
    }));
  }, [transactions, currentMonth]);

  // Organize into weeks
  const weeks = useMemo(() => {
    const weekGroups: (DayData | null)[][] = [];
    let currentWeek: (DayData | null)[] = [];

    // Pad start of month
    const firstDay = heatmapData[0]?.date;
    if (firstDay) {
      const dayOfWeek = firstDay.getDay();
      for (let i = 0; i < dayOfWeek; i++) {
        currentWeek.push(null as any);
      }
    }

    heatmapData.forEach((day, index) => {
      currentWeek.push(day);
      if (day.date.getDay() === 6 || index === heatmapData.length - 1) {
        // Pad end of week
        while (currentWeek.length < 7) {
          currentWeek.push(null as any);
        }
        weekGroups.push(currentWeek);
        currentWeek = [];
      }
    });

    return weekGroups;
  }, [heatmapData]);

  const getColor = (intensity: number) => {
    if (intensity === 0) return "bg-muted/20";
    if (intensity < 0.2) return "bg-chart-4/20";
    if (intensity < 0.4) return "bg-chart-4/40";
    if (intensity < 0.6) return "bg-primary/40";
    if (intensity < 0.8) return "bg-primary/60";
    return "bg-primary/80";
  };

  const totalSpending = heatmapData.reduce((sum, day) => sum + day.amount, 0);
  const avgDaily = totalSpending / heatmapData.length;
  const totalTransactions = heatmapData.reduce((sum, day) => sum + day.count, 0);

  return (
    <Card data-testid={testId}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Spending Heatmap</CardTitle>
            <CardDescription>Daily spending patterns - darker colors mean more spending</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              data-testid="button-prev-month"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="text-sm font-medium min-w-[120px] text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              disabled={currentMonth >= new Date()}
              data-testid="button-next-month"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Total Spending</div>
            <div className="text-2xl font-bold">${totalSpending.toFixed(2)}</div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Daily Average</div>
            <div className="text-2xl font-bold">${avgDaily.toFixed(2)}</div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Transactions</div>
            <div className="text-2xl font-bold">{totalTransactions}</div>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="space-y-2">
          {/* Day labels */}
          <div className="grid grid-cols-7 gap-2 text-xs text-muted-foreground text-center">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Calendar grid */}
          <TooltipProvider>
            <div className="space-y-2">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="grid grid-cols-7 gap-2">
                  {week.map((day, dayIndex) => (
                    <div key={dayIndex}>
                      {day ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`aspect-square rounded-md border transition-all hover:scale-110 hover:border-primary cursor-pointer ${getColor(day.intensity)}`}
                              data-testid={`heatmap-day-${format(day.date, 'yyyy-MM-dd')}`}
                            >
                              <div className="flex items-center justify-center h-full text-xs font-medium">
                                {format(day.date, 'd')}
                              </div>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="space-y-1">
                              <div className="font-medium">{day.formatted}</div>
                              <div className="text-sm">
                                Spent: <span className="font-semibold">${day.amount.toFixed(2)}</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {day.count} {day.count === 1 ? 'transaction' : 'transactions'}
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <div className="aspect-square" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </TooltipProvider>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 rounded bg-muted/20" />
            <div className="w-4 h-4 rounded bg-chart-4/20" />
            <div className="w-4 h-4 rounded bg-chart-4/40" />
            <div className="w-4 h-4 rounded bg-primary/40" />
            <div className="w-4 h-4 rounded bg-primary/60" />
            <div className="w-4 h-4 rounded bg-primary/80" />
          </div>
          <span>More</span>
        </div>
      </CardContent>
    </Card>
  );
}
