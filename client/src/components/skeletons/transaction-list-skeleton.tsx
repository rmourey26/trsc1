import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface TransactionListSkeletonProps {
  count?: number;
}

export function TransactionListSkeleton({ count = 5 }: TransactionListSkeletonProps) {
  return (
    <div className="space-y-3" data-testid="skeleton-transaction-list">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} data-testid={`skeleton-transaction-${i}`}>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full flex-shrink-0" />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-20" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CompactTransactionListSkeleton({ count = 8 }: TransactionListSkeletonProps) {
  return (
    <div className="space-y-2" data-testid="skeleton-compact-transaction-list">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30" data-testid={`skeleton-compact-transaction-${i}`}>
          <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
          <div className="flex-1 min-w-0 space-y-1">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-2 w-20" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
