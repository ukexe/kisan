import {
  Check,
  CheckCheck,
  Languages,
  ListChecks,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { CaseWorkspace } from "../components/CaseWorkspace";
import { LabelChip } from "../components/Shared";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function AppHome() {
  const { activeCase, session, interpretation, loading } = useDemo();
  const recoveryRef = useRef<HTMLElement>(null);
  const announcedMessage = useRef<string | undefined>(undefined);
  const journeyStarted = Boolean(activeCase?.tasks.length || activeCase?.diagnosis.length);
  const prerequisitesClear =
    journeyStarted && activeCase?.activeFailureIds.length === 0 && !activeCase.packet;
  const latestOutbound = [...(session?.messages ?? [])]
    .reverse()
    .find((message) => message.direction === "OUTBOUND");
  const replyPrepared = Boolean(
    interpretation &&
      latestOutbound &&
      new Date(latestOutbound.createdAt).getTime() >= new Date(interpretation.receivedAt).getTime(),
  );

  useEffect(() => {
    if (
      !interpretation ||
      !journeyStarted ||
      announcedMessage.current === interpretation.receivedAt ||
      window.matchMedia("(min-width: 64rem)").matches
    ) {
      return;
    }
    announcedMessage.current = interpretation.receivedAt;
    const frame = window.requestAnimationFrame(() => {
      const heading = recoveryRef.current?.querySelector<HTMLElement>("[data-recovery-heading]");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [interpretation, journeyStarted]);

  const interpretationAndRecovery = (
    <section
      ref={recoveryRef}
      className="recovery-conversation-output"
      aria-label="Message interpretation and recovery output"
    >
      <InterpretationPanel
        interpretation={interpretation}
        checked={journeyStarted}
        planReady={journeyStarted || prerequisitesClear}
        replyReady={replyPrepared}
        loading={loading}
      />
      {journeyStarted && activeCase ? (
        <CaseWorkspace variant="conversation-preview" caseDetail={activeCase} />
      ) : (
        <section className="recovery-reveal" aria-labelledby="recovery-reveal-title">
          <header className="card-header">
            <div>
              <span className="eyebrow">Your recovery output</span>
              <h2 id="recovery-reveal-title">Start with one payment message</h2>
            </div>
            <LabelChip tone="neutral">WAITING</LabelChip>
          </header>
          <div className="recovery-empty">
            <MessageSquareText size={30} aria-hidden="true" />
            <h3>Try “PM Kisan ka paisa nahi aaya”</h3>
            <p>
              Kisan Sahayak will interpret the message, check the canonical synthetic case, and show
              the recovery output here. Rules—not generated prose—decide every task.
            </p>
          </div>
        </section>
      )}
    </section>
  );

  return (
    <div className="app-home app-home--consumer">
      <header className="consumer-hero">
        <div>
          <LabelChip tone="synthetic">SYNTHETIC DEMO</LabelChip>
          <h1>How can we help?</h1>
          <p>Tell us what happened in your own words.</p>
        </div>
        <ul className="consumer-hero__promise" aria-label="Service promises">
          <li>
            <Languages size={18} aria-hidden="true" /> English · हिन्दी · Hinglish
          </li>
          <li>
            <ShieldCheck size={18} aria-hidden="true" /> Never share Aadhaar, OTP, PIN or passwords
          </li>
        </ul>
      </header>

      <aside className="recovery-conversation-guidance" aria-label="SMS recovery command meaning">
        <strong>Keep the steps separate:</strong> DONE chooses an action, YES confirms only what you
        report, and CHECK runs a separate synthetic recheck. None confirms a government or bank
        change.
      </aside>

      <div
        className={`recovery-conversation-layout ${
          journeyStarted ? "recovery-conversation-layout--diagnosed" : ""
        }`}
      >
        {journeyStarted ? (
          <>
            {interpretationAndRecovery}
            <SmsSimulator className="sms-simulator--primary" />
          </>
        ) : (
          <>
            <SmsSimulator className="sms-simulator--primary" />
            {interpretationAndRecovery}
          </>
        )}
      </div>

      <section className="demo-boundary-strip" aria-label="Demo transparency">
        <div>
          <Check size={18} aria-hidden="true" />
          <span>
            <strong>Real</strong> application, interpretation layer, rules and workflow
          </span>
        </div>
        <div>
          <Sparkles size={18} aria-hidden="true" />
          <span>
            <strong>Bounded</strong> interpretation when configured, deterministic language fallback
            otherwise
          </span>
        </div>
        <div>
          <ShieldCheck size={18} aria-hidden="true" />
          <span>
            <strong>Synthetic</strong> beneficiary, bank, government and payment state
          </span>
        </div>
      </section>
    </div>
  );
}

function InterpretationPanel({
  interpretation,
  checked,
  planReady,
  replyReady,
  loading,
}: {
  interpretation?: {
    originalText: string;
    intentLabel: string;
    languageLabel: string;
    source: string;
  };
  checked: boolean;
  planReady: boolean;
  replyReady: boolean;
  loading: boolean;
}) {
  return (
    <section className="interpretation-panel" aria-labelledby="interpretation-title">
      <header>
        <span>
          <Sparkles size={18} aria-hidden="true" />
          <strong id="interpretation-title">Message interpretation</strong>
        </span>
        <LabelChip tone={interpretation ? "future" : "neutral"}>
          {interpretation ? "INTERPRETATION READY" : "WAITING FOR MESSAGE"}
        </LabelChip>
      </header>

      {interpretation ? (
        <div className="interpretation-result">
          <div>
            <small>You said</small>
            <blockquote>“{interpretation.originalText}”</blockquote>
          </div>
          <div>
            <small>Understood as</small>
            <strong>{interpretation.intentLabel}</strong>
            <span>{interpretation.languageLabel}</span>
          </div>
        </div>
      ) : (
        <p className="interpretation-empty">
          {loading
            ? "Sending your message to Kisan Sahayak…"
            : "The interpreted need and rule-owned recovery result will appear here."}
        </p>
      )}

      <p className="interpretation-authority">
        Interpretation identifies the need. Deterministic rules own blockers, tasks, and outcomes.
      </p>

      <ol className="experience-trace" aria-label="Message-to-recovery trace">
        <TraceStep
          icon={<MessageSquareText size={16} />}
          label="Message received"
          complete={Boolean(interpretation)}
          active={loading && !interpretation}
        />
        <TraceStep
          icon={<Sparkles size={16} />}
          label="Language understood"
          complete={Boolean(interpretation)}
        />
        <TraceStep icon={<Search size={16} />} label="Synthetic case checked" complete={checked} />
        <TraceStep
          icon={<ListChecks size={16} />}
          label="Recovery output ready"
          complete={planReady}
        />
        <TraceStep
          icon={<CheckCheck size={16} />}
          label="SMS reply prepared"
          complete={replyReady}
        />
      </ol>
    </section>
  );
}

function TraceStep({
  icon,
  label,
  complete,
  active = false,
}: {
  icon: ReactNode;
  label: string;
  complete: boolean;
  active?: boolean;
}) {
  return (
    <li className={complete ? "is-complete" : active ? "is-active" : ""}>
      <span className="experience-trace__icon" aria-hidden="true">
        {complete ? <Check size={14} /> : icon}
      </span>
      <span className="experience-trace__copy">
        {label}
        <small>{complete ? "Completed" : active ? "In progress" : "Waiting"}</small>
      </span>
    </li>
  );
}
