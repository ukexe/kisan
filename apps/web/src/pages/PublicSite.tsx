import {
  Accessibility,
  ArrowDown,
  ArrowRight,
  Banknote,
  Bot,
  Building2,
  Check,
  ChevronDown,
  CircleDot,
  Database,
  FileCheck2,
  GitBranch,
  Languages,
  LockKeyhole,
  Menu,
  MessageSquareText,
  Network,
  Radio,
  Route,
  ServerCog,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { Link } from "react-router-dom";
import {
  Brand,
  CheckItem,
  DisclosureBanner,
  LabelChip,
  PrimaryLink,
  Reveal,
  SectionHeading,
} from "../components/Shared";

const architectureItems = {
  sms: {
    label: "SMS",
    icon: MessageSquareText,
    what: "Receives a familiar, concise problem statement and returns approved template messages.",
    why: "The recovery journey can continue without requiring a new app or a complex portal session.",
    boundary: "Real product channel abstraction; simulator transport in this public demo.",
  },
  ai: {
    label: "Bounded AI",
    icon: Sparkles,
    what: "Understands English, Roman Hindi and Hinglish, then explains already-determined results.",
    why: "Citizens describe problems in natural language, not backend status codes.",
    boundary:
      "Real OpenAI adapter with deterministic fallback. It never authorizes a payment or mutates workflow state.",
  },
  case: {
    label: "Case",
    icon: FileCheck2,
    what: "Collects the problem, messages, blockers, tasks, evidence and timeline in one recovery record.",
    why: "A missing installment is a process that evolves, not a one-time answer.",
    boundary: "Real application logic and database model; every identity and record is synthetic.",
  },
  workflow: {
    label: "Workflow",
    icon: Workflow,
    what: "Applies explicit guards and transitions across separate case, SMS and payment state machines.",
    why: "The same event must behave predictably, remain auditable and be safe to retry.",
    boundary: "Real deterministic engine operating only on synthetic state.",
  },
  adapters: {
    label: "Mock systems",
    icon: ServerCog,
    what: "Imitates high-level eKYC, bank mapper, land, PFMS and grievance behavior.",
    why: "The demo proves orchestration depth without unsafe unofficial government access.",
    boundary: "MOCKED. No PM-KISAN, UIDAI, PFMS, NPCI, bank or land system is contacted.",
  },
} as const;
const architectureKeys = Object.keys(architectureItems) as Array<keyof typeof architectureItems>;

const timeline = [
  ["09:32", "SMS received", "“PM Kisan ka paisa nahi aaya”"],
  ["09:32", "Intent detected", "Payment not received · Roman Hindi"],
  ["09:33", "Synthetic case resolved", "KS-42 · SYNTH-PMK-001"],
  ["09:33", "Two blockers found", "eKYC + bank DBT mapper"],
  ["09:34", "Recovery tasks created", "CSC route first; bank route second"],
  ["09:35", "eKYC task self-reported", "Separate mocked recheck follows"],
  ["09:37", "Bank mapper task completed", "Visible prerequisites become clear"],
  ["09:41", "Synthetic payment credited", "Mock FTO → PFMS → bank response"],
] as const;

const actors = [
  {
    icon: UserRound,
    name: "Citizen",
    action: "Describe the problem, review guidance and confirm offline steps.",
    color: "coral",
  },
  {
    icon: Route,
    name: "CSC / assisted channel",
    action: "Support the official eKYC route where applicable.",
    color: "gold",
  },
  {
    icon: Building2,
    name: "State / local office",
    action: "Own land, beneficiary and physical-verification workflows.",
    color: "green",
  },
  {
    icon: Banknote,
    name: "Bank",
    action: "Verify DBT seeding and NPCI mapper readiness.",
    color: "blue",
  },
  {
    icon: Workflow,
    name: "System workflow",
    action: "Re-evaluate dependencies and record each synthetic transition.",
    color: "ink",
  },
] as const;

export function PublicSite() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeArchitecture, setActiveArchitecture] =
    useState<keyof typeof architectureItems>("sms");
  const [workflowStep, setWorkflowStep] = useState(0);
  const selectedArchitecture = architectureItems[activeArchitecture];
  const ArchitectureIcon = selectedArchitecture.icon;
  const moveArchitectureFocus = (
    event: KeyboardEvent<HTMLButtonElement>,
    current: keyof typeof architectureItems,
  ) => {
    const currentIndex = architectureKeys.indexOf(current);
    const nextIndex =
      event.key === "ArrowRight"
        ? (currentIndex + 1) % architectureKeys.length
        : event.key === "ArrowLeft"
          ? (currentIndex - 1 + architectureKeys.length) % architectureKeys.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? architectureKeys.length - 1
              : -1;
    if (nextIndex < 0) {
      return;
    }
    event.preventDefault();
    const next = architectureKeys[nextIndex];
    if (next) {
      setActiveArchitecture(next);
      document.getElementById(`architecture-tab-${next}`)?.focus();
    }
  };

  return (
    <div className="public-site">
      <a className="skip-link" href="#public-main-content">
        Skip to main content
      </a>
      <header className="public-nav">
        <div className="container public-nav__inner">
          <Brand compact />
          <button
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
            <Link to="/#ai" onClick={() => setMenuOpen(false)}>
              AI
            </Link>
            <Link to="/#workflow" onClick={() => setMenuOpen(false)}>
              Workflow
            </Link>
            <Link to="/#architecture" onClick={() => setMenuOpen(false)}>
              Architecture
            </Link>
            <Link to="/#trust" onClick={() => setMenuOpen(false)}>
              Trust
            </Link>
            <Link className="public-nav__cta" to="/app">
              Try Kisan Sahayak
            </Link>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1}>
        <section className="launch-hero">
          <div className="launch-hero__texture" aria-hidden="true" />
          <div className="container launch-hero__grid">
            <div className="launch-hero__copy">
              <LabelChip tone="synthetic">INDEPENDENT HACKATHON PROTOTYPE</LabelChip>
              <h1>
                A payment status should not be <em>the end of the story.</em>
              </h1>
              <p>
                Kisan Sahayak turns a confusing synthetic PM-KISAN payment problem into a guided
                recovery journey — through SMS, bounded AI and a deterministic workflow engine.
              </p>
              <div className="launch-hero__actions">
                <PrimaryLink to="/app">Try Kisan Sahayak</PrimaryLink>
                <a className="button button--secondary" href="/#how-it-works">
                  See how it works <ArrowDown size={17} />
                </a>
              </div>
              <ul className="hero-proof">
                <CheckItem>One message to a clear next action</CheckItem>
                <CheckItem>Rules decide; AI understands and explains</CheckItem>
                <CheckItem>All people, records and payments are synthetic</CheckItem>
              </ul>
            </div>

            <div
              className="hero-product"
              role="img"
              aria-label="Illustrative Kisan Sahayak SMS conversation"
            >
              <div className="hero-product__orbit hero-product__orbit--one" aria-hidden="true" />
              <div className="hero-product__orbit hero-product__orbit--two" aria-hidden="true" />
              <div className="hero-phone">
                <div className="hero-phone__status">
                  <span>09:32</span>
                  <Radio size={13} />
                </div>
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
                    I found <strong>2 separate blockers</strong> in demo case KS-42.
                  </p>
                  <div className="mini-status">
                    <span>
                      <Check size={13} /> Land verified
                    </span>
                    <span className="is-blocked">
                      <X size={13} /> eKYC needs action
                    </span>
                    <span className="is-blocked">
                      <X size={13} /> Bank DBT mapper
                    </span>
                  </div>
                  <p className="is-system is-action">
                    <small>WHO ACTS FIRST</small>
                    CSC / assisted eKYC channel
                  </p>
                </div>
                <footer>Template SMS · no real data</footer>
              </div>
              <div className="floating-card floating-card--rules">
                <GitBranch size={17} />
                <span>
                  <small>RULE MATCH</small>
                  <strong>PMK-F001 + F003</strong>
                </span>
              </div>
              <div className="floating-card floating-card--safe">
                <ShieldCheck size={17} />
                <span>
                  <small>BOUNDARY</small>
                  <strong>Synthetic only</strong>
                </span>
              </div>
            </div>
          </div>
          <div className="container">
            <DisclosureBanner compact />
          </div>
        </section>

        <section className="story-problem section" id="problem">
          <div className="container">
            <Reveal>
              <SectionHeading
                eyebrow="Begin with the citizen"
                title="The money is missing. The real question is: what happens next?"
                description="A portal may expose status fragments. But a citizen still needs to turn those fragments into a safe, ordered recovery plan."
              />
            </Reveal>
            <div className="problem-story">
              <Reveal className="problem-story__narrative">
                <div className="story-person" aria-hidden="true">
                  <UserRound size={29} />
                </div>
                <p>A farmer expects an installment.</p>
                <p className="is-emphasis">It does not arrive.</p>
                <p>
                  The backend may know about land seeding, eKYC, bank mapping and payment
                  processing.
                </p>
                <p>But the person is left asking:</p>
              </Reveal>
              <div className="question-cloud">
                {[
                  "Why?",
                  "Should I wait?",
                  "Who needs to act?",
                  "Where do I go?",
                  "What should I carry?",
                  "How do I know it is fixed?",
                ].map((question, index) => (
                  <Reveal key={question} delay={index * 70}>
                    <span>{question}</span>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal>
              <div className="insight-banner">
                <div>
                  <small>THE CENTRAL PRODUCT INSIGHT</small>
                  <strong>Status is a fact.</strong>
                </div>
                <ArrowRight size={27} aria-hidden="true" />
                <div>
                  <small>WHAT THE CITIZEN NEEDS</small>
                  <strong>A recovery plan is a process.</strong>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="before-after section section--tint">
          <div className="container">
            <SectionHeading
              eyebrow="Before and after"
              title="From guessing across offices to one visible workflow"
              description="Kisan Sahayak does not hide the actors. It makes ownership and sequence understandable."
              align="center"
            />
            <div className="journey-compare">
              <Reveal className="journey-column journey-column--before">
                <header>
                  <span>Before</span>
                  <h3>Status without recovery</h3>
                </header>
                <ol>
                  {[
                    "Payment missing",
                    "Check a portal",
                    "Read technical status",
                    "Search for an explanation",
                    "Visit bank, CSC or office",
                    "Guess what to ask",
                    "Wait and check again",
                    "Possibly prepare a grievance",
                  ].map((item) => (
                    <li key={item}>
                      <CircleDot size={14} />
                      {item}
                    </li>
                  ))}
                </ol>
                <footer>Many steps. Unclear ownership.</footer>
              </Reveal>
              <Reveal className="journey-column journey-column--after" delay={120}>
                <header>
                  <span>With Kisan Sahayak</span>
                  <h3>A guided recovery case</h3>
                </header>
                <ol>
                  {[
                    "Send one SMS",
                    "Understand intent and language",
                    "Load synthetic service state",
                    "Map every dependency",
                    "Find and prioritize blockers",
                    "Assign the responsible actor",
                    "Track tasks and evidence",
                    "Recheck or prepare a draft packet",
                  ].map((item) => (
                    <li key={item}>
                      <Check size={14} />
                      {item}
                    </li>
                  ))}
                </ol>
                <footer>One case. Every transition visible.</footer>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="architecture-story section" id="how-it-works">
          <div className="container">
            <SectionHeading
              eyebrow="How it works"
              title="A message becomes an auditable recovery workflow"
              description="Select a component to see what it does, why it exists and where its authority stops."
            />
            <div className="architecture-explorer">
              <div
                className="architecture-path"
                role="tablist"
                aria-label="Architecture components"
              >
                {(
                  Object.entries(architectureItems) as Array<
                    [
                      keyof typeof architectureItems,
                      (typeof architectureItems)[keyof typeof architectureItems],
                    ]
                  >
                ).map(([key, item], index) => {
                  const Icon = item.icon;
                  return (
                    <div className="architecture-path__item" key={key}>
                      <button
                        id={`architecture-tab-${key}`}
                        type="button"
                        role="tab"
                        aria-controls="architecture-panel"
                        aria-selected={activeArchitecture === key}
                        tabIndex={activeArchitecture === key ? 0 : -1}
                        className={activeArchitecture === key ? "is-active" : ""}
                        onClick={() => setActiveArchitecture(key)}
                        onKeyDown={(event) => moveArchitectureFocus(event, key)}
                      >
                        <Icon size={21} />
                        <span>{item.label}</span>
                      </button>
                      {index < Object.keys(architectureItems).length - 1 && (
                        <ArrowRight size={18} aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
              <div
                id="architecture-panel"
                className="architecture-detail"
                role="tabpanel"
                aria-labelledby={`architecture-tab-${activeArchitecture}`}
              >
                <div className="architecture-detail__icon">
                  <ArchitectureIcon size={30} />
                </div>
                <div>
                  <LabelChip
                    tone={
                      activeArchitecture === "adapters"
                        ? "mocked"
                        : activeArchitecture === "ai"
                          ? "future"
                          : "success"
                    }
                  >
                    {selectedArchitecture.label}
                  </LabelChip>
                  <h3>{selectedArchitecture.what}</h3>
                  <dl>
                    <div>
                      <dt>Why it exists</dt>
                      <dd>{selectedArchitecture.why}</dd>
                    </div>
                    <div>
                      <dt>Reality boundary</dt>
                      <dd>{selectedArchitecture.boundary}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sms-story section section--dark">
          <div className="container sms-story__grid">
            <div>
              <SectionHeading
                eyebrow="The SMS experience"
                title="A small message can open a complete case"
                description="SMS is a command-and-checklist product channel here — concise, stateful, template-driven and safe on shared devices."
              />
              <ul className="feature-list">
                <CheckItem>English and Roman Hindi / Hinglish intent handling</CheckItem>
                <CheckItem>STOP, START, HELP, MENU, CALL, STATUS, DONE and YES</CheckItem>
                <CheckItem>Explicit confirmation before a task is user-marked</CheckItem>
                <CheckItem>Sensitive identifier blocking before storage or AI</CheckItem>
                <CheckItem>Duplicate-safe webhooks and monotonic delivery status</CheckItem>
              </ul>
              <PrimaryLink to="/app" inverse>
                Try the live simulator
              </PrimaryLink>
            </div>
            <div className="conversation-showcase">
              <div className="conversation-showcase__label">CANONICAL DEMO · KS-42</div>
              <div className="conversation-row is-user">
                <span>PM Kisan ka paisa nahi aaya</span>
              </div>
              <div className="conversation-row is-system">
                <span>
                  <strong>2 blockers found.</strong>
                  <br />
                  First: eKYC needs action.
                  <br />
                  Then: bank DBT mapper.
                </span>
              </div>
              <div className="conversation-row is-user">
                <span>DONE</span>
              </div>
              <div className="conversation-row is-system">
                <span>Mark eKYC task done? Reply YES confirm.</span>
              </div>
              <div className="conversation-row is-user">
                <span>YES</span>
              </div>
              <div className="conversation-row is-system is-highlight">
                <span>
                  eKYC self-reported. Next actor: <strong>Bank</strong>.
                </span>
              </div>
              <small>All messages are synthetic demo templates.</small>
            </div>
          </div>
        </section>

        <section className="ai-boundary section" id="ai">
          <div className="container">
            <SectionHeading
              eyebrow="The AI layer"
              title="AI understands and explains. It is not the authority."
              description="Natural language benefits from a model. Public-service state transitions require explicit, testable rules."
              align="center"
            />
            <div className="authority-split">
              <Reveal className="authority-card authority-card--ai">
                <header>
                  <Bot size={27} />
                  <span>
                    <small>AI</small>
                    <h3>Understand + explain</h3>
                  </span>
                </header>
                <ul>
                  <CheckItem>Detect intent and language</CheckItem>
                  <CheckItem>Handle Roman Hindi and spelling variation</CheckItem>
                  <CheckItem>Phrase technical status in plain language</CheckItem>
                  <CheckItem>Read watermarked synthetic evidence</CheckItem>
                  <CheckItem>Draft bounded citizen-friendly copy</CheckItem>
                </ul>
                <p>
                  Structured outputs are schema-validated, claim-checked and replaced by
                  deterministic copy when invalid.
                </p>
              </Reveal>
              <div className="authority-divider" aria-hidden="true">
                <LockKeyhole size={24} />
              </div>
              <Reveal className="authority-card authority-card--rules" delay={100}>
                <header>
                  <GitBranch size={27} />
                  <span>
                    <small>RULES + WORKFLOW</small>
                    <h3>Decide state transition</h3>
                  </span>
                </header>
                <ul>
                  <CheckItem>Evaluate explicit dependency flags</CheckItem>
                  <CheckItem>Emit canonical PMK-F failure IDs</CheckItem>
                  <CheckItem>Prioritize multiple blockers</CheckItem>
                  <CheckItem>Create actor-owned tasks</CheckItem>
                  <CheckItem>Apply guarded, auditable transitions</CheckItem>
                </ul>
                <p>
                  The model cannot decide eligibility, invent status, authorize payment or directly
                  mutate any state machine.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="workflow-section section section--tint" id="workflow">
          <div className="container">
            <SectionHeading
              eyebrow="The workflow engine"
              title="The innovation is not showing a blocker. It is moving the case forward."
              description="Explore the canonical multi-blocker demo. Every change is a separate event with a guard, actor and side effect."
            />
            <div className="workflow-demo">
              <div className="workflow-demo__graph">
                {[
                  ["LAND", "Verified"],
                  ["eKYC", workflowStep >= 1 ? "Complete" : "Blocked"],
                  ["BANK / DBT", workflowStep >= 2 ? "Complete" : "Blocked"],
                  ["PAYMENT", workflowStep >= 3 ? "Processing" : "Not started"],
                  ["CREDIT", workflowStep >= 4 ? "Synthetic credit" : "Waiting"],
                ].map(([label, status], index) => (
                  <div className="workflow-demo__node-wrap" key={label}>
                    <button
                      type="button"
                      className={`workflow-demo__node ${status === "Blocked" ? "is-blocked" : status === "Complete" || status === "Verified" || status === "Synthetic credit" ? "is-complete" : status === "Processing" ? "is-processing" : ""}`}
                      onClick={() => setWorkflowStep(Math.min(index, 4))}
                      aria-pressed={index === workflowStep}
                    >
                      <span>
                        {status === "Blocked" ? (
                          <LockKeyhole size={17} />
                        ) : status === "Complete" ||
                          status === "Verified" ||
                          status === "Synthetic credit" ? (
                          <Check size={17} />
                        ) : (
                          <CircleDot size={15} />
                        )}
                      </span>
                      <strong>{label}</strong>
                      <small>{status}</small>
                    </button>
                    {index < 4 && <ArrowDown size={20} aria-hidden="true" />}
                  </div>
                ))}
              </div>
              <div className="workflow-demo__controls" aria-live="polite">
                <span className="eyebrow">Click through the synthetic transition</span>
                <h3>
                  {
                    [
                      "Two independent prerequisites block the payment",
                      "eKYC self-report + separate mock recheck",
                      "Bank DBT mapper confirmed in the mock adapter",
                      "Mock FTO, sanction and PFMS processing",
                      "Synthetic bank response closes the payment path",
                    ][workflowStep]
                  }
                </h3>
                <p>
                  {
                    [
                      "The engine keeps PMK-F001 and PMK-F003 separate, then orders the citizen-facing tasks.",
                      "USER_MARKED_TASK_DONE does not itself become official eKYC. A distinct MOCKED event changes the synthetic flag.",
                      "With land, eKYC and mapper flags clear, the dependency graph moves to prerequisites verified.",
                      "System-owned steps do not generate unnecessary citizen tasks. The case visibly enters processing.",
                      "The demo is marked credited only inside the synthetic workflow. No real payment claim is made.",
                    ][workflowStep]
                  }
                </p>
                <div className="workflow-state-strip">
                  {["BLOCKED", "ACTION REQUIRED", "RECHECK", "PROCESSING", "CREDITED"].map(
                    (state, index) => (
                      <span
                        className={index <= workflowStep ? "is-active" : ""}
                        key={state}
                        aria-current={index === workflowStep ? "step" : undefined}
                      >
                        {state}
                      </span>
                    ),
                  )}
                </div>
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => setWorkflowStep((value) => (value + 1) % 5)}
                >
                  Advance explanation <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="case-timeline-story section">
          <div className="container">
            <SectionHeading
              eyebrow="A case, not a chat"
              title="The timeline proves the system is tracking a process"
              description="Each message, rule, task, adapter call and transition becomes a concise audit event — never hidden chain-of-thought."
            />
            <ol className="launch-timeline">
              {timeline.map(([time, title, detail]) => (
                <li key={`${time}-${title}`}>
                  <time>{time}</time>
                  <span className="launch-timeline__dot" />
                  <div>
                    <strong>{title}</strong>
                    <p>{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="actors-section section section--dark">
          <div className="container">
            <SectionHeading
              eyebrow="Who does what?"
              title="The citizen should not need to understand the backend to know who acts next"
              description="Actor routing turns a generic failure into a practical handoff."
            />
            <div className="actor-grid">
              {actors.map((actor, index) => {
                const Icon = actor.icon;
                return (
                  <Reveal
                    className={`actor-card actor-card--${actor.color}`}
                    key={actor.name}
                    delay={index * 55}
                  >
                    <Icon size={24} />
                    <h3>{actor.name}</h3>
                    <p>{actor.action}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="evidence-story section">
          <div className="container evidence-story__grid">
            <div>
              <SectionHeading
                eyebrow="Evidence"
                title="Turn a synthetic document into useful, structured context"
                description="The model can read. Deterministic validation decides whether the fields are useful to a known task."
              />
              <div className="evidence-pipeline">
                {["Upload", "Safety scan", "Extract", "Structure", "Compare", "Explain"].map(
                  (step, index) => (
                    <div key={step}>
                      <span>{index + 1}</span>
                      <strong>{step}</strong>
                      {index < 5 && <ArrowRight size={15} />}
                    </div>
                  ),
                )}
              </div>
              <p className="boundary-note">
                <ShieldCheck size={17} /> The model never determines legal validity. All demo
                documents are visibly synthetic.
              </p>
            </div>
            <Reveal className="synthetic-document">
              <div className="synthetic-document__watermark">SYNTHETIC DEMO DOCUMENT</div>
              <header>
                <FileCheck2 size={21} />
                <span>
                  <small>EVIDENCE</small>
                  <strong>Bank DBT confirmation</strong>
                </span>
              </header>
              <dl>
                <div>
                  <dt>Document type</dt>
                  <dd>Mock bank acknowledgement</dd>
                </div>
                <div>
                  <dt>Mapper request</dt>
                  <dd>Detected</dd>
                </div>
                <div>
                  <dt>Reference</dt>
                  <dd>SYNTH-EVID-BANK-ACK</dd>
                </div>
                <div>
                  <dt>Relevant task</dt>
                  <dd>PMK-F003</dd>
                </div>
              </dl>
              <footer>
                <LabelChip tone="synthetic">SYNTHETIC</LabelChip>
                <span>Potentially relevant · not validated</span>
              </footer>
            </Reveal>
          </div>
        </section>

        <section className="grievance-story section section--tint">
          <div className="container grievance-story__grid">
            <Reveal className="packet-illustration">
              <div className="packet-illustration__watermark">DEMO / SYNTHETIC — NOT SUBMITTED</div>
              <span className="eyebrow">DRAFT QUERY PACKET</span>
              <h3>PM-KISAN-like payment delay</h3>
              <dl>
                <div>
                  <dt>Case</dt>
                  <dd>KS-93</dd>
                </div>
                <div>
                  <dt>Timeline</dt>
                  <dd>8 events</dd>
                </div>
                <div>
                  <dt>Evidence</dt>
                  <dd>2 items</dd>
                </div>
              </dl>
              <hr />
              <strong>Actions already taken</strong>
              <p>
                eKYC task self-reported · Bank mapping task self-reported · Synthetic recheck
                complete
              </p>
              <strong>Requested action</strong>
              <p>Please verify the unresolved payment state and advise the next official step.</p>
            </Reveal>
            <div>
              <SectionHeading
                eyebrow="When recovery remains unresolved"
                title="Escalate with facts, not another blank form"
                description="A draft packet assembles what happened, what was already tried, what evidence exists and what remains blocked."
              />
              <ul className="feature-list feature-list--light">
                <CheckItem>Case reference and citizen statement</CheckItem>
                <CheckItem>Timestamped status and task history</CheckItem>
                <CheckItem>Synthetic evidence list</CheckItem>
                <CheckItem>Unresolved blocker and requested action</CheckItem>
                <CheckItem>View, copy and download</CheckItem>
              </ul>
              <p className="boundary-note">
                <LockKeyhole size={17} /> Draft only. No PM-KISAN query or CPGRAMS grievance is
                submitted.
              </p>
            </div>
          </div>
        </section>

        <section className="transparency-section section" id="trust">
          <div className="container">
            <SectionHeading
              eyebrow="Radical transparency"
              title="Honesty is a product feature"
              description="A visitor should never need to guess whether a record, integration or outcome is real."
              align="center"
            />
            <div className="reality-grid">
              <Reveal className="reality-card reality-card--real">
                <header>
                  <Check size={20} />
                  <h3>Real</h3>
                </header>
                <ul>
                  {[
                    "Frontend and backend",
                    "Workflow and rules engine",
                    "Case and task management",
                    "PostgreSQL schema",
                    "OpenAI adapter",
                    "SMS abstraction",
                    "Tests and deployment",
                  ].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
              <Reveal className="reality-card reality-card--synthetic" delay={60}>
                <header>
                  <Database size={20} />
                  <h3>Synthetic</h3>
                </header>
                <ul>
                  {[
                    "Beneficiaries and identities",
                    "PM-KISAN-like records",
                    "Payment records",
                    "Farmer cases",
                    "Evidence documents",
                    "Installment outcomes",
                  ].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
              <Reveal className="reality-card reality-card--mocked" delay={120}>
                <header>
                  <ServerCog size={20} />
                  <h3>Mocked</h3>
                </header>
                <ul>
                  {[
                    "PM-KISAN status",
                    "eKYC state",
                    "Bank / NPCI mapper",
                    "PFMS payment flow",
                    "Land verification",
                    "Grievance drafting transport",
                  ].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
              <Reveal className="reality-card reality-card--future" delay={180}>
                <header>
                  <Network size={20} />
                  <h3>Future / authorized</h3>
                </header>
                <ul>
                  {[
                    "Official department APIs",
                    "Regulated identity systems",
                    "Bank / NPCI / PFMS access",
                    "State land systems",
                    "Official grievance submission",
                    "Production telecom route",
                  ].map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="production-architecture section section--dark" id="architecture">
          <div className="container">
            <SectionHeading
              eyebrow="Production path"
              title="A real deployment is an authorization program, not a config switch"
              description="The current prototype proves the recovery architecture. Any real integration would require written authorization, consent, regulated onboarding and human oversight."
            />
            <div className="production-map">
              {[
                [Smartphone, "Citizen channels", "SMS · mobile · assisted"],
                [ShieldCheck, "Identity + consent", "Purpose-bound authorization"],
                [Workflow, "Kisan Sahayak", "Case + rules + workflow"],
                [Network, "Authorized adapters", "Audited integration boundary"],
                [Database, "Official systems", "PM-KISAN · bank · State"],
              ].map(([Icon, title, subtitle], index) => {
                const Component = Icon as typeof Smartphone;
                return (
                  <div className="production-map__wrap" key={String(title)}>
                    <div className="production-map__node">
                      <Component size={22} />
                      <strong>{String(title)}</strong>
                      <small>{String(subtitle)}</small>
                    </div>
                    {index < 4 && <ArrowRight size={19} aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
            <div className="production-controls">
              {["Audit", "Security", "Human escalation", "Notifications", "Observability"].map(
                (item) => (
                  <span key={item}>{item}</span>
                ),
              )}
            </div>
            <p className="production-warning">
              CURRENT PROTOTYPE uses only synthetic data and mock adapters. FUTURE PRODUCTION
              requires department-approved interfaces, explicit consent, security review and
              operating governance.
            </p>
          </div>
        </section>

        <section className="channel-access section">
          <div className="container channel-access__grid">
            <div>
              <SectionHeading
                eyebrow="Why SMS?"
                title="A simple communication surface can reduce digital friction"
                description="Not every recovery journey should begin with downloading an app, navigating a complex portal, remembering credentials or interpreting backend vocabulary."
              />
              <p>
                SMS provides a familiar, low-complexity surface for short prompts, checklists,
                reminders and tracking. The richer dashboard remains available for assisted users
                and operators.
              </p>
              <p className="research-caveat">
                This is a channel design rationale, not an unsupported claim that SMS alone solves
                access for every citizen.
              </p>
            </div>
            <div className="accessibility-stack">
              <article>
                <Smartphone size={22} />
                <span>
                  <strong>Mobile first</strong>
                  <small>Designed from 360 px upward</small>
                </span>
              </article>
              <article>
                <Radio size={22} />
                <span>
                  <strong>Low bandwidth</strong>
                  <small>Short templates and lightweight UI</small>
                </span>
              </article>
              <article>
                <Languages size={22} />
                <span>
                  <strong>Language aware</strong>
                  <small>English + Roman Hindi demo</small>
                </span>
              </article>
              <article>
                <Accessibility size={22} />
                <span>
                  <strong>Accessible</strong>
                  <small>Keyboard, semantic HTML, focus and text equivalents</small>
                </span>
              </article>
            </div>
          </div>
        </section>

        <section className="security-story section section--tint">
          <div className="container">
            <SectionHeading
              eyebrow="Security and trust"
              title="Trust is not a disclaimer at the bottom. It is built into the architecture."
              description="The safest sensitive identifier is the one this prototype never asks for, stores or sends to a model."
              align="center"
            />
            <div className="security-grid">
              {[
                ["No real Aadhaar", "Aadhaar-like input is blocked before persistence or AI."],
                ["No real OTP", "Authentication secrets have no place in the workflow."],
                ["No bank data", "Only non-account synthetic tokens appear in fixtures."],
                [
                  "No government credentials",
                  "There are no hidden live clients or official endpoint calls.",
                ],
                ["Append-only events", "Every important workflow transition remains traceable."],
                ["Bounded AI", "Structured output, claim allowlists and deterministic fallback."],
                ["Draft-only escalation", "Packet filing is impossible in prototype mode."],
                ["Explicit labels", "SYNTHETIC, MOCKED and FUTURE are visible in data and UI."],
              ].map(([title, detail], index) => (
                <Reveal className="security-card" key={title} delay={(index % 4) * 45}>
                  <ShieldCheck size={19} />
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="technical-deep-dive section">
          <div className="container">
            <SectionHeading
              eyebrow="Technical deep dive"
              title="Built as a recovery engine, not a chatbot wrapper"
              description="Open a layer to see the implementation boundary."
            />
            <div className="technical-accordion">
              {[
                [
                  "API and contracts",
                  "Versioned TypeScript API, Zod runtime validation, structured errors, request IDs and idempotency keys.",
                ],
                [
                  "Deterministic rules",
                  "Canonical PMK-F001–F015 catalog, evidence confidence, source references and multi-blocker sequencing.",
                ],
                [
                  "Workflow model",
                  "Separate PM-KISAN-like, case, SMS and delivery state machines with append-only events.",
                ],
                [
                  "Persistence",
                  "PostgreSQL schema and migrations for cases, tasks, events, messages, evidence, packets and AI audit.",
                ],
                [
                  "AI orchestration",
                  "OpenAI Responses structured output, timeout, one retry, claim firewall and deterministic fallback.",
                ],
                [
                  "SMS adapter",
                  "Mock and development providers, normalized inbound messages, template rendering and production placeholder.",
                ],
                [
                  "Deployment",
                  "One Cloudflare Worker serves the SPA and API; PostgreSQL connects through Hyperdrive in the hosted architecture.",
                ],
                [
                  "Testing",
                  "Unit, integration, API and browser flows cover the canonical demo, edge cases and release boundaries.",
                ],
              ].map(([title, detail]) => (
                <details key={title}>
                  <summary>
                    {title}
                    <ChevronDown size={17} />
                  </summary>
                  <p>{detail}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="final-cta__glow" aria-hidden="true" />
          <div className="container final-cta__inner">
            <LabelChip tone="synthetic">SYNTHETIC DEMO · ONE CLICK</LabelChip>
            <h2>Do not just read about the recovery workflow.</h2>
            <p>
              Send the message. Find the blocker. Complete the tasks. Watch the synthetic case move.
            </p>
            <PrimaryLink to="/app" inverse>
              Try Kisan Sahayak
            </PrimaryLink>
            <small>No setup · no credentials · no real personal data</small>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="container public-footer__grid">
          <div>
            <Brand inverse />
            <p>Turn a synthetic PM-KISAN payment problem into a guided recovery plan.</p>
          </div>
          <nav aria-label="Footer">
            <Link to="/app">Try the prototype</Link>
            <a href="/#architecture">Architecture</a>
            <a href="/#trust">Reality boundary</a>
            <Link to="/about-safety">Privacy / data note</Link>
            <a href="https://github.com/ukexe/kisan" target="_blank" rel="noreferrer">
              Source code
            </a>
          </nav>
          <div className="public-footer__disclosure">
            <strong>Independent hackathon prototype</strong>
            <span>Synthetic data only</span>
            <span>No government affiliation or endorsement</span>
            <span>Built with OpenAI-assisted engineering</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
