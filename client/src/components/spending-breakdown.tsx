import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, Sector } from "recharts";
import { useMemo, useState } from "react";
import { UtensilsCrossed, ShoppingBag, Car, Zap, Film, Heart, User, Package, ArrowUpDown, Download, X } from "lucide-react";
import type { Transaction } from "@shared/schema";
import { EnhancedTooltip } from "./charts/enhanced-tooltip";

interface SpendingBreakdownProps {
  transactions?: Transaction[];
  onCategoryClick?: (category: string) => void;
  "data-testid"?: string;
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

// Active shape for pie chart
const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 10}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        className="transition-all duration-300"
      />
    </g>
  );
};

export function SpendingBreakdown({ 
  transactions, 
  onCategoryClick,
  "data-testid": testId 
}: SpendingBreakdownProps) {
  const [sortBy, setSortBy] = useState<"amount" | "name">("amount");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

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
      .sort((a, b) => {
        if (sortBy === "amount") {
          return b.value - a.value;
        } else {
          return a.name.localeCompare(b.name);
        }
      });

    return { categoryData, totalSpent };
  }, [transactions, sortBy]);

  const handlePieClick = (data: any, index: number) => {
    setActiveIndex(index);
    setSelectedCategory(data.name);
    onCategoryClick?.(data.name);
  };

  const handleExport = () => {
    const csvContent = [
      ['Category', 'Amount', 'Percentage'],
      ...categoryData.map(cat => [cat.name, cat.value.toFixed(2), `${cat.percentage}%`])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spending-breakdown-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!transactions || transactions.length === 0) {
    return (
      <Card data-testid={testId || "card-spending-breakdown"}>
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
    <Card data-testid={testId || "card-spending-breakdown"} className="print:break-inside-avoid">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Spending Breakdown</CardTitle>
            <CardDescription>Last 30 days by category - click to filter</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortBy(sortBy === "amount" ? "name" : "amount")}
              data-testid="button-sort"
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              {sortBy === "amount" ? "Amount" : "Name"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              data-testid="button-export"
              className="print:hidden"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
        {selectedCategory && (
          <Badge 
            variant="secondary" 
            className="w-fit mt-2 animate-in fade-in slide-in-from-top-2"
            data-testid="badge-selected-category"
          >
            Showing: {selectedCategory}
            <button 
              onClick={() => {
                setSelectedCategory(null);
                setActiveIndex(null);
              }}
              className="ml-2"
            >
              <X className="w-3 h-3" />
            </button>
          </Badge>
        )}
      </CardHeader>
      <CardContent className="overflow-hidden">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Interactive Chart */}
          <div className="flex items-center justify-center overflow-hidden">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  activeIndex={activeIndex !== null ? activeIndex : undefined}
                  activeShape={renderActiveShape}
                  onClick={handlePieClick}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => activeIndex !== null && setActiveIndex(null)}
                  animationBegin={0}
                  animationDuration={800}
                  className="cursor-pointer"
                >
                  {categoryData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className="transition-all duration-300 hover:opacity-80"
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <EnhancedTooltip 
                      categoryColors={CATEGORY_COLORS}
                      formatter={(value: number) => `$${value.toFixed(2)}`}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category List */}
          <div className="space-y-2">
            {categoryData.slice(0, 8).map((category, index) => {
              const Icon = category.IconComponent;
              const isSelected = selectedCategory === category.name;
              
              return (
                <div
                  key={index}
                  className={`flex items-center gap-3 p-2 rounded-lg hover-elevate transition-all cursor-pointer animate-in fade-in slide-in-from-right-2 ${isSelected ? 'ring-2 ring-primary' : ''}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => handlePieClick(category, index)}
                  data-testid={`category-${index}`}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110" 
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
                          className="h-full transition-all duration-500"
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
                    <div className="text-xs text-muted-foreground animate-in fade-in duration-700" style={{ animationDelay: `${index * 50 + 200}ms` }}>
                      {category.percentage}%
                    </div>
                  </div>
                </div>
              );
            })}
            
            {categoryData.length > 8 && (
              <div className="text-xs text-muted-foreground text-center pt-2">
                +{categoryData.length - 8} more categories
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
