import { type CaseTask, humanizeState } from "@ks/domain";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  ClipboardCheck,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Landmark,
  RefreshCcw,
  Route,
  Sparkles,
  Upload,
  UserRound,
  WalletCards,
} from "lucide-react";
import { type ChangeEvent, useState } from "react";
import { useDemo } from "../context/DemoContext";
import { DependencyGraph } from "./DependencyGraph";
import { ActionButton, EmptyState, LabelChip, StatusDot } from "./Shared";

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
  "PMK-F015": "mockGrievancePacket",
};

function actorIcon(actorId: string) {
  if (actorId.includes("BANK") || actorId.includes("PFMS")) {
    return <Landmark size={18} aria-hidden="true" />;
  }
  if (actorId.includes("STATE") || actorId.includes("REVENUE")) {
    return <Building2 size={18} aria-hidden="true" />;
  }
  if (actorId.includes("FARMER")) {
    return <UserRound size={18} aria-hidden="true" />;
  }
  return <Route size={18} aria-hidden="true" />;
}

export function CaseWorkspace({ embedded = false }: { embedded?: boolean }) {
  const {
    activeCase,
    markTaskDone,
    applyMockTask,
    advancePayment,
    generatePacket,
    uploadEvidence,
    loading,
  } = useDemo();
  const [copied, setCopied] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState<string>();

  if (!activeCase) {
    return (
      <EmptyState
        title="Choose a synthetic case"
        description="Select a fixture or start the SMS demo to open the recovery workspace."
      />
    );
  }

  const statusItems = [
    {
      label: "Land",
      value: activeCase.status.landSeedingStatus,
      ok: activeCase.status.landSeedingStatus === "SEEDED",
    },
    {
      label: "eKYC",
      value: activeCase.status.eKycStatus,
      ok: activeCase.status.eKycStatus === "DONE",
    },
    {
      label: "Bank DBT",
      value: activeCase.status.aadhaarBankStatus,
      ok: activeCase.status.aadhaarBankStatus === "MAPPER_ACTIVE",
    },
    {
      label: "Payment",
      value: activeCase.status.paymentStatus,
      ok: activeCase.status.paymentStatus === "CREDITED_SYNTHETIC",
    },
  ];

  const readyToAdvance =
    activeCase.activeFailureIds.length === 0 &&
    activeCase.currentPmkState === "PMK_LIFECYCLE_PREREQUISITES_VERIFIED";
  const packetReady =
    activeCase.activeFailureIds.some((failureId) =>
      ["PMK-F008", "PMK-F009", "PMK-F011", "PMK-F012", "PMK-F014", "PMK-F015"].includes(failureId),
    ) ||
    (activeCase.activeFailureIds.length > 0 &&
      activeCase.tasks.length > 0 &&
      activeCase.tasks.every((task) => !["OPEN", "IN_PROGRESS"].includes(task.status)));

  const readEvidence = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const allowed = ["text/plain", "application/json", "text/markdown"] as const;
    const mediaType = allowed.includes(file.type as (typeof allowed)[number])
      ? (file.type as (typeof allowed)[number])
      : "text/plain";
    await uploadEvidence(file.name, mediaType, await file.text());
    event.target.value = "";
  };

  const sampleEvidence = [
    "SYNTHETIC DEMO DOCUMENT",
    "Document: BANK DBT CONFIRMATION",
    "Mapper status: UPDATE REQUESTED",
    "Reference: SYNTH-EVID-BANK-ACK-DEMO",
    "Validity: DEMO ONLY",
  ].join("\n");

  const packetText = activeCase.packet
    ? [
        activeCase.packet.packetLabel,
        `Case: ${activeCase.packet.caseAlias}`,
        `Issue: ${activeCase.packet.issueSummary}`,
        `Unresolved blockers:\n${
          activeCase.packet.unresolvedBlockers.map((item) => `- ${item}`).join("\n") ||
          "- None recorded"
        }`,
        `Actions already taken:\n${
          activeCase.packet.completedTasks
            .map((item) => `- ${item.title}: ${item.status}`)
            .join("\n") || "- None recorded"
        }`,
        `Evidence:\n${
          activeCase.packet.evidenceList
            .map((item) => `- ${item.title}: ${item.summary}`)
            .join("\n") || "- None attached"
        }`,
        `Timeline:\n${activeCase.packet.timeline
          .map((item) => `- ${item.at} — ${item.event}: ${item.summary}`)
          .join("\n")}`,
        `Requested action: ${activeCase.packet.requestedAction}`,
        `Source references: ${activeCase.packet.sourceRefs.join(", ")}`,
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
    anchor.download = `${activeCase.packet.packetId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <article className={`case-workspace ${embedded ? "case-workspace--embedded" : ""}`}>
      <header className="case-hero">
        <div>
          <div className="case-hero__labels">
            <LabelChip tone="synthetic">SYNTHETIC</LabelChip>
            <LabelChip tone="mocked">MOCK ADAPTERS</LabelChip>
          </div>
          <span className="eyebrow">
            {activeCase.caseAlias} · {activeCase.fixtureId}
          </span>
          <h1>{activeCase.fixture.title}</h1>
          <p>{activeCase.fixture.summary}</p>
        </div>
        <div
          className={`case-outcome ${activeCase.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED" ? "case-outcome--success" : ""}`}
        >
          <small>Synthetic payment state</small>
          <strong>{humanizeState(activeCase.currentPmkState)}</strong>
          <span>
            <StatusDot
              status={
                activeCase.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED"
                  ? "good"
                  : activeCase.activeFailureIds.length > 0
                    ? "bad"
                    : "warning"
              }
            />
            {activeCase.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED"
              ? "Demo workflow complete"
              : `${activeCase.activeFailureIds.length} active blocker${activeCase.activeFailureIds.length === 1 ? "" : "s"}`}
          </span>
        </div>
      </header>

      <section className="synthetic-status-card" aria-labelledby="status-snapshot-title">
        <div className="watermark">SYNTHETIC DEMO DATA — NOT PM-KISAN</div>
        <header className="card-header">
          <div>
            <span className="eyebrow">Normalized mock status</span>
            <h2 id="status-snapshot-title">Prerequisite snapshot</h2>
          </div>
          <LabelChip tone="neutral">
            {formatInstallment(activeCase.fixture.installmentPeriod)} · ₹2,000 demo installment
          </LabelChip>
        </header>
        <div className="status-grid">
          {statusItems.map((item) => (
            <div
              className={`status-tile ${item.ok ? "status-tile--good" : "status-tile--attention"}`}
              key={item.label}
            >
              <span>{item.ok ? <Check size={16} /> : <AlertCircle size={16} />}</span>
              <small>{item.label}</small>
              <strong>{humanizeState(item.value)}</strong>
            </div>
          ))}
        </div>
      </section>

      <DependencyGraph nodes={activeCase.dependencyGraph} />

      <section className="workspace-section" aria-labelledby="diagnosis-title">
        <header className="card-header">
          <div>
            <span className="eyebrow">Diagnosis</span>
            <h2 id="diagnosis-title">
              {activeCase.diagnosis.length > 0
                ? `${activeCase.diagnosis.length} blocker${activeCase.diagnosis.length === 1 ? "" : "s"}, kept separate`
                : "Visible prerequisites are clear"}
            </h2>
          </div>
          <LabelChip
            tone={activeCase.aiExplanation?.source === "OPENAI_STRUCTURED" ? "future" : "neutral"}
            icon={<Sparkles size={13} />}
          >
            {activeCase.aiExplanation?.source === "OPENAI_STRUCTURED"
              ? "OPENAI · VALIDATED"
              : "DETERMINISTIC FALLBACK"}
          </LabelChip>
        </header>

        {activeCase.aiExplanation && (
          <div className="ai-summary">
            <strong>{activeCase.aiExplanation.headline}</strong>
            <p>{activeCase.aiExplanation.summary}</p>
            <small>{activeCase.aiExplanation.uncertainty}</small>
          </div>
        )}

        <div className="diagnosis-list">
          {activeCase.diagnosis.map((output, index) => (
            <article className="diagnosis-card" key={output.failureId}>
              <div className="diagnosis-card__number">{index + 1}</div>
              <div className="diagnosis-card__content">
                <header>
                  <span>Issue {index + 1}</span>
                  <h3>{output.blockerLabel}</h3>
                </header>
                <p>{output.whatThisMeans}</p>
                <dl>
                  <div>
                    <dt>Who needs to act</dt>
                    <dd>
                      {actorIcon(output.actorId)} {output.actorLabel}
                    </dd>
                  </div>
                  <div>
                    <dt>What to do</dt>
                    <dd>{output.nextAction}</dd>
                  </div>
                  <div>
                    <dt>What to ask</dt>
                    <dd>“{output.whatToAsk}”</dd>
                  </div>
                </dl>
                <details className="safe-trace">
                  <summary>Evidence and rule trace</summary>
                  <div>
                    <p>
                      <strong>Rule:</strong> {output.ruleId}
                    </p>
                    <p>
                      <strong>Claims:</strong> {output.claimRefs.join(", ")}
                    </p>
                    <p>
                      <strong>Limitations:</strong>{" "}
                      {output.sourceLimitations.join(" ") || "No additional limitation recorded."}
                    </p>
                    {output.unresolvedIssueIds.length > 0 && (
                      <p>
                        <strong>Open research:</strong> {output.unresolvedIssueIds.join(", ")}
                      </p>
                    )}
                  </div>
                </details>
                <footer>
                  <LabelChip tone={output.deterministicRule ? "success" : "warning"}>
                    {formatConfidence(output.evidenceConfidence)}
                  </LabelChip>
                  <span>Rules decide · AI explains</span>
                </footer>
              </div>
            </article>
          ))}
          {activeCase.diagnosis.length === 0 && (
            <div className="success-panel">
              <Check size={24} />
              <div>
                <strong>No visible prerequisite blocker remains</strong>
                <p>
                  The case is ready for the next synthetic payment-processing step. This is not a
                  payment guarantee.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="workspace-section" aria-labelledby="tasks-title">
        <header className="card-header">
          <div>
            <span className="eyebrow">Recovery plan</span>
            <h2 id="tasks-title">Actor-owned tasks</h2>
          </div>
          <LabelChip tone="neutral">{activeCase.tasks.length} total</LabelChip>
        </header>
        <div className="task-list">
          {activeCase.tasks.map((task) => {
            const adapterId = adapterByFailure[task.failureId];
            return (
              <article
                className={`task-card task-card--${task.status.toLowerCase().replaceAll("_", "-")}`}
                key={task.taskId}
              >
                <header>
                  <span className="task-card__actor">{actorIcon(task.actorId)}</span>
                  <div>
                    <small>{task.actorId.replace("ACT_", "").replaceAll("_", " ")}</small>
                    <h3>{task.title}</h3>
                  </div>
                  <LabelChip
                    tone={
                      task.status === "CLOSED"
                        ? "success"
                        : task.status === "MARKED_DONE_BY_USER"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {task.status.replaceAll("_", " ")}
                  </LabelChip>
                </header>
                <p>{task.why}</p>
                <div className="task-card__details">
                  <div>
                    <strong>What to carry</strong>
                    <ul>
                      {task.whatToCarry.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>What to ask</strong>
                    <p>“{task.whatToAsk}”</p>
                  </div>
                  <div>
                    <strong>What happens next</strong>
                    <p>{task.expectedNext}</p>
                  </div>
                  <div>
                    <strong>Do not share here</strong>
                    <p>Aadhaar, OTP, PIN, password or bank account details.</p>
                  </div>
                </div>
                <footer>
                  {task.status === "OPEN" &&
                    (pendingConfirmation === task.taskId ? (
                      <fieldset className="task-confirmation">
                        <legend className="sr-only">Confirm self-report</legend>
                        <p>
                          Record this as completed by you? This does not update PM-KISAN or any
                          official system.
                        </p>
                        <ActionButton
                          onClick={() => {
                            setPendingConfirmation(undefined);
                            void markTaskDone(task.taskId);
                          }}
                          disabled={loading}
                        >
                          <ClipboardCheck size={16} />
                          Yes, record my action
                        </ActionButton>
                        <ActionButton
                          variant="ghost"
                          onClick={() => setPendingConfirmation(undefined)}
                          disabled={loading}
                        >
                          Cancel
                        </ActionButton>
                      </fieldset>
                    ) : (
                      <ActionButton
                        onClick={() => setPendingConfirmation(task.taskId)}
                        disabled={loading}
                      >
                        <ClipboardCheck size={16} />I did this
                      </ActionButton>
                    ))}
                  {task.status === "MARKED_DONE_BY_USER" && adapterId && (
                    <ActionButton
                      onClick={() => void applyMockTask(task.taskId, adapterId)}
                      disabled={loading}
                    >
                      <RefreshCcw size={16} />
                      CHECK mocked status
                    </ActionButton>
                  )}
                  {task.status === "CLOSED" && (
                    <span className="task-complete">
                      <Check size={15} /> Synthetic step complete
                    </span>
                  )}
                  <small>User-marked completion is separate from the MOCKED status update.</small>
                </footer>
              </article>
            );
          })}
        </div>
        {readyToAdvance && (
          <div className="advance-payment">
            <div>
              <WalletCards size={24} />
              <span>
                <strong>Visible prerequisites are clear</strong>
                <small>Advance the mock FTO → sanction → PFMS → bank response timeline.</small>
              </span>
            </div>
            <ActionButton onClick={() => void advancePayment()} disabled={loading}>
              Run synthetic payment cycle <ArrowRight size={16} />
            </ActionButton>
          </div>
        )}
      </section>

      <section
        className="workspace-section workspace-grid"
        aria-label="Evidence and grievance tools"
      >
        <div className="evidence-panel">
          <header className="card-header">
            <div>
              <span className="eyebrow">Evidence</span>
              <h2>Synthetic document reading</h2>
            </div>
            <FileCheck2 size={22} aria-hidden="true" />
          </header>
          <p>
            Upload only a visibly watermarked synthetic text, JSON or Markdown file. The model may
            extract fields; deterministic code decides relevance.
          </p>
          <div className="evidence-actions">
            <label className="button button--secondary file-upload-button">
              <Upload size={16} />
              Upload synthetic file
              <input
                className="sr-only"
                type="file"
                accept=".txt,.json,.md,text/plain,application/json,text/markdown"
                onChange={(event) => void readEvidence(event)}
                disabled={loading}
              />
            </label>
            <ActionButton
              variant="ghost"
              onClick={() =>
                void uploadEvidence("synthetic-bank-confirmation.txt", "text/plain", sampleEvidence)
              }
              disabled={loading}
            >
              Use sample
            </ActionButton>
          </div>
          <div className="evidence-list">
            {activeCase.evidence.map((item) => (
              <article key={item.evidenceId}>
                <FileText size={18} />
                <span>
                  <strong>{item.title}</strong>
                  <small>
                    {item.extractionMode.replaceAll("_", " ")} ·{" "}
                    {item.usefulness.replaceAll("_", " ")}
                  </small>
                  <p>{item.summary}</p>
                </span>
                <LabelChip tone="synthetic">SYNTHETIC</LabelChip>
              </article>
            ))}
          </div>
        </div>

        <div className="packet-panel" id="packet-panel">
          <header className="card-header">
            <div>
              <span className="eyebrow">Escalation</span>
              <h2>Draft query packet</h2>
            </div>
            <FileText size={22} aria-hidden="true" />
          </header>
          {!activeCase.packet ? (
            packetReady ? (
              <>
                <p>
                  This unresolved synthetic case is ready for a factual draft packet. Review it
                  before using any official channel. Nothing is submitted.
                </p>
                <ActionButton onClick={() => void generatePacket()} disabled={loading}>
                  Generate synthetic draft
                </ActionButton>
              </>
            ) : (
              <div className="packet-not-ready">
                <strong>Escalation is not ready yet</strong>
                <p>
                  Complete the current recovery actions and run the mocked recheck first. A packet
                  appears only if the synthetic case remains unresolved.
                </p>
              </div>
            )
          ) : (
            <div className="packet-preview">
              <div className="packet-preview__watermark">{activeCase.packet.packetLabel}</div>
              <small>{activeCase.packet.packetId}</small>
              <h3>PM-KISAN-like payment query</h3>
              <p>{activeCase.packet.issueSummary}</p>
              <dl>
                <div>
                  <dt>Case</dt>
                  <dd>{activeCase.packet.caseAlias}</dd>
                </div>
                <div>
                  <dt>Unresolved</dt>
                  <dd>{activeCase.packet.unresolvedBlockers.length}</dd>
                </div>
                <div>
                  <dt>Evidence</dt>
                  <dd>{activeCase.packet.evidenceList.length}</dd>
                </div>
                <div>
                  <dt>Filed</dt>
                  <dd>NO</dd>
                </div>
              </dl>
              <div className="packet-preview__sections">
                <section>
                  <strong>Unresolved blockers</strong>
                  <ul>
                    {activeCase.packet.unresolvedBlockers.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
                <section>
                  <strong>Evidence included</strong>
                  <ul>
                    {activeCase.packet.evidenceList.map((item) => (
                      <li key={item.evidenceId}>{item.title}</li>
                    ))}
                  </ul>
                </section>
                <details>
                  <summary>View packet timeline ({activeCase.packet.timeline.length})</summary>
                  <ol>
                    {activeCase.packet.timeline.map((item) => (
                      <li key={`${item.at}-${item.event}`}>
                        <time dateTime={item.at}>
                          {new Date(item.at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </time>{" "}
                        {item.summary}
                      </li>
                    ))}
                  </ol>
                </details>
              </div>
              <strong>Requested action</strong>
              <p>{activeCase.packet.requestedAction}</p>
              <footer>
                <ActionButton variant="secondary" onClick={() => void copyPacket()}>
                  <Copy size={15} /> {copied ? "Copied" : "Copy"}
                </ActionButton>
                <ActionButton variant="secondary" onClick={downloadPacket}>
                  <Download size={15} /> Download
                </ActionButton>
              </footer>
            </div>
          )}
        </div>
      </section>

      <section className="workspace-section" aria-labelledby="timeline-title">
        <header className="card-header">
          <div>
            <span className="eyebrow">Audit trail</span>
            <h2 id="timeline-title">Case timeline</h2>
          </div>
          <LabelChip tone="neutral">{activeCase.events.length} events</LabelChip>
        </header>
        <ol className="timeline">
          {[...activeCase.events].reverse().map((event) => (
            <li key={event.eventId}>
              <span className="timeline__marker" aria-hidden="true" />
              <time dateTime={event.createdAt}>
                {new Date(event.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </time>
              <div>
                <strong>{event.eventType.replaceAll("_", " ")}</strong>
                <p>{event.summary}</p>
                <small>
                  {event.stateMachine} · {event.confidence.replaceAll("_", " ")}
                </small>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </article>
  );
}

function formatInstallment(period: "APR_JUL" | "AUG_NOV" | "DEC_MAR"): string {
  const labels = {
    APR_JUL: "April–July",
    AUG_NOV: "August–November",
    DEC_MAR: "December–March",
  } as const;
  return labels[period];
}

function formatConfidence(confidence: string): string {
  const labels: Record<string, string> = {
    VERIFIED_OFFICIAL: "VERIFIED SOURCE BASIS",
    SUPPORTED_OFFICIAL: "SUPPORTED SOURCE BASIS",
    SUPPORTED_SECONDARY: "SECONDARY SOURCE BASIS",
    PROTOTYPE_SYNTHETIC: "SYNTHETIC DEMO RULE",
    UNRESOLVED: "UNRESOLVED",
  };
  return labels[confidence] ?? confidence.replaceAll("_", " ");
}
