import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "../../../assets/tokens.css";
import "../../../assets/components.css";
import "./docs.css";

import DocsApp from "./DocsApp.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DocsApp />
  </StrictMode>
);
