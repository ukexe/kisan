import { parseSmsCommand } from "@ks/sms";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FilePenLine,
  GraduationCap,
  HelpCircle,
  Landmark,
  ListTree,
  Mail,
  type LucideIcon,
  Menu,
  MessageSquareText,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  WalletCards,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ServiceGuideIllustration } from "../components/illustrations/ServiceGuideIllustration";
import { Brand, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { Dialog } from "../components/ui";
import { LanguageToggle, type UiLanguage, useLanguage } from "../context/LanguageContext";
import {
  localized,
  PORTAL_SERVICES,
  type PortalCategory,
  type PortalServiceDefinition,
  type PortalServiceId,
  routeServiceLocally,
} from "../lib/portalCatalog";
import { serviceUi } from "../lib/uiManifest";

const PRIMARY_SERVICE_IDS: readonly PortalServiceId[] = [
  "PAYMENT_RECOVERY",
  "REGISTRATION",
  "MOBILE_UPDATE",
  "EKYC",
  "GRIEVANCE",
  "BENEFICIARY_LIST",
];

const SOURCE_SERVICE_IDS: readonly PortalServiceId[] = [
  "PAYMENT_STATUS",
  "EKYC",
  "NAME_CORRECTION",
];

const CATEGORY_ORDER: readonly PortalCategory[] = [
  "PAYMENTS",
  "REGISTRATION",
  "PROFILE",
  "MANAGE_BENEFITS",
  "GRIEVANCE",
  "DISCOVERY",
  "HELP",
];

const SERVICE_ICONS: Partial<Record<PortalServiceId, LucideIcon>> = {
  PAYMENT_STATUS: WalletCards,
  PAYMENT_RECOVERY: WalletCards,
  REGISTRATION: UserPlus,
  SELF_REGISTRATION_STATUS: UserPlus,
  MOBILE_UPDATE: FilePenLine,
  NAME_CORRECTION: FilePenLine,
  MISSING_INFORMATION: FilePenLine,
  EKYC: ShieldCheck,
  GRIEVANCE: ClipboardList,
  BENEFICIARY_LIST: ListTree,
  POINT_OF_CONTACT: Landmark,
  SMS_ACCESS: MessageSquareText,
};

type TrialPhase = "IDLE" | "READY" | "NO_MATCH" | "ERROR";
type PublicCopy = (typeof PUBLIC_COPY)[UiLanguage];

const AUTHOR_COPY: Record<
  UiLanguage,
  {
    eyebrow: string;
    title: string;
    introduction: string;
    role: string;
    education: string;
    location: string;
    focus: string;
    email: string;
    linkedin: string;
  }
> = {
  en: {
    eyebrow: "Built by",
    title: "Meet the builder",
    introduction:
      "Kisan Sahayak was designed and built by Udhaya Kumar A as an independent public-service prototype.",
    role: "AI & Machine Learning Engineer at HCLTech",
    education: "B.E. Computer Science student at Anna University",
    location: "Chennai, Tamil Nadu, India",
    focus:
      "Builds production-oriented machine-learning systems across applied AI, MLOps, financial technology, and quantum computing.",
    email: "Email Udhaya",
    linkedin: "View LinkedIn profile",
  },
  hi: {
    eyebrow: "निर्माता",
    title: "बिल्डर से मिलें",
    introduction:
      "किसान सहायक को उधया कुमार ए ने एक स्वतंत्र जन-सेवा प्रोटोटाइप के रूप में डिज़ाइन और बनाया है।",
    role: "HCLTech में AI एवं मशीन लर्निंग इंजीनियर",
    education: "अन्ना विश्वविद्यालय में B.E. कंप्यूटर साइंस छात्र",
    location: "चेन्नई, तमिलनाडु, भारत",
    focus:
      "Applied AI, MLOps, financial technology और quantum computing के लिए production-oriented machine-learning systems बनाते हैं।",
    email: "उधया को ईमेल करें",
    linkedin: "LinkedIn प्रोफ़ाइल देखें",
  },
  "hi-Latn": {
    eyebrow: "Built by",
    title: "Builder se miliye",
    introduction:
      "Kisan Sahayak ko Udhaya Kumar A ne ek independent public-service prototype ke roop mein design aur build kiya hai.",
    role: "AI & Machine Learning Engineer at HCLTech",
    education: "Anna University mein B.E. Computer Science student",
    location: "Chennai, Tamil Nadu, India",
    focus:
      "Applied AI, MLOps, financial technology aur quantum computing ke liye production-oriented machine-learning systems banate hain.",
    email: "Udhaya ko email karein",
    linkedin: "LinkedIn profile dekhein",
  },
};

export function PublicServiceHub() {
  const { language } = useLanguage();
  const copy = PUBLIC_COPY[language];
  const authorCopy = AUTHOR_COPY[language];
  const [query, setQuery] = useState("PM Kisan ka paisa nahi aaya");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [routeHint, setRouteHint] = useState<PortalServiceDefinition>();
  const [trialPhase, setTrialPhase] = useState<TrialPhase>("IDLE");
  const [queryError, setQueryError] = useState("");
  const [comparisonMode, setComparisonMode] = useState<"BARE" | "GUIDED">("GUIDED");
  const [restoreMenuFocus, setRestoreMenuFocus] = useState(true);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerInnerRef = useRef<HTMLDivElement>(null);
  const trialInputRef = useRef<HTMLInputElement>(null);
  const trialErrorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const wideViewport = window.matchMedia("(min-width: 80rem)");
    const closeAtInlineLayout = () => {
      const rootFontSize = Number.parseFloat(
        window.getComputedStyle(document.documentElement).fontSize,
      );
      const navigationWidth = headerInnerRef.current?.getBoundingClientRect().width ?? 0;
      if (wideViewport.matches && navigationWidth >= rootFontSize * 60) {
        setRestoreMenuFocus(false);
        setMenuOpen(false);
      }
    };
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(closeAtInlineLayout);
    if (headerInnerRef.current) {
      observer?.observe(headerInnerRef.current);
    }
    wideViewport.addEventListener("change", closeAtInlineLayout);
    closeAtInlineLayout();
    return () => {
      observer?.disconnect();
      wideViewport.removeEventListener("change", closeAtInlineLayout);
    };
  }, []);

  const closeMenu = (returnFocus: boolean) => {
    setRestoreMenuFocus(returnFocus);
    setMenuOpen(false);
  };

  const submitTrial = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setQueryError(copy.hero.emptyError);
      setRouteHint(undefined);
      setTrialPhase("IDLE");
      window.requestAnimationFrame(() => trialInputRef.current?.focus());
      return;
    }

    const safeQuery = safePublicQuery(trimmed);
    if (!safeQuery) {
      setQuery("");
      setSubmittedQuery("");
      setQueryError(copy.hero.sensitiveError);
      setRouteHint(undefined);
      setTrialPhase("IDLE");
      window.requestAnimationFrame(() => trialErrorRef.current?.focus({ preventScroll: true }));
      return;
    }

    setQueryError("");
    setSubmittedQuery(safeQuery);
    try {
      const service = routeServiceLocally(safeQuery);
      setRouteHint(service);
      setTrialPhase(service ? "READY" : "NO_MATCH");
    } catch {
      setRouteHint(undefined);
      setTrialPhase("ERROR");
    }
  };

  const resetTrialResult = (value: string) => {
    setQuery(value);
    setSubmittedQuery("");
    setQueryError("");
    setRouteHint(undefined);
    setTrialPhase("IDLE");
  };

  const paymentResult =
    trialPhase === "READY" &&
    (routeHint?.id === "PAYMENT_STATUS" || routeHint?.id === "PAYMENT_RECOVERY");
  const resultAnnouncement =
    trialPhase === "READY" && routeHint
      ? paymentResult
        ? copy.hero.paymentAnnouncement
        : `${localized(routeHint.title, language)}. ${copy.hero.matchedAnnouncement}`
      : trialPhase === "NO_MATCH"
        ? copy.hero.noMatchAnnouncement
        : trialPhase === "ERROR"
          ? copy.hero.errorAnnouncement
          : "";

  return (
    <div className="public-site public-service-hub" lang={language}>
      <a className="skip-link" href="#public-main-content">
        {copy.skip}
      </a>

      <header className="public-nav">
        <div ref={headerInnerRef} className="container public-nav__inner">
          <Brand compact />
          <nav className="public-nav__inline" aria-label={copy.nav.primaryLabel}>
            <PublicNavLinks copy={copy} onNavigate={() => closeMenu(false)} />
          </nav>
          <div className="public-nav__tools">
            <LanguageToggle compact />
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              className="public-nav__menu-button"
              onClick={() => {
                if (menuOpen) {
                  closeMenu(true);
                } else {
                  setRestoreMenuFocus(true);
                  setMenuOpen(true);
                }
              }}
              aria-expanded={menuOpen}
              aria-controls="public-navigation"
              aria-label={menuOpen ? copy.nav.closeMenu : copy.nav.openMenu}
            >
              {menuOpen ? (
                <X size={21} aria-hidden="true" />
              ) : (
                <Menu size={21} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <Dialog
          open={menuOpen}
          onOpenChange={(open) => {
            setRestoreMenuFocus(true);
            setMenuOpen(open);
          }}
          title={copy.nav.menuTitle}
          closeLabel={copy.nav.closeMenu}
          returnFocusRef={menuButtonRef}
          restoreFocus={restoreMenuFocus}
          size="lg"
          className="public-menu-dialog"
        >
          <nav
            id="public-navigation"
            className="public-menu__links"
            aria-label={copy.nav.mobileLabel}
          >
            <PublicNavLinks copy={copy} onNavigate={() => closeMenu(false)} />
          </nav>
        </Dialog>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <div className="public-band public-band--flagship">
          <section
            className="public-hero"
            id="recovery-trial"
            data-trial-state={trialPhase.toLowerCase()}
            aria-labelledby="public-hero-title"
          >
            <div className="container public-hero__layout">
              <div className="public-hero__copy">
                <LabelChip tone="synthetic">{copy.hero.eyebrow}</LabelChip>
                <h1 id="public-hero-title">{copy.hero.title}</h1>
                <p className="public-hero__lead">{copy.hero.description}</p>
                <p className="public-hero__safety" id="public-trial-safety">
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>{copy.hero.safety}</span>
                </p>

                <form
                  className="public-trial"
                  onSubmit={submitTrial}
                  data-state={trialPhase.toLowerCase()}
                >
                  <label htmlFor="public-service-query">{copy.hero.inputLabel}</label>
                  <p id="public-trial-hint">{copy.hero.inputHint}</p>
                  <div className="public-trial__control">
                    <Search size={20} aria-hidden="true" />
                    <input
                      ref={trialInputRef}
                      id="public-service-query"
                      value={query}
                      onChange={(event) => resetTrialResult(event.target.value)}
                      aria-describedby={`public-trial-hint public-trial-safety${
                        queryError ? " public-trial-error" : ""
                      }`}
                      aria-invalid={Boolean(queryError)}
                      autoComplete="off"
                    />
                    <button className="button button--primary" type="submit">
                      {copy.hero.submit}
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </div>
                  {queryError && (
                    <p
                      ref={trialErrorRef}
                      id="public-trial-error"
                      className="public-trial__error"
                      role="alert"
                      aria-atomic="true"
                      tabIndex={-1}
                    >
                      <AlertCircle size={17} aria-hidden="true" />
                      {queryError}
                    </p>
                  )}
                </form>

                {(trialPhase === "IDLE" || trialPhase === "NO_MATCH") && (
                  <details className="public-trial__example-disclosure">
                    <summary>{copy.hero.examplesLabel}</summary>
                    <fieldset className="public-trial__examples">
                      <legend className="sr-only">{copy.hero.examplesLabel}</legend>
                      {copy.hero.examples.map((example) => (
                        <button
                          type="button"
                          key={example}
                          onClick={() => resetTrialResult(example)}
                        >
                          {example}
                        </button>
                      ))}
                    </fieldset>
                  </details>
                )}
              </div>

              {trialPhase === "IDLE" ? (
                <aside
                  className="public-hero__visual"
                  data-illustration-key="service-guide"
                  aria-label={copy.hero.visualLabel}
                >
                  <ServiceGuideIllustration />
                  <div className="public-hero__visual-copy">
                    <span>{copy.hero.visualStepOne}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                    <strong>{copy.hero.visualStepTwo}</strong>
                  </div>
                </aside>
              ) : (
                <TrialResult
                  phase={trialPhase}
                  routeHint={routeHint}
                  paymentResult={paymentResult}
                  submittedQuery={submittedQuery}
                  language={language}
                  copy={copy}
                />
              )}
            </div>
            {resultAnnouncement && (
              <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                {resultAnnouncement}
              </p>
            )}
          </section>

          <section className="pmk-primer" id="pm-kisan" aria-labelledby="pmk-primer-title">
            <div className="container pmk-primer__layout">
              <div className="pmk-primer__copy">
                <span className="eyebrow">{copy.primer.eyebrow}</span>
                <h2 id="pmk-primer-title">{copy.primer.title}</h2>
                <p>{copy.primer.description}</p>
              </div>
              <dl className="pmk-primer__facts">
                {copy.primer.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <ol className="pmk-primer__stages" aria-label={copy.primer.stagesLabel}>
                {copy.primer.stages.map((stage, index) => (
                  <li key={stage}>
                    <span aria-hidden="true">{index + 1}</span>
                    {stage}
                  </li>
                ))}
              </ol>
              <details className="public-disclosure">
                <summary>{copy.primer.holdsTitle}</summary>
                <ul>
                  {copy.primer.holds.map((hold) => (
                    <li key={hold}>{hold}</li>
                  ))}
                </ul>
              </details>
              <p className="pmk-primer__source">
                <Clock3 size={17} aria-hidden="true" />
                <span>{copy.primer.sourceChecked}</span>
                <a
                  href="https://pmkisan.gov.in/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${copy.primer.sourceLink} (${copy.opensNewTab})`}
                >
                  {copy.primer.sourceLink}
                </a>
              </p>
            </div>
          </section>

          <section
            className="public-recovery"
            id="recovery-actions"
            aria-labelledby="public-recovery-title"
          >
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.recovery.eyebrow}</span>
                <h2 id="public-recovery-title">{copy.recovery.title}</h2>
                <p>{copy.recovery.description}</p>
              </header>
              <RecoveryActions
                actions={copy.recovery.actions}
                detailsLabel={copy.recovery.details}
              />
              <p className="public-recovery__boundary">
                <ShieldCheck size={18} aria-hidden="true" />
                {copy.recovery.boundary}
              </p>
              <Link
                className="button button--primary"
                to="/login"
                state={{ from: "/conversation" }}
              >
                {copy.recovery.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <div className="public-band public-band--discovery">
          <section
            className="public-services section"
            id="services"
            aria-labelledby="services-title"
          >
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.services.eyebrow}</span>
                <h2 id="services-title">{copy.services.title}</h2>
              </header>
              <div className="public-service-grid">
                {PRIMARY_SERVICE_IDS.map((serviceId) => {
                  const service = serviceById(serviceId);
                  const Icon = SERVICE_ICONS[service.id] ?? HelpCircle;
                  return (
                    <Link
                      className="public-service-card"
                      data-service-family={serviceUi(service.id).family}
                      key={service.id}
                      to="/login"
                      state={loginState(service, query)}
                    >
                      <span className="public-service-card__icon" aria-hidden="true">
                        <Icon size={22} />
                      </span>
                      <span className="public-service-card__copy">
                        <strong>{primaryServiceTitle(service.id, language)}</strong>
                        <small>{primaryServicePurpose(service.id, language)}</small>
                      </span>
                      <span className="public-service-card__action">
                        <span className="public-service-card__action-label">
                          {copy.services.open}
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                      </span>
                    </Link>
                  );
                })}
              </div>

              <details className="public-service-directory public-disclosure">
                <summary>
                  {copy.services.allServices} <span>{PORTAL_SERVICES.length}</span>
                </summary>
                <div className="public-service-directory__groups">
                  {CATEGORY_ORDER.map((category) => (
                    <section key={category} aria-labelledby={`public-category-${category}`}>
                      <h3 id={`public-category-${category}`}>
                        {categoryLabel(category, language)}
                      </h3>
                      <ul>
                        {PORTAL_SERVICES.filter((service) => service.category === category).map(
                          (service) => (
                            <li key={service.id}>
                              <Link to="/login" state={loginState(service, query)}>
                                <span>{localized(service.title, language)}</span>
                                <small>{serviceTypeLabel(service.id, language)}</small>
                                <ArrowRight size={15} aria-hidden="true" />
                              </Link>
                            </li>
                          ),
                        )}
                      </ul>
                    </section>
                  ))}
                </div>
              </details>
              <Link
                className="button button--secondary public-services__all"
                to="/login"
                state={{ from: "/services" }}
              >
                {copy.services.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section
            className="public-comparison section"
            id="redesign"
            aria-labelledby="comparison-title"
          >
            <div className="container public-comparison__layout">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.comparison.eyebrow}</span>
                <h2 id="comparison-title">{copy.comparison.title}</h2>
                <strong className="public-comparison__principle">
                  {copy.comparison.principle}
                </strong>
              </header>
              <div>
                <fieldset className="comparison-toggle">
                  <legend>{copy.comparison.legend}</legend>
                  <button
                    type="button"
                    className={comparisonMode === "BARE" ? "is-active" : ""}
                    aria-pressed={comparisonMode === "BARE"}
                    onClick={() => setComparisonMode("BARE")}
                  >
                    {copy.comparison.bare}
                  </button>
                  <button
                    type="button"
                    className={comparisonMode === "GUIDED" ? "is-active" : ""}
                    aria-pressed={comparisonMode === "GUIDED"}
                    onClick={() => setComparisonMode("GUIDED")}
                  >
                    {copy.comparison.guided}
                  </button>
                </fieldset>
                <article
                  key={comparisonMode}
                  className={`comparison-result comparison-result--${comparisonMode.toLowerCase()}`}
                >
                  <span>
                    {comparisonMode === "BARE" ? copy.comparison.bare : copy.comparison.guided}
                  </span>
                  <h3>
                    {comparisonMode === "BARE"
                      ? copy.comparison.bareTitle
                      : copy.comparison.guidedTitle}
                  </h3>
                  <p>
                    {comparisonMode === "BARE"
                      ? copy.comparison.bareBody
                      : copy.comparison.guidedBody}
                  </p>
                  {comparisonMode === "GUIDED" && (
                    <details className="comparison-result__details">
                      <summary>{copy.comparison.details}</summary>
                      <dl>
                        {copy.comparison.guidedFacts.map((fact) => (
                          <div key={fact.label}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  )}
                </article>
                <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                  {comparisonMode === "BARE"
                    ? copy.comparison.bareAnnouncement
                    : copy.comparison.guidedAnnouncement}
                </p>
              </div>
            </div>
          </section>

          <section
            className="public-method section"
            id="how-it-works"
            aria-labelledby="method-title"
          >
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.method.eyebrow}</span>
                <h2 id="method-title">{copy.method.title}</h2>
              </header>
              <ol className="public-method__steps">
                {copy.method.steps.map((step, index) => (
                  <li key={step}>
                    <span aria-hidden="true">{index + 1}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <div className="public-band public-band--authority">
          <section
            className="public-authority section"
            id="authority"
            aria-labelledby="authority-title"
          >
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.authority.eyebrow}</span>
                <h2 id="authority-title">{copy.authority.title}</h2>
              </header>
              <details className="public-disclosure public-authority__details">
                <summary>{copy.authority.detailsTitle}</summary>
                <div className="public-authority__flow">
                  <article>
                    <Sparkles size={22} aria-hidden="true" />
                    <h3>{copy.authority.aiTitle}</h3>
                    <ul>
                      {copy.authority.aiCan.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                  <ArrowRight className="public-authority__arrow" size={24} aria-hidden="true" />
                  <article>
                    <ListTree size={22} aria-hidden="true" />
                    <h3>{copy.authority.rulesTitle}</h3>
                    <ul>
                      {copy.authority.rulesDo.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                </div>
                <div className="public-authority__example">
                  <strong>“PM Kisan ka paisa nahi aaya”</strong>
                  <p>{copy.authority.exampleBody}</p>
                </div>
              </details>
              <aside className="public-authority__boundary">
                <ShieldCheck size={22} aria-hidden="true" />
                <div>
                  <h3>{copy.authority.neverTitle}</h3>
                  <p>{copy.authority.never}</p>
                </div>
              </aside>
              <Link className="button button--secondary" to="/about-safety">
                {copy.authority.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="public-sms section" id="sms-access" aria-labelledby="sms-title">
            <div className="container public-sms__layout">
              <div>
                <span className="eyebrow">{copy.sms.eyebrow}</span>
                <h2 id="sms-title">{copy.sms.title}</h2>
                <p>{copy.sms.description}</p>
                <LabelChip tone="success">{copy.sms.available}</LabelChip>
              </div>
              <details className="public-sms__disclosure">
                <summary>{copy.sms.previewAction}</summary>
                <section className="public-sms__preview" aria-label={copy.sms.previewLabel}>
                  <ol>
                    <li className="is-citizen">
                      <strong>{copy.sms.you}</strong>
                      <p>PM Kisan ka paisa nahi aaya</p>
                    </li>
                    <li className="is-service">
                      <strong>Kisan Sahayak</strong>
                      <p>{copy.sms.reply}</p>
                    </li>
                  </ol>
                  <p className="public-sms__handoff">
                    <ShieldCheck size={17} aria-hidden="true" />
                    {copy.sms.boundary}
                  </p>
                </section>
              </details>
              <Link className="button button--primary" to="/login" state={{ from: "/sms" }}>
                {copy.sms.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="public-sources section" id="updates" aria-labelledby="sources-title">
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.sources.eyebrow}</span>
                <h2 id="sources-title">{copy.sources.title}</h2>
              </header>
              <div className="public-source-list">
                {SOURCE_SERVICE_IDS.map((serviceId) => {
                  const service = serviceById(serviceId);
                  return (
                    <details className="public-source-item" key={service.id}>
                      <summary>
                        <span className="public-source-list__icon" aria-hidden="true">
                          <ClipboardList size={20} />
                        </span>
                        <span className="public-source-list__copy">
                          <strong>{localized(service.title, language)}</strong>
                          <small>
                            {copy.sources.publisher} · {copy.sources.checked} ·{" "}
                            {sourceStatusLabel(service.observedStatus, language)}
                          </small>
                        </span>
                      </summary>
                      <div className="public-source-item__body">
                        <p>{localized(service.description, language)}</p>
                        <div className="public-source-list__actions">
                          <Link to="/login" state={loginState(service)}>
                            {copy.sources.relatedAction}
                            <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                          <a
                            href={service.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${copy.sources.sourceAction} (${copy.opensNewTab})`}
                          >
                            {copy.sources.sourceAction}
                          </a>
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
              <Link
                className="button button--secondary"
                to="/login"
                state={{ from: "/resources", serviceId: "RESOURCES" }}
              >
                {copy.sources.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        <div className="public-band public-band--trust">
          <section className="public-trust section" id="trust" aria-labelledby="trust-title">
            <div className="container">
              <header className="public-section-heading">
                <span className="eyebrow">{copy.trust.eyebrow}</span>
                <h2 id="trust-title">{copy.trust.title}</h2>
              </header>
              <div className="public-trust__groups">
                {copy.trust.groups.map((group, index) => (
                  <details className="public-trust__group" key={group.title}>
                    <summary>
                      {index === 0 ? (
                        <CheckCircle2 size={20} aria-hidden="true" />
                      ) : index === 1 ? (
                        <Clock3 size={20} aria-hidden="true" />
                      ) : (
                        <ShieldCheck size={20} aria-hidden="true" />
                      )}
                      <span className="public-trust__group-title">{group.title}</span>
                    </summary>
                    <p>{group.body}</p>
                  </details>
                ))}
              </div>
              <aside className="public-trust__never">
                <AlertCircle size={21} aria-hidden="true" />
                <div>
                  <h3>{copy.trust.neverTitle}</h3>
                  <p>{copy.trust.never}</p>
                </div>
              </aside>
              <details className="public-disclosure">
                <summary>{copy.trust.technicalTitle}</summary>
                <p>{copy.trust.technical}</p>
              </details>
              <Link className="button button--secondary" to="/about-safety">
                {copy.trust.cta}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="public-author section" id="author" aria-labelledby="author-title">
            <div className="container">
              <article className="public-author__card">
                <span className="public-author__mark" aria-hidden="true">
                  <UserPlus size={26} />
                </span>
                <div className="public-author__copy">
                  <span className="eyebrow">{authorCopy.eyebrow}</span>
                  <h2 id="author-title">{authorCopy.title}</h2>
                  <p>{authorCopy.introduction}</p>
                  <strong>Udhaya Kumar A</strong>
                  <p>{authorCopy.focus}</p>
                </div>
                <ul className="public-author__facts">
                  <li>
                    <Briefcase size={18} aria-hidden="true" />
                    <span>{authorCopy.role}</span>
                  </li>
                  <li>
                    <GraduationCap size={18} aria-hidden="true" />
                    <span>{authorCopy.education}</span>
                  </li>
                  <li>
                    <MapPin size={18} aria-hidden="true" />
                    <span>{authorCopy.location}</span>
                  </li>
                </ul>
                <div className="public-author__links">
                  <a href="mailto:ukexe06@gmail.com">
                    <Mail size={17} aria-hidden="true" />
                    {authorCopy.email}
                  </a>
                  <a
                    href="https://www.linkedin.com/in/udhaya-kumar-a-exe/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {authorCopy.linkedin}
                    <ArrowRight size={17} aria-hidden="true" />
                    <span className="sr-only">({copy.opensNewTab})</span>
                  </a>
                </div>
              </article>
            </div>
          </section>

          <section className="public-final-cta" aria-labelledby="final-cta-title">
            <div className="container public-final-cta__inner">
              <LabelChip tone="synthetic">{copy.finalCta.eyebrow}</LabelChip>
              <h2 id="final-cta-title">{copy.finalCta.title}</h2>
              <p>{copy.finalCta.description}</p>
              <ol>
                {copy.finalCta.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="public-final-cta__actions">
                <Link
                  className="button button--primary button--inverse"
                  to="/login"
                  state={{ from: "/conversation" }}
                >
                  {copy.finalCta.primary}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link className="button button--secondary" to="/about-safety">
                  {copy.finalCta.secondary}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="public-footer">
        <div className="container public-footer__grid">
          <div className="public-footer__brand">
            <Brand inverse />
            <p>{copy.footer.description}</p>
          </div>
          <nav aria-label={copy.footer.servicesLabel}>
            <strong>{copy.footer.services}</strong>
            <Link to="/login" state={{ from: "/payments" }}>
              {copy.footer.payments}
            </Link>
            <Link to="/login" state={{ from: "/registration" }}>
              {copy.footer.registration}
            </Link>
            <Link to="/login" state={{ from: "/services" }}>
              {copy.footer.allServices}
            </Link>
          </nav>
          <nav aria-label={copy.footer.helpLabel}>
            <strong>{copy.footer.help}</strong>
            <Link to="/login" state={{ from: "/help" }}>
              {copy.footer.questions}
            </Link>
            <Link to="/login" state={{ from: "/help/contacts" }}>
              {copy.footer.contacts}
            </Link>
            <Link to="/login" state={{ from: "/sms" }}>
              {copy.footer.sms}
            </Link>
          </nav>
          <nav aria-label={copy.footer.trustLabel}>
            <strong>{copy.footer.trust}</strong>
            <Link to="/about-safety">{copy.footer.safety}</Link>
            <Link to="/login" state={{ from: "/resources" }}>
              {copy.footer.resources}
            </Link>
            <a
              href="https://github.com/ukexe/kisan"
              target="_blank"
              rel="noreferrer"
              aria-label={`${copy.footer.sourceCode} (${copy.opensNewTab})`}
            >
              {copy.footer.sourceCode}
            </a>
          </nav>
          <div className="public-footer__disclosure">
            <strong>{copy.footer.prototype}</strong>
            <span>{copy.footer.notOfficial}</span>
            <span>{copy.footer.noRealData}</span>
            <Link to="/login" state={{ from: "/conversation" }}>
              {copy.footer.openTrial}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PublicNavLinks({ copy, onNavigate }: { copy: PublicCopy; onNavigate: () => void }) {
  return (
    <>
      <Link to="/#recovery-trial" onClick={onNavigate}>
        {copy.nav.recovery}
      </Link>
      <Link to="/#pm-kisan" onClick={onNavigate}>
        {copy.nav.pmkisan}
      </Link>
      <Link to="/#services" onClick={onNavigate}>
        {copy.nav.services}
      </Link>
      <Link to="/#how-it-works" onClick={onNavigate}>
        {copy.nav.how}
      </Link>
      <Link to="/#trust" onClick={onNavigate}>
        {copy.nav.trust}
      </Link>
      <Link
        className="public-nav__cta"
        to="/login"
        state={{ from: "/conversation" }}
        onClick={onNavigate}
      >
        {copy.nav.openTrial}
      </Link>
    </>
  );
}

function TrialResult({
  phase,
  routeHint,
  paymentResult,
  submittedQuery,
  language,
  copy,
}: {
  phase: TrialPhase;
  routeHint?: PortalServiceDefinition;
  paymentResult: boolean;
  submittedQuery: string;
  language: UiLanguage;
  copy: PublicCopy;
}) {
  if (phase === "READY" && routeHint && paymentResult) {
    return (
      <section
        className="public-trial-result public-trial-result--payment"
        data-enter="result"
        aria-labelledby="public-payment-result-title"
      >
        <div className="public-trial-result__heading">
          <LabelChip tone="warning">{copy.hero.syntheticMatch}</LabelChip>
          <h2 id="public-payment-result-title">{copy.hero.paymentTitle}</h2>
          <p>{copy.hero.paymentBody}</p>
        </div>
        <RecoveryActions
          actions={copy.recovery.actions}
          compact
          detailsLabel={copy.recovery.details}
        />
        <p className="public-trial-result__boundary">
          <ShieldCheck size={17} aria-hidden="true" />
          {copy.hero.resultBoundary}
        </p>
        <div className="public-trial-result__actions">
          <Link
            className="button button--primary"
            to="/login"
            aria-label={copy.hero.fullTrial}
            state={{
              from: "/payments",
              serviceId: routeHint.id,
              ...publicQueryState(submittedQuery),
            }}
          >
            <span className="public-trial-result__cta-short">{copy.hero.fullTrialShort}</span>
            <span className="public-trial-result__cta-long">{copy.hero.fullTrial}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="button button--secondary" to="/#recovery-actions">
            {copy.hero.whyActions}
          </Link>
        </div>
      </section>
    );
  }

  if (phase === "READY" && routeHint) {
    const Icon = SERVICE_ICONS[routeHint.id] ?? HelpCircle;
    return (
      <section
        className="public-trial-result public-trial-result--service"
        data-enter="result"
        data-service-family={serviceUi(routeHint.id).family}
        aria-labelledby="public-service-result-title"
      >
        <span className="public-trial-result__icon" aria-hidden="true">
          <Icon size={27} />
        </span>
        <div>
          <LabelChip tone="success">{copy.hero.serviceFound}</LabelChip>
          <h2 id="public-service-result-title">{localized(routeHint.title, language)}</h2>
          <p>{localized(routeHint.description, language)}</p>
        </div>
        <p className="public-trial-result__boundary">{copy.hero.resultBoundary}</p>
        <Link
          className="button button--primary"
          to="/login"
          state={{
            from: routeHint.path,
            serviceId: routeHint.id,
            ...publicQueryState(submittedQuery),
          }}
        >
          {copy.hero.openMatched}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <section
      className="public-trial-result public-trial-result--no-match"
      data-enter="result"
      aria-labelledby="public-no-match-title"
    >
      <AlertCircle size={26} aria-hidden="true" />
      <div>
        <h2 id="public-no-match-title">
          {phase === "ERROR" ? copy.hero.errorTitle : copy.hero.noMatchTitle}
        </h2>
        <p>{phase === "ERROR" ? copy.hero.errorBody : copy.hero.noMatchBody}</p>
      </div>
      <div className="public-trial-result__actions">
        <Link
          className="button button--primary"
          to="/login"
          state={{
            from: "/help",
            serviceId: "FAQ",
            ...publicQueryState(submittedQuery),
          }}
        >
          {copy.hero.guidedHelp}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link className="button button--secondary" to="/#services">
          {copy.hero.browseServices}
        </Link>
      </div>
    </section>
  );
}

function RecoveryActions({
  actions,
  detailsLabel,
  compact = false,
}: {
  actions: PublicCopy["recovery"]["actions"];
  detailsLabel: string;
  compact?: boolean;
}) {
  return (
    <ol className={`public-recovery-actions ${compact ? "public-recovery-actions--compact" : ""}`}>
      {actions.map((action, index) => (
        <li className="public-recovery-action" key={action.title}>
          <span className="public-recovery-action__icon" aria-hidden="true">
            {index === 0 ? <ShieldCheck size={20} /> : <Landmark size={20} />}
          </span>
          <div className="public-recovery-action__copy">
            <small>{action.order}</small>
            <h3>{action.title}</h3>
            <p>
              <strong>{action.actorLabel}:</strong> {action.actor}
            </p>
            {!compact && (
              <details>
                <summary>{detailsLabel}</summary>
                <dl>
                  <div>
                    <dt>{action.askLabel}</dt>
                    <dd>“{action.ask}”</dd>
                  </div>
                  <div>
                    <dt>{action.whereLabel}</dt>
                    <dd>{action.where}</dd>
                  </div>
                  <div>
                    <dt>{action.safetyLabel}</dt>
                    <dd>{action.safety}</dd>
                  </div>
                  <div>
                    <dt>{action.nextLabel}</dt>
                    <dd>{action.next}</dd>
                  </div>
                </dl>
              </details>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function serviceById(serviceId: PortalServiceId): PortalServiceDefinition {
  const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
  if (!service) {
    throw new Error(`Missing public service presentation for ${serviceId}.`);
  }
  return service;
}

function loginState(service: PortalServiceDefinition, query = "") {
  return {
    from: service.path,
    serviceId: service.id,
    ...publicQueryState(query),
  };
}

function safePublicQuery(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || parseSmsCommand(trimmed).safetyResult === "BLOCKED") return "";
  return trimmed;
}

function publicQueryState(value: string): { query?: string } {
  const query = safePublicQuery(value);
  return query ? { query } : {};
}

function categoryLabel(category: PortalCategory, language: UiLanguage): string {
  return CATEGORY_LABELS[language][category];
}

function serviceTypeLabel(serviceId: PortalServiceId, language: UiLanguage): string {
  const statusServices: readonly PortalServiceId[] = [
    "PAYMENT_STATUS",
    "SELF_REGISTRATION_STATUS",
    "REVOCATION_STATUS",
  ];
  const informationServices: readonly PortalServiceId[] = [
    "FAQ",
    "RESOURCES",
    "PM_KMY",
    "POINT_OF_CONTACT",
  ];
  const type = statusServices.includes(serviceId)
    ? "status"
    : informationServices.includes(serviceId)
      ? "information"
      : "guided";
  return SERVICE_TYPE_LABELS[language][type];
}

function primaryServicePurpose(serviceId: PortalServiceId, language: UiLanguage): string {
  return (
    PRIMARY_SERVICE_PURPOSES[language][serviceId] ?? serviceById(serviceId).description[language]
  );
}

function primaryServiceTitle(serviceId: PortalServiceId, language: UiLanguage): string {
  return PRIMARY_SERVICE_TITLES[language][serviceId] ?? serviceById(serviceId).title[language];
}

function sourceStatusLabel(
  status: PortalServiceDefinition["observedStatus"],
  language: UiLanguage,
): string {
  return SOURCE_STATUS_LABELS[language][status];
}

const CATEGORY_LABELS: Record<UiLanguage, Record<PortalCategory, string>> = {
  en: {
    PAYMENTS: "Payments",
    REGISTRATION: "Registration",
    PROFILE: "Profile and corrections",
    GRIEVANCE: "Grievance",
    DISCOVERY: "Coverage discovery",
    MANAGE_BENEFITS: "Manage benefits",
    HELP: "Help, resources and SMS",
  },
  hi: {
    PAYMENTS: "भुगतान",
    REGISTRATION: "पंजीकरण",
    PROFILE: "प्रोफ़ाइल और सुधार",
    GRIEVANCE: "शिकायत",
    DISCOVERY: "कवरेज खोज",
    MANAGE_BENEFITS: "लाभ प्रबंधन",
    HELP: "मदद, संसाधन और एसएमएस",
  },
  "hi-Latn": {
    PAYMENTS: "Payments",
    REGISTRATION: "Registration",
    PROFILE: "Profile aur corrections",
    GRIEVANCE: "Grievance",
    DISCOVERY: "Coverage discovery",
    MANAGE_BENEFITS: "Benefits manage karein",
    HELP: "Madad, resources aur SMS",
  },
};

const SERVICE_TYPE_LABELS = {
  en: { status: "Status", information: "Information", guided: "Guided action" },
  hi: { status: "स्थिति", information: "जानकारी", guided: "गाइडेड काम" },
  "hi-Latn": { status: "Status", information: "Jaankari", guided: "Guided action" },
} satisfies Record<UiLanguage, Record<"status" | "information" | "guided", string>>;

const PRIMARY_SERVICE_PURPOSES: Record<UiLanguage, Partial<Record<PortalServiceId, string>>> = {
  en: {
    PAYMENT_RECOVERY: "Missing-payment recovery.",
    REGISTRATION: "Guided demo registration.",
    MOBILE_UPDATE: "Mobile-number correction.",
    EKYC: "Documented eKYC channels.",
    GRIEVANCE: "Check and draft a demo grievance.",
    BENEFICIARY_LIST: "List-first fictional coverage.",
  },
  hi: {
    PAYMENT_RECOVERY: "भुगतान रिकवरी।",
    REGISTRATION: "गाइडेड डेमो पंजीकरण।",
    MOBILE_UPDATE: "मोबाइल नंबर सुधार।",
    EKYC: "दर्ज eKYC चैनल।",
    GRIEVANCE: "डेमो शिकायत जाँच और ड्राफ्ट।",
    BENEFICIARY_LIST: "सूची से काल्पनिक कवरेज।",
  },
  "hi-Latn": {
    PAYMENT_RECOVERY: "Missing-payment recovery.",
    REGISTRATION: "Guided demo registration.",
    MOBILE_UPDATE: "Mobile-number correction.",
    EKYC: "Documented eKYC channels.",
    GRIEVANCE: "Demo grievance check aur draft.",
    BENEFICIARY_LIST: "List-first fictional coverage.",
  },
};

const PRIMARY_SERVICE_TITLES: Record<UiLanguage, Partial<Record<PortalServiceId, string>>> = {
  en: {
    PAYMENT_RECOVERY: "Missing payment",
    REGISTRATION: "New registration",
    MOBILE_UPDATE: "Change mobile",
    EKYC: "eKYC help",
    GRIEVANCE: "Grievance help",
    BENEFICIARY_LIST: "Village coverage",
  },
  hi: {
    PAYMENT_RECOVERY: "भुगतान रिकवरी",
    REGISTRATION: "नया पंजीकरण",
    MOBILE_UPDATE: "मोबाइल बदलें",
    EKYC: "eKYC मदद",
    GRIEVANCE: "शिकायत मदद",
    BENEFICIARY_LIST: "गाँव कवरेज",
  },
  "hi-Latn": {
    PAYMENT_RECOVERY: "Missing payment",
    REGISTRATION: "Naya registration",
    MOBILE_UPDATE: "Mobile change",
    EKYC: "eKYC help",
    GRIEVANCE: "Grievance help",
    BENEFICIARY_LIST: "Village coverage",
  },
};

const SOURCE_STATUS_LABELS = {
  en: {
    LIVE: "Current",
    BROKEN_OFFICIAL_ROUTE: "Route gap",
    PUBLIC_INFORMATION: "Public info",
  },
  hi: {
    LIVE: "मौजूदा",
    BROKEN_OFFICIAL_ROUTE: "मार्ग की कमी",
    PUBLIC_INFORMATION: "सार्वजनिक जानकारी",
  },
  "hi-Latn": {
    LIVE: "Current",
    BROKEN_OFFICIAL_ROUTE: "Route gap",
    PUBLIC_INFORMATION: "Public info",
  },
} satisfies Record<UiLanguage, Record<PortalServiceDefinition["observedStatus"], string>>;

const PUBLIC_COPY = {
  en: {
    skip: "Skip to main content",
    opensNewTab: "opens in a new tab",
    nav: {
      primaryLabel: "Public primary navigation",
      mobileLabel: "Public mobile navigation",
      recovery: "Try recovery",
      pmkisan: "PM-KISAN",
      services: "Services",
      how: "How it works",
      trust: "Trust",
      openTrial: "Open full synthetic trial",
      openMenu: "Open navigation",
      closeMenu: "Close navigation",
      menuTitle: "Explore Kisan Sahayak",
      close: "Close",
    },
    hero: {
      eyebrow: "INDEPENDENT · SYNTHETIC PM-KISAN PROTOTYPE",
      title: "Tell us what happened. Get the next action.",
      description:
        "Describe a PM-KISAN problem in English, हिन्दी, or Hinglish. Kisan Sahayak turns the safe synthetic example into a clear recovery path.",
      safety:
        "Do not enter Aadhaar, PAN, bank, phone, OTP, PIN, password, or real PM-KISAN details.",
      inputLabel: "What went wrong?",
      inputHint: "Use a short sentence. The public preview uses deterministic service matching.",
      submit: "Show my next action",
      emptyError: "Describe one PM-KISAN task or problem.",
      sensitiveError:
        "Sensitive-looking information was removed. Do not enter personal, identity, bank, phone, OTP, PIN, password, or real PM-KISAN details.",
      examplesLabel: "Try an example",
      examples: ["Payment nahi aayi", "Mobile number change karna hai", "Naya registration"],
      visualLabel: "A problem becomes a clear service destination",
      visualStepOne: "Your words",
      visualStepTwo: "Clear service and action",
      syntheticMatch: "SYNTHETIC PAYMENT MATCH",
      paymentTitle: "Payment not received",
      paymentBody:
        "This reviewed example shows two separate checks that can hold a synthetic payment.",
      paymentAnnouncement:
        "Payment not received. Two synthetic recovery actions are shown: verify eKYC, then ask the bank to verify DBT and NPCI mapping.",
      matchedAnnouncement: "A matching service is ready to open in the synthetic trial.",
      noMatchAnnouncement: "No direct service match. Guided Help and all services are available.",
      errorAnnouncement: "The local match could not be shown. Guided Help remains available.",
      resultBoundary: "Synthetic example—not your record.",
      fullTrial: "Open the complete recovery trial",
      fullTrialShort: "Open full trial",
      whyActions: "Why these actions?",
      serviceFound: "SERVICE FOUND",
      openMatched: "Open this service in the synthetic trial",
      noMatchTitle: "We need a little more context",
      noMatchBody: "Try a shorter phrase, browse all services, or continue to guided Help.",
      errorTitle: "We could not show the local match",
      errorBody: "Nothing was submitted. You can safely continue through Help or the service list.",
      guidedHelp: "Browse guided Help",
      browseServices: "Explore services",
    },
    primer: {
      eyebrow: "PM-KISAN in plain language",
      title: "Three installments, with several responsible systems",
      description:
        "PM-KISAN is income support for eligible farmer families under official rules. Eligibility, verification, payment processing, and bank handling stay outside this prototype.",
      facts: [
        { label: "Commonly described annual support", value: "₹6,000" },
        { label: "Installments each year", value: "3" },
        { label: "Amount per installment", value: "₹2,000" },
      ],
      stagesLabel: "Typical payment path",
      stages: ["Record", "Verify", "Payment order", "Bank", "Credit"],
      holdsTitle: "What can hold a payment?",
      holds: [
        "An eKYC or State/UT verification step may remain incomplete.",
        "Payment-order processing may still be underway.",
        "A bank DBT or NPCI mapping check may need attention.",
      ],
      sourceChecked: "Source checked 23 Aug 2026",
      sourceLink: "Open the PM-KISAN public source",
    },
    recovery: {
      eyebrow: "The recovery answer",
      title: "Two actions, with a clear owner for each",
      description: "See who can act, what to ask, and when to run a separate recheck.",
      details: "See action details",
      boundary:
        "A real-world action and a self-report are separate; neither changes official status.",
      cta: "Try these steps in the synthetic workflow",
      actions: [
        {
          order: "START HERE",
          title: "Complete or verify eKYC",
          actorLabel: "Who can act",
          actor: "You · documented official or CSC-style channel",
          askLabel: "What to ask",
          ask: "Please help me verify the PM-KISAN eKYC step.",
          whereLabel: "Where",
          where: "A documented official channel outside this prototype",
          safetyLabel: "Never share here",
          safety: "Identity numbers, OTP, PIN, password, or biometric data",
          nextLabel: "Then",
          next: "Return and run a separate synthetic recheck.",
        },
        {
          order: "THEN",
          title: "Ask the bank to verify DBT/NPCI mapping",
          actorLabel: "Who can act",
          actor: "Your bank",
          askLabel: "What to ask",
          ask: "Please verify the DBT seeding and NPCI mapper status.",
          whereLabel: "Where",
          where: "The citizen’s bank",
          safetyLabel: "Carry",
          safety: "Only documents requested by the bank, outside this prototype",
          nextLabel: "Then",
          next: "Return and run a separate synthetic recheck.",
        },
      ],
    },
    services: {
      eyebrow: "Explore PM-KISAN services",
      title: "Start with the task, not the department",
      description:
        "Six common needs stay close. The complete 20-service directory remains one disclosure away.",
      open: "Open",
      allServices: "Show all services",
      cta: "View all services in the synthetic trial",
    },
    comparison: {
      eyebrow: "What the redesign changes",
      title: "A status becomes a recovery path",
      description: "The synthetic problem stays the same; the next useful action becomes visible.",
      principle: "Status → why → who → action → recheck",
      legend: "Choose a status presentation",
      details: "Show who can act and what to ask",
      bare: "Bare status",
      guided: "Kisan Sahayak",
      bareTitle: "Failed",
      bareBody: "Bank mapping mismatch.",
      guidedTitle: "Bank setup needs a check",
      guidedBody: "Ask the bank to verify DBT/NPCI, then run a separate synthetic recheck.",
      guidedFacts: [
        { label: "Who", value: "Bank" },
        { label: "What to ask", value: "Verify DBT and NPCI mapping" },
        { label: "Never share here", value: "OTP, PIN, password, or bank details" },
      ],
      bareAnnouncement: "Bare status selected: Failed, bank mapping mismatch.",
      guidedAnnouncement: "Kisan Sahayak view selected with actor, action, and recheck.",
    },
    method: {
      eyebrow: "How Kisan Sahayak works",
      title: "One plain-language path from problem to next step",
      steps: [
        "Describe the problem",
        "Understand intent and language",
        "Check the synthetic case with rules",
        "Act, self-report, and recheck",
        "Keep official processing outside",
      ],
    },
    authority: {
      eyebrow: "Authority, made visible",
      title: "AI understands; rules decide",
      description:
        "The language layer can help interpret a request. It never gains authority over status or workflow.",
      aiTitle: "AI and language may",
      aiCan: [
        "Interpret English, Hindi, or Hinglish",
        "Produce a concise safe summary",
        "Map a request to an allowlisted service when configured",
      ],
      rulesTitle: "Deterministic rules always",
      rulesDo: [
        "Classify canonical synthetic blockers",
        "Choose responsible actors and tasks",
        "Require explicit self-report and a separate recheck",
      ],
      neverTitle: "AI may never",
      never:
        "Decide real eligibility, confirm a payment, authenticate identity, change an official record, claim an office completed work, or file a grievance.",
      detailsTitle: "Compare the language layer and deterministic rules",
      exampleBody:
        "Safe intent: a missing-payment service request. The public preview uses deterministic phrase matching; it does not expose hidden reasoning.",
      cta: "Read safety and authority boundaries",
    },
    sms: {
      eyebrow: "SMS as an access channel",
      title: "The same service context, through a simple message",
      description:
        "SMS is another entrance to the synthetic workflow—not a provider console and not a separate chatbot.",
      available: "SIMULATOR AVAILABLE",
      previewAction: "Read the synthetic SMS example",
      previewLabel: "Read-only synthetic SMS example",
      you: "You",
      reply:
        "I understand this as a missing-payment task. Start with eKYC, then ask the bank to verify DBT/NPCI mapping.",
      boundary:
        "Reply guidance, consent, STOP, self-report, and recheck remain separate steps in the demo.",
      cta: "Try SMS in the synthetic demo",
    },
    sources: {
      eyebrow: "Source-dated guidance",
      title: "Guidance with a source and date",
      description: "Three checked links show public guidance and known route gaps.",
      publisher: "PM-KISAN",
      checked: "23 Aug 2026",
      relatedAction: "Open related action",
      sourceAction: "View public source",
      cta: "Browse source-dated resources",
    },
    trust: {
      eyebrow: "Trust, safety, and prototype boundaries",
      title: "Clear limits build trust",
      description:
        "Kisan Sahayak does not present itself as government, a bank, or an identity provider.",
      groups: [
        {
          title: "Real in the prototype",
          body: "The web interface, deterministic rules, synthetic state changes, receipts, and audit history.",
        },
        {
          title: "Conditional",
          body: "A configured AI path and SMS adapter may be available, while authority remains bounded.",
        },
        {
          title: "Always synthetic or mocked",
          body: "Beneficiary, identity, land, bank, government status, and payment outcome.",
        },
        {
          title: "Never claimed",
          body: "Government endorsement, official login, live system access, eligibility, or official filing.",
        },
      ],
      neverTitle: "Never enter",
      never:
        "Aadhaar, PAN, bank or card details, OTP, PIN, passwords, phone numbers, or real identifiers.",
      technicalTitle: "Technical boundary",
      technical:
        "External government, identity, bank, land, payment, and grievance systems are not called. Draft packets remain unfiled.",
      cta: "Read full trust and safety details",
    },
    finalCta: {
      eyebrow: "COMPLETE SYNTHETIC TRIAL",
      title: "Try the complete recovery journey",
      description:
        "Open a fresh isolated run, send the safe example, follow the actions, self-report, and recheck. No real data is used.",
      steps: [
        "Open a fresh synthetic run",
        "Send the safe example",
        "Complete action → confirmation → recheck",
      ],
      primary: "Open the complete synthetic trial",
      secondary: "Review safety first",
    },
    footer: {
      description: "PM-KISAN help redesigned around understandable, actor-owned next actions.",
      servicesLabel: "Footer services",
      services: "Services",
      payments: "Payments",
      registration: "Registration",
      allServices: "All services",
      helpLabel: "Footer help and access",
      help: "Help and access",
      questions: "Common questions",
      contacts: "Who can help",
      sms: "SMS access",
      trustLabel: "Footer trust and project",
      trust: "Trust and project",
      safety: "Safety and limits",
      resources: "Source-dated resources",
      sourceCode: "Open-source project",
      prototype: "Independent hackathon prototype",
      notOfficial: "Not an official government service",
      noRealData: "No real PM-KISAN, bank, identity, land, payment, or beneficiary data",
      openTrial: "Open synthetic trial",
    },
  },
  hi: {
    skip: "मुख्य सामग्री पर जाएँ",
    opensNewTab: "नए टैब में खुलता है",
    nav: {
      primaryLabel: "मुख्य सार्वजनिक नेविगेशन",
      mobileLabel: "मोबाइल सार्वजनिक नेविगेशन",
      recovery: "रिकवरी आज़माएँ",
      pmkisan: "पीएम-किसान",
      services: "सेवाएँ",
      how: "कैसे काम करता है",
      trust: "सुरक्षा",
      openTrial: "पूरा सिंथेटिक ट्रायल खोलें",
      openMenu: "नेविगेशन खोलें",
      closeMenu: "नेविगेशन बंद करें",
      menuTitle: "किसान सहायक देखें",
      close: "बंद करें",
    },
    hero: {
      eyebrow: "स्वतंत्र · सिंथेटिक पीएम-किसान प्रोटोटाइप",
      title: "बताइए क्या हुआ। अगला काम जानिए।",
      description:
        "पीएम-किसान की समस्या हिन्दी, English या Hinglish में लिखें। किसान सहायक सुरक्षित सिंथेटिक उदाहरण को साफ़ रिकवरी रास्ते में बदलता है।",
      safety: "आधार, PAN, बैंक, फोन, OTP, PIN, पासवर्ड या असली पीएम-किसान जानकारी न डालें।",
      inputLabel: "क्या गलत हुआ?",
      inputHint: "छोटा वाक्य लिखें। सार्वजनिक प्रीव्यू तय सेवा-मिलान इस्तेमाल करता है।",
      submit: "अगला काम दिखाएँ",
      emptyError: "पीएम-किसान का एक काम या समस्या लिखें।",
      sensitiveError:
        "संवेदनशील जानकारी हटा दी गई। असली निजी, पहचान, बैंक, फोन, OTP, PIN, पासवर्ड या पीएम-किसान जानकारी न डालें।",
      examplesLabel: "उदाहरण आज़माएँ",
      examples: ["Payment nahi aayi", "मोबाइल नंबर बदलना है", "नया पंजीकरण"],
      visualLabel: "समस्या से सही सेवा और काम तक",
      visualStepOne: "आपकी बात",
      visualStepTwo: "साफ़ सेवा और काम",
      syntheticMatch: "सिंथेटिक भुगतान मिलान",
      paymentTitle: "भुगतान नहीं मिला",
      paymentBody: "इस समीक्षा किए उदाहरण में दो अलग जाँच सिंथेटिक भुगतान रोक सकती हैं।",
      paymentAnnouncement:
        "भुगतान नहीं मिला। दो सिंथेटिक रिकवरी काम दिखे: eKYC सत्यापित करें, फिर बैंक से DBT और NPCI मैपिंग जाँचने को कहें।",
      matchedAnnouncement: "मिली हुई सेवा सिंथेटिक ट्रायल में खोलने के लिए तैयार है।",
      noMatchAnnouncement: "सीधा सेवा मिलान नहीं मिला। गाइडेड मदद और सभी सेवाएँ उपलब्ध हैं।",
      errorAnnouncement: "स्थानीय मिलान नहीं दिखा। गाइडेड मदद उपलब्ध है।",
      resultBoundary: "सिंथेटिक उदाहरण—आपका रिकॉर्ड नहीं।",
      fullTrial: "पूरा रिकवरी ट्रायल खोलें",
      fullTrialShort: "पूरा ट्रायल खोलें",
      whyActions: "ये काम क्यों?",
      serviceFound: "सेवा मिली",
      openMatched: "यह सेवा सिंथेटिक ट्रायल में खोलें",
      noMatchTitle: "थोड़ी और जानकारी चाहिए",
      noMatchBody: "छोटा वाक्य लिखें, सभी सेवाएँ देखें या गाइडेड मदद पर जाएँ।",
      errorTitle: "स्थानीय मिलान नहीं दिख सका",
      errorBody: "कुछ जमा नहीं हुआ। मदद या सेवा सूची से सुरक्षित रूप से आगे बढ़ें।",
      guidedHelp: "गाइडेड मदद देखें",
      browseServices: "सेवाएँ देखें",
    },
    primer: {
      eyebrow: "पीएम-किसान आसान भाषा में",
      title: "तीन किस्तें, और कई ज़िम्मेदार प्रणालियाँ",
      description:
        "पीएम-किसान आधिकारिक नियमों के तहत पात्र किसान परिवारों की आय सहायता है। पात्रता, सत्यापन, भुगतान प्रक्रिया और बैंक का काम इस प्रोटोटाइप से बाहर है।",
      facts: [
        { label: "आम तौर पर बताई वार्षिक सहायता", value: "₹6,000" },
        { label: "हर वर्ष किस्तें", value: "3" },
        { label: "हर किस्त", value: "₹2,000" },
      ],
      stagesLabel: "सामान्य भुगतान रास्ता",
      stages: ["रिकॉर्ड", "सत्यापन", "भुगतान आदेश", "बैंक", "क्रेडिट"],
      holdsTitle: "भुगतान कहाँ रुक सकता है?",
      holds: [
        "eKYC या राज्य/केंद्रशासित प्रदेश सत्यापन अधूरा हो सकता है।",
        "भुगतान आदेश की प्रक्रिया चल रही हो सकती है।",
        "बैंक DBT या NPCI मैपिंग जाँच की ज़रूरत हो सकती है।",
      ],
      sourceChecked: "स्रोत 23 अगस्त 2026 को जाँचा",
      sourceLink: "पीएम-किसान सार्वजनिक स्रोत खोलें",
    },
    recovery: {
      eyebrow: "रिकवरी का जवाब",
      title: "दो काम, और हर काम का साफ़ ज़िम्मेदार",
      description: "देखें कौन काम कर सकता है, क्या कहना है और अलग recheck कब चलाना है।",
      details: "काम का विवरण देखें",
      boundary: "असली काम और self-report अलग हैं; दोनों आधिकारिक स्थिति नहीं बदलते।",
      cta: "इन कदमों को सिंथेटिक वर्कफ़्लो में आज़माएँ",
      actions: [
        {
          order: "यहाँ से शुरू करें",
          title: "eKYC पूरा या सत्यापित करें",
          actorLabel: "कौन कर सकता है",
          actor: "आप · दर्ज आधिकारिक या CSC-जैसा चैनल",
          askLabel: "क्या कहें",
          ask: "कृपया पीएम-किसान eKYC कदम सत्यापित करने में मदद करें।",
          whereLabel: "कहाँ",
          where: "इस प्रोटोटाइप से बाहर दर्ज आधिकारिक चैनल",
          safetyLabel: "यहाँ कभी न दें",
          safety: "पहचान संख्या, OTP, PIN, पासवर्ड या बायोमेट्रिक जानकारी",
          nextLabel: "फिर",
          next: "वापस आकर अलग सिंथेटिक recheck चलाएँ।",
        },
        {
          order: "इसके बाद",
          title: "बैंक से DBT/NPCI मैपिंग जाँचने को कहें",
          actorLabel: "कौन कर सकता है",
          actor: "आपका बैंक",
          askLabel: "क्या कहें",
          ask: "कृपया DBT seeding और NPCI mapper स्थिति जाँचें।",
          whereLabel: "कहाँ",
          where: "नागरिक का बैंक",
          safetyLabel: "क्या ले जाएँ",
          safety: "सिर्फ़ बैंक द्वारा माँगे दस्तावेज़, इस प्रोटोटाइप से बाहर",
          nextLabel: "फिर",
          next: "वापस आकर अलग सिंथेटिक recheck चलाएँ।",
        },
      ],
    },
    services: {
      eyebrow: "पीएम-किसान सेवाएँ देखें",
      title: "विभाग नहीं, अपने काम से शुरू करें",
      description: "छह आम ज़रूरतें पास रहती हैं। पूरी 20-सेवा सूची एक disclosure में उपलब्ध है।",
      open: "खोलें",
      allServices: "सभी सेवाएँ दिखाएँ",
      cta: "सिंथेटिक ट्रायल में सभी सेवाएँ देखें",
    },
    comparison: {
      eyebrow: "रीडिज़ाइन क्या बदलता है",
      title: "स्थिति से रिकवरी रास्ता बनता है",
      description: "सिंथेटिक समस्या वही रहती है; अगला उपयोगी काम साफ़ दिखता है।",
      principle: "स्थिति → कारण → कौन → काम → दोबारा जाँच",
      legend: "स्थिति दिखाने का तरीका चुनें",
      details: "कौन काम कर सकता है और क्या कहना है देखें",
      bare: "सिर्फ़ स्थिति",
      guided: "किसान सहायक",
      bareTitle: "असफल",
      bareBody: "बैंक मैपिंग मेल नहीं खाती।",
      guidedTitle: "बैंक सेटअप की जाँच ज़रूरी है",
      guidedBody: "बैंक से DBT/NPCI जाँचने को कहें, फिर अलग सिंथेटिक recheck चलाएँ।",
      guidedFacts: [
        { label: "कौन", value: "बैंक" },
        { label: "क्या कहें", value: "DBT और NPCI मैपिंग जाँचें" },
        { label: "यहाँ कभी न दें", value: "OTP, PIN, पासवर्ड या बैंक जानकारी" },
      ],
      bareAnnouncement: "सिर्फ़ स्थिति चुनी: असफल, बैंक मैपिंग मेल नहीं खाती।",
      guidedAnnouncement: "किसान सहायक दृश्य चुना: ज़िम्मेदार, काम और recheck दिखे।",
    },
    method: {
      eyebrow: "किसान सहायक कैसे काम करता है",
      title: "समस्या से अगले कदम तक आसान रास्ता",
      steps: [
        "समस्या अपने शब्दों में लिखें",
        "इरादा और भाषा समझें",
        "नियमों से सिंथेटिक केस जाँचें",
        "काम, self-report और recheck करें",
        "आधिकारिक प्रक्रिया बाहर रखें",
      ],
    },
    authority: {
      eyebrow: "अधिकार साफ़ दिखता है",
      title: "AI समझता है; नियम निर्णय लेते हैं",
      description: "भाषा परत अनुरोध समझने में मदद कर सकती है। उसे स्थिति या वर्कफ़्लो पर अधिकार नहीं मिलता।",
      aiTitle: "AI और भाषा परत कर सकती है",
      aiCan: [
        "English, हिन्दी या Hinglish समझना",
        "छोटा सुरक्षित सार बनाना",
        "अनुमत सेवा से अनुरोध मिलाना",
      ],
      rulesTitle: "तय नियम हमेशा",
      rulesDo: [
        "मानक सिंथेटिक रुकावट पहचानते हैं",
        "ज़िम्मेदार और काम चुनते हैं",
        "self-report और अलग recheck माँगते हैं",
      ],
      neverTitle: "AI कभी नहीं कर सकता",
      never:
        "असली पात्रता तय करना, भुगतान पक्का बताना, पहचान सत्यापित करना, आधिकारिक रिकॉर्ड बदलना, कार्यालय का काम पूरा बताना या शिकायत दर्ज करना।",
      detailsTitle: "भाषा परत और तय नियमों की तुलना देखें",
      exampleBody:
        "सुरक्षित इरादा: भुगतान न मिलने की सेवा। सार्वजनिक प्रीव्यू तय phrase matching करता है; hidden reasoning नहीं दिखाता।",
      cta: "सुरक्षा और अधिकार सीमाएँ पढ़ें",
    },
    sms: {
      eyebrow: "एसएमएस सुविधा",
      title: "सरल संदेश से वही सेवा संदर्भ",
      description: "एसएमएस सिंथेटिक वर्कफ़्लो का दूसरा प्रवेश है—provider console या अलग chatbot नहीं।",
      available: "सिम्युलेटर उपलब्ध",
      previewAction: "सिंथेटिक एसएमएस उदाहरण पढ़ें",
      previewLabel: "केवल पढ़ने योग्य सिंथेटिक एसएमएस उदाहरण",
      you: "आप",
      reply: "इसे भुगतान न मिलने का काम समझा। पहले eKYC, फिर बैंक से DBT/NPCI मैपिंग जाँचें।",
      boundary: "Reply, सहमति, STOP, self-report और recheck डेमो में अलग कदम रहते हैं।",
      cta: "सिंथेटिक डेमो में एसएमएस आज़माएँ",
    },
    sources: {
      eyebrow: "तारीख वाले स्रोत",
      title: "स्रोत और तारीख के साथ मार्गदर्शन",
      description: "तीन जाँचे लिंक सार्वजनिक मार्गदर्शन और ज्ञात route gaps दिखाते हैं।",
      publisher: "पीएम-किसान",
      checked: "23 अगस्त 2026",
      relatedAction: "संबंधित काम खोलें",
      sourceAction: "सार्वजनिक स्रोत देखें",
      cta: "तारीख वाले संसाधन देखें",
    },
    trust: {
      eyebrow: "भरोसा, सुरक्षा और सीमाएँ",
      title: "साफ़ सीमाएँ भरोसा बनाती हैं",
      description: "किसान सहायक खुद को सरकार, बैंक या पहचान प्रदाता नहीं बताता।",
      groups: [
        {
          title: "प्रोटोटाइप में वास्तविक",
          body: "वेब इंटरफ़ेस, तय नियम, सिंथेटिक state changes, receipts और audit history।",
        },
        {
          title: "शर्त पर उपलब्ध",
          body: "Configured AI path और SMS adapter उपलब्ध हो सकते हैं; अधिकार सीमित रहता है।",
        },
        {
          title: "हमेशा सिंथेटिक या मॉक",
          body: "लाभार्थी, पहचान, ज़मीन, बैंक, सरकारी स्थिति और भुगतान outcome।",
        },
        {
          title: "कभी दावा नहीं",
          body: "सरकारी समर्थन, official login, live system access, पात्रता या official filing।",
        },
      ],
      neverTitle: "कभी न डालें",
      never: "आधार, PAN, बैंक या कार्ड जानकारी, OTP, PIN, पासवर्ड, फोन नंबर या असली पहचान।",
      technicalTitle: "तकनीकी सीमा",
      technical:
        "सरकारी, पहचान, बैंक, ज़मीन, भुगतान और शिकायत प्रणालियाँ कॉल नहीं होतीं। Draft packets दर्ज नहीं होते।",
      cta: "पूरी भरोसा और सुरक्षा जानकारी पढ़ें",
    },
    finalCta: {
      eyebrow: "पूरा सिंथेटिक ट्रायल",
      title: "पूरी रिकवरी यात्रा आज़माएँ",
      description:
        "नया अलग run खोलें, सुरक्षित उदाहरण भेजें, काम follow करें, self-report और recheck चलाएँ। असली डेटा नहीं लगता।",
      steps: ["नया सिंथेटिक run खोलें", "सुरक्षित उदाहरण भेजें", "काम → पुष्टि → recheck पूरा करें"],
      primary: "पूरा सिंथेटिक ट्रायल खोलें",
      secondary: "पहले सुरक्षा देखें",
    },
    footer: {
      description: "समझ आने वाले, ज़िम्मेदार-आधारित अगले कामों के लिए रीडिज़ाइन की गई पीएम-किसान मदद।",
      servicesLabel: "फुटर सेवाएँ",
      services: "सेवाएँ",
      payments: "भुगतान",
      registration: "पंजीकरण",
      allServices: "सभी सेवाएँ",
      helpLabel: "फुटर मदद और सुविधा",
      help: "मदद और सुविधा",
      questions: "आम सवाल",
      contacts: "कौन मदद कर सकता है",
      sms: "एसएमएस सुविधा",
      trustLabel: "फुटर सुरक्षा और प्रोजेक्ट",
      trust: "सुरक्षा और प्रोजेक्ट",
      safety: "सुरक्षा और सीमाएँ",
      resources: "तारीख वाले संसाधन",
      sourceCode: "ओपन-सोर्स प्रोजेक्ट",
      prototype: "स्वतंत्र हैकाथॉन प्रोटोटाइप",
      notOfficial: "आधिकारिक सरकारी सेवा नहीं",
      noRealData: "कोई असली पीएम-किसान, बैंक, पहचान, ज़मीन, भुगतान या लाभार्थी डेटा नहीं",
      openTrial: "सिंथेटिक ट्रायल खोलें",
    },
  },
  "hi-Latn": {
    skip: "Main content par jaayein",
    opensNewTab: "naye tab mein khulta hai",
    nav: {
      primaryLabel: "Public primary navigation",
      mobileLabel: "Public mobile navigation",
      recovery: "Recovery try karein",
      pmkisan: "PM-KISAN",
      services: "Sevaayein",
      how: "Kaise kaam karta hai",
      trust: "Safety",
      openTrial: "Poora synthetic trial kholein",
      openMenu: "Navigation kholein",
      closeMenu: "Navigation band karein",
      menuTitle: "Kisan Sahayak dekhein",
      close: "Band karein",
    },
    hero: {
      eyebrow: "INDEPENDENT · SYNTHETIC PM-KISAN PROTOTYPE",
      title: "Batayein kya hua. Agla action paayein.",
      description:
        "PM-KISAN problem English, हिन्दी ya Hinglish mein likhein. Kisan Sahayak safe synthetic example ko clear recovery path mein badalta hai.",
      safety: "Aadhaar, PAN, bank, phone, OTP, PIN, password ya real PM-KISAN details mat daalein.",
      inputLabel: "Kya galat hua?",
      inputHint:
        "Chhota sentence likhein. Public preview deterministic service matching use karta hai.",
      submit: "Agla action dikhaayein",
      emptyError: "Ek PM-KISAN task ya problem likhein.",
      sensitiveError:
        "Sensitive-looking information hata di gayi. Real personal, identity, bank, phone, OTP, PIN, password ya PM-KISAN details mat daalein.",
      examplesLabel: "Example try karein",
      examples: ["Payment nahi aayi", "Mobile number change karna hai", "Naya registration"],
      visualLabel: "Problem se clear service aur action tak",
      visualStepOne: "Aapke words",
      visualStepTwo: "Clear service aur action",
      syntheticMatch: "SYNTHETIC PAYMENT MATCH",
      paymentTitle: "Payment nahi mila",
      paymentBody: "Is reviewed example mein do alag checks synthetic payment rok sakte hain.",
      paymentAnnouncement:
        "Payment nahi mila. Do synthetic recovery actions dikh rahe hain: eKYC verify karein, phir bank se DBT aur NPCI mapping check karvaayein.",
      matchedAnnouncement: "Matching service synthetic trial mein khulne ke liye ready hai.",
      noMatchAnnouncement:
        "Direct service match nahi mila. Guided Help aur sabhi services available hain.",
      errorAnnouncement: "Local match nahi dikh saka. Guided Help available hai.",
      resultBoundary: "Synthetic example—aapka record nahi.",
      fullTrial: "Poora recovery trial kholein",
      fullTrialShort: "Poora trial kholein",
      whyActions: "Actions kyun?",
      serviceFound: "SERVICE MILI",
      openMatched: "Yeh service synthetic trial mein kholein",
      noMatchTitle: "Thodi aur jaankari chahiye",
      noMatchBody: "Chhota phrase try karein, sab services dekhein, ya guided Help kholein.",
      errorTitle: "Local match nahi dikh saka",
      errorBody: "Kuch submit nahi hua. Help ya service list se safely aage badhein.",
      guidedHelp: "Guided Help dekhein",
      browseServices: "Services explore karein",
    },
    primer: {
      eyebrow: "PM-KISAN seedhi bhaasha mein",
      title: "Teen installments, aur kai responsible systems",
      description:
        "PM-KISAN official rules ke under eligible farmer families ke liye income support hai. Eligibility, verification, payment processing aur bank handling prototype ke bahar hain.",
      facts: [
        { label: "Commonly described yearly support", value: "₹6,000" },
        { label: "Har saal installments", value: "3" },
        { label: "Har installment", value: "₹2,000" },
      ],
      stagesLabel: "Typical payment path",
      stages: ["Record", "Verify", "Payment order", "Bank", "Credit"],
      holdsTitle: "Payment kahaan ruk sakta hai?",
      holds: [
        "eKYC ya State/UT verification incomplete ho sakta hai.",
        "Payment-order processing abhi chal rahi ho sakti hai.",
        "Bank DBT ya NPCI mapping check par action chahiye ho sakta hai.",
      ],
      sourceChecked: "Source 23 Aug 2026 ko check hua",
      sourceLink: "PM-KISAN public source kholein",
    },
    recovery: {
      eyebrow: "Recovery ka answer",
      title: "Do actions, har action ka clear owner",
      description: "Dekhein kaun act karega, kya poochhna hai aur separate recheck kab karna hai.",
      details: "Action details dekhein",
      boundary: "Real-world action aur self-report alag hain; dono official status nahi badalte.",
      cta: "In steps ko synthetic workflow mein try karein",
      actions: [
        {
          order: "START HERE",
          title: "eKYC complete ya verify karein",
          actorLabel: "Kaun act karega",
          actor: "Aap · documented official ya CSC-style channel",
          askLabel: "Kya poochhein",
          ask: "Please PM-KISAN eKYC step verify karne mein meri madad karein.",
          whereLabel: "Kahaan",
          where: "Prototype ke bahar documented official channel",
          safetyLabel: "Yahaan kabhi share na karein",
          safety: "Identity numbers, OTP, PIN, password ya biometric data",
          nextLabel: "Phir",
          next: "Wapas aakar alag synthetic recheck chalaayein.",
        },
        {
          order: "THEN",
          title: "Bank se DBT/NPCI mapping verify karvaayein",
          actorLabel: "Kaun act karega",
          actor: "Aapka bank",
          askLabel: "Kya poochhein",
          ask: "Please DBT seeding aur NPCI mapper status verify karein.",
          whereLabel: "Kahaan",
          where: "Citizen ka bank",
          safetyLabel: "Kya le jaayein",
          safety: "Sirf bank ke maange documents, prototype ke bahar",
          nextLabel: "Phir",
          next: "Wapas aakar alag synthetic recheck chalaayein.",
        },
      ],
    },
    services: {
      eyebrow: "PM-KISAN services explore karein",
      title: "Department nahi, apne task se shuru karein",
      description:
        "Chhe common needs paas rehti hain. Poori 20-service directory ek disclosure mein hai.",
      open: "Kholein",
      allServices: "Sabhi services dikhaayein",
      cta: "Synthetic trial mein sabhi services dekhein",
    },
    comparison: {
      eyebrow: "Redesign kya badalta hai",
      title: "Status ek recovery path banta hai",
      description: "Synthetic problem wahi rehta hai; agla useful action clear dikhta hai.",
      principle: "Status → kyun → kaun → action → recheck",
      legend: "Status presentation chunein",
      details: "Kaun act karega aur kya poochhna hai dekhein",
      bare: "Bare status",
      guided: "Kisan Sahayak",
      bareTitle: "Failed",
      bareBody: "Bank mapping mismatch.",
      guidedTitle: "Bank setup check zaroori hai",
      guidedBody: "Bank se DBT/NPCI verify karvaayein, phir separate synthetic recheck karein.",
      guidedFacts: [
        { label: "Kaun", value: "Bank" },
        { label: "Kya poochhein", value: "DBT aur NPCI mapping verify karein" },
        { label: "Yahaan kabhi share na karein", value: "OTP, PIN, password ya bank details" },
      ],
      bareAnnouncement: "Bare status selected: Failed, bank mapping mismatch.",
      guidedAnnouncement: "Kisan Sahayak view selected, owner, action aur recheck ke saath.",
    },
    method: {
      eyebrow: "Kisan Sahayak kaise kaam karta hai",
      title: "Problem se next step tak ek seedha path",
      steps: [
        "Problem describe karein",
        "Intent aur language samjhein",
        "Rules se synthetic case check karein",
        "Act, self-report aur recheck karein",
        "Official processing bahar rakhein",
      ],
    },
    authority: {
      eyebrow: "Authority saaf dikhti hai",
      title: "AI samajhta hai; rules decide karte hain",
      description:
        "Language layer request samajhne mein help kar sakti hai. Use status ya workflow authority nahi milti.",
      aiTitle: "AI aur language layer kar sakti hai",
      aiCan: [
        "English, Hindi ya Hinglish samajhna",
        "Concise safe summary banana",
        "Allowlisted service se request match karna",
      ],
      rulesTitle: "Deterministic rules hamesha",
      rulesDo: [
        "Canonical synthetic blockers classify karte hain",
        "Responsible actors aur tasks choose karte hain",
        "Explicit self-report aur separate recheck require karte hain",
      ],
      neverTitle: "AI kabhi nahi kar sakta",
      never:
        "Real eligibility decide, payment confirm, identity authenticate, official record change, office ka kaam complete claim, ya grievance file.",
      detailsTitle: "Language layer aur deterministic rules compare karein",
      exampleBody:
        "Safe intent: missing-payment service request. Public preview deterministic phrase matching use karta hai; hidden reasoning nahi dikhata.",
      cta: "Safety aur authority boundaries padhein",
    },
    sms: {
      eyebrow: "SMS access channel",
      title: "Simple message se wahi service context",
      description:
        "SMS synthetic workflow ka doosra entrance hai—provider console ya alag chatbot nahi.",
      available: "SIMULATOR AVAILABLE",
      previewAction: "Synthetic SMS example padhein",
      previewLabel: "Read-only synthetic SMS example",
      you: "Aap",
      reply:
        "Ise missing-payment task samjha. Pehle eKYC, phir bank se DBT/NPCI mapping check karvaayein.",
      boundary:
        "Reply guidance, consent, STOP, self-report aur recheck demo mein alag steps rehte hain.",
      cta: "Synthetic demo mein SMS try karein",
    },
    sources: {
      eyebrow: "Source-dated guidance",
      title: "Source aur date ke saath guidance",
      description: "Teen checked links public guidance aur known route gaps dikhate hain.",
      publisher: "PM-KISAN",
      checked: "23 Aug 2026",
      relatedAction: "Related action kholein",
      sourceAction: "Public source dekhein",
      cta: "Source-dated resources browse karein",
    },
    trust: {
      eyebrow: "Trust, safety aur prototype boundaries",
      title: "Clear limits trust banaati hain",
      description: "Kisan Sahayak khud ko government, bank ya identity provider nahi batata.",
      groups: [
        {
          title: "Prototype mein real",
          body: "Web interface, deterministic rules, synthetic state changes, receipts aur audit history.",
        },
        {
          title: "Conditional",
          body: "Configured AI path aur SMS adapter available ho sakte hain; authority bounded rehti hai.",
        },
        {
          title: "Hamesha synthetic ya mocked",
          body: "Beneficiary, identity, land, bank, government status aur payment outcome.",
        },
        {
          title: "Kabhi claim nahi",
          body: "Government endorsement, official login, live system access, eligibility ya official filing.",
        },
      ],
      neverTitle: "Kabhi enter na karein",
      never:
        "Aadhaar, PAN, bank ya card details, OTP, PIN, passwords, phone numbers ya real identifiers.",
      technicalTitle: "Technical boundary",
      technical:
        "Government, identity, bank, land, payment aur grievance systems call nahi hote. Draft packets file nahi hote.",
      cta: "Full trust aur safety details padhein",
    },
    finalCta: {
      eyebrow: "COMPLETE SYNTHETIC TRIAL",
      title: "Poori recovery journey try karein",
      description:
        "Fresh isolated run kholein, safe example bhejein, actions follow karein, self-report aur recheck chalaayein. Real data use nahi hota.",
      steps: [
        "Fresh synthetic run kholein",
        "Safe example bhejein",
        "Action → confirmation → recheck complete karein",
      ],
      primary: "Poora synthetic trial kholein",
      secondary: "Pehle safety review karein",
    },
    footer: {
      description:
        "PM-KISAN help, understandable aur actor-owned next actions ke around redesigned.",
      servicesLabel: "Footer services",
      services: "Services",
      payments: "Payments",
      registration: "Registration",
      allServices: "Sabhi services",
      helpLabel: "Footer help aur access",
      help: "Help aur access",
      questions: "Common questions",
      contacts: "Kaun help kar sakta hai",
      sms: "SMS access",
      trustLabel: "Footer trust aur project",
      trust: "Trust aur project",
      safety: "Safety aur limits",
      resources: "Source-dated resources",
      sourceCode: "Open-source project",
      prototype: "Independent hackathon prototype",
      notOfficial: "Official government service nahi",
      noRealData: "Koi real PM-KISAN, bank, identity, land, payment ya beneficiary data nahi",
      openTrial: "Synthetic trial kholein",
    },
  },
} as const;
