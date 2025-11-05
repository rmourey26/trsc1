import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";

interface TrendIndicatorProps {
  value: number;
  previousValue: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  showPercentage?: boolean;
  showIcon?: boolean;
  showMessage?: boolean;
  className?: string;
  "data-testid"?: string;
}

export function TrendIndicator({
  value,
  previousValue,
  label = "",
  size = "md",
  showPercentage = true,
  showIcon = true,
  showMessage = false,
  className,
  "data-testid": testId,
}: TrendIndicatorProps) {
  const { percentChange, direction, message, color } = useMemo(() => {
    const change = value - previousValue;
    const percentChange = previousValue !== 0 
      ? ((change / Math.abs(previousValue)) * 100)
      : 0;
    
    const direction: "up" | "down" | "stable" = 
      change > 0 ? "up" : change < 0 ? "down" : "stable";
    
    const absPercent = Math.abs(percentChange).toFixed(1);
    const message = direction === "stable" 
      ? "No change from last period"
      : `${absPercent}% ${direction === "up" ? "more" : "less"} than last ${label || "period"}`;
    
    const color = direction === "up" 
      ? "text-chart-4" 
      : direction === "down" 
      ? "text-destructive" 
      : "text-muted-foreground";
    
    return { percentChange, direction, message, color };
  }, [value, previousValue, label]);

  const sizeClasses = {
    sm: "text-xs gap-1",
    md: "text-sm gap-1.5",
    lg: "text-base gap-2",
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  };

  const Icon = direction === "up" 
    ? TrendingUp 
    : direction === "down" 
    ? TrendingDown 
    : Minus;

  return (
    <div 
      className={cn("flex flex-col gap-1", className)} 
      data-testid={testId}
    >
      <div className={cn("flex items-center font-medium", sizeClasses[size], color)}>
        {showIcon && (
          <Icon 
            className={cn(iconSizes[size], "animate-in fade-in slide-in-from-bottom-1 duration-500")} 
            data-testid={`icon-trend-${direction}`}
          />
        )}
        {showPercentage && (
          <span className="animate-in fade-in slide-in-from-bottom-1 duration-500 delay-75">
            {Math.abs(percentChange).toFixed(1)}%
          </span>
        )}
      </div>
      {showMessage && (
        <p className={cn(
          "text-xs text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-500 delay-150",
          size === "sm" && "text-[10px]"
        )}>
          {message}
        </p>
      )}
    </div>
  );
}
