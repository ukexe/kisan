import { lazy, Suspense, useEffect, useRef } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ErrorToast, LoadingOverlay } from "./components/Shared";
import { useDemo } from "./context/DemoContext";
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
const ReviewerLogin = lazy(() =>
  import("./pages/ReviewerLogin").then((module) => ({ default: module.ReviewerLogin })),
);
const ReviewerPage = lazy(() =>
  import("./pages/ReviewerPage").then((module) => ({ default: module.ReviewerPage })),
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
            <Route path="/login" element={<ReviewerLogin />} />
            <Route element={<RequireReviewer />}>
              <Route element={<AppShell />}>
                <Route path="/app" element={<AppHome />} />
                <Route path="/demo" element={<ReviewerPage />} />
                <Route path="/reviewer" element={<ReviewerPage />} />
                <Route path="/recovery" element={<CasePage />} />
                <Route path="/case/:caseAlias" element={<CasePage />} />
                <Route path="/case/:caseAlias/sms" element={<CasePage mode="sms" />} />
                <Route path="/case/:caseAlias/packet" element={<CasePage mode="packet" />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
      <LoadingOverlay />
      <ErrorToast />
    </>
  );
}

function RequireReviewer() {
  const { authenticated } = useDemo();
  const location = useLocation();
  return authenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname }} />
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">Page not found</span>
      <h1>That Kisan Sahayak page is not available.</h1>
      <p>Return to the public project site or sign in to start a fresh synthetic demo.</p>
      <div>
        <a className="button button--primary" href="/">
          Project website
        </a>
        <a className="button button--secondary" href="/login">
          Reviewer access
        </a>
      </div>
    </main>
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
        : pathname === "/login"
          ? "Reviewer access — Kisan Sahayak"
          : publicRoute
            ? "Kisan Sahayak — PM-KISAN Recovery Companion"
            : "Your recovery conversation — Kisan Sahayak";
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
