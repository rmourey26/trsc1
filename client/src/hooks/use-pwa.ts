import { useState, useEffect } from 'react';
import {
  registerServiceWorker,
  setupInstallPrompt,
  showInstallPrompt,
  isPWAInstalled,
  isOnline,
  setupOnlineOfflineListeners,
  skipWaiting
} from '@/lib/pwa';

export function usePWAInstall() {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setIsInstalled(isPWAInstalled());

    const cleanup = setupInstallPrompt(() => {
      setIsInstallable(true);
    });

    return cleanup;
  }, []);

  const install = async () => {
    const outcome = await showInstallPrompt();
    if (outcome === 'accepted') {
      setIsInstallable(false);
      setIsInstalled(true);
    }
    return outcome;
  };

  return {
    isInstallable,
    isInstalled,
    install
  };
}

export function usePWAUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    const handleUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{ registration: ServiceWorkerRegistration }>;
      setUpdateAvailable(true);
      setRegistration(customEvent.detail.registration);
    };

    window.addEventListener('sw-update-available', handleUpdate);

    return () => {
      window.removeEventListener('sw-update-available', handleUpdate);
    };
  }, []);

  const update = () => {
    skipWaiting();
    setUpdateAvailable(false);
  };

  return {
    updateAvailable,
    update,
    registration
  };
}

export function useOnlineStatus() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const cleanup = setupOnlineOfflineListeners(
      () => setOnline(true),
      () => setOnline(false)
    );

    return cleanup;
  }, []);

  return online;
}

export function usePWA() {
  const install = usePWAInstall();
  const update = usePWAUpdate();
  const online = useOnlineStatus();

  // Service worker registration is handled in main.tsx - don't register twice

  return {
    ...install,
    ...update,
    online
  };
}
