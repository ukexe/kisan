import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { DemoProvider } from "./context/DemoContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./styles.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Kisan Sahayak root element was not found.");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <DemoProvider>
          <App />
        </DemoProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
