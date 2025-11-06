export type PlatformType = 'ios' | 'android' | 'web' | 'unknown';

export interface PlatformInfo {
  platform: PlatformType;
  isInstalled: boolean;
  isTWA: boolean;
  isIOSStandalone: boolean;
  canInstall: boolean;
  userAgent: string;
}

export function detectPlatform(): PlatformInfo {
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua);
  const isAndroid = /Android/.test(ua);
  
  const displayModes = ['fullscreen', 'standalone', 'minimal-ui'];
  const isStandaloneMode = displayModes.some(mode => 
    window.matchMedia(`(display-mode: ${mode})`).matches
  );
  
  const isIOSStandalone = ('standalone' in navigator) && (navigator as any).standalone === true;
  
  const isTWA = document.referrer.includes('android-app://');
  
  const isInstalled = isStandaloneMode || isIOSStandalone || isTWA;
  
  const hasSessionStandalone = sessionStorage.getItem('is_standalone_mode') === 'yes';
  if (isInstalled && !hasSessionStandalone) {
    sessionStorage.setItem('is_standalone_mode', 'yes');
  }
  
  const platform: PlatformType = isIOS ? 'ios' : isAndroid ? 'android' : 'web';
  
  // Let browser's beforeinstallprompt event be the source of truth for actual installability
  // This just indicates if the app isn't already installed
  const canInstall = !isInstalled;
  
  return {
    platform,
    isInstalled: isInstalled || hasSessionStandalone,
    isTWA,
    isIOSStandalone,
    canInstall,
    userAgent: ua
  };
}

export function getPlatformDisplayName(platform: PlatformType): string {
  switch (platform) {
    case 'ios':
      return 'iOS';
    case 'android':
      return 'Android';
    case 'web':
      return 'Web';
    default:
      return 'Unknown';
  }
}

export function getInstallInstructions(platform: PlatformType): {
  title: string;
  steps: string[];
} {
  switch (platform) {
    case 'ios':
      return {
        title: 'Install on iOS',
        steps: [
          'Tap the Share button (square with arrow)',
          'Scroll down and tap "Add to Home Screen"',
          'Tap "Add" in the top right corner',
          'SaverFlow will appear on your home screen'
        ]
      };
    case 'android':
      return {
        title: 'Install on Android',
        steps: [
          'Tap the install button when prompted',
          'Or tap the menu (three dots)',
          'Select "Install app" or "Add to Home Screen"',
          'SaverFlow will appear in your app drawer'
        ]
      };
    default:
      return {
        title: 'Install SaverFlow',
        steps: [
          'Use your browser\'s install feature',
          'Or bookmark this page for quick access'
        ]
      };
  }
}
