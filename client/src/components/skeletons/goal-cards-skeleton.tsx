import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface GoalCardsSkeletonProps {
  count?: number;
  layout?: "grid" | "list";
}

export function GoalCardsSkeleton({ count = 3, layout = "grid" }: GoalCardsSkeletonProps) {
  const containerClass = layout === "grid" 
    ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3" 
    : "space-y-4";

  return (
    <div className={containerClass} data-testid="skeleton-goal-cards">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} data-testid={`skeleton-goal-card-${i}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
            <div className="pt-2 border-t space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function MicroGoalSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-2" data-testid="skeleton-micro-goals">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30" data-testid={`skeleton-micro-goal-${i}`}>
          <Skeleton className="h-4 w-4 rounded-sm flex-shrink-0" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-2 w-24" />
          </div>
          <Skeleton className="h-6 w-12" />
        </div>
      ))}
    </div>
  );
}
