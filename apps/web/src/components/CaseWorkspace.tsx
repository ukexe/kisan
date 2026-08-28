import {
  Building2,
  Check,
  ChevronDown,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Landmark,
  RefreshCcw,
  Route,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { useDemo } from "../context/DemoContext";
import { adapterByFailure, recoveryActor } from "../lib/recoveryPresentation";
import { ActionButton, EmptyState, LabelChip } from "./Shared";

export function CaseWorkspace({ embedded = false }: { embedded?: boolean }) {
  const { activeCase, markTaskDone, applyMockTask, advancePayment, generatePacket, loading } =
    useDemo();
  const [copied, setCopied] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>();

  if (!activeCase) {
    return (
      <EmptyState
        title="Start with a message"
        description="Tell Kisan Sahayak what happened to open your synthetic recovery plan."
        headingLevel={embedded ? 2 : 1}
      />
    );
  }

  const readyToAdvance =
    activeCase.activeFailureIds.length === 0 &&
    activeCase.currentPmkState === "PMK_LIFECYCLE_PREREQUISITES_VERIFIED";
  const credited = activeCase.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED";
  const allActionsComplete =
    activeCase.tasks.length > 0 && activeCase.tasks.every((task) => task.status === "CLOSED");
  const defaultExpandedTaskId =
    activeCase.tasks.find((task) => task.status !== "CLOSED")?.taskId ??
    activeCase.tasks[0]?.taskId;
  const packetReady =
    activeCase.activeFailureIds.some((failureId) =>
      ["PMK-F008", "PMK-F009", "PMK-F011", "PMK-F012", "PMK-F014", "PMK-F015"].includes(failureId),
    ) ||
    (activeCase.activeFailureIds.length > 0 &&
      activeCase.tasks.length > 0 &&
      activeCase.tasks.every((task) => !["OPEN", "IN_PROGRESS"].includes(task.status)));

  const packetText = activeCase.packet
    ? [
        activeCase.packet.packetLabel,
        activeCase.packet.issueSummary,
        `Unresolved:\n${activeCase.packet.unresolvedBlockers.map((item) => `- ${item}`).join("\n")}`,
        `Requested action: ${activeCase.packet.requestedAction}`,
        activeCase.packet.disclaimer,
      ].join("\n\n")
    : "";

  const copyPacket = async () => {
    await navigator.clipboard.writeText(packetText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const downloadPacket = () => {
    if (!activeCase.packet) {
      return;
    }
    const blob = new Blob([JSON.stringify(activeCase.packet, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "kisan-sahayak-synthetic-draft.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <article className={`case-workspace ${embedded ? "case-workspace--embedded" : ""}`}>
      <header className="case-hero case-hero--consumer">
        <div>
          <LabelChip tone="synthetic">YOUR SYNTHETIC RECOVERY CASE</LabelChip>
          {embedded ? <h2>Your recovery plan</h2> : <h1>Your payment issue</h1>}
          <p>
            {credited
              ? "The demonstration reached a synthetic credited state. No real payment or government record changed."
              : activeCase.activeFailureIds.length > 0
                ? `Something needs your attention. We found ${activeCase.activeFailureIds.length} ${activeCase.activeFailureIds.length === 1 ? "thing" : "things"} that may be holding this synthetic payment.`
                : "The visible prerequisites are clear in this synthetic case. This is not a payment guarantee."}
          </p>
        </div>
        <LabelChip
          tone={credited ? "success" : activeCase.activeFailureIds.length ? "warning" : "success"}
        >
          {credited
            ? "SYNTHETIC OUTCOME"
            : activeCase.activeFailureIds.length
              ? "ACTION NEEDED"
              : "RECHECK COMPLETE"}
        </LabelChip>
      </header>

      {activeCase.aiExplanation && (
        <section className="citizen-explanation" aria-labelledby="plain-explanation-title">
          <div>
            <Sparkles size={20} />
            <span>
              <small>Plain-language explanation</small>
              <strong id="plain-explanation-title">{activeCase.aiExplanation.headline}</strong>
            </span>
          </div>
          <p>{activeCase.aiExplanation.summary}</p>
          <small>
            {activeCase.aiExplanation.source === "OPENAI_STRUCTURED"
              ? "Validated AI explanation. Rules already decided the workflow."
              : "Deterministic fallback explanation. The workflow is still rule-owned."}
          </small>
        </section>
      )}

      <section className="workspace-section recovery-plan-section" aria-labelledby="tasks-title">
        <header className="card-header">
          <div>
            <span className="eyebrow">
              {credited || allActionsComplete ? "Recovery actions" : "Your next steps"}
            </span>
            <h2 id="tasks-title">
              {credited || allActionsComplete
                ? "Recovery actions completed"
                : activeCase.tasks.length > 0
                  ? `${activeCase.tasks.length} clear ${activeCase.tasks.length === 1 ? "action" : "actions"}`
                  : "No citizen action is open"}
            </h2>
          </div>
          <LabelChip tone={credited || allActionsComplete ? "success" : "neutral"}>
            {credited || allActionsComplete ? "ALL STEPS RECHECKED" : "ONE STEP AT A TIME"}
          </LabelChip>
        </header>

        <div className="task-list task-list--consumer">
          {activeCase.tasks.map((task, index) => {
            const output = activeCase.diagnosis.find(
              (candidate) => candidate.failureId === task.failureId,
            );
            const adapterId = adapterByFailure[task.failureId];
            const actor = recoveryActor(task.actorId);
            const selfReported = task.status === "MARKED_DONE_BY_USER";
            const complete = task.status === "CLOSED";
            const expanded =
              expandedTaskId === undefined
                ? task.taskId === defaultExpandedTaskId
                : expandedTaskId === task.taskId;
            const detailsId = `recovery-task-${task.taskId}`;
            return (
              <article
                className={`task-card recovery-action-card ${complete ? "is-complete" : selfReported ? "is-waiting" : ""}`}
                key={task.taskId}
              >
                <header className="recovery-card__header">
                  <span className="recovery-card__number">
                    {complete ? <Check size={17} /> : index + 1}
                  </span>
                  <div>
                    <small>
                      {complete
                        ? "COMPLETED"
                        : selfReported
                          ? "WAITING FOR RECHECK"
                          : "ACTION NEEDED"}
                    </small>
                    <h3>{task.title}</h3>
                  </div>
                  <div className="recovery-card__header-actions">
                    <LabelChip tone={complete ? "success" : selfReported ? "warning" : "danger"}>
                      {complete ? "COMPLETED" : selfReported ? "SELF-REPORTED" : "ACTION NEEDED"}
                    </LabelChip>
                    <button
                      className="recovery-card__toggle"
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={detailsId}
                      onClick={() =>
                        setExpandedTaskId((current) => {
                          const openNow =
                            current === undefined
                              ? task.taskId === defaultExpandedTaskId
                              : current === task.taskId;
                          return openNow ? null : task.taskId;
                        })
                      }
                    >
                      {expanded ? "Hide action guide" : "Show action guide"}
                      <ChevronDown size={16} aria-hidden="true" />
                    </button>
                  </div>
                </header>

                <p className="recovery-card__why">{task.why}</p>

                {expanded && (
                  <div className="recovery-card__expanded" id={detailsId}>
                    <div className="recovery-details">
                      <Detail label="Responsible" icon={actorIcon(task.actorId)}>
                        <span className="recovery-actor">
                          <LabelChip tone="neutral">{actor.badge}</LabelChip>
                          {output?.actorLabel ?? actor.label}
                        </span>
                      </Detail>
                      <Detail label="Where to go" icon={<Route size={17} />}>
                        {actor.where}
                      </Detail>
                      <Detail label="What to ask" wide>
                        “{task.whatToAsk}”
                      </Detail>
                    </div>
                    <div className="recovery-safety-inline">
                      <ShieldCheck size={17} aria-hidden="true" />
                      <span>
                        <strong>Never share</strong> OTP, PIN, password, card details, or a full
                        Aadhaar number.
                      </span>
                    </div>
                    <details className="recovery-more">
                      <summary>What to bring, what not to share, and what happens after</summary>
                      <div className="recovery-details recovery-details--more">
                        <Detail label="What to bring" wide>
                          <ul>
                            {task.whatToCarry.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </Detail>
                        <Detail label="What not to share" tone="warning">
                          OTP, Aadhaar number, PIN, card details, bank password or account password.
                        </Detail>
                        <Detail label="What happens after">{task.expectedNext}</Detail>
                      </div>
                      <details className="recovery-technical">
                        <summary>How this action was chosen</summary>
                        <p>
                          A deterministic synthetic rule created this action from the visible case
                          facts. Generated prose never decides whether it remains open.
                        </p>
                      </details>
                    </details>

                    <footer className="recovery-card__footer">
                      {task.status === "OPEN" && (
                        <ActionButton
                          onClick={() => void markTaskDone(task.taskId)}
                          disabled={loading}
                        >
                          <ClipboardCheck size={16} /> I did this
                        </ActionButton>
                      )}
                      {selfReported && adapterId && (
                        <ActionButton
                          onClick={() => void applyMockTask(task.taskId, adapterId)}
                          disabled={loading}
                        >
                          <RefreshCcw size={16} /> Check again
                        </ActionButton>
                      )}
                      {complete && (
                        <span className="task-complete">
                          <Check size={15} /> Synthetic recheck completed
                        </span>
                      )}
                      <small>
                        {selfReported
                          ? "Marked from your confirmation only. No bank or government status changed."
                          : "Your confirmation and the separate synthetic recheck are never treated as the same event."}
                      </small>
                    </footer>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="what-next" aria-labelledby="what-next-title">
        <header>
          <span className="eyebrow">What happens next</span>
          <h2 id="what-next-title">Complete, confirm, then recheck</h2>
        </header>
        <ol>
          <li>
            <span>1</span>
            <div>
              <strong>Do the offline action</strong>
              <p>Use the named official or bank channel outside Kisan Sahayak.</p>
            </div>
          </li>
          <li>
            <span>2</span>
            <div>
              <strong>Tell us you did it</strong>
              <p>We record only your self-report. We do not claim external confirmation.</p>
            </div>
          </li>
          <li>
            <span>3</span>
            <div>
              <strong>Run the synthetic recheck</strong>
              <p>The deterministic fixture is checked again and the next step becomes clear.</p>
            </div>
          </li>
        </ol>

        {readyToAdvance && (
          <div className="advance-payment">
            <div>
              <WalletCards size={24} />
              <span>
                <strong>The visible demo prerequisites are clear</strong>
                <small>
                  Continue the synthetic payment example. This is not a payment promise.
                </small>
              </span>
            </div>
            <ActionButton onClick={() => void advancePayment()} disabled={loading}>
              Show the synthetic payment outcome
            </ActionButton>
          </div>
        )}
      </section>

      <section className="escalation-panel" id="packet-panel" aria-labelledby="escalation-title">
        <header className="card-header">
          <div>
            <span className="eyebrow">If the issue remains</span>
            <h2 id="escalation-title">Prepare a factual draft</h2>
          </div>
          <FileText size={22} aria-hidden="true" />
        </header>

        {!activeCase.packet ? (
          packetReady ? (
            <>
              <p>
                This synthetic case is ready for a draft query. Review it before using any official
                channel. Kisan Sahayak will not submit it.
              </p>
              <ActionButton onClick={() => void generatePacket()} disabled={loading}>
                Prepare draft
              </ActionButton>
            </>
          ) : (
            <div className="packet-not-ready">
              <strong>Escalation is not ready yet</strong>
              <p>Finish the current action and recheck first. A draft appears only if needed.</p>
            </div>
          )
        ) : (
          <div className="packet-preview packet-preview--consumer">
            <LabelChip tone="synthetic">SYNTHETIC DRAFT · NOT FILED</LabelChip>
            <h3>Payment issue query</h3>
            <p>{activeCase.packet.issueSummary}</p>
            <strong>Requested action</strong>
            <p>{activeCase.packet.requestedAction}</p>
            <footer>
              <ActionButton variant="secondary" onClick={() => void copyPacket()}>
                <Copy size={15} /> {copied ? "Copied" : "Copy draft"}
              </ActionButton>
              <ActionButton variant="secondary" onClick={downloadPacket}>
                <Download size={15} /> Download
              </ActionButton>
            </footer>
          </div>
        )}
      </section>

      <aside className="consumer-boundary-note" aria-label="Recovery prototype boundary">
        <ShieldCheck size={20} />
        <p>
          <strong>Independent hackathon prototype.</strong> Real PM-KISAN, bank, PFMS, NPCI, Aadhaar
          and land records are never checked or changed.
        </p>
      </aside>
    </article>
  );
}

function Detail({
  label,
  icon,
  children,
  wide = false,
  tone,
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
  wide?: boolean;
  tone?: "warning";
}) {
  return (
    <div className={`${wide ? "is-wide" : ""} ${tone ? `is-${tone}` : ""}`}>
      <strong>
        {icon}
        {label}
      </strong>
      <div>{children}</div>
    </div>
  );
}

function actorIcon(actorId: string) {
  if (actorId.includes("BANK") || actorId.includes("PFMS")) {
    return <Landmark size={17} />;
  }
  if (actorId.includes("STATE") || actorId.includes("REVENUE")) {
    return <Building2 size={17} />;
  }
  return <Route size={17} />;
}
