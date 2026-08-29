import type { CaseTask, PmkLifecycleState, WorkflowEvent } from "@ks/domain";
import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  FileText,
  History,
  Landmark,
  Route,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CaseDetail } from "../lib/api";
import { formatDisplayDate } from "../lib/format";
import { adapterByFailure, recoveryActor } from "../lib/recoveryPresentation";
import {
  derivePacketReadiness,
  type PacketReadinessPresentation,
  RecoveryPacket,
} from "./RecoveryPacket";
import {
  RecoveryTaskCard,
  type RecoveryTaskTone,
  recoveryTaskPriority,
  taskStatusPresentation,
} from "./RecoveryTaskCard";
import { ActionButton, LabelChip, StatusBadge } from "./Shared";

export type RecoveryPlanVariant = "full" | "embedded" | "conversation-preview";

export interface RecoveryStatusPresentation {
  label: string;
  tone: RecoveryTaskTone;
  icon: "action" | "wait" | "outcome" | "warning" | "closed";
  summary: string;
  source: "Synthetic recovery simulation";
  nextAction: string;
  technicalValue: string;
  contradiction: boolean;
}

export interface RecoveryCasePresentation {
  status: RecoveryStatusPresentation;
  currentTask?: CaseTask;
  remainingTasks: CaseTask[];
  historicalTasks: CaseTask[];
  actionableCount: number;
  selfReportedCount: number;
  waitingCount: number;
  blockedCount: number;
  completedCount: number;
  activeFailureCount: number;
  planStarted: boolean;
  readyToAdvance: boolean;
  creditedOutcome: boolean;
  packetReadiness: PacketReadinessPresentation;
  lifecycleGroup: string;
}

export function deriveCurrentTask(tasks: readonly CaseTask[]): CaseTask | undefined {
  return [...tasks]
    .filter((task) => !taskStatusPresentation(task.status).historical)
    .sort(
      (left, right) => recoveryTaskPriority(left.status) - recoveryTaskPriority(right.status),
    )[0];
}

export function deriveRecoveryCasePresentation(caseDetail: CaseDetail): RecoveryCasePresentation {
  const currentTask = deriveCurrentTask(caseDetail.tasks);
  const remainingTasks = caseDetail.tasks.filter(
    (task) =>
      task.taskId !== currentTask?.taskId && !taskStatusPresentation(task.status).historical,
  );
  const historicalTasks = caseDetail.tasks.filter(
    (task) => taskStatusPresentation(task.status).historical,
  );
  const actionableCount = caseDetail.tasks.filter((task) =>
    ["OPEN", "IN_PROGRESS"].includes(task.status),
  ).length;
  const selfReportedCount = caseDetail.tasks.filter(
    (task) => task.status === "MARKED_DONE_BY_USER",
  ).length;
  const waitingCount = caseDetail.tasks.filter(
    (task) => task.status === "WAITING_OFFICIAL_PROCESSING",
  ).length;
  const blockedCount = caseDetail.tasks.filter((task) => task.status === "BLOCKED").length;
  const completedCount = caseDetail.tasks.filter((task) => task.status === "CLOSED").length;
  const planStarted = caseDetail.tasks.length > 0 || caseDetail.diagnosis.length > 0;
  const lifecycle = recoveryLifecyclePresentation(caseDetail.currentPmkState);
  const lifecycleCredited = caseDetail.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED";
  const contradiction =
    lifecycleCredited &&
    (caseDetail.activeFailureIds.length > 0 || caseDetail.status.userVisibleCredit === "NOT_FOUND");
  const creditedOutcome =
    lifecycleCredited && caseDetail.activeFailureIds.length === 0 && !contradiction;
  const readyToAdvance =
    caseDetail.activeFailureIds.length === 0 &&
    caseDetail.currentPmkState === "PMK_LIFECYCLE_PREREQUISITES_VERIFIED";
  const packetReadiness = derivePacketReadiness(caseDetail);
  const technicalValue = `${caseDetail.currentCaseState} / ${caseDetail.currentPmkState}`;
  let status: RecoveryStatusPresentation;

  if (contradiction) {
    status = {
      label: "Status says credited, but credit is not visible",
      tone: "danger",
      icon: "warning",
      summary:
        "The lifecycle value says credited, but the case still has an active contradiction. It is not shown as a successful outcome.",
      source: "Synthetic recovery simulation",
      nextAction: packetReadiness.ready
        ? "Review or prepare the factual draft."
        : (currentTask?.title ?? "Review the active blocker before any escalation."),
      technicalValue,
      contradiction: true,
    };
  } else if (actionableCount > 0) {
    status = {
      label: `${actionableCount} ${actionableCount === 1 ? "action" : "actions"} to take`,
      tone: "warning",
      icon: "action",
      summary:
        "The deterministic recovery rules found an offline step that the citizen or named actor can take.",
      source: "Synthetic recovery simulation",
      nextAction: currentTask?.title ?? "Open the current recovery action.",
      technicalValue,
      contradiction: false,
    };
  } else if (selfReportedCount > 0) {
    status = {
      label: "Self-report saved — synthetic recheck next",
      tone: "info",
      icon: "wait",
      summary:
        "The citizen marked an offline step done. That statement is not external verification.",
      source: "Synthetic recovery simulation",
      nextAction:
        currentTask && adapterByFailure[currentTask.failureId]
          ? `Run the separate synthetic recheck for “${currentTask.title}”.`
          : "Follow the named channel while keeping the self-report separate.",
      technicalValue,
      contradiction: false,
    };
  } else if (waitingCount > 0) {
    status = {
      label: "No citizen action right now",
      tone: "info",
      icon: "wait",
      summary:
        "The named channel is processing this step. Waiting is different from completing or confirming it.",
      source: "Synthetic recovery simulation",
      nextAction: currentTask?.expectedNext ?? "Follow the named waiting and escalation condition.",
      technicalValue,
      contradiction: false,
    };
  } else if (blockedCount > 0) {
    status = {
      label: "A prerequisite blocks the next step",
      tone: "danger",
      icon: "warning",
      summary:
        "The current task cannot continue until its prerequisite or safe route is available.",
      source: "Synthetic recovery simulation",
      nextAction: currentTask?.expectedNext ?? "Use the safe route named in the blocked task.",
      technicalValue,
      contradiction: false,
    };
  } else if (caseDetail.packet) {
    status = {
      label: "Factual draft ready for review",
      tone: "info",
      icon: "wait",
      summary: "A synthetic, review-required draft exists. It has not been filed.",
      source: "Synthetic recovery simulation",
      nextAction: "Review every packet section before local copy or download.",
      technicalValue,
      contradiction: false,
    };
  } else if (caseDetail.activeFailureIds.length > 0 && caseDetail.tasks.length === 0) {
    status = {
      label: packetReadiness.ready
        ? "No recovery task available — draft route ready"
        : "No recovery task is available yet",
      tone: packetReadiness.ready ? "info" : "warning",
      icon: packetReadiness.ready ? "wait" : "warning",
      summary: packetReadiness.ready
        ? "The case has an unresolved blocker but no citizen task. The existing readiness rule permits a factual draft for review."
        : "The case has an unresolved blocker but no safe actor-owned task. It is not presented as clear.",
      source: "Synthetic recovery simulation",
      nextAction: packetReadiness.ready
        ? "Prepare and review the factual draft."
        : "Review the named help or escalation route.",
      technicalValue,
      contradiction: false,
    };
  } else if (creditedOutcome) {
    status = {
      label: "Credited in recovery simulation",
      tone: "success",
      icon: "outcome",
      summary:
        "The recovery simulation reached a synthetic credited state with no active blocker or visible-credit contradiction. No real payment moved.",
      source: "Synthetic recovery simulation",
      nextAction: "Review the outcome and keep the original account snapshot separate.",
      technicalValue,
      contradiction: false,
    };
  } else if (
    caseDetail.currentPmkState === "PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION" ||
    caseDetail.currentPmkState === "PMK_LIFECYCLE_CLOSED"
  ) {
    status = {
      label:
        caseDetail.currentPmkState === "PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION"
          ? "Confirmed exclusion in the synthetic case"
          : "Synthetic case closed",
      tone: "danger",
      icon: "closed",
      summary:
        "This case does not promise eligibility or an outside decision. Review the exact source state and available safe routes.",
      source: "Synthetic recovery simulation",
      nextAction: packetReadiness.ready
        ? "Review the factual draft."
        : "Use the documented help or grievance route if appropriate.",
      technicalValue,
      contradiction: false,
    };
  } else if (readyToAdvance) {
    status = {
      label: "Visible prerequisites are clear",
      tone: "info",
      icon: "wait",
      summary:
        "The synthetic case can continue one explicit payment stage at a time. This is not a payment guarantee.",
      source: "Synthetic recovery simulation",
      nextAction: "Choose whether to show the synthetic payment outcome.",
      technicalValue,
      contradiction: false,
    };
  } else {
    status = {
      label: lifecycle.label,
      tone: lifecycle.tone,
      icon: lifecycle.icon,
      summary: lifecycle.summary,
      source: "Synthetic recovery simulation",
      nextAction: lifecycle.nextAction,
      technicalValue,
      contradiction: false,
    };
  }

  return {
    status,
    currentTask,
    remainingTasks,
    historicalTasks,
    actionableCount,
    selfReportedCount,
    waitingCount,
    blockedCount,
    completedCount,
    activeFailureCount: caseDetail.activeFailureIds.length,
    planStarted,
    readyToAdvance,
    creditedOutcome,
    packetReadiness,
    lifecycleGroup: lifecycle.group,
  };
}

interface RecoveryPlanProps {
  caseDetail: CaseDetail;
  variant?: RecoveryPlanVariant;
  loading?: boolean;
  operationError?: string;
  onMarkTaskDone?: (taskId: string) => Promise<void> | void;
  onApplyMockTask?: (taskId: string, adapterId: string) => Promise<void> | void;
  onAdvancePayment?: () => Promise<void> | void;
  onGeneratePacket?: () => Promise<void> | void;
}

export function RecoveryPlan({
  caseDetail,
  variant = "full",
  loading = false,
  operationError,
  onMarkTaskDone,
  onApplyMockTask,
  onAdvancePayment,
  onGeneratePacket,
}: RecoveryPlanProps) {
  const presentation = useMemo(() => deriveRecoveryCasePresentation(caseDetail), [caseDetail]);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>();
  const [advancing, setAdvancing] = useState(false);
  const [advanceError, setAdvanceError] = useState("");
  const compact = variant !== "full";
  const defaultExpandedTaskId =
    presentation.currentTask?.taskId ?? presentation.historicalTasks[0]?.taskId;

  if (compact) {
    return (
      <RecoveryPreview
        caseDetail={caseDetail}
        presentation={presentation}
        variant={variant}
        loading={loading}
        operationError={operationError}
        onMarkTaskDone={onMarkTaskDone}
        onApplyMockTask={onApplyMockTask}
      />
    );
  }

  const advance = async () => {
    if (!onAdvancePayment || loading || advancing) {
      return;
    }
    setAdvancing(true);
    setAdvanceError("");
    try {
      await onAdvancePayment();
    } catch {
      setAdvanceError(
        "The synthetic payment example could not advance. The current case state did not change.",
      );
    } finally {
      setAdvancing(false);
    }
  };

  return (
    <article className="recovery-plan case-workspace--full">
      <header className="recovery-plan__header">
        <div>
          <LabelChip tone="synthetic">RECOVERY CASE · SYNTHETIC SIMULATION</LabelChip>
          <h1 id="recovery-plan-title" data-recovery-heading tabIndex={-1}>
            Your payment recovery plan
          </h1>
          <p>
            Case <strong>{caseDetail.caseAlias}</strong> · Updated{" "}
            <time dateTime={caseDetail.updatedAt}>{formatDisplayDate(caseDetail.updatedAt)}</time>
          </p>
        </div>
        <StatusBadge tone={presentation.status.tone}>{presentation.status.label}</StatusBadge>
      </header>

      <section
        className={`recovery-summary recovery-summary--${presentation.status.tone}`}
        aria-labelledby="recovery-summary-title"
      >
        <span className="recovery-summary__icon" aria-hidden="true">
          {recoveryStatusIcon(presentation.status.icon)}
        </span>
        <div>
          <small>{presentation.status.source}</small>
          <h2 id="recovery-summary-title">What is happening</h2>
          <p>{presentation.status.summary}</p>
          <strong>Next: {presentation.status.nextAction}</strong>
        </div>
      </section>

      <section className="recovery-plan__tasks" aria-labelledby="recovery-tasks-title">
        <header className="recovery-section-heading">
          <div>
            <span className="eyebrow">Your ordered plan</span>
            <h2 id="recovery-tasks-title">
              {fullTaskHeading(presentation, caseDetail.tasks.length)}
            </h2>
          </div>
          <LabelChip tone="neutral">
            {presentation.currentTask ? "ONE CURRENT STEP" : "NO OPEN CITIZEN STEP"}
          </LabelChip>
        </header>

        {presentation.currentTask ? (
          <div className="recovery-task-queue">
            <RecoveryTaskCard
              task={presentation.currentTask}
              output={caseDetail.diagnosis.find(
                (output) => output.failureId === presentation.currentTask?.failureId,
              )}
              position={1}
              adapterId={adapterByFailure[presentation.currentTask.failureId]}
              current
              expanded={
                expandedTaskId === undefined
                  ? presentation.currentTask.taskId === defaultExpandedTaskId
                  : expandedTaskId === presentation.currentTask.taskId
              }
              actionsEnabled
              busy={loading}
              operationError={operationError}
              onExpandedChange={(expanded) =>
                setExpandedTaskId(expanded ? (presentation.currentTask?.taskId ?? null) : null)
              }
              onSelfReport={onMarkTaskDone}
              onRecheck={onApplyMockTask}
            />

            {presentation.remainingTasks.length > 0 && (
              <section className="recovery-task-group" aria-labelledby="remaining-tasks-title">
                <h3 id="remaining-tasks-title">Your remaining plan</h3>
                {presentation.remainingTasks.map((task, index) => (
                  <RecoveryTaskCard
                    key={task.taskId}
                    task={task}
                    output={caseDetail.diagnosis.find(
                      (output) => output.failureId === task.failureId,
                    )}
                    position={index + 2}
                    adapterId={adapterByFailure[task.failureId]}
                    expanded={expandedTaskId === task.taskId}
                    actionsEnabled
                    busy={loading}
                    operationError={operationError}
                    onExpandedChange={(expanded) =>
                      setExpandedTaskId(expanded ? task.taskId : null)
                    }
                    onSelfReport={onMarkTaskDone}
                    onRecheck={onApplyMockTask}
                  />
                ))}
              </section>
            )}
          </div>
        ) : caseDetail.activeFailureIds.length > 0 && !caseDetail.packet ? (
          <div className="recovery-plan__no-task">
            <CircleAlert size={22} aria-hidden="true" />
            <div>
              <strong>No safe recovery task is available yet</strong>
              <p>
                The case still has an active blocker. Review the factual draft readiness or the
                named support route; do not treat this as clear.
              </p>
            </div>
          </div>
        ) : (
          <div className="recovery-plan__complete">
            <Check size={22} aria-hidden="true" />
            <div>
              <strong>
                {presentation.creditedOutcome
                  ? "Synthetic credited outcome recorded"
                  : "No citizen action is open"}
              </strong>
              <p>{presentation.status.summary}</p>
            </div>
          </div>
        )}

        {presentation.historicalTasks.length > 0 && (
          <details className="recovery-history">
            <summary>Completed and replaced steps ({presentation.historicalTasks.length})</summary>
            <div className="recovery-history__list">
              {presentation.historicalTasks.map((task, index) => (
                <RecoveryTaskCard
                  key={task.taskId}
                  task={task}
                  output={caseDetail.diagnosis.find(
                    (output) => output.failureId === task.failureId,
                  )}
                  position={
                    1 +
                    presentation.remainingTasks.length +
                    index +
                    (presentation.currentTask ? 1 : 0)
                  }
                  adapterId={adapterByFailure[task.failureId]}
                  expanded={expandedTaskId === task.taskId}
                  actionsEnabled={false}
                  busy={loading}
                  onExpandedChange={(expanded) => setExpandedTaskId(expanded ? task.taskId : null)}
                />
              ))}
            </div>
          </details>
        )}
      </section>

      <RecoveryEvidence caseDetail={caseDetail} />
      <RecoveryTimeline events={caseDetail.events} />

      <section className="recovery-continuation" aria-labelledby="recovery-continuation-title">
        <header className="recovery-section-heading">
          <div>
            <span className="eyebrow">Payment continuation</span>
            <h2 id="recovery-continuation-title">
              {presentation.creditedOutcome
                ? "Review the synthetic outcome"
                : presentation.readyToAdvance
                  ? "Choose the next synthetic stage"
                  : "Keep the current case state"}
            </h2>
          </div>
          <WalletCards size={23} aria-hidden="true" />
        </header>
        <p>
          {presentation.creditedOutcome
            ? "The recovery simulation reached a synthetic credited state. This is not a payment guarantee and no real money moved."
            : presentation.readyToAdvance
              ? "The visible demo prerequisites are clear. Advancing is an explicit simulation action, not an automatic or official payment."
              : "Payment continuation appears only when the existing case state permits it. No stage advances automatically."}
        </p>
        {presentation.readyToAdvance && onAdvancePayment && (
          <ActionButton onClick={() => void advance()} disabled={loading || advancing}>
            {advancing || loading
              ? "Advancing synthetic example…"
              : "Show the synthetic payment outcome"}
            <ArrowRight size={16} aria-hidden="true" />
          </ActionButton>
        )}
        {(advanceError || operationError) && (
          <p className="recovery-operation-error" role="alert">
            <CircleAlert size={16} aria-hidden="true" /> {advanceError || operationError}
          </p>
        )}
      </section>

      <RecoveryPacket
        key={caseDetail.packet?.packetId ?? caseDetail.caseId}
        caseDetail={caseDetail}
        readiness={presentation.packetReadiness}
        loading={loading}
        operationError={operationError}
        onGenerate={onGeneratePacket}
      />

      <details className="recovery-technical-proof">
        <summary>Technical proof and prototype boundary</summary>
        <dl>
          <div>
            <dt>Case source</dt>
            <dd>Synthetic fixture {caseDetail.fixtureId}</dd>
          </div>
          <div>
            <dt>Exact state</dt>
            <dd className="recovery-safe-token">{presentation.status.technicalValue}</dd>
          </div>
          <div>
            <dt>Lifecycle group</dt>
            <dd>{presentation.lifecycleGroup}</dd>
          </div>
          <div>
            <dt>Explanation boundary</dt>
            <dd>
              {caseDetail.aiExplanation
                ? `${caseDetail.aiExplanation.headline} ${caseDetail.aiExplanation.summary} Rules still own every task and outcome.`
                : "Deterministic rules own every task and outcome; no generated explanation is required."}
            </dd>
          </div>
        </dl>
        <p>
          Kisan Sahayak does not contact or change PM-KISAN, PFMS, NPCI, UIDAI, bank, land, or
          grievance systems.
        </p>
      </details>
    </article>
  );
}

interface RecoveryPreviewProps {
  caseDetail: CaseDetail;
  presentation: RecoveryCasePresentation;
  variant: Exclude<RecoveryPlanVariant, "full">;
  loading: boolean;
  operationError?: string;
  onMarkTaskDone?: (taskId: string) => Promise<void> | void;
  onApplyMockTask?: (taskId: string, adapterId: string) => Promise<void> | void;
}

function RecoveryPreview({
  caseDetail,
  presentation,
  variant,
  loading,
  operationError,
  onMarkTaskDone,
  onApplyMockTask,
}: RecoveryPreviewProps) {
  const tasks = [
    ...(presentation.currentTask ? [presentation.currentTask] : []),
    ...presentation.remainingTasks,
  ];
  const heading =
    variant === "conversation-preview"
      ? conversationHeading(presentation)
      : embeddedHeading(presentation, caseDetail.tasks.length);

  return (
    <article
      className={`recovery-plan recovery-plan--preview case-workspace--${variant === "embedded" ? "embedded" : "conversation-preview"}`}
    >
      <header className="recovery-preview__header">
        <div>
          <small>RECOVERY CASE · SYNTHETIC SIMULATION</small>
          <h2 data-recovery-heading tabIndex={-1}>
            {heading}
          </h2>
          <p>
            Case <strong>{caseDetail.caseAlias}</strong> · {presentation.status.summary}
          </p>
        </div>
        <StatusBadge tone={presentation.status.tone}>{presentation.status.label}</StatusBadge>
      </header>

      {tasks.length > 0 ? (
        <div className="recovery-preview__tasks">
          {tasks.map((task, index) => (
            <RecoveryTaskCard
              key={task.taskId}
              task={task}
              output={caseDetail.diagnosis.find((output) => output.failureId === task.failureId)}
              position={index + 1}
              adapterId={adapterByFailure[task.failureId]}
              variant="compact"
              current={task.taskId === presentation.currentTask?.taskId}
              actionsEnabled={task.taskId === presentation.currentTask?.taskId}
              busy={loading}
              operationError={operationError}
              onSelfReport={onMarkTaskDone}
              onRecheck={onApplyMockTask}
            />
          ))}
        </div>
      ) : (
        <div className="recovery-preview__outcome">
          {presentation.creditedOutcome ? (
            <Check size={21} aria-hidden="true" />
          ) : presentation.status.contradiction ? (
            <CircleAlert size={21} aria-hidden="true" />
          ) : (
            <Clock3 size={21} aria-hidden="true" />
          )}
          <div>
            <strong>{presentation.status.label}</strong>
            <p>{presentation.status.nextAction}</p>
          </div>
        </div>
      )}

      <footer className="recovery-preview__footer">
        <span>
          {presentation.remainingTasks.length > 0
            ? `${presentation.remainingTasks.length} later ${presentation.remainingTasks.length === 1 ? "step" : "steps"}`
            : presentation.historicalTasks.length > 0
              ? `${presentation.historicalTasks.length} completed or replaced ${presentation.historicalTasks.length === 1 ? "step" : "steps"}`
              : "Current case summary"}
        </span>
        {caseDetail.packet && (
          <Link className="button button--secondary" to={`/case/${caseDetail.caseAlias}/packet`}>
            Review draft packet
          </Link>
        )}
        <Link className="button button--secondary" to={`/case/${caseDetail.caseAlias}`}>
          {variant === "conversation-preview" && !presentation.currentTask
            ? "See what happens next"
            : "Open the full recovery plan"}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}

function RecoveryEvidence({ caseDetail }: { caseDetail: CaseDetail }) {
  return (
    <section className="recovery-evidence" aria-labelledby="recovery-evidence-title">
      <header className="recovery-section-heading">
        <div>
          <span className="eyebrow">Evidence used</span>
          <h2 id="recovery-evidence-title">
            {caseDetail.evidence.length
              ? `${caseDetail.evidence.length} synthetic evidence ${caseDetail.evidence.length === 1 ? "item" : "items"}`
              : "No evidence item available"}
          </h2>
        </div>
        <FileText size={22} aria-hidden="true" />
      </header>
      {caseDetail.evidence.length > 0 ? (
        <div className="recovery-evidence__list">
          {caseDetail.evidence.map((evidence) => {
            const supportedTasks = caseDetail.tasks.filter((task) =>
              evidence.usefulForFailureIds.includes(task.failureId),
            );
            return (
              <article key={evidence.evidenceId}>
                <header>
                  <LabelChip tone="synthetic">SYNTHETIC EVIDENCE</LabelChip>
                  <StatusBadge
                    tone={
                      evidence.usefulness === "RELEVANT"
                        ? "success"
                        : evidence.usefulness === "POSSIBLY_RELEVANT"
                          ? "info"
                          : "neutral"
                    }
                  >
                    {friendlyEnum(evidence.usefulness)}
                  </StatusBadge>
                </header>
                <h3>{evidence.title}</h3>
                <p>
                  {evidence.redactionStatus === "BLOCKED"
                    ? "Protected content is withheld from this view."
                    : evidence.summary}
                </p>
                <p>
                  <strong>Supports:</strong>{" "}
                  {supportedTasks.length
                    ? supportedTasks.map((task) => task.title).join("; ")
                    : "No current task is directly mapped to this evidence item."}
                </p>
                <dl>
                  <div>
                    <dt>Redaction</dt>
                    <dd>{friendlyEnum(evidence.redactionStatus)}</dd>
                  </div>
                  <div>
                    <dt>Created</dt>
                    <dd>
                      <time dateTime={evidence.createdAt}>
                        {formatDisplayDate(evidence.createdAt)}
                      </time>
                    </dd>
                  </div>
                </dl>
                <details>
                  <summary>Technical evidence reference</summary>
                  <p className="recovery-safe-token">{evidence.evidenceId}</p>
                  <p>Extraction mode: {friendlyEnum(evidence.extractionMode)}</p>
                  <p>{evidence.watermark}</p>
                </details>
              </article>
            );
          })}
        </div>
      ) : (
        <p>The plan still shows its deterministic task and source limitations.</p>
      )}
    </section>
  );
}

function RecoveryTimeline({ events }: { events: readonly WorkflowEvent[] }) {
  const orderedEvents = useMemo(
    () =>
      [...events].sort(
        (left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
      ),
    [events],
  );
  return (
    <section className="recovery-timeline" aria-labelledby="recovery-timeline-title">
      <header className="recovery-section-heading">
        <div>
          <span className="eyebrow">Case timeline</span>
          <h2 id="recovery-timeline-title">
            {orderedEvents.length
              ? `${orderedEvents.length} recorded ${orderedEvents.length === 1 ? "event" : "events"}`
              : "No case event available"}
          </h2>
        </div>
        <History size={22} aria-hidden="true" />
      </header>
      {orderedEvents.length > 0 ? (
        <ol className="recovery-timeline__list">
          {orderedEvents.map((event) => {
            const actor = recoveryActor(event.actorId);
            return (
              <li key={event.eventId}>
                <span className="recovery-timeline__marker" aria-hidden="true" />
                <article>
                  <header>
                    <time dateTime={event.createdAt}>{formatDisplayDate(event.createdAt)}</time>
                    <LabelChip tone="neutral">{actor.badge}</LabelChip>
                  </header>
                  <p>
                    {event.redactionStatus === "BLOCKED"
                      ? "A protected case event was recorded."
                      : event.summary}
                  </p>
                  <details>
                    <summary>Technical event state</summary>
                    <dl>
                      <div>
                        <dt>Event</dt>
                        <dd>{friendlyEnum(event.eventType)}</dd>
                      </div>
                      <div>
                        <dt>State machine</dt>
                        <dd>{friendlyEnum(event.stateMachine)}</dd>
                      </div>
                      {(event.fromState || event.toState) && (
                        <div>
                          <dt>State change</dt>
                          <dd className="recovery-safe-token">
                            {event.fromState ?? "start"} → {event.toState ?? "unchanged"}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </details>
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <p>Self-report and synthetic recheck events will appear separately when they exist.</p>
      )}
    </section>
  );
}

function fullTaskHeading(presentation: RecoveryCasePresentation, taskCount: number): string {
  if (taskCount > 0 && presentation.currentTask === undefined) {
    return presentation.completedCount === taskCount
      ? "Recovery actions completed"
      : "No current task; review case history";
  }
  if (presentation.actionableCount > 0) {
    return `${presentation.actionableCount} ${
      presentation.actionableCount === 1 ? "action" : "actions"
    } to take`;
  }
  if (presentation.selfReportedCount > 0) {
    return `You marked ${presentation.selfReportedCount} ${
      presentation.selfReportedCount === 1 ? "step" : "steps"
    } done; recheck next`;
  }
  if (presentation.waitingCount > 0) {
    return "No citizen action right now";
  }
  return "Review the current recovery state";
}

function conversationHeading(presentation: RecoveryCasePresentation): string {
  if (!presentation.planStarted) {
    return "Case opened; recovery plan not ready";
  }
  if (presentation.actionableCount > 0) {
    return `We found ${presentation.actionableCount} ${
      presentation.actionableCount === 1 ? "thing that needs" : "things that need"
    } action`;
  }
  if (presentation.selfReportedCount > 0) {
    return "Your self-report is saved; recheck is separate";
  }
  if (presentation.waitingCount > 0) {
    return "No citizen action right now";
  }
  if (presentation.creditedOutcome) {
    return "Synthetic payment outcome recorded";
  }
  if (
    !presentation.currentTask &&
    presentation.activeFailureCount === 0 &&
    !presentation.status.contradiction
  ) {
    return "The visible steps are clear";
  }
  return presentation.status.label;
}

function embeddedHeading(presentation: RecoveryCasePresentation, taskCount: number): string {
  if (presentation.actionableCount > 0) {
    return `${presentation.actionableCount} clear ${
      presentation.actionableCount === 1 ? "action" : "actions"
    }`;
  }
  if (presentation.selfReportedCount > 0) {
    return "Self-report saved; synthetic recheck next";
  }
  if (presentation.waitingCount > 0) {
    return "Waiting on the named channel";
  }
  if (taskCount > 0 && !presentation.currentTask) {
    return presentation.completedCount === taskCount
      ? "Recovery actions completed"
      : "No current task; review case history";
  }
  return presentation.status.label;
}

function recoveryStatusIcon(icon: RecoveryStatusPresentation["icon"]) {
  switch (icon) {
    case "action":
      return <Route size={22} />;
    case "wait":
      return <Clock3 size={22} />;
    case "outcome":
      return <Check size={22} />;
    case "warning":
      return <CircleAlert size={22} />;
    case "closed":
      return <Landmark size={22} />;
    default:
      return assertNever(icon);
  }
}

function recoveryLifecyclePresentation(state: PmkLifecycleState): {
  group: string;
  label: string;
  tone: RecoveryTaskTone;
  icon: RecoveryStatusPresentation["icon"];
  summary: string;
  nextAction: string;
} {
  switch (state) {
    case "PMK_LIFECYCLE_NOT_REGISTERED":
      return lifecycle(
        "Registration not started",
        "Registration not started in the synthetic case",
        "warning",
        "action",
        "The synthetic record is not registered.",
        "Review the documented registration route.",
      );
    case "PMK_LIFECYCLE_REGISTRATION_STARTED":
      return lifecycle(
        "Registration in progress",
        "Registration started in the synthetic case",
        "info",
        "wait",
        "Registration has started but is not complete.",
        "Continue the current registration step.",
      );
    case "PMK_LIFECYCLE_PENDING_STATE_VERIFICATION":
      return lifecycle(
        "State and beneficiary verification",
        "State verification pending",
        "info",
        "wait",
        "The synthetic beneficiary record is waiting for State verification.",
        "Follow the State-verification guidance in the current task.",
      );
    case "PMK_LIFECYCLE_BENEFICIARY_UPLOADED":
      return lifecycle(
        "State and beneficiary verification",
        "Beneficiary record uploaded",
        "info",
        "wait",
        "The record was uploaded in the synthetic lifecycle; this is not payment approval.",
        "Wait for the next named verification state.",
      );
    case "PMK_LIFECYCLE_LAND_SEEDING_PENDING":
    case "PMK_LIFECYCLE_EKYC_PENDING":
    case "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING":
    case "PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING":
      return lifecycle(
        "Land, eKYC, bank, or physical prerequisite",
        "A prerequisite is pending",
        "warning",
        "action",
        "At least one prerequisite remains pending in the synthetic lifecycle.",
        "Use the current actor-owned task; do not infer rejection.",
      );
    case "PMK_LIFECYCLE_PREREQUISITES_VERIFIED":
      return lifecycle(
        "Prerequisites verified",
        "Visible prerequisites are verified",
        "info",
        "wait",
        "The synthetic prerequisite stage is clear, but no payment outcome is promised.",
        "Advance the synthetic example only through the explicit control.",
      );
    case "PMK_LIFECYCLE_FTO_PENDING":
    case "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE":
    case "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED":
    case "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING":
      return lifecycle(
        "FTO, sanction, or PFMS processing",
        "Synthetic payment processing",
        "info",
        "wait",
        "The case is in a synthetic processing stage. That is not evidence of credit.",
        "Wait for the next explicit synthetic stage or named escalation condition.",
      );
    case "PMK_LIFECYCLE_BANK_RESPONSE_PENDING":
      return lifecycle(
        "Bank response pending",
        "Waiting for a synthetic bank response",
        "info",
        "wait",
        "No citizen action is implied by the bank-response-pending state.",
        "Wait for the response or follow the case escalation condition.",
      );
    case "PMK_LIFECYCLE_PAYMENT_CREDITED":
      return lifecycle(
        "Credited",
        "Credited lifecycle value",
        "success",
        "outcome",
        "The synthetic lifecycle says credited; active failures and visible-credit facts must still be checked.",
        "Review the complete outcome presentation.",
      );
    case "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED":
    case "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING":
      return lifecycle(
        "Returned or reprocessing",
        "Returned or being reprocessed",
        "warning",
        "action",
        "The synthetic lifecycle has not reached a successful payment outcome.",
        "Review the return or reprocessing task and its named actor.",
      );
    case "PMK_LIFECYCLE_GRIEVANCE_QUERY_READY":
      return lifecycle(
        "Query or escalation ready",
        "Factual query can be reviewed",
        "info",
        "wait",
        "The synthetic case may support a draft, but nothing has been filed.",
        "Review packet readiness and every factual field.",
      );
    case "PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION":
      return lifecycle(
        "Confirmed exclusion",
        "Confirmed exclusion in the synthetic case",
        "danger",
        "closed",
        "The synthetic source records an exclusion; this UI cannot promise or change a decision.",
        "Use only a documented review or grievance route where appropriate.",
      );
    case "PMK_LIFECYCLE_CLOSED":
      return lifecycle(
        "Closed",
        "Synthetic case closed",
        "neutral",
        "closed",
        "The case is closed outside this prototype's recovery workflow.",
        "Review the technical state and documented help route.",
      );
    default:
      return assertNever(state);
  }
}

function lifecycle(
  group: string,
  label: string,
  tone: RecoveryTaskTone,
  icon: RecoveryStatusPresentation["icon"],
  summary: string,
  nextAction: string,
) {
  return { group, label, tone, icon, summary, nextAction };
}

function friendlyEnum(value: string): string {
  return value.toLocaleLowerCase().replaceAll("_", " ");
}

function assertNever(value: never): never {
  throw new Error(`Unhandled recovery presentation value: ${String(value)}`);
}
