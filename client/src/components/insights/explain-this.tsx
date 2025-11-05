import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Info, TrendingUp, TrendingDown, DollarSign, Calendar, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/formatters";

interface ExplainThisProps {
  topic: string;
  explanation: string;
  examples?: string[];
  comparison?: {
    label: string;
    value: string;
  };
  context?: "number" | "chart" | "trend" | "goal" | "date";
  className?: string;
}

const contextIcons = {
  number: DollarSign,
  chart: TrendingUp,
  trend: TrendingDown,
  goal: Target,
  date: Calendar,
};

export function ExplainThis({
  topic,
  explanation,
  examples = [],
  comparison,
  context = "number",
  className,
}: ExplainThisProps) {
  const [open, setOpen] = useState(false);
  const ContextIcon = contextIcons[context];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-5 w-5 p-0 hover:bg-primary/10 rounded-full",
            className
          )}
          data-testid={`button-explain-${topic.toLowerCase().replace(/\s+/g, "-")}`}
        >
          <Info className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-0"
        align="start"
        data-testid="popover-explanation"
      >
        <div className="p-4 space-y-3">
          {/* Header */}
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ContextIcon className="w-4 h-4 text-primary" data-testid="icon-context" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm mb-1" data-testid="text-topic">
                {topic}
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-explanation">
                {explanation}
              </p>
            </div>
          </div>

          {/* Examples */}
          {examples.length > 0 && (
            <div className="space-y-2 pt-2 border-t">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Examples
              </p>
              <ul className="space-y-1.5">
                {examples.map((example, index) => (
                  <li
                    key={index}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                    data-testid={`text-example-${index}`}
                  >
                    <span className="text-primary mt-0.5">•</span>
                    <span className="flex-1">{example}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Comparison */}
          {comparison && (
            <div className="pt-2 border-t">
              <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <span className="text-xs font-medium text-muted-foreground" data-testid="text-comparison-label">
                  {comparison.label}
                </span>
                <span className="text-sm font-semibold" data-testid="text-comparison-value">
                  {comparison.value}
                </span>
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Pre-configured variants for common use cases
export function ExplainBalance({ amount }: { amount: number }) {
  return (
    <ExplainThis
      topic="Account Balance"
      explanation="Your total account balance is the sum of all your connected accounts. This includes checking, savings, and credit accounts."
      examples={[
        "Checking accounts show available funds",
        "Savings accounts show your reserves",
        "Credit cards show negative balance (debt)",
      ]}
      comparison={{
        label: "Current Balance",
        value: formatCurrency(amount),
      }}
      context="number"
    />
  );
}

export function ExplainFlowScore({ score }: { score: number }) {
  return (
    <ExplainThis
      topic="FlowScore"
      explanation="Your FlowScore is a wellness metric (0-100) that measures your financial health based on savings rate, spending patterns, and goal progress."
      examples={[
        "80-100: Excellent financial health",
        "60-79: Good, with room to improve",
        "Below 60: Focus on building better habits",
      ]}
      comparison={{
        label: "Your Score",
        value: `${score}/100`,
      }}
      context="chart"
    />
  );
}

export function ExplainRunway({ days }: { days: number }) {
  return (
    <ExplainThis
      topic="Runway Days"
      explanation="How many days you can maintain your current lifestyle with your available balance, based on average daily spending."
      examples={[
        "Higher is better - more financial cushion",
        "Calculated as: Balance ÷ Avg Daily Spend",
        "Aim for at least 30 days of runway",
      ]}
      comparison={{
        label: "Your Runway",
        value: `${days} days`,
      }}
      context="date"
    />
  );
}

export function ExplainGoalProgress({ current, target }: { current: number; target: number }) {
  const progress = Math.round((current / target) * 100);
  
  return (
    <ExplainThis
      topic="Goal Progress"
      explanation="Your savings goal progress shows how close you are to reaching your target amount. Keep saving consistently to reach your goal faster."
      examples={[
        "Save a fixed amount each month",
        "Enable automated savings rules",
        "Review and adjust your target if needed",
      ]}
      comparison={{
        label: "Progress",
        value: `${progress}% (${formatCurrency(current)} of ${formatCurrency(target)})`,
      }}
      context="goal"
    />
  );
}

export function ExplainTrend({ trend, percent }: { trend: "up" | "down" | "stable"; percent: number }) {
  const trendText = {
    up: "increasing",
    down: "decreasing",
    stable: "staying stable",
  };

  return (
    <ExplainThis
      topic="Spending Trend"
      explanation={`Your spending in this category is ${trendText[trend]} compared to your average. ${
        trend === "up"
          ? "Consider reviewing if this increase is intentional."
          : trend === "down"
          ? "Great job reducing spending in this area!"
          : "Your spending is consistent with your usual patterns."
      }`}
      examples={
        trend === "up"
          ? [
              "Set a budget limit for this category",
              "Review recent purchases",
              "Enable spending alerts",
            ]
          : trend === "down"
          ? [
              "Maintain this positive trend",
              "Redirect savings to your goals",
              "Celebrate your progress!",
            ]
          : [
              "Predictable spending is good",
              "Consider optimizing if possible",
              "Monitor for any changes",
            ]
      }
      comparison={{
        label: "Change vs Average",
        value: `${trend === "up" ? "+" : trend === "down" ? "-" : ""}${Math.abs(percent).toFixed(1)}%`,
      }}
      context="trend"
    />
  );
}
