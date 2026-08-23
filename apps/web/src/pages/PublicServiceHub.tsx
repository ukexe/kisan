import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FilePenLine,
  HelpCircle,
  Landmark,
  ListTree,
  Menu,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import {
  Brand,
  DisclosureBanner,
  LabelChip,
  PrimaryLink,
  SectionHeading,
} from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageToggle, useLanguage } from "../context/LanguageContext";
import {
  localized,
  PORTAL_SERVICES,
  type PortalServiceId,
  routeServiceLocally,
} from "../lib/portalCatalog";

const primaryServiceIds: PortalServiceId[] = [
  "PAYMENT_STATUS",
  "REGISTRATION",
  "MOBILE_UPDATE",
  "GRIEVANCE",
  "BENEFICIARY_LIST",
  "EKYC",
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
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
    setRouteHint(service);
    if (!service) {
      return;
    }
    window.setTimeout(
      () =>
        navigate("/login", {
          state: { from: service.path, serviceId: service.id, query },
        }),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350,
    );
  };

  const openService = (serviceId: PortalServiceId) => {
    const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
    if (service) {
      navigate("/login", { state: { from: service.path, serviceId } });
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
            id="public-navigation"
            className={menuOpen ? "is-open" : ""}
            aria-label="Kisan Sahayak"
          >
            <Link to="/#services" onClick={() => setMenuOpen(false)}>
              Services
            </Link>
            <Link to="/#updates" onClick={() => setMenuOpen(false)}>
              Updates
            </Link>
            <Link to="/#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </Link>
            <Link to="/#help" onClick={() => setMenuOpen(false)}>
              Help
            </Link>
            <Link to="/about-safety" onClick={() => setMenuOpen(false)}>
              Trust
            </Link>
            <Link className="public-nav__cta" to="/login">
              Open synthetic demo
            </Link>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <section className="portal-hero">
          <div className="container portal-hero__grid">
            <div className="portal-hero__copy">
              <LabelChip tone="synthetic">INDEPENDENT HACKATHON PROTOTYPE</LabelChip>
              <h1>
                Everything you need for PM-KISAN. <span>Without figuring out the system.</span>
              </h1>
              <p>
                Find services, understand a synthetic status, complete demo tasks, and recover when
                something goes wrong.
              </p>
              <form className="universal-service-search" onSubmit={routeQuery}>
                <label htmlFor="public-service-query">How can we help?</label>
                <span>Ask in English, हिन्दी, or Hinglish.</span>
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
                    Find my service <ArrowRight size={17} aria-hidden="true" />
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
                        setRouteHint(routeServiceLocally(example));
                      }}
                    >
                      {example}
                    </button>
                  ),
                )}
              </fieldset>
              {routeHint && (
                <div className="service-route-preview" role="status" aria-live="polite">
                  <Sparkles size={19} aria-hidden="true" />
                  <span>
                    <small>Understood as</small>
                    <strong>{localized(routeHint.title, language)}</strong>
                  </span>
                  <button type="button" onClick={() => openService(routeHint.id)}>
                    Open service <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <aside className="portal-hero__status" aria-label="Synthetic payment example">
              <header>
                <span className="portal-hero__status-icon">
                  <Landmark size={21} aria-hidden="true" />
                </span>
                <div>
                  <small>YOUR PM-KISAN PAYMENT</small>
                  <strong>₹2,000</strong>
                </div>
                <LabelChip tone="warning">ACTION NEEDED</LabelChip>
              </header>
              <p>Your synthetic payment has two unresolved prerequisites.</p>
              <ol>
                <li>
                  <span>1</span>
                  <div>
                    <strong>Complete eKYC</strong>
                    <small>Start here · CSC or documented channel</small>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>Verify bank DBT mapping</strong>
                    <small>Then ask the bank to check the mapper</small>
                  </div>
                </li>
              </ol>
              <footer>
                Status → reason → responsible actor → next action
                <span>SYNTHETIC DATA</span>
              </footer>
            </aside>
          </div>
          <div className="container portal-hero__disclosure">
            <DisclosureBanner compact />
          </div>
        </section>

        <section className="portal-services section" id="services">
          <div className="container">
            <SectionHeading
              eyebrow="What do you want to do?"
              title="Start with your task, not a department"
              description="The official capability surface is the baseline. Kisan Sahayak makes each task easier to find, understand, and recover."
            />
            <div className="portal-service-grid">
              {primaryServiceIds.map((serviceId) => {
                const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
                if (!service) {
                  return null;
                }
                const Icon = iconByService[serviceId] ?? HelpCircle;
                return (
                  <button
                    type="button"
                    className="portal-service-card"
                    key={service.id}
                    onClick={() => openService(service.id)}
                  >
                    <span>
                      <Icon size={23} aria-hidden="true" />
                    </span>
                    <div>
                      <h2>{localized(service.title, language)}</h2>
                      <p>{localized(service.description, language)}</p>
                    </div>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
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
              eyebrow="Redesigned from the citizen backwards"
              title="Find it. Understand it. Recover through it."
              description="We did not copy the old portal or place a chatbot beside it. We rebuilt the service journey around what the citizen is trying to do."
              align="center"
            />
            <div className="before-after-flow">
              <article>
                <small>OLD BURDEN</small>
                <strong>Choose the right portal page</strong>
                <p>Decode labels, statuses, departments, and payment terminology.</p>
              </article>
              <ArrowRight size={22} aria-hidden="true" />
              <article>
                <small>KISAN SAHAYAK</small>
                <strong>Say what you need</strong>
                <p>Natural language opens the correct service context.</p>
              </article>
              <ArrowRight size={22} aria-hidden="true" />
              <article>
                <small>USEFUL OUTCOME</small>
                <strong>Know the next action</strong>
                <p>Rules connect synthetic state to a truthful recovery workflow.</p>
              </article>
            </div>
            <div className="portal-principles">
              {[
                ["Discover", "Task-first catalog and natural-language routing"],
                ["Complete", "Working synthetic forms, receipts, and status"],
                ["Understand", "Plain language with technical details on demand"],
                ["Recover", "Actor-owned tasks, recheck, and escalation draft"],
              ].map(([title, description]) => (
                <article key={title}>
                  <CheckCircle2 size={19} aria-hidden="true" />
                  <strong>{title}</strong>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section portal-sms-story">
          <div className="container portal-sms-story__grid">
            <div>
              <span className="eyebrow">Alternate access channel</span>
              <h2>A phone message opens the same service—not another chatbot</h2>
              <p>
                The high-fidelity simulator and future allowlisted SMS route share the same safe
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
                  <ShieldCheck size={17} aria-hidden="true" /> Live SMS remains off until
                  legitimately provisioned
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
              <button type="button" onClick={() => openService("FAQ")}>
                <HelpCircle size={21} aria-hidden="true" />
                <span>
                  <strong>FAQ and explanations</strong>
                  <small>eKYC, UTR, DBT, FTO, eligibility, payments</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => openService("POINT_OF_CONTACT")}>
                <MessageSquareText size={21} aria-hidden="true" />
                <span>
                  <strong>Who can help me?</strong>
                  <small>Synthetic contacts by place and service</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => openService("RESOURCES")}>
                <ClipboardList size={21} aria-hidden="true" />
                <span>
                  <strong>Guidelines and resources</strong>
                  <small>Official-source links with dates and context</small>
                </span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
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
          <div>
            <Brand inverse />
            <p>A redesigned PM-KISAN citizen experience with recovery intelligence throughout.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/login">Open demo</Link>
            <Link to="/about-safety">Trust and limits</Link>
            <a href="https://github.com/ukexe/kisan" target="_blank" rel="noreferrer">
              Source code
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
