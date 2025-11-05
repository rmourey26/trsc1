import { Card } from "@/components/ui/card";
import { TrendIndicator } from "@/components/ui/trend-indicator";
import { format } from "date-fns";

interface EnhancedTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  previousData?: any;
  showComparison?: boolean;
  categoryColors?: Record<string, string>;
  formatter?: (value: number) => string;
}

export function EnhancedTooltip({
  active,
  payload,
  label,
  previousData,
  showComparison = false,
  categoryColors = {},
  formatter = (value: number) => `$${value.toFixed(2)}`,
}: EnhancedTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const currentData = payload[0];
  const value = currentData.value;
  const category = currentData.payload?.category || currentData.name;

  return (
    <Card className="p-3 shadow-xl border-2 animate-in fade-in zoom-in-95 duration-200" data-testid="chart-tooltip">
      <div className="space-y-2">
        {/* Label */}
        {label && (
          <div className="text-xs font-medium text-muted-foreground border-b pb-2">
            {label}
          </div>
        )}

        {/* Value with category color */}
        <div className="flex items-center gap-2">
          {categoryColors[category] && (
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: categoryColors[category] }}
            />
          )}
          <div>
            <div className="text-sm font-semibold" data-testid="tooltip-value">
              {formatter(value)}
            </div>
            {category && category !== label && (
              <div className="text-xs text-muted-foreground">
                {category}
              </div>
            )}
          </div>
        </div>

        {/* Comparison to previous period */}
        {showComparison && previousData && (
          <div className="pt-2 border-t">
            <div className="text-xs text-muted-foreground mb-1">
              vs. Previous Period
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs">
                {formatter(previousData.value)}
              </div>
              <TrendIndicator
                value={value}
                previousValue={previousData.value}
                size="sm"
                showMessage={false}
              />
            </div>
          </div>
        )}

        {/* Additional payload data */}
        {payload.length > 1 && (
          <div className="space-y-1 pt-2 border-t">
            {payload.slice(1).map((item, index) => (
              <div key={index} className="flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2">
                  {item.color && (
                    <div 
                      className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                  )}
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <span className="font-medium">{formatter(item.value)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
