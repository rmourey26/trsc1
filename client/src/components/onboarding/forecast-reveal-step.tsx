import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Calendar, Target, Sparkles, Loader2, ChevronRight } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart } from "recharts";
import { motion } from "framer-motion";

interface ForecastRevealStepProps {
  onContinue: () => void;
}

export function ForecastRevealStep({ onContinue }: ForecastRevealStepProps) {
  const { data: forecast30, isLoading: loading30 } = useQuery<{
    period: number;
    currentBalance: string;
    projectedBalance: string;
    balanceChange: string;
    confidence: number;
    forecastPoints: Array<{ day: number; balance: number; date: string }>;
  }>({
    queryKey: ["/api/forecast", "30"],
  });

  const { data: forecast60, isLoading: loading60 } = useQuery<{
    period: number;
    currentBalance: string;
    projectedBalance: string;
    balanceChange: string;
    confidence: number;
  }>({
    queryKey: ["/api/forecast", "60"],
  });

  const { data: forecast90, isLoading: loading90 } = useQuery<{
    period: number;
    currentBalance: string;
    projectedBalance: string;
    balanceChange: string;
    confidence: number;
  }>({
    queryKey: ["/api/forecast", "90"],
  });

  const isLoading = loading30 || loading60 || loading90;

  const chartData = forecast30?.forecastPoints.map(point => ({
    day: point.day,
    balance: point.balance,
  })) || [];

  const currentBalance = parseFloat(forecast30?.currentBalance || "0");
  const balance30 = parseFloat(forecast30?.projectedBalance || "0");
  const balance60 = parseFloat(forecast60?.projectedBalance || "0");
  const balance90 = parseFloat(forecast90?.projectedBalance || "0");
  const confidence = forecast30?.confidence || 0;

  const change30 = parseFloat(forecast30?.balanceChange || "0");
  const isPositive = change30 >= 0;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold">Analyzing Your Money Flow...</h3>
          <p className="text-sm text-muted-foreground">
            Calculating your personalized 90-day forecast
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-3 pb-2"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-chart-2/10 border border-primary/20">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="font-semibold text-primary">Here's what the next 90 days look like</span>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          This is YOUR forecast, not a generic estimate. Based on your actual spending patterns.
        </p>
      </motion.div>

      {/* Current Balance Hero Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-chart-2/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Your Balance Today
              </CardTitle>
              <Badge variant="outline" className="font-normal">
                Starting Point
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-bold tracking-tight" data-testid="text-current-balance-reveal">
              ${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              This is your starting point. Let's see where you're headed.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* 30-Day Chart Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Your Money Trajectory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-40 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <defs>
                    <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="day" 
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) => `Day ${value}`}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) => `$${value}`}
                    width={60}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Balance"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#forecastGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Projection Cards Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="grid gap-4 sm:grid-cols-3"
      >
        {/* 30-Day Projection */}
        <Card className="border-chart-3/30 bg-gradient-to-br from-chart-3/5 to-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>30 Days</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold" data-testid="text-30-day-projection">
              ${balance30.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center gap-1 text-sm font-medium ${isPositive ? 'text-chart-4' : 'text-destructive'}`}>
              {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>
                {isPositive ? '+' : ''}${Math.abs(change30).toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 60-Day Projection */}
        <Card className="border-chart-4/30 bg-gradient-to-br from-chart-4/5 to-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>60 Days</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold" data-testid="text-60-day-projection">
              ${balance60.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center gap-1 text-sm font-medium ${balance60 >= currentBalance ? 'text-chart-4' : 'text-destructive'}`}>
              {balance60 >= currentBalance ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>
                {balance60 >= currentBalance ? '+' : ''}${(balance60 - currentBalance).toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* 90-Day Projection */}
        <Card className="border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              <span>90 Days</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold" data-testid="text-90-day-projection">
              ${balance90.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center gap-1 text-sm font-medium ${balance90 >= currentBalance ? 'text-chart-4' : 'text-destructive'}`}>
              {balance90 >= currentBalance ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              <span>
                {balance90 >= currentBalance ? '+' : ''}${(balance90 - currentBalance).toFixed(2)}
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Confidence & CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="space-y-4"
      >
        {/* Confidence Score */}
        <Card className="border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-chart-2 flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold">Forecast Confidence</h4>
                  <Badge variant={confidence >= 70 ? "default" : confidence >= 50 ? "secondary" : "outline"}>
                    {confidence}%
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {confidence >= 70 ? (
                    "High confidence - We have enough data to make accurate predictions."
                  ) : confidence >= 50 ? (
                    "Good estimate - Give us a few more days to increase accuracy."
                  ) : (
                    "Early estimate - The more you use SaverFlow, the better this gets."
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Improvement Potential */}
        <div className="p-4 rounded-lg bg-chart-4/10 border border-chart-4/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Improvement potential</p>
              <p className="text-xs text-muted-foreground">If you act on our suggestions</p>
            </div>
            <p className="text-xl font-bold text-chart-4" data-testid="text-improvement-potential">
              +${Math.round(Math.abs(change30) * 0.3)}/mo
            </p>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            💡 Average users improve their forecast by $380/month using our AI suggestions
          </p>
        </div>

        {/* Motivational Message */}
        <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-chart-2/10 border border-primary/20">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <h4 className="font-semibold text-sm">This is your starting point</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Now that you know where you're headed, let's set some goals to make this forecast even better. 
                Small changes = big impact over 90 days.
              </p>
            </div>
          </div>
        </div>

        {/* Personalization Promise */}
        <div className="p-4 rounded-lg bg-muted/30 border">
          <p className="text-sm text-muted-foreground text-center leading-relaxed">
            ✨ As we learn YOUR patterns, we'll find personalized ways to improve this forecast—automatically.
          </p>
        </div>
      </motion.div>

      {/* Continue Button */}
      <div className="flex justify-center mt-6">
        <Button 
          onClick={onContinue} 
          size="lg"
          className="w-full gap-2"
          data-testid="button-forecast-continue"
        >
          Continue to Goals →
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
