import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeSentry } from "./sentry";
import { registerServiceWorker } from "./lib/pwa";

initializeSentry();

createRoot(document.getElementById("root")!).render(<App />);

registerServiceWorker();
