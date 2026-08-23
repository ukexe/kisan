import { lazy, Suspense, useEffect, useRef } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { ErrorToast, LoadingOverlay } from "./components/Shared";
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
    };
    document.title =
      pathname === "/about-safety"
        ? "Safety and boundaries — Kisan Sahayak"
        : pathname === "/login"
          ? "Reviewer access — Kisan Sahayak"
          : titles[pathname]
            ? titles[pathname]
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
