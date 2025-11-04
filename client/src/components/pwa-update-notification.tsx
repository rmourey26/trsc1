import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshCw, X } from "lucide-react";
import { usePWAUpdate } from "@/hooks/use-pwa";
import { useState } from "react";

export function PWAUpdateNotification() {
  const { updateAvailable, update } = usePWAUpdate();
  const [dismissed, setDismissed] = useState(false);

  if (!updateAvailable || dismissed) {
    return null;
  }

  const handleUpdate = () => {
    update();
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 w-full max-w-sm animate-in slide-in-from-bottom-4">
      <Card className="shadow-lg border-primary/50">
        <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <RefreshCw className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">Update Available</CardTitle>
            <CardDescription className="text-sm">
              New features and improvements are ready
            </CardDescription>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setDismissed(true)}
            data-testid="button-dismiss-update"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardFooter className="gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDismissed(true)}
            className="flex-1"
            data-testid="button-later-update"
          >
            Later
          </Button>
          <Button
            variant="default"
            onClick={handleUpdate}
            className="flex-1"
            data-testid="button-update-pwa"
          >
            Update Now
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
