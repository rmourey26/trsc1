import { Badge } from "@/components/ui/badge";
import { usePlatform } from "@/hooks/use-platform";
import { getPlatformDisplayName } from "@/lib/platform";
import { Smartphone, Monitor, Apple, Play } from "lucide-react";

export function PlatformIndicator() {
  const { platform, isInstalled, isTWA } = usePlatform();

  // Show indicator when: installed, mobile, or in development mode
  const isDev = import.meta.env.DEV;
  const shouldShow = isInstalled || platform !== 'web' || isDev;

  if (!shouldShow) {
    return null;
  }

  const platformName = getPlatformDisplayName(platform);

  let displayText = platformName;
  let Icon = Monitor;
  
  if (platform === 'ios') {
    Icon = Apple;
    displayText = isInstalled ? 'iOS App' : 'iOS';
  } else if (platform === 'android') {
    Icon = Smartphone;
    if (isTWA) {
      displayText = 'Play Store';
      Icon = Play;
    } else if (isInstalled) {
      displayText = 'Android App';
    } else {
      displayText = 'Android';
    }
  } else if (platform === 'web') {
    Icon = Monitor;
    displayText = isInstalled ? 'Web App' : 'Web';
  }

  return (
    <Badge 
      variant="secondary" 
      className="gap-1 font-normal"
      data-testid="badge-platform-indicator"
    >
      <Icon className="h-3 w-3" />
      <span className="text-xs">{displayText}</span>
    </Badge>
  );
}
