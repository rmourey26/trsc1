import { useState, useEffect } from 'react';
import { detectPlatform, type PlatformInfo } from '@/lib/platform';

export function usePlatform(): PlatformInfo {
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>(() => detectPlatform());

  useEffect(() => {
    const handleDisplayModeChange = () => {
      setPlatformInfo(detectPlatform());
    };

    const mediaQueries = ['fullscreen', 'standalone', 'minimal-ui'].map(mode =>
      window.matchMedia(`(display-mode: ${mode})`)
    );

    mediaQueries.forEach(mq => {
      if (mq.addEventListener) {
        mq.addEventListener('change', handleDisplayModeChange);
      }
    });

    return () => {
      mediaQueries.forEach(mq => {
        if (mq.removeEventListener) {
          mq.removeEventListener('change', handleDisplayModeChange);
        }
      });
    };
  }, []);

  return platformInfo;
}

export function useIsInstalled(): boolean {
  const { isInstalled } = usePlatform();
  return isInstalled;
}

export function useIsPlatform(platform: 'ios' | 'android' | 'web'): boolean {
  const { platform: currentPlatform } = usePlatform();
  return currentPlatform === platform;
}

export function useCanInstall(): boolean {
  const { canInstall } = usePlatform();
  return canInstall;
}
