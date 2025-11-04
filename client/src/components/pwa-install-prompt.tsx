import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, X } from "lucide-react";
import { usePWAInstall } from "@/hooks/use-pwa";
import { useState } from "react";

export function PWAInstallPrompt() {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || !isInstallable || dismissed) {
    return null;
  }

  const handleInstall = async () => {
    const outcome = await install();
    if (outcome === 'accepted') {
      console.log('[PWA] User accepted install');
    } else if (outcome === 'dismissed') {
      setDismissed(true);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm animate-in slide-in-from-bottom-4">
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Download className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">Install SaverFlow</CardTitle>
            <CardDescription className="text-sm">
              Add to your home screen for quick access
            </CardDescription>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setDismissed(true)}
            data-testid="button-dismiss-install"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="pb-2">
          <ul className="space-y-1 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              Check balances instantly
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              Works offline
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-primary" />
              No app store needed
            </li>
          </ul>
        </CardContent>
        <CardFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => setDismissed(true)}
            className="flex-1"
            data-testid="button-later-install"
          >
            Later
          </Button>
          <Button
            variant="default"
            onClick={handleInstall}
            className="flex-1"
            data-testid="button-install-pwa"
          >
            Install
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
