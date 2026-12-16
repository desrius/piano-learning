import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import { AuthGate } from "./AuthGate";
import "./app/styles.css";
import "@desrius/design-tokens/styles.css";
import "@desrius/app-shell/styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthGate>
      <App />
    </AuthGate>
  </React.StrictMode>,
);
