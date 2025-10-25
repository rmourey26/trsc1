import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Insight {
  type: "positive" | "warning" | "neutral" | "opportunity";
  title: string;
  message: string;
  value?: string;
}

interface SmartInsightsProps {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  avgDailySpend: number;
  runwayDays: number;
  pendingSuggestions?: number;
}

export function SmartInsights({
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  avgDailySpend,
  runwayDays,
  pendingSuggestions = 0,
}: SmartInsightsProps) {
  const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;
  const insights: Insight[] = [];

  // Generate insights based on financial data
  if (runwayDays < 30) {
    insights.push({
      type: "warning",
      title: "Low Runway",
      message: "Your current balance covers less than 30 days of expenses. Consider building an emergency fund.",
      value: `${runwayDays} days`,
    });
  } else if (runwayDays > 90) {
    insights.push({
      type: "positive",
      title: "Strong Financial Buffer",
      message: "You have over 3 months of expenses covered! Great job building your safety net.",
      value: `${runwayDays} days`,
    });
  }

  if (savingsRate < 0) {
    insights.push({
      type: "warning",
      title: "Spending Exceeds Income",
      message: "Your expenses are higher than your income this month. Review your spending patterns.",
      value: `${Math.abs(Math.round(savingsRate))}% overspend`,
    });
  } else if (savingsRate >= 20) {
    insights.push({
      type: "positive",
      title: "Excellent Savings Rate",
      message: "You're saving over 20% of your income! Keep up the great work.",
      value: `${Math.round(savingsRate)}% saved`,
    });
  } else if (savingsRate >= 10) {
    insights.push({
      type: "neutral",
      title: "Good Savings Habit",
      message: "You're saving around 10% of your income. Consider increasing to 15-20% if possible.",
      value: `${Math.round(savingsRate)}% saved`,
    });
  } else if (savingsRate > 0) {
    insights.push({
      type: "opportunity",
      title: "Room to Save More",
      message: "You're saving less than 10% of your income. Small increases can add up over time.",
      value: `${Math.round(savingsRate)}% saved`,
    });
  }

  if (avgDailySpend > 0) {
    const weeklySpend = avgDailySpend * 7;
    if (weeklySpend > monthlyIncome / 4) {
      insights.push({
        type: "neutral",
        title: "Weekly Spending Pattern",
        message: `You're spending about $${weeklySpend.toFixed(0)} per week. That's ${Math.round((weeklySpend / (monthlyIncome / 4)) * 100)}% of your weekly income.`,
      });
    }
  }

  if (pendingSuggestions > 0) {
    insights.push({
      type: "opportunity",
      title: "AI Suggestions Waiting",
      message: `You have ${pendingSuggestions} AI saving suggestion${pendingSuggestions > 1 ? 's' : ''} ready to review. Quick wins await!`,
      value: `${pendingSuggestions} pending`,
    });
  }

  // If no specific insights, add a positive general message
  if (insights.length === 0) {
    insights.push({
      type: "positive",
      title: "Looking Good",
      message: "Your finances are on track. Keep monitoring your spending and saving consistently.",
    });
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "positive":
        return <TrendingUp className="w-4 h-4" />;
      case "warning":
        return <AlertCircle className="w-4 h-4" />;
      case "opportunity":
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case "positive":
        return "text-chart-4 bg-chart-4/10";
      case "warning":
        return "text-destructive bg-destructive/10";
      case "opportunity":
        return "text-primary bg-primary/10";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  return (
    <Card data-testid="card-smart-insights">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" />
            Smart Insights
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            <Sparkles className="w-3 h-3 mr-1" />
            AI-Powered
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.slice(0, 3).map((insight, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg ${getColor(insight.type)} hover-elevate transition-all cursor-default`}
            data-testid={`insight-${index}`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getIcon(insight.type)}</div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm" data-testid={`insight-title-${index}`}>
                    {insight.title}
                  </h4>
                  {insight.value && (
                    <span className="text-xs font-medium whitespace-nowrap">{insight.value}</span>
                  )}
                </div>
                <p className="text-xs leading-relaxed opacity-90" data-testid={`insight-message-${index}`}>
                  {insight.message}
                </p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
