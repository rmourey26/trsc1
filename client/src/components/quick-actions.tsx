import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { TrendingUp, Target, Sparkles, Plus, Check } from "lucide-react";
import type { Account, SavingsGoal, AiSuggestion } from "@shared/schema";

interface QuickActionsProps {
  hasAccounts: boolean;
  hasGoals: boolean;
  hasSuggestions: boolean;
  hasTransactions: boolean;
}

export function QuickActions({ hasAccounts, hasGoals, hasSuggestions, hasTransactions }: QuickActionsProps) {
  // Color mapping with explicit Tailwind classes for static compilation
  const colorMap = {
    primary: {
      bg: "bg-primary/10",
      text: "text-primary",
    },
    "chart-2": {
      bg: "bg-chart-2/10",
      text: "text-chart-2",
    },
    "chart-3": {
      bg: "bg-chart-3/10",
      text: "text-chart-3",
    },
    "chart-4": {
      bg: "bg-chart-4/10",
      text: "text-chart-4",
    },
  };

  const actions = [
    {
      id: "connect-account",
      title: "Connect Your Bank",
      description: "See your full financial picture",
      icon: Plus,
      color: "primary" as const,
      href: "/dashboard/accounts",
      completed: hasAccounts,
      priority: 1,
    },
    {
      id: "view-forecast",
      title: "Check Your Forecast",
      description: "See where you'll be in 30, 60, 90 days",
      icon: TrendingUp,
      color: "chart-2" as const,
      href: "/dashboard/forecast",
      completed: hasTransactions,
      priority: 2,
    },
    {
      id: "set-goals",
      title: "Set Savings Goals",
      description: "What are you saving for?",
      icon: Target,
      color: "chart-4" as const,
      href: "/dashboard/goals",
      completed: hasGoals,
      priority: 3,
    },
    {
      id: "get-suggestions",
      title: "Get AI Suggestions",
      description: "Smart saving opportunities",
      icon: Sparkles,
      color: "chart-3" as const,
      href: "/dashboard/suggestions",
      completed: hasSuggestions,
      priority: 4,
    },
  ];

  const nextAction = actions.find(action => !action.completed);
  const completedCount = actions.filter(action => action.completed).length;

  // Don't show if everything is complete
  if (completedCount === actions.length) {
    return null;
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl">Quick Start</CardTitle>
            <CardDescription>Get the most out of SaverFlow</CardDescription>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="text-muted-foreground">{completedCount}/4</span>
            <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${(completedCount / actions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {nextAction && (
          <Link href={nextAction.href}>
            <Button className="w-full justify-start h-auto py-4 px-4" data-testid="button-next-action">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 ${colorMap[nextAction.color].bg}`}>
                <nextAction.icon className={`w-5 h-5 ${colorMap[nextAction.color].text}`} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold">{nextAction.title}</div>
                <div className="text-sm text-muted-foreground">{nextAction.description}</div>
              </div>
            </Button>
          </Link>
        )}
        
        <div className="grid grid-cols-3 gap-2 pt-2">
          {actions.filter(action => action.id !== nextAction?.id).map((action) => (
            <Link key={action.id} href={action.href}>
              <Button 
                variant="ghost" 
                size="sm"
                className="w-full flex-col h-auto py-3 hover-elevate"
                data-testid={`button-action-${action.id}`}
              >
                <div className="relative">
                  <action.icon className={`w-4 h-4 ${action.completed ? 'text-muted-foreground' : 'text-foreground'}`} />
                  {action.completed && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-chart-4 flex items-center justify-center">
                      <Check className="w-2 h-2 text-white" />
                    </div>
                  )}
                </div>
                <span className={`text-xs mt-1 ${action.completed ? 'text-muted-foreground line-through' : ''}`}>
                  {action.title.replace(/^(Connect|Check|Set|Get) /, '')}
                </span>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
