import { lazy, Suspense, ComponentType } from "react";
import { ChartSkeleton, ForecastChartSkeleton, SpendingHeatmapSkeleton, PieChartSkeleton } from "@/components/skeletons";

const EnhancedForecastChart = lazy(() => 
  import("@/components/charts/enhanced-forecast-chart").then(module => ({ 
    default: module.EnhancedForecastChart 
  }))
);

const SpendingHeatmap = lazy(() => 
  import("@/components/charts/spending-heatmap").then(module => ({ 
    default: module.SpendingHeatmap 
  }))
);

const ComparisonChart = lazy(() => 
  import("@/components/charts/comparison-chart").then(module => ({ 
    default: module.ComparisonChart 
  }))
);

const CashFlowTimeline = lazy(() => 
  import("@/components/charts/cash-flow-timeline").then(module => ({ 
    default: module.CashFlowTimeline 
  }))
);

export function LazyEnhancedForecastChart(props: any) {
  return (
    <Suspense fallback={<ForecastChartSkeleton />}>
      <EnhancedForecastChart {...props} />
    </Suspense>
  );
}

export function LazySpendingHeatmap(props: any) {
  return (
    <Suspense fallback={<SpendingHeatmapSkeleton />}>
      <SpendingHeatmap {...props} />
    </Suspense>
  );
}

export function LazyComparisonChart(props: any) {
  return (
    <Suspense fallback={<PieChartSkeleton />}>
      <ComparisonChart {...props} />
    </Suspense>
  );
}

export function LazyCashFlowTimeline(props: any) {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <CashFlowTimeline {...props} />
    </Suspense>
  );
}
