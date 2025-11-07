import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeSentry } from "./sentry";
import { registerServiceWorker, unregisterServiceWorker } from "./lib/pwa";
import { ErrorBoundary } from "./components/ErrorBoundary";

initializeSentry();

// Check for URL parameter to force unregister service worker
// Useful for clearing SW on mobile where DevTools aren't available
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('clearSW') || urlParams.has('unregisterSW')) {
  console.log('[SW] Unregistering service workers via URL parameter...');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      Promise.all(registrations.map(reg => reg.unregister())).then(() => {
        console.log('[SW] All service workers unregistered');
        // Clear the URL parameter and reload
        urlParams.delete('clearSW');
        urlParams.delete('unregisterSW');
        const newUrl = window.location.pathname + (urlParams.toString() ? '?' + urlParams.toString() : '');
        window.location.replace(newUrl);
      });
    });
  }
}

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

if (import.meta.env.PROD) {
  registerServiceWorker();
} else {
  console.log('[SW] Development mode - unregistering all service workers to prevent caching issues');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      if (registrations.length > 0) {
        Promise.all(registrations.map(reg => reg.unregister())).then(() => {
          console.log('[SW] All service workers unregistered in dev mode');
        });
      }
    });
    
    caches.keys().then((cacheNames) => {
      if (cacheNames.length > 0) {
        Promise.all(
          cacheNames
            .filter((name) => name.startsWith('saverflow-'))
            .map((name) => caches.delete(name))
        ).then(() => {
          console.log('[SW] All SaverFlow caches cleared in dev mode');
        });
      }
    });
  }
}
