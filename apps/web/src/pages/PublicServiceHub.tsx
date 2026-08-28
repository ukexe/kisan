import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FilePenLine,
  HelpCircle,
  Landmark,
  ListTree,
  MapPin,
  Menu,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  WalletCards,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import { ServiceIllustration } from "../components/ServiceIllustration";
import {
  Brand,
  DisclosureBanner,
  LabelChip,
  PrimaryLink,
  SectionHeading,
} from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageToggle, type UiLanguage, useLanguage } from "../context/LanguageContext";
import {
  localized,
  PORTAL_SERVICES,
  type PortalCategory,
  type PortalServiceId,
  routeServiceLocally,
} from "../lib/portalCatalog";

const primaryServiceIds: PortalServiceId[] = [
  "PAYMENT_STATUS",
  "REGISTRATION",
  "MOBILE_UPDATE",
  "GRIEVANCE",
  "BENEFICIARY_LIST",
  "FAQ",
];

const iconByService: Partial<Record<PortalServiceId, typeof Landmark>> = {
  PAYMENT_STATUS: Landmark,
  PAYMENT_RECOVERY: Landmark,
  REGISTRATION: UserPlus,
  MOBILE_UPDATE: FilePenLine,
  NAME_CORRECTION: FilePenLine,
  GRIEVANCE: ClipboardList,
  BENEFICIARY_LIST: ListTree,
  EKYC: ShieldCheck,
};

export function PublicServiceHub() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [routeHint, setRouteHint] = useState<ReturnType<typeof routeServiceLocally>>();
  const [interpretationPhase, setInterpretationPhase] = useState<
    "IDLE" | "UNDERSTANDING" | "READY" | "NO_MATCH"
  >("IDLE");
  const [comparisonMode, setComparisonMode] = useState<"CURRENT" | "REDESIGNED">("REDESIGNED");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const copy = hubCopy(language);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    if (window.matchMedia("(max-width: 900px)").matches) {
      navigationRef.current?.querySelector<HTMLElement>("a")?.focus();
    }
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);

  const routeQuery = (event: FormEvent) => {
    event.preventDefault();
    const service = routeServiceLocally(query);
    setInterpretationPhase("UNDERSTANDING");
    setRouteHint(undefined);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320;
    window.setTimeout(() => {
      setRouteHint(service);
      setInterpretationPhase(service ? "READY" : "NO_MATCH");
    }, delay);
  };

  const openService = (serviceId: PortalServiceId) => {
    const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
    if (service) {
      navigate("/login", {
        state: { from: service.path, serviceId, ...(query.trim() ? { query: query.trim() } : {}) },
      });
    }
  };

  return (
    <div className="public-site public-service-hub">
      <a className="skip-link" href="#public-main-content">
        Skip to main content
      </a>
      <header className="public-nav">
        <div className="container public-nav__inner">
          <Brand compact />
          <div className="public-nav__tools">
            <LanguageToggle compact />
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              type="button"
              className="public-nav__menu-button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              aria-controls="public-navigation"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
          <nav
            ref={navigationRef}
            id="public-navigation"
            className={menuOpen ? "is-open" : ""}
            aria-label="Kisan Sahayak"
          >
            <Link to="/#services" onClick={() => setMenuOpen(false)}>
              {copy.navServices}
            </Link>
            <Link to="/#updates" onClick={() => setMenuOpen(false)}>
              {copy.navUpdates}
            </Link>
            <Link to="/#how-it-works" onClick={() => setMenuOpen(false)}>
              {copy.navHow}
            </Link>
            <Link to="/#help" onClick={() => setMenuOpen(false)}>
              {copy.navHelp}
            </Link>
            <Link to="/about-safety" onClick={() => setMenuOpen(false)}>
              {copy.navTrust}
            </Link>
            <Link className="public-nav__cta" to="/login">
              {copy.openDemo}
            </Link>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <section className="portal-hero">
          <div className="container portal-hero__grid">
            <div className="portal-hero__copy">
              <LabelChip tone="synthetic">{copy.prototype}</LabelChip>
              <h1>
                {copy.heroTitle} <span>{copy.heroAccent}</span>
              </h1>
              <p>{copy.heroDescription}</p>
              <form className="universal-service-search" onSubmit={routeQuery}>
                <label htmlFor="public-service-query">{copy.searchLabel}</label>
                <span>{copy.searchHint}</span>
                <div>
                  <Search size={20} aria-hidden="true" />
                  <input
                    id="public-service-query"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setRouteHint(undefined);
                    }}
                    placeholder="PM Kisan ka paisa nahi aaya"
                    autoComplete="off"
                  />
                  <button className="button button--primary" type="submit">
                    {copy.searchAction} <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </form>
              <fieldset className="example-queries">
                <legend className="sr-only">Example questions</legend>
                {["Payment nahi aayi", "Mobile number change karna hai", "Naya registration"].map(
                  (example) => (
                    <button
                      type="button"
                      key={example}
                      onClick={() => {
                        setQuery(example);
                        setRouteHint(undefined);
                        setInterpretationPhase("IDLE");
                      }}
                    >
                      {example}
                    </button>
                  ),
                )}
              </fieldset>
              {interpretationPhase !== "IDLE" && (
                <div className="service-route-preview" role="status" aria-live="polite">
                  {interpretationPhase === "NO_MATCH" ? (
                    <AlertCircle size={19} aria-hidden="true" />
                  ) : (
                    <Sparkles size={19} aria-hidden="true" />
                  )}
                  <div className="service-route-preview__journey">
                    <div>
                      <small>YOU SAID</small>
                      <strong>{query.trim() || "A PM-KISAN question"}</strong>
                    </div>
                    <div>
                      <small>KISAN SAHAYAK UNDERSTANDS</small>
                      <strong>
                        {interpretationPhase === "UNDERSTANDING"
                          ? copy.checkingWords
                          : interpretationPhase === "NO_MATCH"
                            ? copy.noMatch
                            : routeHint
                              ? localized(routeHint.title, language)
                              : copy.checkingWords}
                      </strong>
                    </div>
                    <div>
                      <small>TAKING YOU TO</small>
                      <strong>
                        {routeHint ? localized(routeHint.title, language) : "Guided help"}
                      </strong>
                    </div>
                  </div>
                  {routeHint ? (
                    <button type="button" onClick={() => openService(routeHint.id)}>
                      {copy.openMatched} <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  ) : interpretationPhase === "NO_MATCH" ? (
                    <button type="button" onClick={() => openService("FAQ")}>
                      {copy.openHelp} <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            <aside
              className="hero-service-scene"
              data-phase={interpretationPhase.toLowerCase()}
              aria-label={copy.paymentExample}
            >
              <ServiceIllustration
                kind={routeHint ? serviceVisual(routeHint.id) : "welcome"}
                title="A farmer using Kisan Sahayak to find the right public service"
              />
              <div className="hero-service-scene__status">
                <LabelChip
                  tone={
                    interpretationPhase === "READY"
                      ? "success"
                      : interpretationPhase === "NO_MATCH"
                        ? "warning"
                        : interpretationPhase === "UNDERSTANDING"
                          ? "future"
                          : "synthetic"
                  }
                >
                  {interpretationPhase === "READY"
                    ? "SERVICE FOUND"
                    : interpretationPhase === "NO_MATCH"
                      ? "GUIDED HELP"
                      : interpretationPhase === "UNDERSTANDING"
                        ? "UNDERSTANDING"
                        : "TRY A HUMAN SENTENCE"}
                </LabelChip>
                <strong>
                  {interpretationPhase === "READY" && routeHint
                    ? localized(routeHint.title, language)
                    : interpretationPhase === "NO_MATCH"
                      ? "We’ll help you choose"
                      : interpretationPhase === "UNDERSTANDING"
                        ? "Finding the right service…"
                        : "“My payment didn’t arrive”"}
                </strong>
                <span>
                  {interpretationPhase === "READY"
                    ? "Your words became a clear service destination."
                    : interpretationPhase === "NO_MATCH"
                      ? "Try a shorter phrase or browse help."
                      : interpretationPhase === "UNDERSTANDING"
                        ? "Matching intent to the service catalog."
                        : "Say what happened. No portal knowledge needed."}
                </span>
                <small>Sentence → understanding → service · {copy.statusPromise}</small>
              </div>
            </aside>
          </div>
          <div className="container portal-hero__disclosure">
            <DisclosureBanner compact />
          </div>
        </section>

        <section className="portal-services section" id="services">
          <div className="container">
            <SectionHeading
              eyebrow="Top tasks"
              title="Choose what you want to do"
              description="Short labels, one-line explanations, and a clear destination—without learning a department or portal name."
            />
            <div className="portal-service-grid">
              {primaryServiceIds.map((serviceId) => {
                const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
                if (!service) {
                  return null;
                }
                const Icon = iconByService[serviceId] ?? HelpCircle;
                return (
                  <Link
                    className="portal-service-card"
                    data-service-family={serviceFamily(service.category)}
                    key={service.id}
                    to="/login"
                    state={{
                      from: service.path,
                      serviceId: service.id,
                      ...(query.trim() ? { query: query.trim() } : {}),
                    }}
                  >
                    <div className="portal-service-card__visual">
                      <ServiceIllustration
                        kind={serviceVisual(service.id)}
                        title={`${localized(service.title, language)} service illustration`}
                      />
                    </div>
                    <div className="portal-service-card__copy">
                      <h2>{localized(service.title, language)}</h2>
                      <p>{localized(service.description, language)}</p>
                    </div>
                    <span className="portal-service-card__action">
                      <span>
                        <Icon size={16} aria-hidden="true" /> Open guided task
                      </span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
            <button
              className="button button--secondary portal-services__all"
              type="button"
              onClick={() => navigate("/login", { state: { from: "/services" } })}
            >
              View all PM-KISAN services <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className="portal-snapshot section" id="snapshot">
          <div className="container portal-snapshot__grid">
            <div className="portal-snapshot__intro">
              <span className="eyebrow">Your PM-KISAN snapshot</span>
              <h2>One payment story. Every next step visible.</h2>
              <p>
                See the amount, where it is in the journey, what needs attention, and the next
                useful action—before opening technical details.
              </p>
              <ul>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  Status explained in plain language
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  Responsibility shown by person or office
                </li>
                <li>
                  <CheckCircle2 size={18} aria-hidden="true" />
                  Recovery continues in the same context
                </li>
              </ul>
              <button
                className="button button--primary"
                type="button"
                onClick={() => openService("PAYMENT_STATUS")}
              >
                Check the synthetic payment <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
            <section className="snapshot-board" aria-labelledby="snapshot-board-title">
              <h3 className="sr-only" id="snapshot-board-title">
                Synthetic PM-KISAN payment example
              </h3>
              <header>
                <div>
                  <small>LATEST SYNTHETIC INSTALLMENT</small>
                  <strong>₹2,000</strong>
                  <span>April–July · 2026–27</span>
                </div>
                <LabelChip tone="warning">ACTION NEEDED</LabelChip>
              </header>
              <ol className="snapshot-journey" aria-label="Payment journey">
                <li className="is-complete">
                  <span>
                    <CheckCircle2 size={16} aria-hidden="true" />
                  </span>
                  <strong>Eligible</strong>
                  <small>Ready</small>
                </li>
                <li className="is-attention">
                  <span>
                    <Clock3 size={16} aria-hidden="true" />
                  </span>
                  <strong>Verify</strong>
                  <small>Action</small>
                </li>
                <li>
                  <span>3</span>
                  <strong>Process</strong>
                  <small>Waiting</small>
                </li>
                <li>
                  <span>4</span>
                  <strong>Bank</strong>
                  <small>Waiting</small>
                </li>
                <li>
                  <span>5</span>
                  <strong>Credit</strong>
                  <small>Waiting</small>
                </li>
              </ol>
              <div className="snapshot-board__action">
                <span className="snapshot-board__action-icon" aria-hidden="true">
                  <WalletCards size={21} />
                </span>
                <div>
                  <small>WHAT TO DO FIRST</small>
                  <strong>Complete the eKYC step</strong>
                  <p>Then ask the bank to verify DBT setup if the payment still does not move.</p>
                </div>
                <ArrowRight size={19} aria-hidden="true" />
              </div>
            </section>
          </div>
        </section>

        <section className="portal-updates" id="updates">
          <div className="container portal-updates__grid">
            <div>
              <span className="eyebrow">Important updates</span>
              <h2>Clear, dated, and connected to an action</h2>
            </div>
            <article>
              <LabelChip tone="warning">ACTIONABLE</LabelChip>
              <strong>eKYC remains an important PM-KISAN requirement</strong>
              <p>See the documented completion channels and understand what happens afterward.</p>
              <button type="button" onClick={() => openService("EKYC")}>
                Understand eKYC <ArrowRight size={15} aria-hidden="true" />
              </button>
            </article>
            <article>
              <LabelChip tone="neutral">SOURCE CHECKED 23 AUG 2026</LabelChip>
              <strong>The public portal announces the 23rd installment</strong>
              <p>Open the source-dated resources area for official links and known content gaps.</p>
              <button type="button" onClick={() => openService("RESOURCES")}>
                View resources <ArrowRight size={15} aria-hidden="true" />
              </button>
            </article>
          </div>
        </section>

        <section className="section portal-before-after" id="how-it-works">
          <div className="container">
            <SectionHeading
              eyebrow="Status should lead to action"
              title="See the difference"
              description="The same synthetic problem is shown first as a bare result, then as an understandable recovery plan."
            />
            <fieldset className="comparison-toggle">
              <legend className="sr-only">Compare status designs</legend>
              <button
                type="button"
                className={comparisonMode === "CURRENT" ? "is-active" : ""}
                aria-pressed={comparisonMode === "CURRENT"}
                onClick={() => setComparisonMode("CURRENT")}
              >
                Bare status
              </button>
              <button
                type="button"
                className={comparisonMode === "REDESIGNED" ? "is-active" : ""}
                aria-pressed={comparisonMode === "REDESIGNED"}
                onClick={() => setComparisonMode("REDESIGNED")}
              >
                Kisan Sahayak
              </button>
            </fieldset>
            <div className="status-comparison" role="status" aria-live="polite">
              {comparisonMode === "CURRENT" ? (
                <article className="status-comparison__bare">
                  <small>STATUS</small>
                  <strong>Failed</strong>
                  <p>Bank mapping mismatch.</p>
                </article>
              ) : (
                <article className="status-comparison__guided">
                  <div>
                    <LabelChip tone="warning">NEEDS YOUR ATTENTION</LabelChip>
                    <h3>Your payment is waiting for a bank setup check</h3>
                    <p>
                      Ask your bank to verify the Aadhaar DBT/NPCI mapper for this synthetic case.
                    </p>
                  </div>
                  <dl>
                    <div>
                      <dt>Who</dt>
                      <dd>Bank</dd>
                    </div>
                    <div>
                      <dt>What to ask</dt>
                      <dd>“Please check my DBT payment setup.”</dd>
                    </div>
                    <div>
                      <dt>Bring</dt>
                      <dd>Passbook + ID outside this demo</dd>
                    </div>
                    <div>
                      <dt>Never share</dt>
                      <dd>OTP, PIN, or password</dd>
                    </div>
                  </dl>
                </article>
              )}
              <ServiceIllustration
                kind="documents"
                title="A document moving from unclear status to a checked action plan"
              />
            </div>
          </div>
        </section>

        <section className="section portal-sms-story">
          <div className="container portal-sms-story__grid">
            <div>
              <span className="eyebrow">Alternate access channel</span>
              <h2>A phone message opens the same service—not another chatbot</h2>
              <p>
                The high-fidelity simulator and private allowlisted SMS route share the same safe
                intent, status, recovery, and reply path.
              </p>
              <ul>
                <li>
                  <MessageSquareText size={17} aria-hidden="true" /> Natural English, Hindi, and
                  Hinglish
                </li>
                <li>
                  <Sparkles size={17} aria-hidden="true" /> AI may understand; deterministic rules
                  decide
                </li>
                <li>
                  <ShieldCheck size={17} aria-hidden="true" /> Live transport is limited to two
                  configured hackathon phones
                </li>
              </ul>
            </div>
            <LiveSmsMirror />
          </div>
        </section>

        <section className="section portal-help" id="help">
          <div className="container portal-help__grid">
            <div>
              <span className="eyebrow">Help without a dead end</span>
              <h2>Understand the rules or find a person who can help</h2>
              <p>
                Searchable FAQ, plain-language terms, synthetic points of contact, grievance
                guidance, KCC, PM-KMY, app information, and source-dated documents.
              </p>
            </div>
            <div>
              <Link to="/login" state={{ from: "/help", serviceId: "FAQ" }}>
                <HelpCircle size={21} aria-hidden="true" />
                <span>
                  <strong>FAQ and explanations</strong>
                  <small>eKYC, UTR, DBT, FTO, eligibility, payments</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/login" state={{ from: "/help/contacts", serviceId: "POINT_OF_CONTACT" }}>
                <MessageSquareText size={21} aria-hidden="true" />
                <span>
                  <strong>Who can help me?</strong>
                  <small>Synthetic contacts by place and service</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/login" state={{ from: "/resources", serviceId: "RESOURCES" }}>
                <ClipboardList size={21} aria-hidden="true" />
                <span>
                  <strong>Guidelines and resources</strong>
                  <small>Official-source links with dates and context</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="section portal-trust" id="trust">
          <div className="container portal-trust__grid">
            <div className="portal-trust__visual">
              <ServiceIllustration
                kind="success"
                title="A farmer beside a clear confirmation and growing plant"
              />
            </div>
            <div>
              <span className="eyebrow">Clarity creates trust</span>
              <h2>Useful guidance, with honest boundaries.</h2>
              <p>
                Kisan Sahayak makes the service easier to understand without pretending to be the
                government, a bank, or an identity provider.
              </p>
              <div className="portal-trust__cards">
                <article>
                  <ShieldCheck size={21} aria-hidden="true" />
                  <strong>Synthetic by design</strong>
                  <span>No real identity, bank, land, payment, or beneficiary data.</span>
                </article>
                <article>
                  <Sparkles size={21} aria-hidden="true" />
                  <strong>AI explains; rules decide</strong>
                  <span>Only a concise interpretation is shown—never hidden reasoning.</span>
                </article>
                <article>
                  <MapPin size={21} aria-hidden="true" />
                  <strong>A next step on every status</strong>
                  <span>See who can help, where to go, what to ask, and what happens next.</span>
                </article>
              </div>
              <Link className="button button--secondary" to="/about-safety">
                See trust and safety boundaries <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-cta__inner">
            <LabelChip tone="synthetic">PUBLIC SERVICE · MODERN PRODUCT · BOUNDED AI</LabelChip>
            <h2>PM-KISAN, redesigned around the citizen.</h2>
            <p>
              Open a fresh isolated account. Every person, record, payment, and outcome is fake.
            </p>
            <PrimaryLink to="/login" inverse>
              Open the complete synthetic service
            </PrimaryLink>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="container public-footer__grid">
          <div className="public-footer__brand">
            <Brand inverse />
            <p>A redesigned PM-KISAN citizen experience with recovery intelligence throughout.</p>
          </div>
          <nav aria-label="Footer services">
            <strong>Services</strong>
            <Link to="/login" state={{ from: "/payments" }}>
              Payments
            </Link>
            <Link to="/login" state={{ from: "/registration" }}>
              Registration
            </Link>
            <Link to="/login" state={{ from: "/profile" }}>
              Fix details
            </Link>
            <Link to="/login" state={{ from: "/beneficiaries" }}>
              Beneficiary discovery
            </Link>
          </nav>
          <nav aria-label="Footer help">
            <strong>Help</strong>
            <Link to="/login" state={{ from: "/help" }}>
              Common questions
            </Link>
            <Link to="/login" state={{ from: "/help/contacts" }}>
              Who can help
            </Link>
            <Link to="/login" state={{ from: "/sms" }}>
              SMS access
            </Link>
            <Link to="/login" state={{ from: "/grievances" }}>
              Grievance
            </Link>
          </nav>
          <nav aria-label="Footer trust and resources">
            <strong>Trust & resources</strong>
            <Link to="/about-safety">Trust and limits</Link>
            <Link to="/login" state={{ from: "/resources" }}>
              Source-dated resources
            </Link>
            <a href="https://github.com/ukexe/kisan" target="_blank" rel="noreferrer">
              Open-source project
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </nav>
          <div className="public-footer__disclosure">
            <strong>Independent hackathon prototype</strong>
            <span>Not an official government service</span>
            <span>No real PM-KISAN, bank, identity, or beneficiary data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function serviceFamily(category: PortalCategory): string {
  if (category === "PAYMENTS") return "payments";
  if (category === "REGISTRATION") return "registration";
  if (category === "PROFILE") return "profile";
  if (category === "GRIEVANCE") return "grievance";
  if (category === "DISCOVERY") return "discovery";
  return "help";
}

function serviceVisual(
  serviceId: PortalServiceId,
):
  | "welcome"
  | "payment"
  | "registration"
  | "profile"
  | "grievance"
  | "documents"
  | "location"
  | "help"
  | "sms" {
  if (serviceId === "PAYMENT_STATUS" || serviceId === "PAYMENT_RECOVERY") return "payment";
  if (serviceId === "REGISTRATION") return "registration";
  if (["MOBILE_UPDATE", "NAME_CORRECTION", "MISSING_INFORMATION", "EKYC"].includes(serviceId))
    return "profile";
  if (serviceId === "GRIEVANCE") return "grievance";
  if (serviceId === "BENEFICIARY_LIST" || serviceId === "STATE_TRANSFER") return "location";
  if (serviceId === "SMS_ACCESS") return "sms";
  return "help";
}

function hubCopy(language: UiLanguage) {
  const values = {
    en: {
      navServices: "Services",
      navUpdates: "Updates",
      navHow: "See the difference",
      navHelp: "Help",
      navTrust: "Trust",
      openDemo: "Open synthetic demo",
      prototype: "INDEPENDENT · SYNTHETIC PROTOTYPE",
      heroTitle: "Tell us what you need.",
      heroAccent: "We’ll show you where to go.",
      heroDescription:
        "Find a PM-KISAN task, understand a synthetic status, and get a practical next step without learning the system.",
      searchLabel: "What happened?",
      searchHint: "Type naturally in English, हिन्दी, or Hinglish. Do not enter personal details.",
      searchAction: "Understand my need",
      understanding: "UNDERSTANDING YOUR WORDS",
      needHelp: "WE NEED A LITTLE MORE CONTEXT",
      understoodAs: "KISAN SAHAYAK UNDERSTANDS",
      checkingWords: "Finding the closest service…",
      noMatch: "Try a shorter phrase or browse guided help",
      previewDisclosure: "Interactive preview · synthetic service data opens after reviewer access",
      openMatched: "Open this service",
      openHelp: "Open guided help",
      paymentExample: "Synthetic payment recovery example",
      yourPayment: "SYNTHETIC PAYMENT EXAMPLE",
      actionNeeded: "NEEDS ATTENTION",
      twoThings: "Two separate checks may be holding this synthetic payment.",
      completeEkyc: "Complete the eKYC step",
      startHere: "Start here · CSC or documented channel",
      verifyBank: "Ask the bank to verify DBT setup",
      thenBank: "Next · bank or official support channel",
      statusPromise: "Status → why → who → next step",
      syntheticData: "SYNTHETIC DATA",
    },
    hi: {
      navServices: "सेवाएँ",
      navUpdates: "ज़रूरी जानकारी",
      navHow: "अंतर देखें",
      navHelp: "मदद",
      navTrust: "सुरक्षा",
      openDemo: "सिंथेटिक डेमो खोलें",
      prototype: "स्वतंत्र · सिंथेटिक प्रोटोटाइप",
      heroTitle: "बताइए आपको क्या चाहिए।",
      heroAccent: "हम सही रास्ता दिखाएँगे।",
      heroDescription: "पीएम-किसान का काम खोजें, सिंथेटिक स्थिति समझें और सिस्टम सीखे बिना अगला कदम जानें।",
      searchLabel: "क्या हुआ?",
      searchHint: "हिन्दी, English या Hinglish में लिखें। निजी जानकारी न डालें।",
      searchAction: "मेरी ज़रूरत समझें",
      understanding: "आपकी बात समझी जा रही है",
      needHelp: "थोड़ी और जानकारी चाहिए",
      understoodAs: "किसान सहायक ने समझा",
      checkingWords: "सही सेवा खोजी जा रही है…",
      noMatch: "छोटा वाक्य लिखें या गाइडेड मदद देखें",
      previewDisclosure: "इंटरैक्टिव प्रीव्यू · reviewer access के बाद सिंथेटिक सेवा खुलेगी",
      openMatched: "यह सेवा खोलें",
      openHelp: "गाइडेड मदद खोलें",
      paymentExample: "सिंथेटिक भुगतान रिकवरी उदाहरण",
      yourPayment: "सिंथेटिक भुगतान उदाहरण",
      actionNeeded: "ध्यान देना ज़रूरी",
      twoThings: "दो अलग जाँच इस सिंथेटिक भुगतान को रोक सकती हैं।",
      completeEkyc: "eKYC का कदम पूरा करें",
      startHere: "यहाँ से शुरू करें · CSC या दर्ज चैनल",
      verifyBank: "बैंक से DBT सेटअप जाँचने को कहें",
      thenBank: "इसके बाद · बैंक या आधिकारिक सहायता",
      statusPromise: "स्थिति → कारण → कौन → अगला कदम",
      syntheticData: "सिंथेटिक डेटा",
    },
    "hi-Latn": {
      navServices: "Sevaayein",
      navUpdates: "Zaroori updates",
      navHow: "Farq dekhein",
      navHelp: "Madad",
      navTrust: "Safety",
      openDemo: "Synthetic demo kholein",
      prototype: "INDEPENDENT · SYNTHETIC PROTOTYPE",
      heroTitle: "Batayein aapko kya chahiye.",
      heroAccent: "Hum sahi raasta dikhayenge.",
      heroDescription:
        "PM-KISAN ka kaam dhoondhein, synthetic status samjhein, aur system seekhe bina agla kadam paayein.",
      searchLabel: "Kya hua?",
      searchHint: "English, हिन्दी ya Hinglish mein likhein. Personal details mat daalein.",
      searchAction: "Meri zaroorat samjhein",
      understanding: "AAPKI BAAT SAMJH RAHE HAIN",
      needHelp: "THODI AUR JAANKARI CHAHIYE",
      understoodAs: "KISAN SAHAYAK SAMJHA",
      checkingWords: "Sahi service dhoondh rahe hain…",
      noMatch: "Chhota phrase try karein ya guided help kholein",
      previewDisclosure: "Interactive preview · synthetic service reviewer access ke baad khulegi",
      openMatched: "Yeh service kholein",
      openHelp: "Guided help kholein",
      paymentExample: "Synthetic payment recovery example",
      yourPayment: "SYNTHETIC PAYMENT EXAMPLE",
      actionNeeded: "DHYAAN ZAROORI",
      twoThings: "Do alag checks is synthetic payment ko rok sakte hain.",
      completeEkyc: "eKYC step poora karein",
      startHere: "Yahaan se shuru karein · CSC ya documented channel",
      verifyBank: "Bank se DBT setup verify karvaayein",
      thenBank: "Phir · bank ya official support channel",
      statusPromise: "Status → kyun → kaun → agla kadam",
      syntheticData: "SYNTHETIC DATA",
    },
  } satisfies Record<UiLanguage, Record<string, string>>;
  return values[language];
}
