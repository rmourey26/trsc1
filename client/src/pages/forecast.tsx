import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { TermTooltip } from "@/components/term-tooltip";
import { AIDisclosure } from "@/components/ai-disclosure";
import { AlertTriangle } from "lucide-react";

type ForecastPeriod = "30" | "60" | "90";

export default function Forecast() {
  const [period, setPeriod] = useState<ForecastPeriod>("30");

  const { data: forecastData, isLoading } = useQuery<{
    period: number;
    currentBalance: string;
    projectedBalance: string;
    balanceChange: string;
    confidence: number;
    avgDailyIncome: string;
    avgDailyExpense: string;
    avgDailyNet: string;
    forecastPoints: Array<{ day: number; balance: number; date: string }>;
  }>({
    queryKey: ["/api/forecast", period],
  });

  // Transform forecast data for chart visualization
  const chartData = forecastData?.forecastPoints.map(point => ({
    day: `Day ${point.day}`,
    balance: point.balance,
    predicted: point.balance,
  })) || [];

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-hidden">
      <div className="space-y-3 sm:space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">The answer to "Will I be okay?"</h1>
          <p className="text-sm sm:text-base md:text-lg text-muted-foreground mt-2">Based on what you actually spend, not what you think you should</p>
        </div>
        
        {/* AI Disclosure */}
        <AIDisclosure variant="full" />
        
        {/* Financial Disclaimer */}
        <Card className="bg-muted/30 border-border">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold">Not Financial Advice</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  These forecasts are probabilistic estimates based on your historical spending patterns. They are for informational purposes only and should not be considered financial, investment, or tax advice. SaverFlow is not a bank or licensed financial advisor. Actual results may vary significantly. Consult a licensed professional for personalized guidance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={period} onValueChange={(v) => setPeriod(v as ForecastPeriod)}>
        <TabsList>
          <TabsTrigger value="30" data-testid="tab-30-days">30 Days</TabsTrigger>
          <TabsTrigger value="60" data-testid="tab-60-days">60 Days</TabsTrigger>
          <TabsTrigger value="90" data-testid="tab-90-days">90 Days</TabsTrigger>
        </TabsList>

        <TabsContent value={period} className="space-y-4 sm:space-y-6 mt-4 sm:mt-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="h-8 sm:h-10 bg-muted rounded animate-pulse" />
                ) : (
                  <>
                    <div className="text-2xl sm:text-3xl font-bold" data-testid="text-current-balance">
                      ${forecastData?.currentBalance || "0.00"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Right now</p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 sm:pb-3">
                <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                  Projected Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="h-8 sm:h-10 bg-muted rounded animate-pulse" />
                ) : (
                  <>
                    <div className={`text-2xl sm:text-3xl font-bold ${parseFloat(forecastData?.balanceChange || "0") >= 0 ? 'text-chart-4' : 'text-destructive'}`} data-testid="text-projected-balance">
                      ${forecastData?.projectedBalance || "0.00"}
                    </div>
                    <p className={`text-xs mt-1 ${parseFloat(forecastData?.balanceChange || "0") >= 0 ? 'text-chart-4' : 'text-destructive'}`} data-testid="text-balance-change">
                      {parseFloat(forecastData?.balanceChange || "0") >= 0 ? '+' : ''}${forecastData?.balanceChange || "0.00"} in {period} days
                    </p>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                  Forecast Confidence
                  <TermTooltip 
                    term="" 
                    definition="How reliable this forecast is, based on the consistency of your spending patterns. More data = higher confidence." 
                  />
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="h-10 bg-muted rounded animate-pulse" />
                ) : (
                  <>
                    <div className="flex items-baseline gap-2">
                      <div className="text-3xl font-bold" data-testid="text-confidence">{forecastData?.confidence || 0}%</div>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${
                        (forecastData?.confidence || 0) >= 70 ? 'bg-chart-4/10 text-chart-4' : 
                        (forecastData?.confidence || 0) >= 50 ? 'bg-primary/10 text-primary' : 
                        'bg-muted text-muted-foreground'
                      }`}>
                        {(forecastData?.confidence || 0) >= 70 ? 'High' : 
                         (forecastData?.confidence || 0) >= 50 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(forecastData?.confidence || 0) >= 70 ? 'Very reliable' : 
                       (forecastData?.confidence || 0) >= 50 ? 'Good estimate' : 'Need more data'}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <Card className="border-2 border-primary/10">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Where You're Headed</CardTitle>
                  <CardDescription className="mt-1.5">
                    Your projected balance for the next {period} days
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-sm font-medium text-primary">Live Forecast</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-hidden">
              {isLoading ? (
                <div className="h-[400px] flex items-center justify-center">
                  <div className="animate-pulse text-muted-foreground">Loading forecast...</div>
                </div>
              ) : (
                <div className="w-full overflow-hidden">
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                          <stop offset="50%" stopColor="hsl(var(--chart-2))" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="hsl(var(--chart-4))" stopOpacity={0.05}/>
                        </linearGradient>
                        <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="hsl(var(--primary))" />
                          <stop offset="50%" stopColor="hsl(var(--chart-2))" />
                          <stop offset="100%" stopColor="hsl(var(--chart-4))" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted/50" />
                      <XAxis 
                        dataKey="day" 
                        className="text-xs"
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                        label={{ value: 'Days from now', position: 'insideBottom', offset: -5, className: 'text-xs fill-muted-foreground' }}
                      />
                      <YAxis 
                        className="text-xs"
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) => `$${value}`}
                        label={{ value: 'Balance', angle: -90, position: 'insideLeft', className: 'text-xs fill-muted-foreground' }}
                        width={60}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "2px solid hsl(var(--primary))",
                          borderRadius: "var(--radius)",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        }}
                        labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "Projected Balance"]}
                        cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 2, strokeDasharray: '5 5' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="balance"
                        stroke="url(#strokeGradient)"
                        strokeWidth={3}
                        fill="url(#colorBalance)"
                        animationDuration={1000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Money Coming In</CardTitle>
                <CardDescription>Expected income over the next {period} days</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-5 bg-muted rounded animate-pulse" />
                    <div className="h-5 bg-muted rounded animate-pulse" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Daily Average</span>
                      <span className="font-semibold text-chart-4" data-testid="text-daily-income">
                        ${forecastData?.avgDailyIncome || "0.00"}
                      </span>
                    </div>
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Total Expected</span>
                        <span className="text-xl font-bold text-chart-4" data-testid="text-total-income">
                          ${(parseFloat(forecastData?.avgDailyIncome || "0") * parseInt(period)).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Based on last 30 days
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Money Going Out</CardTitle>
                <CardDescription>Expected expenses over the next {period} days</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-5 bg-muted rounded animate-pulse" />
                    <div className="h-5 bg-muted rounded animate-pulse" />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Daily Average</span>
                      <span className="font-semibold text-destructive" data-testid="text-daily-expense">
                        ${forecastData?.avgDailyExpense || "0.00"}
                      </span>
                    </div>
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">Total Expected</span>
                        <span className="text-xl font-bold text-destructive" data-testid="text-total-expense">
                          ${(parseFloat(forecastData?.avgDailyExpense || "0") * parseInt(period)).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Based on last 30 days
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {!isLoading && forecastData && (
            <Card className={`${forecastData.confidence < 30 || parseFloat(forecastData.balanceChange) < 0 ? 'bg-destructive/5 border-destructive/20' : 'bg-primary/5 border-primary/20'}`}>
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${forecastData.confidence < 30 || parseFloat(forecastData.balanceChange) < 0 ? 'bg-destructive/10' : 'bg-primary/10'}`}>
                    {forecastData.confidence < 30 || parseFloat(forecastData.balanceChange) < 0 ? (
                      <svg className="w-6 h-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-2">What this means for you</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-forecast-insight">
                      {forecastData.confidence < 30 ? (
                        <>
                          We're still learning how you actually spend. Give it a few more days and we'll show you exactly where you'll be. The more history we have, the more confident we can be.
                        </>
                      ) : parseFloat(forecastData.balanceChange) >= 0 ? (
                        <>
                          Good news: at this pace, you'll grow your balance by ${Math.abs(parseFloat(forecastData.balanceChange)).toFixed(2)} over the next {period} days. 
                          That's real money. Want to save some of it? Check your goals.
                        </>
                      ) : (
                        <>
                          Real talk: if things continue as they are, you might spend ${Math.abs(parseFloat(forecastData.balanceChange)).toFixed(2)} more than you'll earn over the next {period} days. 
                          No judgment—just a heads up so you can plan ahead.
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
