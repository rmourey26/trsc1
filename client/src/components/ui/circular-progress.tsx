import { cn } from "@/lib/utils";
import { useMemo } from "react";

interface CircularProgressProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  label?: string;
  gradient?: boolean;
  pulse?: boolean;
  className?: string;
  "data-testid"?: string;
}

export function CircularProgress({
  value,
  max,
  size = 120,
  strokeWidth = 8,
  showPercentage = true,
  label,
  gradient = true,
  pulse = false,
  className,
  "data-testid": testId,
}: CircularProgressProps) {
  const percentage = useMemo(() => {
    return Math.min((value / max) * 100, 100);
  }, [value, max]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const shouldPulse = pulse && percentage >= 90;

  const gradientId = `circular-progress-gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div 
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      data-testid={testId}
    >
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {gradient && (
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(260 85% 65%)" />
              <stop offset="50%" stopColor="hsl(235 80% 62%)" />
              <stop offset="100%" stopColor="hsl(210 90% 60%)" />
            </linearGradient>
          </defs>
        )}
        
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="none"
          className="text-muted opacity-20"
        />
        
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={gradient ? `url(#${gradientId})` : "hsl(var(--primary))"}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "transition-all duration-1000 ease-out",
            shouldPulse && "animate-pulse"
          )}
          style={{
            animation: shouldPulse ? "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" : undefined
          }}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {showPercentage && (
          <span className="text-2xl font-bold" data-testid="text-percentage">
            {percentage.toFixed(0)}%
          </span>
        )}
        {label && (
          <span className="text-xs text-muted-foreground mt-1">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

interface MultiRingProgressProps {
  rings: Array<{
    value: number;
    max: number;
    label: string;
    color?: string;
  }>;
  size?: number;
  className?: string;
  "data-testid"?: string;
}

export function MultiRingProgress({
  rings,
  size = 160,
  className,
  "data-testid": testId,
}: MultiRingProgressProps) {
  const strokeWidth = 6;
  const gap = 4;

  return (
    <div 
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      data-testid={testId}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        {rings.map((ring, index) => {
          const radius = (size / 2) - strokeWidth - (index * (strokeWidth + gap));
          const circumference = radius * 2 * Math.PI;
          const percentage = Math.min((ring.value / ring.max) * 100, 100);
          const offset = circumference - (percentage / 100) * circumference;

          return (
            <g key={index}>
              {/* Background */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                strokeWidth={strokeWidth}
                stroke="currentColor"
                fill="none"
                className="text-muted opacity-10"
              />
              {/* Progress */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                strokeWidth={strokeWidth}
                stroke={ring.color || `hsl(var(--chart-${(index % 5) + 1}))`}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-1000 ease-out"
              />
            </g>
          );
        })}
      </svg>
      
      {/* Legend */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
        {rings.map((ring, index) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            <div 
              className="w-2 h-2 rounded-full" 
              style={{ backgroundColor: ring.color || `hsl(var(--chart-${(index % 5) + 1}))` }}
            />
            <span className="font-medium">{ring.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
