import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { StoreProvider } from "./store.jsx";
import App from "./App.jsx";
import "./styles.css";
import "./original-theme.css";
import "./hq-mockup.css";
import "./learning-polish.css";
import "./interactive.css";
import "./navigation-polish.css";
import "./guide-character.css";
import "./landing-reference.css";
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
