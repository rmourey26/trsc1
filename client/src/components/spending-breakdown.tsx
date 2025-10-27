import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { useMemo } from "react";
import { UtensilsCrossed, ShoppingBag, Car, Zap, Film, Heart, User, Package } from "lucide-react";
import type { Transaction } from "@shared/schema";

interface SpendingBreakdownProps {
  transactions?: Transaction[];
}

const CATEGORY_COLORS: Record<string, string> = {
  "Food & Dining": "hsl(var(--chart-1))",
  "Shopping": "hsl(var(--chart-2))",
  "Transportation": "hsl(var(--chart-3))",
  "Bills & Utilities": "hsl(var(--chart-4))",
  "Entertainment": "hsl(var(--chart-5))",
  "Healthcare": "hsl(var(--primary))",
  "Personal": "hsl(var(--chart-2))",
  "Other": "hsl(var(--muted-foreground))",
};

const CATEGORY_ICONS: Record<string, any> = {
  "Food & Dining": UtensilsCrossed,
  "Shopping": ShoppingBag,
  "Transportation": Car,
  "Bills & Utilities": Zap,
  "Entertainment": Film,
  "Healthcare": Heart,
  "Personal": User,
  "Other": Package,
};

export function SpendingBreakdown({ transactions }: SpendingBreakdownProps) {
  const { categoryData, totalSpent } = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return { categoryData: [], totalSpent: 0 };
    }

    const expenses = transactions.filter(t => t.type === 'expense');
    const totalSpent = expenses.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

    const categoryTotals = expenses.reduce((acc, t) => {
      const category = t.category || "Other";
      acc[category] = (acc[category] || 0) + Math.abs(parseFloat(t.amount));
      return acc;
    }, {} as Record<string, number>);

    const categoryData = Object.entries(categoryTotals)
      .map(([name, value]) => ({
        name,
        value,
        percentage: ((value / totalSpent) * 100).toFixed(1),
        color: CATEGORY_COLORS[name] || CATEGORY_COLORS["Other"],
        IconComponent: CATEGORY_ICONS[name] || CATEGORY_ICONS["Other"],
      }))
      .sort((a, b) => b.value - a.value);

    return { categoryData, totalSpent };
  }, [transactions]);

  if (!transactions || transactions.length === 0) {
    return (
      <Card data-testid="card-spending-breakdown">
        <CardHeader>
          <CardTitle>Spending Breakdown</CardTitle>
          <CardDescription>Where your money goes</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-sm text-muted-foreground">No spending data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-spending-breakdown">
      <CardHeader>
        <CardTitle>Spending Breakdown</CardTitle>
        <CardDescription>Last 30 days by category</CardDescription>
      </CardHeader>
      <CardContent className="overflow-hidden">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Chart */}
          <div className="flex items-center justify-center overflow-hidden">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                  formatter={(value: number) => `$${value.toFixed(2)}`}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category List */}
          <div className="space-y-2">
            {categoryData.slice(0, 6).map((category, index) => {
              const Icon = category.IconComponent;
              return (
                <div
                  key={index}
                  className="flex items-center gap-3 p-2 rounded-lg hover-elevate transition-all"
                  data-testid={`category-${index}`}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" 
                    style={{ backgroundColor: category.color, opacity: 0.2 }}
                  >
                    <Icon className="w-4 h-4" style={{ color: category.color, opacity: 1 }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">{category.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${category.percentage}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-semibold">${category.value.toFixed(0)}</div>
                    <div className="text-xs text-muted-foreground">{category.percentage}%</div>
                  </div>
                </div>
              );
            })}
            
            {categoryData.length > 6 && (
              <div className="text-xs text-muted-foreground text-center pt-2">
                +{categoryData.length - 6} more categories
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t flex items-center justify-between">
          <span className="text-sm font-medium">Total Spending</span>
          <span className="text-xl font-bold">${totalSpent.toFixed(2)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
