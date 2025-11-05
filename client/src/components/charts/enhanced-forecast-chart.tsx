import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RotateCcw, Download } from "lucide-react";
import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Brush,
  Legend,
  ReferenceLine,
} from "recharts";
import { EnhancedTooltip } from "./enhanced-tooltip";
import type { Transaction } from "@shared/schema";
import { format, addDays, eachDayOfInterval } from "date-fns";

interface EnhancedForecastChartProps {
  transactions?: Transaction[];
  balance?: number;
  forecastDays?: 30 | 60 | 90;
  "data-testid"?: string;
}

export function EnhancedForecastChart({
  transactions,
  balance = 0,
  forecastDays = 30,
  "data-testid": testId,
}: EnhancedForecastChartProps) {
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<30 | 60 | 90>(forecastDays);

  const forecastData = useMemo(() => {
    if (!transactions) return [];

    const now = new Date();
    const futureDate = addDays(now, selectedPeriod);
    const days = eachDayOfInterval({ start: now, end: futureDate });

    // Calculate average daily spending
    const expenses = transactions.filter(t => t.type === 'expense');
    const avgDailySpend = expenses.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0) / 30;

    let runningBalance = balance;
    let optimisticBalance = balance;
    let pessimisticBalance = balance;

    return days.map((day, index) => {
      // Conservative estimate (10% higher spending)
      pessimisticBalance -= avgDailySpend * 1.1;

      // Normal estimate
      runningBalance -= avgDailySpend;

      // Optimistic estimate (10% lower spending)
      optimisticBalance -= avgDailySpend * 0.9;

      return {
        date: format(day, 'MMM d'),
        fullDate: day,
        index,
        conservative: Math.max(0, pessimisticBalance),
        forecast: Math.max(0, runningBalance),
        optimistic: Math.max(0, optimisticBalance),
      };
    });
  }, [transactions, balance, selectedPeriod]);

  const handleResetZoom = () => {
    setZoomDomain(null);
  };

  const handleExport = () => {
    const csvContent = [
      ['Date', 'Conservative', 'Forecast', 'Optimistic'],
      ...forecastData.map(d => [d.date, d.conservative.toFixed(2), d.forecast.toFixed(2), d.optimistic.toFixed(2)])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forecast-${selectedPeriod}days-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card data-testid={testId} className="print:break-inside-avoid">
      <CardHeader>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <CardTitle>Balance Forecast</CardTitle>
            <CardDescription>
              Interactive forecast with zoom & pan controls
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Tabs 
              value={selectedPeriod.toString()} 
              onValueChange={(v) => setSelectedPeriod(parseInt(v) as 30 | 60 | 90)}
            >
              <TabsList>
                <TabsTrigger value="30" data-testid="tab-30days">30 days</TabsTrigger>
                <TabsTrigger value="60" data-testid="tab-60days">60 days</TabsTrigger>
                <TabsTrigger value="90" data-testid="tab-90days">90 days</TabsTrigger>
              </TabsList>
            </Tabs>
            {zoomDomain && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetZoom}
                data-testid="button-reset-zoom"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Zoom
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              data-testid="button-export-forecast"
              className="print:hidden"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Chart with Brush */}
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart 
              data={forecastData} 
              margin={{ top: 20, right: 20, left: 20, bottom: 80 }}
            >
              <defs>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOptimistic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-4))" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorConservative" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date"
                angle={-45}
                textAnchor="end"
                height={80}
                className="text-xs"
              />
              <YAxis 
                className="text-xs"
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<EnhancedTooltip formatter={(v: number) => `$${v.toFixed(2)}`} />} />
              <Legend 
                verticalAlign="top"
                height={36}
              />
              
              {/* Warning line at $0 */}
              <ReferenceLine 
                y={0} 
                stroke="hsl(var(--destructive))" 
                strokeDasharray="3 3"
                label={{ value: "Warning: $0", position: "insideBottomRight", fill: "hsl(var(--destructive))" }}
              />
              
              {/* Three scenario lines */}
              <Area
                type="monotone"
                dataKey="optimistic"
                stroke="hsl(var(--chart-4))"
                strokeWidth={2}
                fill="url(#colorOptimistic)"
                name="Optimistic"
                animationBegin={0}
                animationDuration={1000}
              />
              <Area
                type="monotone"
                dataKey="forecast"
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                fill="url(#colorForecast)"
                name="Expected"
                animationBegin={200}
                animationDuration={1000}
              />
              <Area
                type="monotone"
                dataKey="conservative"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                fill="url(#colorConservative)"
                name="Conservative"
                animationBegin={400}
                animationDuration={1000}
              />
              
              {/* Brush for zoom & pan */}
              <Brush 
                dataKey="date" 
                height={40}
                stroke="hsl(var(--primary))"
                fill="hsl(var(--muted))"
                travellerWidth={10}
                data-testid="chart-brush"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-3 pt-4 border-t">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">End Balance (Expected)</div>
            <div className="text-2xl font-bold">
              ${forecastData[forecastData.length - 1]?.forecast.toFixed(2) || '0.00'}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Best Case</div>
            <div className="text-2xl font-bold text-chart-4">
              ${forecastData[forecastData.length - 1]?.optimistic.toFixed(2) || '0.00'}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Worst Case</div>
            <div className="text-2xl font-bold text-destructive">
              ${forecastData[forecastData.length - 1]?.conservative.toFixed(2) || '0.00'}
            </div>
          </div>
        </div>

        {/* Help text */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          <strong>How to use:</strong> Drag the gray slider at the bottom to zoom into specific time periods. 
          Click and drag on the chart to pan through your forecast. Use the tabs to switch between different time horizons.
        </div>
      </CardContent>
    </Card>
  );
}
