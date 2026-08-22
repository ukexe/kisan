import {
  ArrowDown,
  ArrowRight,
  Building2,
  Check,
  GitBranch,
  Landmark,
  Menu,
  MessageSquareText,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import { PublicInteraction } from "../components/PublicInteraction";
import {
  Brand,
  DisclosureBanner,
  LabelChip,
  PrimaryLink,
  SectionHeading,
} from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";

export function PublicSite() {
  const [menuOpen, setMenuOpen] = useState(false);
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

  return (
    <div className="public-site">
      <a className="skip-link" href="#public-main-content">
        Skip to main content
      </a>
      <header className="public-nav">
        <div className="container public-nav__inner">
          <Brand compact />
          <div className="public-nav__tools">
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
            aria-label="Project sections"
          >
            <Link to="/#problem" onClick={() => setMenuOpen(false)}>
              Problem
            </Link>
            <Link to="/#how-it-works" onClick={() => setMenuOpen(false)}>
              How it works
            </Link>
            <Link to="/#safety" onClick={() => setMenuOpen(false)}>
              Safety
            </Link>
            <Link to="/#try-it" onClick={() => setMenuOpen(false)}>
              Try it
            </Link>
            <Link className="public-nav__cta" to="/login">
              Try Kisan Sahayak
            </Link>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <section className="service-hero">
          <div className="container service-hero__grid">
            <div className="service-hero__copy">
              <LabelChip tone="synthetic">INDEPENDENT HACKATHON PROTOTYPE</LabelChip>
              <h1>
                Tell Kisan Sahayak what went wrong. <span>Skip the system jargon.</span>
              </h1>
              <p>
                An SMS-first recovery companion for PM-KISAN beneficiaries. Describe the problem
                naturally and get a clear, actor-owned recovery plan.
              </p>
              <div className="service-hero__actions">
                <PrimaryLink to="/login">Try Kisan Sahayak</PrimaryLink>
                <a className="button button--secondary" href="#how-it-works">
                  See how it works <ArrowDown size={17} />
                </a>
              </div>
              <ul className="service-proof">
                <li>
                  <Check size={16} /> English, Hindi and Hinglish
                </li>
                <li>
                  <Check size={16} /> AI understands; rules decide
                </li>
                <li>
                  <Check size={16} /> No real government data
                </li>
              </ul>
            </div>

            <div
              className="hero-service-preview"
              role="img"
              aria-label="One citizen message becomes two recovery actions"
            >
              <header>
                <span className="hero-service-preview__avatar">KS</span>
                <div>
                  <strong>Kisan Sahayak</strong>
                  <small>Independent prototype</small>
                </div>
                <LabelChip tone="synthetic">SYNTHETIC</LabelChip>
              </header>
              <div className="hero-service-preview__message">
                <small>Citizen message</small>
                <p>PM Kisan ka paisa nahi aaya</p>
              </div>
              <div className="hero-service-preview__understanding">
                <Sparkles size={18} />
                <div>
                  <small>Understood as</small>
                  <strong>Payment not received</strong>
                  <span>Hinglish · safe interpretation</span>
                </div>
              </div>
              <div className="hero-service-preview__actions">
                <article>
                  <span>1</span>
                  <div>
                    <small>CSC / official route</small>
                    <strong>eKYC action</strong>
                  </div>
                </article>
                <article>
                  <span>2</span>
                  <div>
                    <small>Your bank</small>
                    <strong>DBT mapping check</strong>
                  </div>
                </article>
              </div>
              <footer>One sentence → two practical next steps</footer>
            </div>
          </div>
          <div className="container service-hero__disclosure">
            <DisclosureBanner compact />
          </div>
        </section>

        <section className="service-context">
          <div className="container service-context__grid">
            <div>
              <small>PM-KISAN IN 15 SECONDS</small>
              <strong>Rs. 6,000 each year</strong>
              <span>Three Rs. 2,000 installments for eligible farmer families</span>
            </div>
            <p>
              When an installment is missing, the next step might belong to eKYC, a bank's DBT
              mapper, land or State verification, payment processing, or an escalation channel. The
              citizen should not have to guess which one.
            </p>
          </div>
        </section>

        <section className="section problem-section" id="problem">
          <div className="container">
            <SectionHeading
              eyebrow="The problem"
              title="A status is not the same as a recovery path"
              description="Citizens often see fragments of a system. They still need to know who can help, where to go, what to ask, and what comes next."
            />
            <div className="problem-journey">
              <div className="problem-journey__citizen">
                <UserRound size={27} />
                <span>
                  <small>THE CITIZEN KNOWS</small>
                  <strong>“My payment did not arrive.”</strong>
                </span>
              </div>
              <ArrowRight size={22} />
              <div className="problem-journey__maze">
                {[
                  [Building2, "CSC or local office?"],
                  [Landmark, "Bank or DBT mapper?"],
                  [Search, "Wait or recheck?"],
                  [MessageSquareText, "Query or grievance?"],
                ].map(([Icon, label]) => {
                  const Component = Icon as typeof Building2;
                  return (
                    <span key={String(label)}>
                      <Component size={17} />
                      {String(label)}
                    </span>
                  );
                })}
              </div>
            </div>
            <p className="problem-insight">
              <strong>The insight:</strong> let the citizen explain the problem in familiar
              language, then turn system state into concrete action.
            </p>
          </div>
        </section>

        <section className="section interaction-section">
          <div className="container">
            <PublicInteraction />
          </div>
        </section>

        <section className="section service-flow-section" id="how-it-works">
          <div className="container">
            <SectionHeading
              eyebrow="How it works"
              title="One conversation, one truthful workflow"
              description="SMS and web use the same interpretation, rules, task and recheck engine."
              align="center"
            />
            <ol className="service-flow">
              <li>
                <span>1</span>
                <Smartphone size={21} />
                <strong>Describe</strong>
                <p>Send one natural message from SMS or web.</p>
              </li>
              <li>
                <span>2</span>
                <Sparkles size={21} />
                <strong>Understand</strong>
                <p>Interpret the language without deciding entitlement.</p>
              </li>
              <li>
                <span>3</span>
                <GitBranch size={21} />
                <strong>Check</strong>
                <p>Rules evaluate the canonical synthetic case.</p>
              </li>
              <li>
                <span>4</span>
                <Check size={21} />
                <strong>Recover</strong>
                <p>Follow clear cards, self-report, then recheck.</p>
              </li>
            </ol>
          </div>
        </section>

        <section className="section live-demo-section" id="try-it">
          <div className="container live-demo-section__grid">
            <div>
              <span className="eyebrow">The phone-to-web moment</span>
              <h2>Built for a normal SMS conversation</h2>
              <p>
                A provisioned provider can send a verified inbound event to the Worker, update this
                browser without refresh, and return a bounded reply to the same phone.
              </p>
              <ul>
                <li>
                  <ShieldCheck size={17} /> Signed or shared-secret webhook
                </li>
                <li>
                  <Check size={17} /> Duplicate-safe provider message IDs
                </li>
                <li>
                  <Check size={17} /> One allowlisted hackathon phone
                </li>
              </ul>
            </div>
            <LiveSmsMirror />
          </div>
        </section>

        <section className="section authority-section">
          <div className="container">
            <SectionHeading
              eyebrow="Visible intelligence, bounded authority"
              title="AI understands the citizen. Rules own the outcome."
              description="The interface shows a safe interpretation summary, never hidden model reasoning."
              align="center"
            />
            <div className="authority-grid">
              <article>
                <Sparkles size={25} />
                <small>AI / LANGUAGE LAYER</small>
                <h3>Understands and explains</h3>
                <ul>
                  <li>English, Hindi and Hinglish intent</li>
                  <li>Safe summaries and plain language</li>
                  <li>One structured call when configured</li>
                </ul>
              </article>
              <article>
                <GitBranch size={25} />
                <small>RULES / WORKFLOW LAYER</small>
                <h3>Decides and records</h3>
                <ul>
                  <li>Blockers and responsible actors</li>
                  <li>Tasks, self-report and recheck</li>
                  <li>Escalation readiness</li>
                </ul>
              </article>
            </div>
            <p className="authority-boundary">
              AI cannot decide eligibility, payment status, government action, financial
              entitlement, or whether an external office completed a step.
            </p>
          </div>
        </section>

        <section className="section recovery-story-section">
          <div className="container">
            <SectionHeading
              eyebrow="The product is the recovery plan"
              title="Walk into the right place knowing exactly what to ask"
              description="Each card is designed for action, not technical inspection."
            />
            <div className="public-recovery-cards">
              <article>
                <header>
                  <span>1</span>
                  <div>
                    <small>START HERE</small>
                    <h3>Complete or verify eKYC</h3>
                  </div>
                </header>
                <dl>
                  <div>
                    <dt>Who</dt>
                    <dd>CSC or official eKYC route</dd>
                  </div>
                  <div>
                    <dt>Ask</dt>
                    <dd>“Please help me verify the PM-KISAN eKYC step.”</dd>
                  </div>
                  <div>
                    <dt>Bring</dt>
                    <dd>Only documents requested by the authorized channel</dd>
                  </div>
                  <div>
                    <dt>Do not share here</dt>
                    <dd>Aadhaar number, OTP, PIN or password</dd>
                  </div>
                </dl>
              </article>
              <article>
                <header>
                  <span>2</span>
                  <div>
                    <small>THEN</small>
                    <h3>Check bank DBT mapping</h3>
                  </div>
                </header>
                <dl>
                  <div>
                    <dt>Who</dt>
                    <dd>Your bank</dd>
                  </div>
                  <div>
                    <dt>Ask</dt>
                    <dd>“Please verify DBT seeding and the NPCI mapper update.”</dd>
                  </div>
                  <div>
                    <dt>Bring</dt>
                    <dd>Passbook and only bank-requested ID</dd>
                  </div>
                  <div>
                    <dt>Do not share here</dt>
                    <dd>OTP, PIN, card or bank password</dd>
                  </div>
                </dl>
              </article>
            </div>
          </div>
        </section>

        <section className="section transparency-section" id="safety">
          <div className="container">
            <SectionHeading
              eyebrow="Radical transparency"
              title="Real transport when provisioned. Synthetic government data always."
              description="The hackathon proves a recovery layer without pretending to have government or bank access."
              align="center"
            />
            <div className="reality-grid">
              <article>
                <Check size={21} />
                <h3>Real</h3>
                <p>
                  Application, Worker, database, AI path, rules, workflow and provider adapters.
                </p>
              </article>
              <article>
                <Smartphone size={21} />
                <h3>Conditional real SMS</h3>
                <p>
                  Only after a legitimate number, DLT route and real-phone validation are complete.
                </p>
              </article>
              <article>
                <UserRound size={21} />
                <h3>Synthetic</h3>
                <p>Beneficiary, PM-KISAN status, bank state, land state and payment outcome.</p>
              </article>
              <article>
                <ShieldCheck size={21} />
                <h3>Never claimed</h3>
                <p>
                  Government endorsement, official authentication, live PM-KISAN or bank access.
                </p>
              </article>
            </div>
            <aside className="public-safety-note">
              <ShieldCheck size={22} />
              <div>
                <strong>
                  Never send Aadhaar, PAN, OTP, PIN, card or bank-password information.
                </strong>
                <p>
                  Kisan Sahayak uses a synthetic reviewer account and canonical case. It cannot
                  authenticate a beneficiary or change an official record.
                </p>
              </div>
              <Link to="/about-safety">
                Read safety details <ArrowRight size={16} />
              </Link>
            </aside>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-cta__inner">
            <LabelChip tone="synthetic">INDEPENDENT · SYNTHETIC · CONSUMER-FIRST</LabelChip>
            <h2>Explain the problem. Leave with the next action.</h2>
            <p>Sign in to a fresh isolated reviewer run. No government credentials are used.</p>
            <PrimaryLink to="/login" inverse>
              Try Kisan Sahayak
            </PrimaryLink>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="container public-footer__grid">
          <div>
            <Brand inverse />
            <p>An SMS-first PM-KISAN recovery companion using synthetic government data.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/login">Try Kisan Sahayak</Link>
            <Link to="/about-safety">Safety and limits</Link>
            <a href="https://github.com/ukexe/kisan" target="_blank" rel="noreferrer">
              Source code
            </a>
          </nav>
          <div className="public-footer__disclosure">
            <strong>Independent hackathon prototype</strong>
            <span>Not an official government service</span>
            <span>No real PM-KISAN, bank or identity data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
