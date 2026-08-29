import type { CaseTask, RecoveryOutput, TaskStatus } from "@ks/domain";
import {
  Ban,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  History,
  RefreshCcw,
  Route,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { formatDisplayDate } from "../lib/format";
import { recoveryActor } from "../lib/recoveryPresentation";
import { ActionButton, LabelChip, StatusBadge } from "./Shared";

export type RecoveryTaskAction = "self-report" | "recheck" | "wait" | "none";
export type RecoveryTaskTone = "neutral" | "success" | "warning" | "danger" | "info";

export interface RecoveryTaskStatusPresentation {
  label: string;
  summary: string;
  tone: RecoveryTaskTone;
  action: RecoveryTaskAction;
  icon: "action" | "progress" | "reported" | "waiting" | "blocked" | "history" | "complete";
  historical: boolean;
}

export function taskStatusPresentation(status: TaskStatus): RecoveryTaskStatusPresentation {
  switch (status) {
    case "OPEN":
      return {
        label: "Action needed",
        summary: "This offline step can be completed now.",
        tone: "warning",
        action: "self-report",
        icon: "action",
        historical: false,
      };
    case "IN_PROGRESS":
      return {
        label: "In progress",
        summary: "This step has started but has not been self-reported complete.",
        tone: "info",
        action: "self-report",
        icon: "progress",
        historical: false,
      };
    case "MARKED_DONE_BY_USER":
      return {
        label: "You marked this done — recheck pending",
        summary: "This is your self-report only. The external status has not changed.",
        tone: "info",
        action: "recheck",
        icon: "reported",
        historical: false,
      };
    case "WAITING_OFFICIAL_PROCESSING":
      return {
        label: "Waiting on the named channel",
        summary: "No citizen self-report is appropriate while this channel is processing.",
        tone: "info",
        action: "wait",
        icon: "waiting",
        historical: false,
      };
    case "BLOCKED":
      return {
        label: "Cannot continue yet",
        summary: "A prerequisite or safe-path limitation blocks this step.",
        tone: "danger",
        action: "none",
        icon: "blocked",
        historical: false,
      };
    case "SUPERSEDED":
      return {
        label: "Replaced by a newer step",
        summary: "This task is retained as case history and needs no action.",
        tone: "neutral",
        action: "none",
        icon: "history",
        historical: true,
      };
    case "CLOSED":
      return {
        label: "Synthetic recheck completed",
        summary: "This task closed in the demo workflow, not in an official system.",
        tone: "success",
        action: "none",
        icon: "complete",
        historical: true,
      };
    default:
      return assertNever(status);
  }
}

export function recoveryTaskPriority(status: TaskStatus): number {
  switch (status) {
    case "MARKED_DONE_BY_USER":
      return 0;
    case "OPEN":
      return 1;
    case "IN_PROGRESS":
      return 2;
    case "WAITING_OFFICIAL_PROCESSING":
      return 3;
    case "BLOCKED":
      return 4;
    case "SUPERSEDED":
      return 5;
    case "CLOSED":
      return 6;
    default:
      return assertNever(status);
  }
}

interface RecoveryTaskCardProps {
  task: CaseTask;
  output?: RecoveryOutput;
  position: number;
  adapterId?: string;
  variant?: "full" | "compact";
  expanded?: boolean;
  current?: boolean;
  actionsEnabled?: boolean;
  busy?: boolean;
  operationError?: string;
  onExpandedChange?: (expanded: boolean) => void;
  onSelfReport?: (taskId: string) => Promise<void> | void;
  onRecheck?: (taskId: string, adapterId: string) => Promise<void> | void;
}

export function RecoveryTaskCard({
  task,
  output,
  position,
  adapterId,
  variant = "full",
  expanded = false,
  current = false,
  actionsEnabled = true,
  busy = false,
  operationError,
  onExpandedChange,
  onSelfReport,
  onRecheck,
}: RecoveryTaskCardProps) {
  const generatedId = useId().replaceAll(":", "");
  const detailsId = `recovery-task-guide-${generatedId}`;
  const confirmationTitleId = `recovery-task-confirm-${generatedId}`;
  const presentation = taskStatusPresentation(task.status);
  const actor = recoveryActor(task.actorId);
  const [confirmingSelfReport, setConfirmingSelfReport] = useState(false);
  const [localOperation, setLocalOperation] = useState<"self-report" | "recheck">();
  const [localError, setLocalError] = useState("");
  const [resultAnnouncement, setResultAnnouncement] = useState("");
  const previousTaskStateRef = useRef({ taskId: task.taskId, status: task.status });
  const compact = variant === "compact";
  const taskBusy = busy || Boolean(localOperation);

  useEffect(() => {
    const previous = previousTaskStateRef.current;
    previousTaskStateRef.current = { taskId: task.taskId, status: task.status };
    setConfirmingSelfReport(false);
    setLocalOperation(undefined);
    setLocalError("");
    setResultAnnouncement("");
    if (previous.taskId !== task.taskId || previous.status === task.status) {
      return;
    }
    if (task.status === "MARKED_DONE_BY_USER") {
      setResultAnnouncement(
        "Self-report recorded. The external status is unchanged; run the separate synthetic recheck when available.",
      );
    } else if (task.status === "CLOSED") {
      setResultAnnouncement(
        "Synthetic recheck completed for this task. This is not official confirmation.",
      );
    }
  }, [task.status, task.taskId]);

  const confirmSelfReport = async () => {
    if (!onSelfReport || taskBusy) {
      return;
    }
    setLocalOperation("self-report");
    setLocalError("");
    setResultAnnouncement("");
    try {
      await onSelfReport(task.taskId);
    } catch {
      setLocalError(
        "The self-report could not be recorded. No external status changed; you can try again.",
      );
    } finally {
      setLocalOperation(undefined);
    }
  };

  const runSyntheticRecheck = async () => {
    if (!onRecheck || !adapterId || taskBusy) {
      return;
    }
    setLocalOperation("recheck");
    setLocalError("");
    setResultAnnouncement("");
    try {
      await onRecheck(task.taskId, adapterId);
    } catch {
      setLocalError(
        "The synthetic recheck could not run. The self-report and current blocker remain unchanged.",
      );
    } finally {
      setLocalOperation(undefined);
    }
  };

  return (
    <article
      className={`recovery-task recovery-task--${task.status.toLocaleLowerCase().replaceAll("_", "-")} ${
        current ? "recovery-task--current" : ""
      }`}
      aria-busy={taskBusy}
    >
      <header className="recovery-task__header">
        <span className="recovery-task__marker" aria-hidden="true">
          {taskMarker(presentation.icon, position)}
        </span>
        <div className="recovery-task__heading">
          <small>
            {current ? "DO THIS NOW" : presentation.historical ? "CASE HISTORY" : "NEXT STEP"}
          </small>
          <h3>{task.title}</h3>
          <p>{task.instruction}</p>
        </div>
        <StatusBadge tone={presentation.tone}>{presentation.label}</StatusBadge>
      </header>

      <div className="recovery-task__why">
        <strong>Why this matters</strong>
        <p>{task.why}</p>
        {output?.whatThisMeans && output.whatThisMeans !== task.why && (
          <p className="recovery-task__meaning">{output.whatThisMeans}</p>
        )}
      </div>

      {compact ? (
        <div className="recovery-task__compact-guide">
          <div>
            <strong>Who can help</strong>
            <span>
              <LabelChip tone="neutral">{actor.badge}</LabelChip>{" "}
              {output?.actorLabel ?? actor.label}
            </span>
          </div>
          <div>
            <strong>Where</strong>
            <span>{actor.where}</span>
          </div>
        </div>
      ) : (
        <>
          <button
            className="recovery-task__toggle"
            type="button"
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => onExpandedChange?.(!expanded)}
          >
            {expanded ? "Hide complete action guide" : "Show complete action guide"}
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          {expanded && (
            <div className="recovery-task__guide" id={detailsId}>
              <dl className="recovery-task__details">
                <div>
                  <dt>Who can help</dt>
                  <dd>
                    <LabelChip tone="neutral">{actor.badge}</LabelChip>{" "}
                    {output?.actorLabel ?? actor.label}
                  </dd>
                </div>
                <div>
                  <dt>Where to go</dt>
                  <dd>{actor.where}</dd>
                </div>
                <div className="recovery-task__detail--wide">
                  <dt>What to ask</dt>
                  <dd>“{task.whatToAsk}”</dd>
                </div>
                <div className="recovery-task__detail--wide">
                  <dt>What to bring</dt>
                  <dd>
                    {task.whatToCarry.length > 0 ? (
                      <ul>
                        {task.whatToCarry.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      "No item is listed for this step."
                    )}
                  </dd>
                </div>
                <div className="recovery-task__detail--safety">
                  <dt>
                    <ShieldCheck size={17} aria-hidden="true" /> Don&apos;t share
                  </dt>
                  <dd>
                    OTP, PIN, passwords, card details, or a full Aadhaar or bank-account number.
                  </dd>
                </div>
                <div>
                  <dt>Expected next</dt>
                  <dd>{task.expectedNext}</dd>
                </div>
              </dl>
              <details className="recovery-task__proof">
                <summary>Evidence basis and source limits</summary>
                <p>
                  A deterministic synthetic rule created this action. Generated wording does not
                  decide its status.
                </p>
                <dl>
                  <div>
                    <dt>Evidence basis</dt>
                    <dd>{friendlyEnum(task.evidenceBasis)}</dd>
                  </div>
                  {output?.sourceLimitations.length ? (
                    <div>
                      <dt>Source limits</dt>
                      <dd>{output.sourceLimitations.join(" ")}</dd>
                    </div>
                  ) : null}
                </dl>
              </details>
            </div>
          )}
        </>
      )}

      <footer className="recovery-task__actions">
        <p className="recovery-task__state-copy">{presentation.summary}</p>

        {task.userMarkedAt && (
          <p className="recovery-task__receipt">
            <UserRoundCheck size={16} aria-hidden="true" />
            Self-reported{" "}
            <time dateTime={task.userMarkedAt}>{formatDisplayDate(task.userMarkedAt)}</time>. No
            official status changed.
          </p>
        )}
        {task.adapterAppliedAt && (
          <p className="recovery-task__receipt">
            <RefreshCcw size={16} aria-hidden="true" />
            Synthetic recheck run{" "}
            <time dateTime={task.adapterAppliedAt}>{formatDisplayDate(task.adapterAppliedAt)}</time>
            .
          </p>
        )}

        {actionsEnabled &&
          presentation.action === "self-report" &&
          onSelfReport &&
          (confirmingSelfReport ? (
            <fieldset className="recovery-task__confirmation">
              <legend id={confirmationTitleId}>Confirm your self-report</legend>
              <p>
                You are saying that you completed “{task.title}”. This records only what you told
                Kisan Sahayak.
              </p>
              <div className="recovery-task__confirmation-actions">
                <ActionButton
                  variant="secondary"
                  onClick={() => setConfirmingSelfReport(false)}
                  disabled={taskBusy}
                >
                  Go back
                </ActionButton>
                <ActionButton onClick={() => void confirmSelfReport()} disabled={taskBusy}>
                  <UserRoundCheck size={16} aria-hidden="true" />
                  {localOperation === "self-report"
                    ? "Recording self-report…"
                    : "Confirm self-report"}
                </ActionButton>
              </div>
            </fieldset>
          ) : (
            <ActionButton onClick={() => setConfirmingSelfReport(true)} disabled={taskBusy}>
              <UserRoundCheck size={16} aria-hidden="true" /> I completed this offline step
            </ActionButton>
          ))}

        {actionsEnabled && presentation.action === "recheck" && adapterId && onRecheck && (
          <ActionButton onClick={() => void runSyntheticRecheck()} disabled={taskBusy}>
            <RefreshCcw size={16} aria-hidden="true" />
            {localOperation === "recheck" ? "Running synthetic recheck…" : "Run synthetic recheck"}
          </ActionButton>
        )}

        {presentation.action === "recheck" && !adapterId && (
          <p className="recovery-task__wait">
            This task has no mapped synthetic adapter. Keep the self-report and follow the named
            channel.
          </p>
        )}
        {presentation.action === "wait" && (
          <p className="recovery-task__wait">
            <Clock3 size={16} aria-hidden="true" /> {task.expectedNext}
          </p>
        )}
        {task.status === "BLOCKED" && (
          <p className="recovery-task__wait">
            <Ban size={16} aria-hidden="true" /> Use the prerequisite or safe route named above
            before continuing.
          </p>
        )}

        {(localError || (current && operationError)) && (
          <p className="recovery-task__error" role="alert">
            <CircleAlert size={16} aria-hidden="true" />
            {localError || operationError}
          </p>
        )}
        {resultAnnouncement && (
          <p className="recovery-task__announcement" role="status">
            {resultAnnouncement}
          </p>
        )}
      </footer>
    </article>
  );
}

function taskMarker(icon: RecoveryTaskStatusPresentation["icon"], position: number) {
  switch (icon) {
    case "action":
      return position;
    case "progress":
      return <Route size={17} />;
    case "reported":
      return <UserRoundCheck size={17} />;
    case "waiting":
      return <Clock3 size={17} />;
    case "blocked":
      return <Ban size={17} />;
    case "history":
      return <History size={17} />;
    case "complete":
      return <Check size={17} />;
    default:
      return assertNever(icon);
  }
}

function friendlyEnum(value: string): string {
  return value.toLocaleLowerCase().replaceAll("_", " ");
}

function assertNever(value: never): never {
  throw new Error(`Unhandled recovery task status: ${String(value)}`);
}
