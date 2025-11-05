import { lazy, Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const PDFReportGenerator = lazy(() => 
  import("@/components/export/pdf-report").then(module => ({ 
    default: module.PDFReportGenerator 
  }))
);

const ShareAchievement = lazy(() => 
  import("@/components/export/share-achievement").then(module => ({ 
    default: module.ShareAchievement 
  }))
);

const SocialGraphics = lazy(() => 
  import("@/components/export/social-graphics").then(module => ({ 
    default: module.SocialGraphics 
  }))
);

function ExportSkeleton() {
  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="grid gap-4 md:grid-cols-2 pt-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-10 w-32" />
      </CardContent>
    </Card>
  );
}

export function LazyPDFReportGenerator(props: any) {
  return (
    <Suspense fallback={<ExportSkeleton />}>
      <PDFReportGenerator {...props} />
    </Suspense>
  );
}

export function LazyShareAchievement(props: any) {
  return (
    <Suspense fallback={<ExportSkeleton />}>
      <ShareAchievement {...props} />
    </Suspense>
  );
}

export function LazySocialGraphics(props: any) {
  return (
    <Suspense fallback={<ExportSkeleton />}>
      <SocialGraphics {...props} />
    </Suspense>
  );
}
