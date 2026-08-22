import type { CaseTask } from "@ks/domain";
import {
  Check,
  CheckCheck,
  CircleDot,
  Languages,
  ListChecks,
  MessageSquareText,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ActionButton, LabelChip } from "../components/Shared";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

const adapterByFailure: Partial<Record<CaseTask["failureId"], string>> = {
  "PMK-F001": "mockEkyc",
  "PMK-F002": "mockLandRecord",
  "PMK-F003": "mockBankMapper",
  "PMK-F004": "mockBankMapper",
  "PMK-F005": "mockBankMapper",
  "PMK-F006": "mockBankMapper",
  "PMK-F007": "mockPmkisanStatus",
  "PMK-F010": "mockPfmsPayment",
  "PMK-F012": "mockGrievancePacket",
  "PMK-F013": "mockPmkisanStatus",
};

export function AppHome() {
  const { activeCase, session, interpretation, markTaskDone, applyMockTask, loading } = useDemo();
  const [recentlyMarked, setRecentlyMarked] = useState<string>();
  const recoveryRef = useRef<HTMLDivElement>(null);
  const announcedMessage = useRef<string | undefined>(undefined);
  const diagnosed = Boolean(activeCase?.diagnosis.length);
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
      announcedMessage.current === interpretation.receivedAt ||
      !window.matchMedia("(max-width: 900px)").matches
    ) {
      return;
    }
    announcedMessage.current = interpretation.receivedAt;
    const frame = window.requestAnimationFrame(() => {
      recoveryRef.current?.focus({ preventScroll: true });
      recoveryRef.current?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [interpretation]);

  const markDone = async (taskId: string) => {
    await markTaskDone(taskId);
    setRecentlyMarked(taskId);
  };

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
            <Languages size={18} /> English · हिन्दी · Hinglish
          </li>
          <li>
            <ShieldCheck size={18} /> Never share Aadhaar, OTP, PIN or passwords
          </li>
        </ul>
      </header>

      <div className="consumer-stage">
        <SmsSimulator className="sms-simulator--primary" />

        <section
          ref={recoveryRef}
          className="recovery-experience"
          tabIndex={-1}
          aria-label="Message interpretation and recovery plan"
        >
          <InterpretationPanel
            interpretation={interpretation}
            checked={journeyStarted}
            planReady={diagnosed || prerequisitesClear}
            replyReady={replyPrepared}
            loading={loading}
          />

          <section className="recovery-reveal" aria-labelledby="recovery-reveal-title">
            <header className="card-header">
              <div>
                <span className="eyebrow">Your recovery plan</span>
                <h2 id="recovery-reveal-title">
                  {prerequisitesClear
                    ? "The visible steps are clear"
                    : diagnosed
                      ? `We found ${activeCase?.diagnosis.length} ${activeCase?.diagnosis.length === 1 ? "thing that needs" : "things that need"} action`
                      : "Start with one message"}
                </h2>
              </div>
              <LabelChip tone={diagnosed ? "warning" : prerequisitesClear ? "success" : "neutral"}>
                {diagnosed ? "ACTION NEEDED" : prerequisitesClear ? "READY TO CONTINUE" : "WAITING"}
              </LabelChip>
            </header>

            {!journeyStarted ? (
              <div className="recovery-empty">
                <MessageSquareText size={30} aria-hidden="true" />
                <h3>Try “PM Kisan ka paisa nahi aaya”</h3>
                <p>
                  Kisan Sahayak will understand the issue, check the canonical synthetic case, and
                  turn the result into a practical recovery plan.
                </p>
              </div>
            ) : prerequisitesClear ? (
              <div className="recovery-success">
                <Check size={30} aria-hidden="true" />
                <h3>Your self-reported steps passed the synthetic recheck</h3>
                <p>
                  No bank or government record was checked. The visible blockers are clear only in
                  this synthetic case, so this is not a payment promise.
                </p>
                <Link className="button button--primary button--full" to="/recovery">
                  See what happens next
                </Link>
              </div>
            ) : (
              <>
                <p className="recovery-lead">
                  You do not need to decode the PM-KISAN workflow. Work through these steps one at a
                  time.
                </p>
                <div className="recovery-card-list">
                  {activeCase?.diagnosis.map((output, index) => {
                    const task = activeCase.tasks.find(
                      (candidate) => candidate.failureId === output.failureId,
                    );
                    const adapterId = task ? adapterByFailure[task.failureId] : undefined;
                    const selfReported = task?.status === "MARKED_DONE_BY_USER";
                    return (
                      <article
                        className={index === 0 ? "recovery-card is-current" : "recovery-card"}
                        key={output.failureId}
                      >
                        <header>
                          <span className="recovery-card__number">{index + 1}</span>
                          <div>
                            <small>{index === 0 ? "START HERE" : "NEXT STEP"}</small>
                            <h3>{task?.title ?? output.blockerLabel}</h3>
                          </div>
                          {selfReported ? <Check size={20} /> : <CircleDot size={20} />}
                        </header>
                        <p>{output.whyItMatters}</p>
                        <dl>
                          <div>
                            <dt>Who can help</dt>
                            <dd>{output.actorLabel}</dd>
                          </div>
                          <div>
                            <dt>Where to go</dt>
                            <dd>{whereToGo(output.actorId)}</dd>
                          </div>
                          <div>
                            <dt>What to ask</dt>
                            <dd>“{output.whatToAsk}”</dd>
                          </div>
                        </dl>
                        <details className="recovery-more">
                          <summary>Bring, safety, and what happens after</summary>
                          <dl>
                            <div>
                              <dt>What to bring</dt>
                              <dd>{output.whatToCarry.join(" · ")}</dd>
                            </div>
                            <div>
                              <dt>Do not share</dt>
                              <dd>OTP, Aadhaar number, PIN, card or bank password</dd>
                            </div>
                            <div>
                              <dt>What happens after</dt>
                              <dd>{output.whatHappensNext}</dd>
                            </div>
                          </dl>
                        </details>
                        <footer className="recovery-card__actions">
                          {task?.status === "OPEN" && (
                            <ActionButton
                              onClick={() => void markDone(task.taskId)}
                              disabled={loading}
                            >
                              <Check size={16} /> I did this
                            </ActionButton>
                          )}
                          {task && selfReported && adapterId && (
                            <ActionButton
                              onClick={() => void applyMockTask(task.taskId, adapterId)}
                              disabled={loading}
                            >
                              <RefreshCcw size={16} /> Recheck synthetic case
                            </ActionButton>
                          )}
                          {(selfReported || recentlyMarked === task?.taskId) && (
                            <p role="status">
                              Marked from your confirmation only. No official status changed.
                            </p>
                          )}
                        </footer>
                      </article>
                    );
                  })}
                </div>
                <Link className="button button--secondary button--full" to="/recovery">
                  Open the full recovery plan
                </Link>
              </>
            )}
          </section>
        </section>
      </div>

      <section className="demo-boundary-strip" aria-label="Demo transparency">
        <div>
          <Check size={18} />
          <span>
            <strong>Real</strong> application, interpretation layer, rules and workflow
          </span>
        </div>
        <div>
          <Sparkles size={18} />
          <span>
            <strong>Bounded</strong> AI when configured, deterministic language fallback otherwise
          </span>
        </div>
        <div>
          <ShieldCheck size={18} />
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
  const sourceLabel =
    interpretation?.source === "OPENAI_STRUCTURED"
      ? "Validated AI interpretation"
      : interpretation
        ? "Deterministic language fallback"
        : "Waiting for your message";
  return (
    <section className="interpretation-panel" aria-labelledby="interpretation-title">
      <header>
        <span>
          <Sparkles size={18} />
          <strong id="interpretation-title">Kisan Sahayak understands</strong>
        </span>
        <LabelChip tone={interpretation?.source === "OPENAI_STRUCTURED" ? "future" : "neutral"}>
          {sourceLabel}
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
            : "Your safe interpretation will appear here."}
        </p>
      )}

      <ol className="experience-trace">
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
          label="Recovery plan ready"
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
      <span>{complete ? <Check size={14} /> : icon}</span>
      {label}
    </li>
  );
}

function whereToGo(actorId: string): string {
  if (actorId.includes("BANK") || actorId.includes("PFMS")) {
    return "Your bank branch or its official customer-service channel.";
  }
  if (actorId.includes("CSC") || actorId.includes("EKYC")) {
    return "A CSC or an official PM-KISAN eKYC channel outside this demo.";
  }
  if (actorId.includes("STATE") || actorId.includes("REVENUE")) {
    return "The relevant State or local agriculture/revenue office; the exact route varies.";
  }
  return "The official support channel named for this action.";
}
