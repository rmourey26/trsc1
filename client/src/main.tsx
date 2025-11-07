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
}
