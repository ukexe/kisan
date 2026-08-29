import type { QueryPacket } from "@ks/domain";
import {
  CircleAlert,
  ClipboardCheck,
  Copy,
  Download,
  FileCheck2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import type { CaseDetail } from "../lib/api";
import { formatDisplayDate } from "../lib/format";
import { ActionButton, LabelChip, StatusBadge } from "./Shared";

const PACKET_FAILURES = new Set([
  "PMK-F008",
  "PMK-F009",
  "PMK-F011",
  "PMK-F012",
  "PMK-F014",
  "PMK-F015",
]);

export interface PacketReadinessPresentation {
  ready: boolean;
  label: string;
  reason: string;
}

export function derivePacketReadiness(caseDetail: CaseDetail): PacketReadinessPresentation {
  if (caseDetail.packet) {
    return {
      ready: true,
      label: "Draft generated",
      reason: "A review-required synthetic draft is available. It has not been filed.",
    };
  }

  const hasEscalationFailure = caseDetail.activeFailureIds.some((failureId) =>
    PACKET_FAILURES.has(failureId),
  );
  const noOpenCitizenTask =
    caseDetail.activeFailureIds.length > 0 &&
    caseDetail.tasks.length > 0 &&
    caseDetail.tasks.every((task) => !["OPEN", "IN_PROGRESS"].includes(task.status));

  if (hasEscalationFailure || noOpenCitizenTask) {
    return {
      ready: true,
      label: "Ready to prepare",
      reason:
        "The current synthetic case meets the existing draft-readiness rule. Review the result before using any outside channel.",
    };
  }

  const currentTask = caseDetail.tasks.find(
    (task) => !["CLOSED", "SUPERSEDED"].includes(task.status),
  );
  return {
    ready: false,
    label: "Not ready",
    reason: currentTask
      ? `Complete or wait for “${currentTask.title}” and run any available synthetic recheck first.`
      : caseDetail.activeFailureIds.length > 0
        ? "The synthetic case has unresolved blockers, but no draft-ready route is available yet."
        : "No unresolved blocker currently requires a factual draft.",
  };
}

interface RecoveryPacketProps {
  caseDetail: CaseDetail;
  readiness?: PacketReadinessPresentation;
  focused?: boolean;
  loading?: boolean;
  operationError?: string;
  onGenerate?: () => Promise<void> | void;
}

export function RecoveryPacket({
  caseDetail,
  readiness = derivePacketReadiness(caseDetail),
  focused = false,
  loading = false,
  operationError,
  onGenerate,
}: RecoveryPacketProps) {
  const packet = caseDetail.packet;
  const [generating, setGenerating] = useState(false);
  const [reviewedFacts, setReviewedFacts] = useState(false);
  const [acceptedBoundary, setAcceptedBoundary] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState<"status" | "error">("status");
  const reviewed = reviewedFacts && acceptedBoundary;

  const generate = async () => {
    if (!onGenerate || generating || loading || !readiness.ready) {
      return;
    }
    setGenerating(true);
    setFeedback("");
    try {
      await onGenerate();
    } catch {
      setFeedbackKind("error");
      setFeedback("The draft could not be prepared. No packet was created or filed.");
    } finally {
      setGenerating(false);
    }
  };

  const copyPacket = async () => {
    if (!packet || !reviewed) {
      return;
    }
    try {
      await navigator.clipboard.writeText(packetToPlainText(packet));
      setFeedbackKind("status");
      setFeedback("Draft copied for your local review. It remains unfiled.");
    } catch {
      setFeedbackKind("error");
      setFeedback("The browser could not copy the draft. Nothing was filed.");
    }
  };

  const downloadPacket = () => {
    if (!packet || !reviewed) {
      return;
    }
    try {
      const blob = new Blob([JSON.stringify(packet, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `kisan-sahayak-${safeFilePart(packet.caseAlias)}-draft.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      setFeedbackKind("status");
      setFeedback("Draft download started in this browser. Kisan Sahayak did not file it.");
    } catch {
      setFeedbackKind("error");
      setFeedback("The browser could not start the download. Nothing was filed.");
    }
  };

  const Heading = focused ? "h1" : "h2";

  return (
    <section
      className={`recovery-packet ${focused ? "recovery-packet--focused" : ""}`}
      id="packet-panel"
      aria-labelledby="recovery-packet-title"
      aria-busy={generating || loading}
    >
      <header className="recovery-packet__header">
        <div>
          <LabelChip tone="synthetic">SYNTHETIC DRAFT · NOT FILED</LabelChip>
          <Heading id="recovery-packet-title" tabIndex={focused ? -1 : undefined}>
            {focused ? "Review the factual draft" : "Prepare a factual draft"}
          </Heading>
          <p>
            Case {caseDetail.caseAlias}. This route prepares reviewable facts only; it cannot file a
            grievance or contact a government, bank, PFMS, or NPCI system.
          </p>
        </div>
        <StatusBadge tone={packet ? "info" : readiness.ready ? "warning" : "neutral"}>
          {readiness.label}
        </StatusBadge>
      </header>

      {!packet ? (
        <div className="recovery-packet__readiness">
          <FileText size={24} aria-hidden="true" />
          <div>
            <strong>
              {readiness.ready ? "Review before preparing" : "Escalation is not ready yet"}
            </strong>
            <p>{readiness.reason}</p>
          </div>
          {readiness.ready && onGenerate && (
            <ActionButton onClick={() => void generate()} disabled={generating || loading}>
              <FileCheck2 size={17} aria-hidden="true" />
              {generating || loading ? "Preparing draft…" : "Prepare draft"}
            </ActionButton>
          )}
        </div>
      ) : (
        <>
          <div className="recovery-packet__boundary">
            <ShieldCheck size={20} aria-hidden="true" />
            <p>
              <strong>{packet.packetLabel}.</strong> User review is required. Filing status: Not
              filed in prototype.
            </p>
          </div>

          <article className="recovery-packet__document" aria-labelledby="packet-document-title">
            <header>
              <small>CASE {packet.caseAlias}</small>
              <h3 id="packet-document-title">Payment issue query</h3>
              <p>
                Installment period: <strong>{friendlyPeriod(packet.installmentPeriod)}</strong> ·
                Draft version {packet.packetVersion}
              </p>
            </header>

            <PacketSection title="Citizen statement">
              <p>{packet.citizenStatement}</p>
            </PacketSection>
            <PacketSection title="Issue summary">
              <p>{packet.issueSummary}</p>
            </PacketSection>
            <PacketSection title="Case timeline">
              {packet.timeline.length ? (
                <ol className="recovery-packet__timeline">
                  {packet.timeline.map((item) => (
                    <li key={`${item.at}-${item.event}-${item.summary}`}>
                      <time dateTime={item.at}>{formatDisplayDate(item.at)}</time>
                      <strong>{friendlyEnum(item.event)}</strong>
                      <p>{item.summary}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>No packet timeline item is available.</p>
              )}
            </PacketSection>
            <PacketSection title="Completed and self-reported actions">
              {packet.completedTasks.length ? (
                <ul>
                  {packet.completedTasks.map((task) => (
                    <li key={`${task.title}-${task.status}-${task.warning}`}>
                      <strong>{task.title}</strong> — {friendlyEnum(task.status)}. {task.warning}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No completed action is listed.</p>
              )}
            </PacketSection>
            <PacketSection title="Evidence list">
              {packet.evidenceList.length ? (
                <ul>
                  {packet.evidenceList.map((evidence) => (
                    <li key={evidence.evidenceId}>
                      <strong>{evidence.title}</strong> — {evidence.summary}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No evidence item is listed.</p>
              )}
            </PacketSection>
            <PacketSection title="Unresolved blockers">
              {packet.unresolvedBlockers.length ? (
                <ul>
                  {packet.unresolvedBlockers.map((blocker) => (
                    <li key={blocker}>{blocker}</li>
                  ))}
                </ul>
              ) : (
                <p>No unresolved blocker is listed in this draft.</p>
              )}
            </PacketSection>
            <PacketSection title="Requested action">
              <p>{packet.requestedAction}</p>
            </PacketSection>
            <PacketSection title="Sources referenced">
              {packet.sourceRefs.length ? (
                <ul>
                  {packet.sourceRefs.map((source) => (
                    <li key={source} className="recovery-safe-token">
                      {source}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No source reference is listed.</p>
              )}
            </PacketSection>
            <footer>
              <p>{packet.disclaimer}</p>
              <small>
                Created{" "}
                <time dateTime={packet.createdAt}>{formatDisplayDate(packet.createdAt)}</time>
              </small>
            </footer>
          </article>

          <fieldset className="recovery-packet__review">
            <legend>Review checklist before copy or download</legend>
            <label>
              <input
                type="checkbox"
                checked={reviewedFacts}
                onChange={(event) => setReviewedFacts(event.target.checked)}
              />
              <span>
                I reviewed the statement, timeline, actions, evidence, and requested action.
              </span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={acceptedBoundary}
                onChange={(event) => setAcceptedBoundary(event.target.checked)}
              />
              <span>I understand this is a synthetic draft and has not been filed.</span>
            </label>
          </fieldset>

          <div className="recovery-packet__actions">
            <ActionButton
              variant="secondary"
              onClick={() => void copyPacket()}
              disabled={!reviewed}
            >
              <Copy size={16} aria-hidden="true" /> Copy draft
            </ActionButton>
            <ActionButton variant="secondary" onClick={downloadPacket} disabled={!reviewed}>
              <Download size={16} aria-hidden="true" /> Download
            </ActionButton>
            {!reviewed && (
              <small>Complete both review checks to enable local copy and download.</small>
            )}
          </div>
        </>
      )}

      {operationError && (
        <p className="recovery-packet__feedback recovery-packet__feedback--error" role="alert">
          <CircleAlert size={16} aria-hidden="true" /> {operationError}
        </p>
      )}
      {feedback && (
        <p
          className={`recovery-packet__feedback recovery-packet__feedback--${feedbackKind}`}
          role={feedbackKind === "error" ? "alert" : "status"}
        >
          {feedbackKind === "status" ? (
            <ClipboardCheck size={16} aria-hidden="true" />
          ) : (
            <CircleAlert size={16} aria-hidden="true" />
          )}
          {feedback}
        </p>
      )}

      {focused && (
        <Link className="button button--secondary" to={`/case/${caseDetail.caseAlias}`}>
          Open full recovery plan
        </Link>
      )}
    </section>
  );
}

export function packetToPlainText(packet: QueryPacket): string {
  return [
    packet.packetLabel,
    `Case reference: ${packet.caseAlias}`,
    `Installment period: ${friendlyPeriod(packet.installmentPeriod)}`,
    `Draft version: ${packet.packetVersion}`,
    "",
    "Citizen statement",
    packet.citizenStatement,
    "",
    "Issue summary",
    packet.issueSummary,
    "",
    "Timeline",
    ...(packet.timeline.length
      ? packet.timeline.map(
          (item) =>
            `- ${formatDisplayDate(item.at)} · ${friendlyEnum(item.event)} · ${item.summary}`,
        )
      : ["- No timeline item listed"]),
    "",
    "Completed and self-reported actions",
    ...(packet.completedTasks.length
      ? packet.completedTasks.map(
          (task) => `- ${task.title} · ${friendlyEnum(task.status)} · ${task.warning}`,
        )
      : ["- None listed"]),
    "",
    "Evidence",
    ...(packet.evidenceList.length
      ? packet.evidenceList.map((item) => `- ${item.title}: ${item.summary}`)
      : ["- None listed"]),
    "",
    "Unresolved blockers",
    ...(packet.unresolvedBlockers.length
      ? packet.unresolvedBlockers.map((item) => `- ${item}`)
      : ["- None listed"]),
    "",
    `Requested action: ${packet.requestedAction}`,
    "",
    "Source references",
    ...(packet.sourceRefs.length
      ? packet.sourceRefs.map((item) => `- ${item}`)
      : ["- None listed"]),
    "",
    `User review required: ${packet.requiresUserReview ? "Yes" : "No"}`,
    "Filed status: Not filed in prototype",
    packet.disclaimer,
  ].join("\n");
}

function PacketSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function friendlyPeriod(value: string): string {
  const periods: Record<string, string> = {
    APR_JUL: "April–July",
    AUG_NOV: "August–November",
    DEC_MAR: "December–March",
  };
  return periods[value] ?? friendlyEnum(value);
}

function friendlyEnum(value: string): string {
  return value.toLocaleLowerCase().replaceAll("_", " ");
}

function safeFilePart(value: string): string {
  return value.replaceAll(/[^a-zA-Z0-9-]/g, "-").toLocaleLowerCase();
}
