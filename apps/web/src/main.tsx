import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { CitizenProvider } from "./context/CitizenContext";
import { DemoProvider } from "./context/DemoContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./styles.css";
import "./portal.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Kisan Sahayak root element was not found.");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <DemoProvider>
            <CitizenProvider>
              <App />
            </CitizenProvider>
          </DemoProvider>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);
