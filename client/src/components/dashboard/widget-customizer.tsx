import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Activity, 
  PieChart, 
  Target, 
  Receipt, 
  Sparkles, 
  Trophy, 
  TrendingUp,
  RotateCcw,
  GripVertical
} from "lucide-react";
import { motion, Reorder } from "framer-motion";

export type WidgetType = 
  | "flowscore"
  | "spending-breakdown"
  | "savings-goals"
  | "recent-transactions"
  | "ai-insights"
  | "gamification-stats"
  | "cash-flow-forecast";

export interface WidgetConfig {
  id: WidgetType;
  name: string;
  description: string;
  icon: any;
  enabled: boolean;
  order: number;
}

const defaultWidgets: WidgetConfig[] = [
  {
    id: "flowscore",
    name: "FlowScore™",
    description: "Your financial wellness score",
    icon: Activity,
    enabled: true,
    order: 0,
  },
  {
    id: "spending-breakdown",
    name: "Spending Breakdown",
    description: "Category-wise expense analysis",
    icon: PieChart,
    enabled: true,
    order: 1,
  },
  {
    id: "savings-goals",
    name: "Savings Goals",
    description: "Track your savings progress",
    icon: Target,
    enabled: true,
    order: 2,
  },
  {
    id: "recent-transactions",
    name: "Recent Transactions",
    description: "Latest financial activity",
    icon: Receipt,
    enabled: true,
    order: 3,
  },
  {
    id: "ai-insights",
    name: "AI Insights",
    description: "Smart financial suggestions",
    icon: Sparkles,
    enabled: true,
    order: 4,
  },
  {
    id: "gamification-stats",
    name: "Gamification Stats",
    description: "Your achievements and progress",
    icon: Trophy,
    enabled: true,
    order: 5,
  },
  {
    id: "cash-flow-forecast",
    name: "Cash Flow Forecast",
    description: "90-day financial projection",
    icon: TrendingUp,
    enabled: true,
    order: 6,
  },
];

interface WidgetCustomizerProps {
  onConfigChange: (widgets: WidgetConfig[]) => void;
}

export function WidgetCustomizer({ onConfigChange }: WidgetCustomizerProps) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => {
    const saved = localStorage.getItem("dashboard-widgets");
    return saved ? JSON.parse(saved) : defaultWidgets;
  });

  useEffect(() => {
    localStorage.setItem("dashboard-widgets", JSON.stringify(widgets));
    onConfigChange(widgets);
  }, [widgets, onConfigChange]);

  const handleToggle = (id: WidgetType) => {
    setWidgets(prev =>
      prev.map(w => (w.id === id ? { ...w, enabled: !w.enabled } : w))
    );
  };

  const handleReorder = (newOrder: WidgetConfig[]) => {
    const reordered = newOrder.map((widget, index) => ({
      ...widget,
      order: index,
    }));
    setWidgets(reordered);
  };

  const handleReset = () => {
    setWidgets(defaultWidgets);
    localStorage.setItem("dashboard-widgets", JSON.stringify(defaultWidgets));
  };

  return (
    <Card data-testid="card-widget-customizer">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Dashboard Widgets</CardTitle>
            <CardDescription>Customize which widgets to show and their order</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            data-testid="button-reset-widgets"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Reorder.Group
          axis="y"
          values={widgets}
          onReorder={handleReorder}
          className="space-y-2"
        >
          {widgets.map((widget) => {
            const Icon = widget.icon;
            return (
              <Reorder.Item
                key={widget.id}
                value={widget}
                className="list-none"
              >
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`flex items-center gap-4 p-4 rounded-lg border bg-card ${
                    widget.enabled ? "" : "opacity-50"
                  }`}
                  data-testid={`widget-config-${widget.id}`}
                >
                  <GripVertical className="w-5 h-5 text-muted-foreground cursor-grab active:cursor-grabbing" />
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    widget.enabled ? "bg-primary/10" : "bg-muted"
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      widget.enabled ? "text-primary" : "text-muted-foreground"
                    }`} />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{widget.name}</div>
                    <div className="text-xs text-muted-foreground">{widget.description}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`widget-${widget.id}`} className="sr-only">
                      Toggle {widget.name}
                    </Label>
                    <Switch
                      id={`widget-${widget.id}`}
                      checked={widget.enabled}
                      onCheckedChange={() => handleToggle(widget.id)}
                      data-testid={`switch-widget-${widget.id}`}
                    />
                  </div>
                </motion.div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </CardContent>
    </Card>
  );
}

export function useWidgetConfig(): WidgetConfig[] {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() => {
    const saved = localStorage.getItem("dashboard-widgets");
    return saved ? JSON.parse(saved) : defaultWidgets;
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem("dashboard-widgets");
      if (saved) {
        setWidgets(JSON.parse(saved));
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return widgets.filter(w => w.enabled).sort((a, b) => a.order - b.order);
}
