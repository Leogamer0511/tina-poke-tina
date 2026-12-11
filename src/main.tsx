import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const favicon = document.createElement("link");
favicon.rel = "icon";
favicon.href = `${import.meta.env.BASE_URL}logo.png`;
document.head.appendChild(favicon);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
