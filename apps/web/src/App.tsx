import { lazy, type RefObject, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Brand, ErrorToast, LoadingOverlay } from "./components/Shared";
import { useDemo } from "./context/DemoContext";
import { type UiLanguage, useLanguage } from "./context/LanguageContext";
import { matchRouteUi } from "./lib/uiManifest";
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
  const location = useLocation();
  const routeBoundaryRef = useRef<HTMLDivElement>(null);
  const routeStateRef = useRef({ pathname: location.pathname, sequence: 0 });
  if (routeStateRef.current.pathname !== location.pathname) {
    routeStateRef.current = {
      pathname: location.pathname,
      sequence: routeStateRef.current.sequence + 1,
    };
  }
  const shouldFocusRoute = routeStateRef.current.sequence > 0;

  return (
    <>
      <RouteMetadata />
      <div id="route-content" ref={routeBoundaryRef}>
        <Suspense
          fallback={
            <main className="route-loading" aria-labelledby="route-loading-title" aria-busy="true">
              <h1 id="route-loading-title">Loading Kisan Sahayak…</h1>
              <p role="status" aria-live="polite">
                Opening the requested service.
              </p>
            </main>
          }
        >
          <RouteFocus
            key={routeStateRef.current.sequence}
            boundaryRef={routeBoundaryRef}
            hash={location.hash}
            shouldFocusRoute={shouldFocusRoute}
          />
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
  const { language } = useLanguage();
  const copy = NOT_FOUND_COPY[language];

  useEffect(() => {
    document.title = copy.documentTitle;
  }, [copy.documentTitle]);

  return (
    <div className="not-found-page" lang={language}>
      <a className="skip-link" href="#not-found-content">
        {copy.skip}
      </a>
      <header className="simple-header">
        <div className="container">
          <Brand compact />
        </div>
      </header>
      <main id="not-found-content" className="not-found" tabIndex={-1}>
        <span className="eyebrow">{copy.eyebrow}</span>
        <h1 data-route-focus tabIndex={-1}>
          {copy.title}
        </h1>
        <p>{copy.description}</p>
        <div>
          <Link className="button button--primary" to="/">
            {copy.primaryAction}
          </Link>
          <Link className="button button--secondary" to="/login">
            {copy.secondaryAction}
          </Link>
        </div>
      </main>
    </div>
  );
}

function RouteFocus({
  boundaryRef,
  hash,
  shouldFocusRoute,
}: {
  boundaryRef: RefObject<HTMLDivElement | null>;
  hash: string;
  shouldFocusRoute: boolean;
}) {
  useLayoutEffect(() => {
    const boundary = boundaryRef.current;
    if (!boundary) return;

    let hashTarget: HTMLElement | null = null;
    if (hash) {
      try {
        hashTarget = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        hashTarget = document.getElementById(hash.slice(1));
      }
    }
    const target = hash
      ? hashTarget
      : shouldFocusRoute
        ? boundary.querySelector<HTMLElement>("[data-route-focus], main h1")
        : null;
    if (!target) return;

    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    const scrollTarget =
      target.closest<HTMLElement>(".ui-page-header, .service-page-header") ?? target;
    target.focus({ preventScroll: true });
    scrollTarget.scrollIntoView({ behavior: "instant", block: "start" });
  }, [boundaryRef, hash, shouldFocusRoute]);
  return null;
}

const NOT_FOUND_COPY = {
  en: {
    documentTitle: "Page not found — Kisan Sahayak",
    skip: "Skip to main content",
    eyebrow: "Page not found",
    title: "We could not find that service page.",
    description: "Choose a common task or return home and tell Kisan Sahayak what you need.",
    primaryAction: "Tell us what you need",
    secondaryAction: "Open synthetic demo",
  },
  hi: {
    documentTitle: "पेज नहीं मिला — किसान सहायक",
    skip: "मुख्य सामग्री पर जाएँ",
    eyebrow: "पेज नहीं मिला",
    title: "वह सेवा पेज नहीं मिला।",
    description: "कोई आम काम चुनें या होम पर लौटकर किसान सहायक को अपनी ज़रूरत बताएँ।",
    primaryAction: "अपनी ज़रूरत बताएँ",
    secondaryAction: "सिंथेटिक डेमो खोलें",
  },
  "hi-Latn": {
    documentTitle: "Page nahi mila — Kisan Sahayak",
    skip: "Main content par jaayein",
    eyebrow: "Page nahi mila",
    title: "Woh service page nahi mila.",
    description: "Common task chunein ya home par lautkar Kisan Sahayak ko apni zaroorat batayein.",
    primaryAction: "Apni zaroorat batayein",
    secondaryAction: "Synthetic demo kholein",
  },
} as const satisfies Record<
  UiLanguage,
  Record<
    | "documentTitle"
    | "skip"
    | "eyebrow"
    | "title"
    | "description"
    | "primaryAction"
    | "secondaryAction",
    string
  >
>;

function RouteMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const routeUi = matchRouteUi(pathname);
    document.title = routeUi.documentTitle;
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    robots?.setAttribute(
      "content",
      routeUi.indexable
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
