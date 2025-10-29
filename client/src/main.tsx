import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeSentry } from "./sentry";

initializeSentry();

createRoot(document.getElementById("root")!).render(<App />);
