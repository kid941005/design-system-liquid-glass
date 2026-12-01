import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "../../assets/tokens.css";
import "../../assets/components.css";
import "./styles/liquid.css";
import "./pilot/pilot.css";

import PilotApp from "./pilot/PilotApp.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PilotApp />
  </StrictMode>
);
