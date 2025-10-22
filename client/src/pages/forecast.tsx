import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

type ForecastPeriod = "30" | "60" | "90";

export default function Forecast() {
  const [period, setPeriod] = useState<ForecastPeriod>("30");

  const { data: forecastData, isLoading } = useQuery({
    queryKey: ["/api/forecast", period],
  });

  // Generate mock forecast data for visualization
  const generateForecastData = () => {
    const days = parseInt(period);
    const data = [];
    let balance = 5000;
    
    for (let i = 0; i <= days; i += days / 10) {
      const variance = Math.random() * 500 - 250;
      balance += variance;
      data.push({
        day: `Day ${Math.floor(i)}`,
        balance: Math.max(balance, 1000),
        predicted: Math.max(balance + (Math.random() * 300 - 150), 1000),
      });
    }
    return data;
  };

  const chartData = generateForecastData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Cash Flow Forecast</h1>
        <p className="text-muted-foreground mt-2">See where your money will be</p>
      </div>

      <Tabs value={period} onValueChange={(v) => setPeriod(v as ForecastPeriod)}>
        <TabsList>
          <TabsTrigger value="30" data-testid="tab-30-days">30 Days</TabsTrigger>
          <TabsTrigger value="60" data-testid="tab-60-days">60 Days</TabsTrigger>
          <TabsTrigger value="90" data-testid="tab-90-days">90 Days</TabsTrigger>
        </TabsList>

        <TabsContent value={period} className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Current Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">$5,247.00</div>
                <p className="text-xs text-muted-foreground mt-1">As of today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Projected Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">$6,890.00</div>
                <p className="text-xs text-chart-4 mt-1">+$1,643 in {period} days</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Confidence
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">87%</div>
                <p className="text-xs text-muted-foreground mt-1">Based on patterns</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Balance Projection</CardTitle>
              <CardDescription>
                Your estimated balance over the next {period} days
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-[400px] flex items-center justify-center">
                  <div className="animate-pulse text-muted-foreground">Loading forecast...</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="day" 
                      className="text-xs"
                      stroke="hsl(var(--muted-foreground))"
                    />
                    <YAxis 
                      className="text-xs"
                      stroke="hsl(var(--muted-foreground))"
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "var(--radius)",
                      }}
                      labelStyle={{ color: "hsl(var(--foreground))" }}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, "Balance"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fill="url(#colorBalance)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Income Forecast</CardTitle>
                <CardDescription>Expected income in {period} days</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Salary</span>
                  <span className="font-semibold text-chart-4">$4,200.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Freelance</span>
                  <span className="font-semibold text-chart-4">$1,500.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Other</span>
                  <span className="font-semibold text-chart-4">$300.00</span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Expected</span>
                    <span className="text-xl font-bold text-chart-4">$6,000.00</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expense Forecast</CardTitle>
                <CardDescription>Expected expenses in {period} days</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Housing</span>
                  <span className="font-semibold text-destructive">$1,800.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Food & Dining</span>
                  <span className="font-semibold text-destructive">$600.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Transportation</span>
                  <span className="font-semibold text-destructive">$400.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Other</span>
                  <span className="font-semibold text-destructive">$557.00</span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Expected</span>
                    <span className="text-xl font-bold text-destructive">$3,357.00</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">Forecast Insight</h4>
                  <p className="text-sm text-muted-foreground">
                    Based on your spending patterns, you're on track to save an extra $1,643 over the next {period} days. 
                    Consider setting up an automatic transfer to your savings goal to lock in this progress.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
