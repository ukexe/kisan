import {
  ArrowDown,
  ArrowRight,
  Banknote,
  Check,
  CircleDot,
  GitBranch,
  Menu,
  MessageSquareText,
  Route,
  Smartphone,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Brand,
  CheckItem,
  DisclosureBanner,
  LabelChip,
  PrimaryLink,
  SectionHeading,
} from "../components/Shared";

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
    <div className="public-site public-site--focused">
      <a className="skip-link" href="#public-main-content">
        Skip to main content
      </a>
      <header className="public-nav">
        <div className="container public-nav__inner">
          <Brand compact />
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
            <Link to="/#trust" onClick={() => setMenuOpen(false)}>
              Trust
            </Link>
            <Link to="/about-safety" onClick={() => setMenuOpen(false)}>
              Safety
            </Link>
            <Link className="public-nav__cta" to="/login">
              Try Kisan Sahayak
            </Link>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <section className="launch-hero launch-hero--focused">
          <div className="container launch-hero__grid">
            <div className="launch-hero__copy">
              <LabelChip tone="synthetic">INDEPENDENT HACKATHON PROTOTYPE</LabelChip>
              <h1>
                Do not make citizens learn the system. <em>Make the recovery path clear.</em>
              </h1>
              <p>
                Kisan Sahayak turns a missing synthetic PM-KISAN installment into the next safe
                actor and action through an SMS-first recovery journey.
              </p>
              <div className="launch-hero__actions">
                <PrimaryLink to="/login">Try Kisan Sahayak</PrimaryLink>
                <a className="button button--secondary" href="#magic">
                  See the recovery moment <ArrowDown size={17} />
                </a>
              </div>
              <ul className="hero-proof">
                <CheckItem>One message to two office-ready recovery cards</CheckItem>
                <CheckItem>Rules decide; AI understands and explains</CheckItem>
                <CheckItem>No live government system or real personal data</CheckItem>
              </ul>
            </div>

            <div
              className="hero-product hero-product--calm"
              role="img"
              aria-label="Illustrative demo journey"
            >
              <div className="hero-phone">
                <header>
                  <span>KS</span>
                  <div>
                    <strong>Kisan Sahayak</strong>
                    <small>synthetic demo</small>
                  </div>
                </header>
                <div className="hero-phone__messages">
                  <p className="is-user">PM Kisan ka paisa nahi aaya</p>
                  <p className="is-system">
                    I found <strong>2 separate issues</strong> in demo case KS-42.
                  </p>
                  <div className="mini-status">
                    <span className="is-blocked">
                      <CircleDot size={13} /> eKYC needs action
                    </span>
                    <span className="is-blocked">
                      <CircleDot size={13} /> Bank DBT mapping
                    </span>
                    <span>
                      <Check size={13} /> Land step clear
                    </span>
                  </div>
                </div>
                <footer>Template SMS - no real data</footer>
              </div>
            </div>
          </div>
          <div className="container">
            <DisclosureBanner compact />
          </div>
        </section>

        <section className="pmk-context section section--tint">
          <div className="container pmk-context__grid">
            <div className="pmk-context__amount">
              <small>PM-KISAN IN 15 SECONDS</small>
              <strong>Rs. 6,000 / year</strong>
              <span>Three Rs. 2,000 installments</span>
            </div>
            <div>
              <h2>A missing installment can involve several separate steps</h2>
              <p>
                PM-KISAN is an income-support scheme for eligible landholding farmer families. eKYC,
                land and State verification, bank DBT mapping and payment processing can all affect
                an installment. A status does not always tell the citizen who acts next.
              </p>
            </div>
          </div>
        </section>

        <section className="story-problem section" id="problem">
          <div className="container">
            <SectionHeading
              eyebrow="Begin with the citizen"
              title="The payment is missing. The real question is what to do next."
              description="A farmer or family helper should not have to guess between a CSC, bank, local office, waiting, or escalation."
            />
            <div className="problem-story">
              <div className="problem-story__narrative">
                <div className="story-person" aria-hidden="true">
                  <UserRound size={29} />
                </div>
                <p>A farmer expects a Rs. 2,000 installment.</p>
                <p className="is-emphasis">It does not arrive.</p>
                <p>The status contains fragments, but the citizen still asks:</p>
              </div>
              <div className="question-cloud">
                {["Why?", "Who acts?", "Where do I go?", "What do I ask?", "What comes next?"].map(
                  (question) => (
                    <span key={question}>{question}</span>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="magic-section section section--dark" id="magic">
          <div className="container">
            <SectionHeading
              eyebrow="The new idea"
              title="One frustrated sentence becomes two recovery cards"
              description="The model can understand the message. Deterministic rules turn synthetic status into actor-owned action."
            />
            <div className="magic-flow">
              <div className="magic-message">
                <MessageSquareText size={23} />
                <small>CITIZEN MESSAGE</small>
                <strong>PM Kisan ka paisa nahi aaya</strong>
              </div>
              <ArrowRight size={24} aria-hidden="true" />
              <div className="magic-result">
                <article>
                  <span>1</span>
                  <small>DO THIS FIRST</small>
                  <h3>Complete or check eKYC</h3>
                  <p>
                    <strong>Who:</strong> CSC or official eKYC route
                  </p>
                  <p>
                    <strong>Ask:</strong> "Please help me complete or verify PM-KISAN eKYC."
                  </p>
                  <p>
                    <strong>Do not share here:</strong> Aadhaar, OTP, bank details
                  </p>
                </article>
                <article>
                  <span>2</span>
                  <small>THEN DO THIS</small>
                  <h3>Check bank DBT mapping</h3>
                  <p>
                    <strong>Who:</strong> Your bank
                  </p>
                  <p>
                    <strong>Ask:</strong> "Please verify DBT seeding and the NPCI mapper update."
                  </p>
                  <p>
                    <strong>Do not share here:</strong> PIN, OTP, password
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="consumer-workflow section" id="how-it-works">
          <div className="container">
            <SectionHeading
              eyebrow="A recovery case, not a chat answer"
              title="The case keeps the citizen oriented until recheck or escalation"
              description="User self-report and mocked status update remain separate."
              align="center"
            />
            <ol className="consumer-workflow__steps">
              {[
                [MessageSquareText, "Describe", "Send one safe problem statement."],
                [Sparkles, "Understand", "AI or deterministic fallback understands the intent."],
                [GitBranch, "Diagnose", "Rules identify separate blockers and actors."],
                [Route, "Act", "Follow the office-ready checklist."],
                [CircleDot, "Recheck", "A separate mocked recheck changes synthetic state."],
              ].map(([Icon, title, detail], index) => {
                const Component = Icon as typeof MessageSquareText;
                return (
                  <li key={String(title)}>
                    <span>{index + 1}</span>
                    <Component size={21} />
                    <strong>{String(title)}</strong>
                    <p>{String(detail)}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="ai-boundary section section--tint">
          <div className="container">
            <SectionHeading
              eyebrow="Why this is more than a chatbot"
              title="AI understands and explains. Rules decide."
              description="The model cannot decide eligibility, invent a blocker, update a payment, or file a grievance."
              align="center"
            />
            <div className="authority-split authority-split--compact">
              <article className="authority-card authority-card--ai">
                <Sparkles size={25} />
                <h3>AI</h3>
                <p>Understand English, Roman Hindi and safe freeform descriptions.</p>
              </article>
              <article className="authority-card authority-card--rules">
                <GitBranch size={25} />
                <h3>Rules + workflow</h3>
                <p>Own blockers, actors, tasks, rechecks and synthetic state transitions.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="transparency-section section" id="trust">
          <div className="container">
            <SectionHeading
              eyebrow="Radical transparency"
              title="The government systems are mocked. The recovery workflow is real."
              description="Every visitor should know exactly what is implemented and what is not."
              align="center"
            />
            <div className="reality-grid">
              <article className="reality-card reality-card--real">
                <Check size={20} />
                <h3>Real</h3>
                <p>Frontend, API, rules, workflow, SMS simulator, database and packet builder.</p>
              </article>
              <article className="reality-card reality-card--synthetic">
                <UserRound size={20} />
                <h3>Synthetic</h3>
                <p>People, cases, status records, evidence, tasks and payment outcomes.</p>
              </article>
              <article className="reality-card reality-card--mocked">
                <Banknote size={20} />
                <h3>Mocked</h3>
                <p>PM-KISAN-like status, eKYC, bank mapper, PFMS, land and grievance transport.</p>
              </article>
              <article className="reality-card reality-card--future">
                <Smartphone size={20} />
                <h3>Future only</h3>
                <p>Authorized official integrations, production identity and regulated SMS.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container final-cta__inner">
            <LabelChip tone="synthetic">SYNTHETIC DEMO - ONE CLICK</LabelChip>
            <h2>Send the message. See the blocker. Leave with the next action.</h2>
            <p>No setup, no government credentials and no real personal data.</p>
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
            <p>An SMS-first PM-KISAN recovery companion using synthetic data only.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/login">Try the prototype</Link>
            <Link to="/about-safety">Safety and limits</Link>
            <a href="https://github.com/ukexe/kisan" target="_blank" rel="noreferrer">
              Source code
            </a>
          </nav>
          <div className="public-footer__disclosure">
            <strong>Independent hackathon prototype</strong>
            <span>No government affiliation or endorsement</span>
            <span>Synthetic and mocked systems only</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
