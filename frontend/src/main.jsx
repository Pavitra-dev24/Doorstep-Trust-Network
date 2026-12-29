import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import WakeGate from "./components/WakeGate.jsx";
import "./styles.css";

const healthUrl = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/health`;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <WakeGate name="Doorstep Trust Network" healthUrl={healthUrl}>
      <App />
    </WakeGate>
  </StrictMode>
);
