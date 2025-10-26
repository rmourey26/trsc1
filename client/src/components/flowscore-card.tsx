import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Activity, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface FlowScoreResult {
  score: number;
  breakdown: {
    cashStability: number;
    savingsRate: number;
    transactionConsistency: number;
    streakBonus: number;
  };
  insights: string[];
  grade: string;
}

export function FlowScoreCard() {
  const { data: flowScore, isLoading } = useQuery<FlowScoreResult>({
    queryKey: ['/api/flowscore'],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            FlowScore™
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-24 bg-muted/30 animate-pulse rounded-lg" />
            <div className="h-16 bg-muted/30 animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!flowScore) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "from-chart-4 to-chart-2";
    if (score >= 60) return "from-chart-2 to-primary";
    if (score >= 40) return "from-primary to-chart-5";
    return "from-chart-5 to-destructive";
  };

  const getTextColor = (score: number) => {
    if (score >= 80) return "text-chart-4";
    if (score >= 60) return "text-chart-2";
    if (score >= 40) return "text-primary";
    return "text-chart-5";
  };

  const getTrendIcon = (score: number) => {
    if (score >= 70) return <TrendingUp className="w-4 h-4 text-chart-4" />;
    if (score >= 40) return <Activity className="w-4 h-4 text-primary" />;
    return <TrendingDown className="w-4 h-4 text-chart-5" />;
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="w-5 h-5" />
          FlowScore™
          <span className="ml-auto text-sm text-muted-foreground font-normal">Financial Wellness</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score Display */}
        <div className="relative">
          <div className={`flex items-center justify-center h-32 rounded-2xl bg-gradient-to-br ${getScoreColor(flowScore.score)} p-0.5`}>
            <div className="flex flex-col items-center justify-center w-full h-full bg-background rounded-2xl space-y-1">
              <div className="flex items-baseline gap-2">
                <span className={`text-5xl font-bold ${getTextColor(flowScore.score)}`}>
                  {flowScore.score}
                </span>
                <span className="text-2xl text-muted-foreground">/100</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xl font-semibold ${getTextColor(flowScore.score)}`}>
                  {flowScore.grade}
                </span>
                {getTrendIcon(flowScore.score)}
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-3 pt-2" data-testid="flowscore-breakdown">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Cash Stability</span>
              <span className="font-medium">{flowScore.breakdown.cashStability}/25</span>
            </div>
            <Progress value={(flowScore.breakdown.cashStability / 25) * 100} className="h-1.5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Savings Rate</span>
              <span className="font-medium">{flowScore.breakdown.savingsRate}/25</span>
            </div>
            <Progress value={(flowScore.breakdown.savingsRate / 25) * 100} className="h-1.5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Transaction Consistency</span>
              <span className="font-medium">{flowScore.breakdown.transactionConsistency}/25</span>
            </div>
            <Progress value={(flowScore.breakdown.transactionConsistency / 25) * 100} className="h-1.5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Engagement Streak</span>
              <span className="font-medium">{flowScore.breakdown.streakBonus}/25</span>
            </div>
            <Progress value={(flowScore.breakdown.streakBonus / 25) * 100} className="h-1.5" />
          </div>
        </div>

        {/* Insights */}
        {flowScore.insights.length > 0 && (
          <div className="pt-2 space-y-2" data-testid="flowscore-insights">
            {flowScore.insights.slice(0, 2).map((insight, index) => (
              <div key={index} className="flex items-start gap-2 p-3 bg-muted/30 rounded-lg">
                <AlertCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
