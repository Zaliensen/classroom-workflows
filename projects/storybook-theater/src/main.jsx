import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AUTHOR_MODE } from "./publicationConfig.js";
import "./style.css";
import "./components/AnimatedWelcomeMenu.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <aside className="publication-notice" aria-label="Review mode">
      <strong>Storybook Theater · source review</strong>
      <span>{AUTHOR_MODE === 'local' ? 'Local template composition — no AI or cloud requests.' : 'Optional hosted author mode — requires a configured local broker.'} Generated artwork and camera input are omitted. Draft text needs human review.</span>
    </aside>
    <App />
  </React.StrictMode>
);
