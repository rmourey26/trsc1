import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeSentry } from "./sentry";
import { registerServiceWorker } from "./lib/pwa";
import { ErrorBoundary } from "./components/ErrorBoundary";

initializeSentry();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

if (import.meta.env.PROD) {
  registerServiceWorker();
}
