import { Badge } from "@/components/ui/badge";
import { usePlatform } from "@/hooks/use-platform";
import { getPlatformDisplayName, getPlatformIcon } from "@/lib/platform";
import { Smartphone, Monitor } from "lucide-react";

export function PlatformIndicator() {
  const { platform, isInstalled, isTWA } = usePlatform();

  if (platform === 'web' && !isInstalled) {
    return null;
  }

  const platformName = getPlatformDisplayName(platform);
  const icon = getPlatformIcon(platform);

  let displayText = platformName;
  if (isInstalled) {
    displayText = `${icon} App`;
  } else if (isTWA) {
    displayText = `${icon} Play Store`;
  }

  return (
    <Badge 
      variant="secondary" 
      className="gap-1 font-normal"
      data-testid="badge-platform-indicator"
    >
      {platform === 'web' ? (
        <Monitor className="h-3 w-3" />
      ) : (
        <Smartphone className="h-3 w-3" />
      )}
      <span className="text-xs">{displayText}</span>
    </Badge>
  );
}
