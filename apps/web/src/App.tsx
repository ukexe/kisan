import { lazy, Suspense, useEffect, useRef } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Brand, ErrorToast, LoadingOverlay } from "./components/Shared";
import { useDemo } from "./context/DemoContext";
import { PublicServiceHub } from "./pages/PublicServiceHub";

const AppShell = lazy(() =>
  import("./components/AppShell").then((module) => ({ default: module.AppShell })),
);
const AboutSafety = lazy(() =>
  import("./pages/AboutSafety").then((module) => ({ default: module.AboutSafety })),
);
const AppHome = lazy(() =>
  import("./pages/AppHome").then((module) => ({ default: module.AppHome })),
);
const CitizenHomePage = lazy(() =>
  import("./pages/CitizenHomePage").then((module) => ({ default: module.CitizenHomePage })),
);
const ServicesPage = lazy(() =>
  import("./pages/ServicesPage").then((module) => ({ default: module.ServicesPage })),
);
const PaymentsPage = lazy(() =>
  import("./pages/PaymentsPage").then((module) => ({ default: module.PaymentsPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePages").then((module) => ({ default: module.ProfilePage })),
);
const CorrectionPage = lazy(() =>
  import("./pages/ProfilePages").then((module) => ({ default: module.CorrectionPage })),
);
const GrievancePage = lazy(() =>
  import("./pages/GrievancePage").then((module) => ({ default: module.GrievancePage })),
);
const RegistrationPage = lazy(() =>
  import("./pages/RegistrationPages").then((module) => ({ default: module.RegistrationPage })),
);
const RegistrationStatusPage = lazy(() =>
  import("./pages/RegistrationPages").then((module) => ({
    default: module.RegistrationStatusPage,
  })),
);
const BeneficiaryPage = lazy(() =>
  import("./pages/BeneficiaryPage").then((module) => ({ default: module.BeneficiaryPage })),
);
const EkycPage = lazy(() =>
  import("./pages/EkycPage").then((module) => ({ default: module.EkycPage })),
);
const HelpPage = lazy(() =>
  import("./pages/HelpResourcePages").then((module) => ({ default: module.HelpPage })),
);
const ContactsPage = lazy(() =>
  import("./pages/HelpResourcePages").then((module) => ({ default: module.ContactsPage })),
);
const ResourcesPage = lazy(() =>
  import("./pages/HelpResourcePages").then((module) => ({ default: module.ResourcesPage })),
);
const PmKmyPage = lazy(() =>
  import("./pages/HelpResourcePages").then((module) => ({ default: module.PmKmyPage })),
);
const ManageBenefitsPage = lazy(() =>
  import("./pages/ManageBenefitsPages").then((module) => ({
    default: module.ManageBenefitsPage,
  })),
);
const ManageBenefitFlowPage = lazy(() =>
  import("./pages/ManageBenefitsPages").then((module) => ({
    default: module.ManageBenefitFlowPage,
  })),
);
const RevocationStatusPage = lazy(() =>
  import("./pages/ManageBenefitsPages").then((module) => ({
    default: module.RevocationStatusPage,
  })),
);
const SmsAccessPage = lazy(() =>
  import("./pages/SmsAccessPage").then((module) => ({ default: module.SmsAccessPage })),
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
            <Route path="/" element={<PublicServiceHub />} />
            <Route path="/about-safety" element={<AboutSafety />} />
            <Route path="/login" element={<ReviewerLogin />} />
            <Route element={<RequireReviewer />}>
              <Route element={<AppShell />}>
                <Route path="/app" element={<CitizenHomePage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/profile/:kind" element={<CorrectionPage />} />
                <Route path="/grievances" element={<GrievancePage />} />
                <Route path="/registration" element={<RegistrationPage />} />
                <Route path="/registration/status" element={<RegistrationStatusPage />} />
                <Route path="/beneficiaries" element={<BeneficiaryPage />} />
                <Route path="/ekyc" element={<EkycPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/help/contacts" element={<ContactsPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/resources/pm-kmy" element={<PmKmyPage />} />
                <Route path="/manage" element={<ManageBenefitsPage />} />
                <Route path="/manage/revocation-status" element={<RevocationStatusPage />} />
                <Route path="/manage/:action" element={<ManageBenefitFlowPage />} />
                <Route path="/sms" element={<SmsAccessPage />} />
                <Route path="/conversation" element={<AppHome />} />
                <Route path="/internal/reviewer" element={<ReviewerPage />} />
                <Route path="/demo" element={<Navigate to="/internal/reviewer" replace />} />
                <Route path="/reviewer" element={<Navigate to="/internal/reviewer" replace />} />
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
    <div className="not-found-page">
      <a className="skip-link" href="#not-found-content">
        Skip to main content
      </a>
      <header className="simple-header">
        <div className="container">
          <Brand compact />
        </div>
      </header>
      <main id="not-found-content" className="not-found" tabIndex={-1}>
        <span className="eyebrow">Page not found</span>
        <h1>We could not find that service page.</h1>
        <p>Choose a common task or return home and tell Kisan Sahayak what you need.</p>
        <div>
          <Link className="button button--primary" to="/">
            Tell us what you need
          </Link>
          <Link className="button button--secondary" to="/login">
            Open synthetic demo
          </Link>
        </div>
      </main>
    </div>
  );
}

function ScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(hash.slice(1));
      target?.scrollIntoView({ block: "start" });
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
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
    let frame = 0;
    let attempts = 0;
    const focusHeading = () => {
      const heading = document.querySelector<HTMLElement>("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        const visualIntroduction = heading.closest<HTMLElement>(".service-page-header");
        (visualIntroduction ?? heading).scrollIntoView({ block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 90) {
        frame = window.requestAnimationFrame(focusHeading);
      }
    };
    frame = window.requestAnimationFrame(focusHeading);
    return () => window.cancelAnimationFrame(frame);
  }, [hash, pathname]);
  return null;
}

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const publicRoute = pathname === "/" || pathname === "/about-safety";
    const titles: Record<string, string> = {
      "/app": "My PM-KISAN — Kisan Sahayak",
      "/payments": "Payments — Kisan Sahayak",
      "/services": "Services — Kisan Sahayak",
      "/profile": "Profile and corrections — Kisan Sahayak",
      "/grievances": "Grievance Centre — Kisan Sahayak",
      "/registration": "Synthetic registration — Kisan Sahayak",
      "/beneficiaries": "Beneficiary discovery — Kisan Sahayak",
      "/ekyc": "eKYC Centre — Kisan Sahayak",
      "/help": "Help and guidance — Kisan Sahayak",
      "/resources": "Resources — Kisan Sahayak",
      "/manage": "Manage benefits — Kisan Sahayak",
      "/sms": "SMS access — Kisan Sahayak",
      "/internal/reviewer": "Internal reviewer tools — Kisan Sahayak",
    };
    const matchedTitle =
      titles[pathname] ??
      (pathname.startsWith("/profile/")
        ? "Fix your details — Kisan Sahayak"
        : pathname.startsWith("/manage/")
          ? "Manage benefits — Kisan Sahayak"
          : pathname.startsWith("/case/")
            ? "Payment recovery — Kisan Sahayak"
            : undefined);
    document.title =
      pathname === "/about-safety"
        ? "Safety and boundaries — Kisan Sahayak"
        : pathname === "/login"
          ? "Reviewer access — Kisan Sahayak"
          : matchedTitle
            ? matchedTitle
            : publicRoute
              ? "Kisan Sahayak — PM-KISAN redesigned around the citizen"
              : "PM-KISAN service — Kisan Sahayak";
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
