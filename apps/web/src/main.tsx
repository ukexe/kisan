import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { CitizenProvider } from "./context/CitizenContext";
import { DemoProvider } from "./context/DemoContext";
import { LanguageProvider } from "./context/LanguageContext";
import { LiveSmsProvider } from "./context/LiveSmsContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./styles/index.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Kisan Sahayak root element was not found.");
}

createRoot(root).render(
  <StrictMode>
    <AppErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <BrowserRouter>
            <LiveSmsProvider>
              <DemoProvider>
                <CitizenProvider>
                  <App />
                </CitizenProvider>
              </DemoProvider>
            </LiveSmsProvider>
          </BrowserRouter>
        </LanguageProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  </StrictMode>,
);
