import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendIndicator } from "@/components/ui/trend-indicator";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Line, ComposedChart } from "recharts";
import { EnhancedTooltip } from "./enhanced-tooltip";
import { useMemo, useState } from "react";
import type { Transaction } from "@shared/schema";
import { startOfMonth, endOfMonth, subMonths, format, eachMonthOfInterval, subYears, eachDayOfInterval } from "date-fns";

interface ComparisonChartProps {
  transactions?: Transaction[];
  "data-testid"?: string;
}

export function ComparisonChart({ transactions, "data-testid": testId }: ComparisonChartProps) {
  const [view, setView] = useState<"month" | "year">("month");

  const monthOverMonthData = useMemo(() => {
    if (!transactions) return [];

    const now = new Date();
    const currentMonth = startOfMonth(now);
    const previousMonth = startOfMonth(subMonths(now, 1));

    const months = [previousMonth, currentMonth];
    
    return months.map(month => {
      const monthEnd = endOfMonth(month);
      const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date >= month && date <= monthEnd;
      });

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      return {
        month: format(month, 'MMM yyyy'),
        income,
        expenses,
        net: income - expenses,
      };
    });
  }, [transactions]);

  const yearOverYearData = useMemo(() => {
    if (!transactions) return [];

    const now = new Date();
    const currentYearStart = new Date(now.getFullYear(), 0, 1);
    const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);

    const months = eachMonthOfInterval({
      start: lastYearStart,
      end: now,
    });

    const grouped = months.reduce((acc, month) => {
      const monthKey = format(month, 'MMM');
      const year = format(month, 'yyyy');
      const monthEnd = endOfMonth(month);

      const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date >= month && date <= monthEnd;
      });

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      if (!acc[monthKey]) {
        acc[monthKey] = { month: monthKey, currentYear: 0, lastYear: 0 };
      }

      if (year === now.getFullYear().toString()) {
        acc[monthKey].currentYear = income - expenses;
      } else {
        acc[monthKey].lastYear = income - expenses;
      }

      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped);
  }, [transactions]);

  const comparison = useMemo(() => {
    if (monthOverMonthData.length < 2) return null;
    
    const current = monthOverMonthData[1];
    const previous = monthOverMonthData[0];

    return {
      income: {
        current: current.income,
        previous: previous.income,
        change: current.income - previous.income,
      },
      expenses: {
        current: current.expenses,
        previous: previous.expenses,
        change: current.expenses - previous.expenses,
      },
      net: {
        current: current.net,
        previous: previous.net,
        change: current.net - previous.net,
      },
    };
  }, [monthOverMonthData]);

  return (
    <Card data-testid={testId}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Financial Comparison</CardTitle>
            <CardDescription>Compare your financial performance over time</CardDescription>
          </div>
          <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-auto">
            <TabsList>
              <TabsTrigger value="month" data-testid="tab-month">Month over Month</TabsTrigger>
              <TabsTrigger value="year" data-testid="tab-year">Year over Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Cards */}
        {view === "month" && comparison && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-chart-4/20">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Income</div>
                  <div className="text-2xl font-bold">${comparison.income.current.toFixed(0)}</div>
                  <TrendIndicator
                    value={comparison.income.current}
                    previousValue={comparison.income.previous}
                    label="month"
                    size="sm"
                    showMessage={true}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-destructive/20">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Expenses</div>
                  <div className="text-2xl font-bold">${comparison.expenses.current.toFixed(0)}</div>
                  <TrendIndicator
                    value={comparison.expenses.current}
                    previousValue={comparison.expenses.previous}
                    label="month"
                    size="sm"
                    showMessage={true}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Net</div>
                  <div className="text-2xl font-bold">${comparison.net.current.toFixed(0)}</div>
                  <TrendIndicator
                    value={comparison.net.current}
                    previousValue={comparison.net.previous}
                    label="month"
                    size="sm"
                    showMessage={true}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Chart */}
        <div className="h-80">
          {view === "month" && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthOverMonthData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip content={<EnhancedTooltip />} />
                <Legend />
                <Bar dataKey="income" fill="hsl(var(--chart-4))" radius={[8, 8, 0, 0]} name="Income" />
                <Bar dataKey="expenses" fill="hsl(var(--destructive))" radius={[8, 8, 0, 0]} name="Expenses" />
                <Bar dataKey="net" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} name="Net" />
              </BarChart>
            </ResponsiveContainer>
          )}
          {view === "year" && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={yearOverYearData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip content={<EnhancedTooltip />} />
                <Legend />
                <Bar dataKey="lastYear" fill="hsl(var(--muted-foreground))" radius={[8, 8, 0, 0]} name="Last Year" opacity={0.6} />
                <Bar dataKey="currentYear" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} name="This Year" />
                <Line type="monotone" dataKey="currentYear" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} name="Trend" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
