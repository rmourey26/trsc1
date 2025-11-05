import { lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";

const VoiceSearch = lazy(() => 
  import("@/components/search/voice-search").then(module => ({ 
    default: module.VoiceSearch 
  }))
);

function VoiceSearchSkeleton() {
  return (
    <Button variant="ghost" size="icon" disabled>
      <Mic className="w-4 h-4" />
    </Button>
  );
}

export function LazyVoiceSearch(props: any) {
  return (
    <Suspense fallback={<VoiceSearchSkeleton />}>
      <VoiceSearch {...props} />
    </Suspense>
  );
}
