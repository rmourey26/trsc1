export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Check if we should skip registration (after logout)
      // DON'T remove the flag - keep it until user logs in again
      if (sessionStorage.getItem('skipSWRegistration') === 'true') {
        console.log('[PWA] Skipping service worker registration (post-logout)');
        return;
      }
      
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[PWA] Service Worker registered:', registration.scope);

          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  window.dispatchEvent(new CustomEvent('sw-update-available', { 
                    detail: { registration } 
                  }));
                }
              });
            }
          });
        })
        .catch((error) => {
          console.error('[PWA] Service Worker registration failed:', error);
        });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }
}

export function unregisterServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => {
        registration.unregister();
      })
      .catch((error) => {
        console.error('Error unregistering service worker:', error);
      });
  }
}

export function skipWaiting() {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
  }
}

export function clearCache() {
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
  }
}

export function getInstallPromptEvent(): BeforeInstallPromptEvent | null {
  return (window as any).deferredPrompt || null;
}

export function setInstallPromptEvent(event: BeforeInstallPromptEvent | null) {
  (window as any).deferredPrompt = event;
}

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function setupInstallPrompt(onPromptAvailable: (event: BeforeInstallPromptEvent) => void) {
  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    const event = e as BeforeInstallPromptEvent;
    setInstallPromptEvent(event);
    onPromptAvailable(event);
  };

  const handleAppInstalled = () => {
    console.log('[PWA] App installed successfully');
    setInstallPromptEvent(null);
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);

  // Return cleanup function to remove event listeners
  return () => {
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.removeEventListener('appinstalled', handleAppInstalled);
  };
}

export async function showInstallPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const deferredPrompt = getInstallPromptEvent();
  
  if (!deferredPrompt) {
    return 'unavailable';
  }

  await deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  setInstallPromptEvent(null);
  return outcome;
}

export function isPWAInstalled(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true;
}

export function isOnline(): boolean {
  return navigator.onLine;
}

export function setupOnlineOfflineListeners(
  onOnline: () => void,
  onOffline: () => void
) {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}
