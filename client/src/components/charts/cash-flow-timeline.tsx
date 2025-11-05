import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Calendar, DollarSign, AlertCircle } from "lucide-react";
import { useMemo } from "react";
import type { Transaction } from "@shared/schema";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addDays, isSameDay } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Line, ComposedChart } from "recharts";
import { EnhancedTooltip } from "./enhanced-tooltip";

interface CashFlowTimelineProps {
  transactions?: Transaction[];
  balance?: number;
  forecastDays?: number;
  "data-testid"?: string;
}

export function CashFlowTimeline({ 
  transactions, 
  balance = 0,
  forecastDays = 30,
  "data-testid": testId 
}: CashFlowTimelineProps) {
  const { timelineData, milestones, summary } = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return { timelineData: [], milestones: [], summary: { totalInflow: 0, totalOutflow: 0, netFlow: 0 } };
    }

    const now = new Date();
    const futureDate = addDays(now, forecastDays);
    const days = eachDayOfInterval({ start: now, end: futureDate });

    let runningBalance = balance;
    let totalInflow = 0;
    let totalOutflow = 0;

    const timelineData = days.map(day => {
      // Get actual transactions for this day
      const dayTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return isSameDay(transactionDate, day);
      });

      const inflow = dayTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const outflow = dayTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      totalInflow += inflow;
      totalOutflow += outflow;

      const netFlow = inflow - outflow;
      runningBalance += netFlow;

      // Calculate confidence interval (wider for future predictions)
      const daysFromNow = Math.floor((day.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const confidenceWidth = daysFromNow * 5; // Wider interval further in future

      return {
        date: format(day, 'MMM d'),
        fullDate: day,
        balance: runningBalance,
        inflow,
        outflow,
        netFlow,
        isActual: day <= now,
        upperBound: runningBalance + confidenceWidth,
        lowerBound: Math.max(0, runningBalance - confidenceWidth),
      };
    });

    // Detect milestones
    const milestones = [];
    
    // Find payday (largest income transactions)
    const incomeTransactions = transactions
      .filter(t => t.type === 'income')
      .sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
    
    if (incomeTransactions.length > 0) {
      const payday = new Date(incomeTransactions[0].date);
      if (payday >= now && payday <= futureDate) {
        milestones.push({
          date: payday,
          type: 'payday',
          label: 'Expected Payday',
          amount: parseFloat(incomeTransactions[0].amount),
        });
      }
    }

    // Find large bills
    const largeExpenses = transactions
      .filter(t => t.type === 'expense' && Math.abs(parseFloat(t.amount)) > 100)
      .sort((a, b) => Math.abs(parseFloat(b.amount)) - Math.abs(parseFloat(a.amount)))
      .slice(0, 3);
    
    largeExpenses.forEach(expense => {
      const billDate = new Date(expense.date);
      if (billDate >= now && billDate <= futureDate) {
        milestones.push({
          date: billDate,
          type: 'bill',
          label: expense.description,
          amount: Math.abs(parseFloat(expense.amount)),
        });
      }
    });

    const summary = {
      totalInflow,
      totalOutflow,
      netFlow: totalInflow - totalOutflow,
    };

    return { timelineData, milestones, summary };
  }, [transactions, balance, forecastDays]);

  if (!transactions || transactions.length === 0) {
    return (
      <Card data-testid={testId}>
        <CardHeader>
          <CardTitle>Cash Flow Timeline</CardTitle>
          <CardDescription>Visualize your cash flow over time</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-sm text-muted-foreground">No transaction data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid={testId}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Cash Flow Timeline
        </CardTitle>
        <CardDescription>
          {forecastDays}-day forecast with confidence intervals
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-chart-4/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-chart-4/10">
                  <TrendingUp className="w-5 h-5 text-chart-4" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Total Inflow</div>
                  <div className="text-xl font-bold">${summary.totalInflow.toFixed(2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-destructive/10">
                  <TrendingDown className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Total Outflow</div>
                  <div className="text-xl font-bold">${summary.totalOutflow.toFixed(2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Net Flow</div>
                  <div className={`text-xl font-bold ${summary.netFlow >= 0 ? 'text-chart-4' : 'text-destructive'}`}>
                    ${summary.netFlow.toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline Chart */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={timelineData} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                className="text-xs"
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis className="text-xs" />
              <Tooltip content={<EnhancedTooltip formatter={(value: number) => `$${value.toFixed(2)}`} />} />
              
              {/* Confidence interval */}
              <Area 
                type="monotone" 
                dataKey="upperBound" 
                stroke="none"
                fill="hsl(var(--muted))" 
                fillOpacity={0.2}
              />
              <Area 
                type="monotone" 
                dataKey="lowerBound" 
                stroke="none"
                fill="hsl(var(--background))" 
                fillOpacity={1}
              />
              
              {/* Main balance line */}
              <Area
                type="monotone"
                dataKey="balance"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                fill="url(#colorBalance)"
              />
              
              {/* Today marker */}
              <ReferenceLine 
                x={format(new Date(), 'MMM d')} 
                stroke="hsl(var(--muted-foreground))" 
                strokeDasharray="3 3"
                label={{ value: "Today", position: "top" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Milestones */}
        {milestones.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              <span>Upcoming Milestones</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {milestones.map((milestone, index) => (
                <Card 
                  key={index} 
                  className={milestone.type === 'payday' ? 'border-chart-4/30' : 'border-destructive/30'}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <Badge variant={milestone.type === 'payday' ? 'default' : 'destructive'} className="mb-2">
                          {milestone.type === 'payday' ? 'Income' : 'Expense'}
                        </Badge>
                        <div className="text-sm font-medium truncate">{milestone.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {format(milestone.date, 'MMM d, yyyy')}
                        </div>
                      </div>
                      <div className={`text-lg font-bold ${milestone.type === 'payday' ? 'text-chart-4' : 'text-destructive'}`}>
                        ${milestone.amount.toFixed(0)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
