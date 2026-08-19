import { lazy, Suspense, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ErrorToast, LoadingOverlay } from "./components/Shared";
import { PublicSite } from "./pages/PublicSite";

const AppShell = lazy(() =>
  import("./components/AppShell").then((module) => ({ default: module.AppShell })),
);
const AboutSafety = lazy(() =>
  import("./pages/AboutSafety").then((module) => ({ default: module.AboutSafety })),
);
const AppHome = lazy(() =>
  import("./pages/AppHome").then((module) => ({ default: module.AppHome })),
);
const CasePage = lazy(() =>
  import("./pages/CasePage").then((module) => ({ default: module.CasePage })),
);
const dashboardPages = () => import("./pages/DashboardPages");
const DashboardOverview = lazy(() =>
  dashboardPages().then((module) => ({ default: module.DashboardOverview })),
);
const CasesDashboard = lazy(() =>
  dashboardPages().then((module) => ({ default: module.CasesDashboard })),
);
const WorkflowDashboard = lazy(() =>
  dashboardPages().then((module) => ({ default: module.WorkflowDashboard })),
);
const IntegrationsDashboard = lazy(() =>
  dashboardPages().then((module) => ({ default: module.IntegrationsDashboard })),
);
const AuditDashboard = lazy(() =>
  dashboardPages().then((module) => ({ default: module.AuditDashboard })),
);
const HealthDashboard = lazy(() =>
  dashboardPages().then((module) => ({ default: module.HealthDashboard })),
);
const DemoControlsPage = lazy(() =>
  dashboardPages().then((module) => ({ default: module.DemoControlsPage })),
);

export default function App() {
  return (
    <>
      <ScrollToHash />
      <RouteFocus />
      <RouteMetadata />
      <div id="route-content">
        <Suspense
          fallback={
            <div className="route-loading" role="status">
              Loading Kisan Sahayak…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<PublicSite />} />
            <Route path="/about-safety" element={<AboutSafety />} />
            <Route element={<AppShell />}>
              <Route path="/app" element={<AppHome />} />
              <Route path="/demo" element={<AppHome />} />
              <Route path="/case/:caseAlias" element={<CasePage />} />
              <Route path="/case/:caseAlias/sms" element={<CasePage />} />
              <Route path="/case/:caseAlias/packet" element={<CasePage />} />
              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/dashboard/cases" element={<CasesDashboard />} />
              <Route path="/dashboard/cases/:caseAlias" element={<CasePage />} />
              <Route path="/dashboard/workflows" element={<WorkflowDashboard />} />
              <Route path="/dashboard/integrations" element={<IntegrationsDashboard />} />
              <Route path="/dashboard/audit" element={<AuditDashboard />} />
              <Route path="/dashboard/health" element={<HealthDashboard />} />
              <Route path="/dashboard/demo-controls" element={<DemoControlsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      <LoadingOverlay />
      <ErrorToast />
    </>
  );
}

function ScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);
  return null;
}

function RouteFocus() {
  const { pathname, hash } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname || hash) {
      previousPath.current = pathname;
      return;
    }
    previousPath.current = pathname;
    const timer = window.setTimeout(() => {
      const heading = document.querySelector<HTMLElement>("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [hash, pathname]);
  return null;
}

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const publicRoute = pathname === "/" || pathname === "/about-safety";
    document.title =
      pathname === "/about-safety"
        ? "Safety and boundaries — Kisan Sahayak"
        : publicRoute
          ? "Kisan Sahayak — PM-KISAN Payment Rescue Desk"
          : "Synthetic demo workspace — Kisan Sahayak";
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    robots?.setAttribute(
      "content",
      publicRoute
        ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
        : "noindex,nofollow",
    );
    const url = `https://kisan-sahayak.ukexe06.workers.dev${pathname}`;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute("href", url);
    document
      .querySelector<HTMLMetaElement>('meta[property="og:url"]')
      ?.setAttribute("content", url);
  }, [pathname]);
  return null;
}
