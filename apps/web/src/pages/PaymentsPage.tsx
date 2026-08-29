import type { PmkLifecycleState } from "@ks/domain";
import {
  ArrowRight,
  Check,
  Circle,
  CircleAlert,
  Clock3,
  FileQuestion,
  Landmark,
  ReceiptIndianRupee,
  RefreshCcw,
  RotateCcw,
  WalletCards,
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import {
  DetailList,
  ExplainThis,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { deriveRecoveryCasePresentation } from "../components/RecoveryPlan";
import { ActionButton, LabelChip, StatusBadge } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useDemo } from "../context/DemoContext";
import { useLanguage } from "../context/LanguageContext";
import type { CaseDetail } from "../lib/api";
import type { CitizenInstallment, SyntheticCitizenAccount } from "../lib/citizenApi";
import { formatDisplayDate, formatDisplayNumber } from "../lib/format";

export type PaymentTone = "neutral" | "success" | "warning" | "danger" | "info";
export type PaymentDecision = "act" | "wait" | "outcome";

export interface PaymentStatusPresentation {
  label: string;
  tone: PaymentTone;
  icon: "action" | "processing" | "credited" | "returned" | "future" | "absent";
  summary: string;
  source: "Account snapshot" | "Synthetic recovery simulation";
  nextAction: string;
  technicalValue: string;
  decision: PaymentDecision;
}

export interface PaymentPagePresentation {
  account: PaymentStatusPresentation;
  recovery?: PaymentStatusPresentation;
  linkedRecoveryCase?: CaseDetail;
  unrelatedCaseIgnored: boolean;
}

export function paymentInstallmentPresentation(
  installment?: CitizenInstallment,
): PaymentStatusPresentation {
  if (!installment) {
    return {
      label: "No installment record available",
      tone: "neutral",
      icon: "absent",
      summary: "The account snapshot contains no installment record, so no amount is assumed.",
      source: "Account snapshot",
      nextAction: "Review available services or try loading the account again.",
      technicalValue: "ABSENT",
      decision: "wait",
    };
  }

  switch (installment.status) {
    case "RETURNED_SYNTHETIC":
      return {
        label: "Returned by the synthetic bank response",
        tone: "danger",
        icon: "returned",
        summary:
          installment.reason ??
          "The account snapshot records a returned payment. It is not shown as credited.",
        source: "Account snapshot",
        nextAction: "Check the return reason and open recovery guidance.",
        technicalValue: installment.status,
        decision: "act",
      };
    case "ACTION_NEEDED":
      return {
        label: "Action needed",
        tone: "warning",
        icon: "action",
        summary:
          installment.reason ??
          "The account snapshot says a prerequisite needs attention before this installment can continue.",
        source: "Account snapshot",
        nextAction: "Check likely reasons and follow the first actor-owned step.",
        technicalValue: installment.status,
        decision: "act",
      };
    case "PROCESSING":
      return {
        label: "Processing",
        tone: "info",
        icon: "processing",
        summary:
          installment.reason ??
          "The installment is in a synthetic processing state. Processing is not evidence of credit.",
        source: "Account snapshot",
        nextAction: "Wait for the next account snapshot and review the payment journey.",
        technicalValue: installment.status,
        decision: "wait",
      };
    case "NOT_STARTED":
      return {
        label: "Not started",
        tone: "neutral",
        icon: "future",
        summary:
          installment.reason ??
          "The installment has not entered payment processing in this account snapshot.",
        source: "Account snapshot",
        nextAction: "Review prerequisites and the financial-year eKYC snapshot.",
        technicalValue: installment.status,
        decision: "wait",
      };
    case "CREDITED_SYNTHETIC":
      return {
        label: "Credited in this synthetic account snapshot",
        tone: "success",
        icon: "credited",
        summary:
          installment.reason ??
          "This installment record is credited in the synthetic account snapshot.",
        source: "Account snapshot",
        nextAction: "Review the credited date and synthetic UTR in installment details.",
        technicalValue: installment.status,
        decision: "outcome",
      };
    default:
      return assertNever(installment.status);
  }
}

export function derivePaymentPresentation(
  accountSnapshot: SyntheticCitizenAccount,
  activeCase?: CaseDetail,
): PaymentPagePresentation {
  const account = paymentInstallmentPresentation(accountSnapshot.installments[0]);
  const linkedRecoveryCase =
    activeCase && accountSnapshot.linkedCaseId === activeCase.caseId ? activeCase : undefined;
  const unrelatedCaseIgnored = Boolean(activeCase && !linkedRecoveryCase);

  if (!linkedRecoveryCase) {
    return { account, linkedRecoveryCase, unrelatedCaseIgnored };
  }

  const recovery = deriveRecoveryCasePresentation(linkedRecoveryCase).status;
  return {
    account,
    recovery: {
      label: recovery.label,
      tone: recovery.tone,
      icon:
        recovery.icon === "outcome"
          ? "credited"
          : recovery.icon === "action"
            ? "action"
            : recovery.icon === "warning"
              ? "returned"
              : "processing",
      summary: recovery.summary,
      source: recovery.source,
      nextAction: recovery.nextAction,
      technicalValue: recovery.technicalValue,
      decision:
        recovery.icon === "action" || recovery.icon === "warning"
          ? "act"
          : recovery.icon === "outcome"
            ? "outcome"
            : "wait",
    },
    linkedRecoveryCase,
    unrelatedCaseIgnored,
  };
}

export function PaymentsPage() {
  const { account, error, refreshCitizen } = useCitizen();
  const {
    activeCase,
    sendMessage,
    initializeDemo,
    selectCase,
    advancePaymentStep,
    loading,
    error: demoError,
  } = useDemo();
  const { t } = useLanguage();
  const location = useLocation();
  const initiated = useRef(false);
  const recoveryRef = useRef<HTMLElement>(null);
  const queuedRecoveryMessage = useRef<string | undefined>(undefined);
  const focusRecoveryWhenReady = useRef(false);
  const [historyYear, setHistoryYear] = useState("ALL");
  const [startingRecovery, setStartingRecovery] = useState(false);
  const [recoveryError, setRecoveryError] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState("");
  const [advancingStage, setAdvancingStage] = useState(false);
  const [stageError, setStageError] = useState("");
  const assistance = location.state as
    | { assistance?: { serviceId?: string; query?: string; label?: string } }
    | undefined;
  const presentation = account ? derivePaymentPresentation(account, activeCase) : undefined;
  const linkedRecoveryCase = presentation?.linkedRecoveryCase;

  const beginRecovery = useCallback(
    async (message = "PM Kisan ka paisa nahi aaya") => {
      if (!account || startingRecovery) {
        return;
      }
      setStartingRecovery(true);
      setRecoveryError("");
      setRecoveryStatus("Starting the synthetic recovery check…");
      focusRecoveryWhenReady.current = true;
      let delegatedToQueuedMessage = false;
      try {
        const activeCaseIsUnrelated =
          Boolean(activeCase) &&
          Boolean(account.linkedCaseId) &&
          activeCase?.caseId !== account.linkedCaseId;
        if (activeCaseIsUnrelated) {
          queuedRecoveryMessage.current = message;
          const createdCase = await initializeDemo("SYNTH-PMK-001");
          if (account.linkedCaseId && createdCase.caseId !== account.linkedCaseId) {
            queuedRecoveryMessage.current = undefined;
            throw new Error("The new recovery case did not match this account.");
          }
          delegatedToQueuedMessage = true;
          return;
        }

        await sendMessage(message);
        setRecoveryStatus("Synthetic recovery output is ready.");
      } catch {
        queuedRecoveryMessage.current = undefined;
        focusRecoveryWhenReady.current = false;
        setRecoveryError(
          "The recovery check could not start. The account snapshot is unchanged; try again.",
        );
        setRecoveryStatus("");
      } finally {
        if (!delegatedToQueuedMessage) {
          setStartingRecovery(false);
        }
      }
    },
    [account, activeCase, initializeDemo, sendMessage, startingRecovery],
  );

  useEffect(() => {
    const message = queuedRecoveryMessage.current;
    if (!message || !account?.linkedCaseId || activeCase?.caseId !== account.linkedCaseId) {
      return;
    }
    queuedRecoveryMessage.current = undefined;
    void sendMessage(message)
      .then(() => {
        setRecoveryStatus("Synthetic recovery output is ready.");
      })
      .catch(() => {
        focusRecoveryWhenReady.current = false;
        setRecoveryError(
          "The recovery check could not finish. The account snapshot is unchanged; try again.",
        );
        setRecoveryStatus("");
      })
      .finally(() => {
        setStartingRecovery(false);
      });
  }, [account?.linkedCaseId, activeCase?.caseId, sendMessage]);

  useEffect(() => {
    if (!focusRecoveryWhenReady.current || startingRecovery || !linkedRecoveryCase) {
      return;
    }
    focusRecoveryWhenReady.current = false;
    const frame = window.requestAnimationFrame(() => {
      const heading = recoveryRef.current?.querySelector<HTMLElement>("[data-recovery-heading]");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [linkedRecoveryCase, startingRecovery]);

  useEffect(() => {
    if (
      initiated.current ||
      !account ||
      !assistance?.assistance ||
      !["PAYMENT_STATUS", "PAYMENT_RECOVERY"].includes(assistance.assistance.serviceId ?? "")
    ) {
      return;
    }
    initiated.current = true;
    if (
      linkedRecoveryCase &&
      (linkedRecoveryCase.tasks.length || linkedRecoveryCase.diagnosis.length)
    ) {
      setRecoveryStatus("The linked synthetic recovery case is already open.");
      return;
    }
    void beginRecovery(assistance.assistance.query || "PM Kisan ka paisa nahi aaya");
  }, [account, assistance, beginRecovery, linkedRecoveryCase]);

  const loadLinkedRecovery = async () => {
    if (!account?.linkedCaseId || startingRecovery) {
      return;
    }
    setStartingRecovery(true);
    setRecoveryError("");
    setRecoveryStatus("Loading the recovery case linked to this account…");
    focusRecoveryWhenReady.current = true;
    try {
      const selected = await selectCase(account.linkedCaseId);
      if (selected.caseId !== account.linkedCaseId) {
        throw new Error("The returned case was not linked to this account.");
      }
      setRecoveryStatus("Linked synthetic recovery case loaded.");
    } catch {
      focusRecoveryWhenReady.current = false;
      setRecoveryError(
        "The linked recovery case could not be loaded. No unrelated case was substituted.",
      );
      setRecoveryStatus("");
    } finally {
      setStartingRecovery(false);
    }
  };

  const advanceStage = async () => {
    if (advancingStage || loading) {
      return;
    }
    setAdvancingStage(true);
    setStageError("");
    try {
      await advancePaymentStep();
    } catch {
      setStageError("The synthetic stage could not advance. The current stage remains unchanged.");
    } finally {
      setAdvancingStage(false);
    }
  };

  if (!account || !presentation) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <WalletCards size={22} aria-hidden="true" />
        <h1>{error ? "We could not load your payments" : "Checking your synthetic payments"}</h1>
        <p>
          {error || "Preparing the latest installment, payment journey, and any recovery actions…"}
        </p>
        {error && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading payments again
          </ActionButton>
        )}
      </div>
    );
  }

  const latest = account.installments[0];
  const historyYears = ["ALL", ...new Set(account.installments.map((item) => item.financialYear))];
  const visibleInstallments = account.installments.filter(
    (item) => historyYear === "ALL" || item.financialYear === historyYear,
  );
  const currentFinancialYear = latest?.financialYear;
  const currentInstallments = currentFinancialYear
    ? visibleInstallments.filter((item) => item.financialYear === currentFinancialYear)
    : [];
  const olderInstallments = visibleInstallments.filter(
    (item) => item.financialYear !== currentFinancialYear,
  );
  const journeySteps = linkedRecoveryCase
    ? recoveryPaymentSteps(
        linkedRecoveryCase.currentPmkState,
        linkedRecoveryCase.activeFailureIds.length,
      )
    : accountPaymentSteps(latest);
  const journeySource = linkedRecoveryCase
    ? "Synthetic recovery simulation"
    : "Latest account snapshot";
  const ekyc = eKycPresentation(account.eKyc.status);
  const canAdvancePaymentExample =
    linkedRecoveryCase &&
    linkedRecoveryCase.activeFailureIds.length === 0 &&
    linkedRecoveryCase.currentPmkState !== "PMK_LIFECYCLE_PAYMENT_CREDITED";

  return (
    <div className="payments-page">
      <ServicePageHeader
        eyebrow="Payment Centre"
        title={t("payments.title")}
        description={t("payments.description")}
        status="SYNTHETIC ACCOUNT"
        statusTone="synthetic"
        backTo="/app"
        backLabel="Home"
      />

      {assistance?.assistance && (
        <div className="context-route-banner" role="status">
          <CircleAlert size={20} aria-hidden="true" />
          <div>
            <small>KISAN SAHAYAK UNDERSTOOD</small>
            <strong>Looks like you are here because your payment is missing.</strong>
            <p>Payment Centre opened the account snapshot and kept recovery separate.</p>
          </div>
        </div>
      )}

      <ServicePageLayout>
        <PaymentSnapshotCard
          installment={latest}
          accountUpdatedAt={account.updatedAt}
          presentation={presentation.account}
          busy={startingRecovery || loading}
          onStartRecovery={() => void beginRecovery()}
        />

        <section
          ref={recoveryRef}
          id="embedded-recovery"
          className="embedded-recovery"
          aria-label="Current recovery"
        >
          {linkedRecoveryCase ? (
            <CaseWorkspace variant="embedded" caseDetail={linkedRecoveryCase} />
          ) : (
            <PaymentRecoveryPlaceholder
              account={account}
              unrelatedCaseIgnored={presentation.unrelatedCaseIgnored}
              activeCase={activeCase}
              busy={startingRecovery || loading}
              error={recoveryError}
              onStart={() => void beginRecovery()}
              onLoadLinked={() => void loadLinkedRecovery()}
            />
          )}
        </section>

        {(recoveryStatus || (recoveryError && linkedRecoveryCase)) && (
          <p
            className={recoveryError ? "payment-recovery-summary__error" : "sr-only"}
            role={recoveryError ? "alert" : "status"}
          >
            {recoveryError || recoveryStatus}
          </p>
        )}

        <ServicePanel
          title={linkedRecoveryCase ? "Recovery simulation journey" : "Account snapshot journey"}
          eyebrow={journeySource}
          id="payment-journey-title"
        >
          <PaymentJourney steps={journeySteps} />
          <p className="service-panel-note">
            No real FTO, PFMS, or bank system is checked. The exact source state remains available
            in the current recovery or installment details.
          </p>
        </ServicePanel>

        {canAdvancePaymentExample && (
          <ServicePanel
            title="Advance the payment example"
            eyebrow="One saved synthetic stage at a time"
          >
            <div className="payment-stage-control" aria-busy={advancingStage || loading}>
              <span className="payment-stage-control__icon" aria-hidden="true">
                <ReceiptIndianRupee size={22} />
              </span>
              <div>
                <small>CURRENT SYNTHETIC STAGE</small>
                <strong>{friendlyLifecycle(linkedRecoveryCase.currentPmkState)}</strong>
                <p>
                  Each action records one synthetic processing stage. It does not move real money
                  and never advances automatically.
                </p>
              </div>
              <ActionButton
                onClick={() => void advanceStage()}
                disabled={advancingStage || loading}
              >
                {advancingStage || loading
                  ? "Advancing one synthetic stage…"
                  : "Show the next synthetic stage"}
                <ArrowRight size={16} aria-hidden="true" />
              </ActionButton>
            </div>
            {(stageError || demoError) && (
              <p className="payment-stage-control__error" role="alert">
                <CircleAlert size={16} aria-hidden="true" /> {stageError || demoError}
              </p>
            )}
          </ServicePanel>
        )}

        <ServicePanel
          title="Financial-year eKYC"
          eyebrow="Account snapshot prerequisite"
          id="fy-ekyc-title"
        >
          <div className="payment-ekyc-card" data-tone={ekyc.tone}>
            <span className="payment-ekyc-card__icon" aria-hidden="true">
              {ekyc.icon}
            </span>
            <div>
              <StatusBadge tone={ekyc.tone}>{ekyc.label}</StatusBadge>
              <strong>{account.eKyc.financialYear}</strong>
              <p>{ekyc.summary}</p>
              <small>
                Account snapshot checked {formatDisplayDate(account.eKyc.lastCheckedAt)}. A recovery
                simulation never rewrites this value.
              </small>
            </div>
            <Link className="button button--secondary" to="/ekyc">
              Open eKYC Centre <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </ServicePanel>

        <ServicePanel
          title="Installment history"
          eyebrow="Current financial year first"
          id="installment-history-title"
        >
          <fieldset className="payment-history-filter">
            <legend className="sr-only">Filter installment history by financial year</legend>
            {historyYears.map((year) => (
              <button
                type="button"
                key={year}
                className={historyYear === year ? "is-active" : ""}
                aria-pressed={historyYear === year}
                onClick={() => setHistoryYear(year)}
              >
                {year === "ALL" ? "All years" : year}
              </button>
            ))}
          </fieldset>

          {visibleInstallments.length === 0 ? (
            <div className="payment-recovery-summary">
              <FileQuestion size={22} aria-hidden="true" />
              <div>
                <h3>No installments for this financial year</h3>
                <p>No amount or status is fabricated when the filter has no matching record.</p>
                {historyYear !== "ALL" && (
                  <ActionButton variant="secondary" onClick={() => setHistoryYear("ALL")}>
                    <RotateCcw size={16} aria-hidden="true" /> Show all years
                  </ActionButton>
                )}
              </div>
            </div>
          ) : (
            <>
              {currentInstallments.length > 0 && (
                <PaymentHistoryGroup
                  title={`Current financial year · ${currentFinancialYear}`}
                  installments={currentInstallments}
                />
              )}
              {olderInstallments.length > 0 && (
                <PaymentHistoryGroup
                  title={
                    historyYear === "ALL"
                      ? "Older installment records"
                      : `${historyYear} installment records`
                  }
                  installments={olderInstallments}
                />
              )}
            </>
          )}
        </ServicePanel>

        <ServicePanel title="Payment details and help" eyebrow="Terms, source, and boundaries">
          <div className="payment-help">
            <details>
              <summary>Explain UTR, DBT, and FTO</summary>
              <div className="term-help-list">
                <ExplainThis term="utr" />
                <ExplainThis term="dbt" />
                <ExplainThis term="fto" />
              </div>
            </details>
            <details>
              <summary>Account snapshot technical source</summary>
              <DetailList
                items={[
                  { label: "Account source", value: "Canonical synthetic citizen account" },
                  { label: "Latest status value", value: presentation.account.technicalValue },
                  { label: "Snapshot updated", value: formatDisplayDate(account.updatedAt) },
                  {
                    label: "Linked recovery",
                    value: account.linkedCaseId
                      ? linkedRecoveryCase
                        ? `Loaded as ${linkedRecoveryCase.caseAlias}`
                        : "Linked case is not currently loaded"
                      : "No linked case ID in this snapshot",
                  },
                ]}
              />
            </details>
            <PrototypeBoundaryCard />
          </div>
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function PaymentSnapshotCard({
  installment,
  accountUpdatedAt,
  presentation,
  busy,
  onStartRecovery,
}: {
  installment?: CitizenInstallment;
  accountUpdatedAt: string;
  presentation: PaymentStatusPresentation;
  busy: boolean;
  onStartRecovery: () => void;
}) {
  return (
    <article className="payment-snapshot-card" aria-labelledby="payment-snapshot-title">
      <header className="payment-snapshot-card__header">
        <div className="payment-snapshot-card__identity">
          <small className="payment-status-source">Latest installment · account snapshot</small>
          <h2 id="payment-snapshot-title" className="payment-snapshot-card__period">
            {installment
              ? `${installment.period} · ${installment.financialYear}`
              : "No period recorded"}
          </h2>
          {installment && (
            <span className="payment-snapshot-card__amount">
              <strong>₹{formatDisplayNumber(installment.amountInr)}</strong>
              <small>installment amount</small>
            </span>
          )}
        </div>
        <small>
          Snapshot updated{" "}
          <time dateTime={accountUpdatedAt}>{formatDisplayDate(accountUpdatedAt)}</time>
        </small>
      </header>

      <div className="payment-snapshot-card__status">
        <span aria-hidden="true">{paymentStatusIcon(presentation.icon)}</span>
        <div>
          <StatusBadge tone={presentation.tone}>{presentation.label}</StatusBadge>
          <small>{presentation.source}</small>
        </div>
      </div>

      <div className="payment-snapshot-card__decision" data-decision={presentation.decision}>
        <LabelChip
          tone={
            presentation.decision === "act"
              ? "warning"
              : presentation.decision === "outcome"
                ? "success"
                : "future"
          }
        >
          {presentation.decision === "act"
            ? "ACT"
            : presentation.decision === "outcome"
              ? "OUTCOME"
              : "WAIT"}
        </LabelChip>
        <div>
          <strong>
            {presentation.decision === "act"
              ? "Take the next named step"
              : presentation.decision === "outcome"
                ? "Review the recorded outcome"
                : "Wait and review the current stage"}
          </strong>
          <p>{presentation.summary}</p>
          <small>Reason: {presentation.nextAction}</small>
        </div>
      </div>

      <footer className="payment-snapshot-card__action">
        {presentation.decision === "act" ? (
          <ActionButton onClick={onStartRecovery} disabled={busy}>
            <RefreshCcw size={16} aria-hidden="true" />
            {busy ? "Starting recovery check…" : "Check likely reasons"}
          </ActionButton>
        ) : presentation.decision === "outcome" ? (
          <a className="button button--primary" href="#installment-history-title">
            Review installment details <ArrowRight size={16} aria-hidden="true" />
          </a>
        ) : installment?.status === "NOT_STARTED" ? (
          <Link className="button button--primary" to="/ekyc">
            Review prerequisites <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ) : installment ? (
          <a className="button button--primary" href="#payment-journey-title">
            Review payment journey <ArrowRight size={16} aria-hidden="true" />
          </a>
        ) : (
          <Link className="button button--primary" to="/services">
            View payment services <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </footer>
    </article>
  );
}

function PaymentRecoveryPlaceholder({
  account,
  unrelatedCaseIgnored,
  activeCase,
  busy,
  error,
  onStart,
  onLoadLinked,
}: {
  account: SyntheticCitizenAccount;
  unrelatedCaseIgnored: boolean;
  activeCase?: CaseDetail;
  busy: boolean;
  error: string;
  onStart: () => void;
  onLoadLinked: () => void;
}) {
  return (
    <article className="payment-recovery-summary" aria-labelledby="payment-recovery-summary-title">
      <header className="payment-recovery-summary__header">
        <div className="payment-recovery-summary__copy">
          <small>RECOVERY CASE · SYNTHETIC SIMULATION</small>
          <h2 id="payment-recovery-summary-title">Current recovery</h2>
          <p>
            {unrelatedCaseIgnored
              ? `Case ${activeCase?.caseAlias ?? "from another account"} is open elsewhere. It cannot change this payment snapshot.`
              : account.linkedCaseId
                ? "This account has a linked recovery reference, but that case is not currently loaded."
                : "No recovery case is loaded. The account snapshot above remains the source of payment status."}
          </p>
        </div>
        <StatusBadge tone={unrelatedCaseIgnored ? "warning" : "neutral"}>
          {unrelatedCaseIgnored ? "UNRELATED CASE IGNORED" : "NO CASE LOADED"}
        </StatusBadge>
      </header>
      <div className="payment-recovery-summary__actions">
        {account.linkedCaseId && (
          <ActionButton variant="secondary" onClick={onLoadLinked} disabled={busy}>
            {busy ? "Loading linked case…" : "Load linked recovery"}
          </ActionButton>
        )}
        <ActionButton onClick={onStart} disabled={busy}>
          <RefreshCcw size={16} aria-hidden="true" />
          {busy ? "Starting recovery check…" : "Start a recovery check"}
        </ActionButton>
      </div>
      {error && (
        <p className="payment-recovery-summary__error" role="alert">
          <CircleAlert size={16} aria-hidden="true" /> {error}
        </p>
      )}
    </article>
  );
}

interface PaymentJourneyStep {
  id: string;
  label: string;
  status: "complete" | "current" | "pending" | "attention";
  description?: string;
}

function PaymentJourney({ steps }: { steps: readonly PaymentJourneyStep[] }) {
  return (
    <ol className="payment-journey" aria-label="Synthetic installment stages">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className={`is-${step.status}`}
          aria-current={step.status === "current" ? "step" : undefined}
        >
          <span className="payment-journey__marker" aria-hidden="true">
            {step.status === "complete" ? (
              <Check size={15} />
            ) : step.status === "pending" ? (
              <Circle size={13} />
            ) : step.status === "attention" ? (
              <CircleAlert size={15} />
            ) : (
              index + 1
            )}
          </span>
          <div>
            <strong>{step.label}</strong>
            <span className="payment-journey__state">
              {step.status === "complete"
                ? "Completed in this source"
                : step.status === "current"
                  ? "Current source stage"
                  : step.status === "attention"
                    ? "Needs review"
                    : "Not reached"}
            </span>
            {step.description && <small>{step.description}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function PaymentHistoryGroup({
  title,
  installments,
}: {
  title: string;
  installments: CitizenInstallment[];
}) {
  return (
    <section className="payment-history-group">
      <h3>{title}</h3>
      <div className="payment-history-list">
        {installments.map((installment) => {
          const status = paymentInstallmentPresentation(installment);
          return (
            <article
              className="payment-history-item"
              data-tone={status.tone}
              key={installment.installmentId}
            >
              <div className="payment-history-item__summary">
                <small>
                  {ordinal(installment.installmentNumber)} installment · {installment.financialYear}
                </small>
                <strong>₹{formatDisplayNumber(installment.amountInr)}</strong>
                <p>{installment.period}</p>
              </div>
              <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
              <details>
                <summary>View payment details</summary>
                <DetailList
                  items={[
                    { label: "Payment status", value: status.label },
                    { label: "Bank name", value: installment.bankAlias },
                    { label: "UTR No.", value: installment.utrReference ?? "Not generated" },
                    { label: "Payment mode", value: installment.paymentMode },
                    {
                      label: "Account credited",
                      value:
                        installment.status === "CREDITED_SYNTHETIC"
                          ? "Yes — synthetic account snapshot"
                          : "No",
                    },
                    {
                      label: "Credited on",
                      value: installment.creditedAt
                        ? formatDisplayDate(installment.creditedAt)
                        : "Not credited",
                    },
                    { label: "Exact status value", value: status.technicalValue },
                  ]}
                />
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function accountPaymentSteps(installment?: CitizenInstallment): PaymentJourneyStep[] {
  return (
    installment?.stages.map((stage) => ({
      id: stage.id,
      label: stage.label,
      status:
        stage.status === "COMPLETE"
          ? "complete"
          : stage.status === "CURRENT"
            ? "current"
            : stage.status === "ATTENTION"
              ? "attention"
              : "pending",
      description:
        stage.status === "ATTENTION"
          ? "This account-snapshot stage needs review."
          : stage.at
            ? formatDisplayDate(stage.at)
            : undefined,
    })) ?? []
  );
}

function recoveryPaymentSteps(
  state: PmkLifecycleState,
  blockerCount: number,
): PaymentJourneyStep[] {
  const steps = [
    "Registration",
    "State and beneficiary verification",
    "Land, eKYC, bank, and physical prerequisites",
    "FTO, sanction, and PFMS processing",
    "Bank response",
    "Outcome",
  ] as const;
  let statuses: PaymentJourneyStep["status"][];
  let description: string;

  switch (state) {
    case "PMK_LIFECYCLE_NOT_REGISTERED":
      statuses = ["attention", "pending", "pending", "pending", "pending", "pending"];
      description = "Registration is not present in this synthetic case.";
      break;
    case "PMK_LIFECYCLE_REGISTRATION_STARTED":
      statuses = ["current", "pending", "pending", "pending", "pending", "pending"];
      description = "Registration has started but is not complete.";
      break;
    case "PMK_LIFECYCLE_PENDING_STATE_VERIFICATION":
    case "PMK_LIFECYCLE_BENEFICIARY_UPLOADED":
      statuses = ["complete", "current", "pending", "pending", "pending", "pending"];
      description =
        state === "PMK_LIFECYCLE_BENEFICIARY_UPLOADED"
          ? "The record is uploaded; that is not payment approval."
          : "State verification is pending.";
      break;
    case "PMK_LIFECYCLE_LAND_SEEDING_PENDING":
    case "PMK_LIFECYCLE_EKYC_PENDING":
    case "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING":
    case "PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING":
      statuses = ["complete", "complete", "attention", "pending", "pending", "pending"];
      description = `${blockerCount || 1} visible prerequisite ${
        blockerCount === 1 ? "needs" : "prerequisites need"
      } review.`;
      break;
    case "PMK_LIFECYCLE_PREREQUISITES_VERIFIED":
      statuses = ["complete", "complete", "complete", "current", "pending", "pending"];
      description = "Visible synthetic prerequisites are clear; processing has not completed.";
      break;
    case "PMK_LIFECYCLE_FTO_PENDING":
    case "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE":
    case "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED":
    case "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING":
      statuses = ["complete", "complete", "complete", "current", "pending", "pending"];
      description = "A synthetic processing state is recorded; credit is not implied.";
      break;
    case "PMK_LIFECYCLE_BANK_RESPONSE_PENDING":
      statuses = ["complete", "complete", "complete", "complete", "current", "pending"];
      description = "Waiting for the synthetic bank response.";
      break;
    case "PMK_LIFECYCLE_PAYMENT_CREDITED":
      statuses = ["complete", "complete", "complete", "complete", "complete", "complete"];
      description =
        blockerCount > 0
          ? "The lifecycle says credited, but active blockers prevent a success presentation."
          : "Synthetic lifecycle outcome only.";
      break;
    case "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED":
      statuses = ["complete", "complete", "complete", "complete", "attention", "current"];
      description = "The synthetic bank outcome was returned or rejected.";
      break;
    case "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING":
      statuses = ["complete", "current", "pending", "pending", "pending", "pending"];
      description = "State verification is being reprocessed.";
      break;
    case "PMK_LIFECYCLE_GRIEVANCE_QUERY_READY":
      statuses = ["pending", "pending", "pending", "pending", "pending", "current"];
      description = "A factual query may be reviewed; nothing has been filed.";
      break;
    case "PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION":
      statuses = ["pending", "attention", "pending", "pending", "pending", "current"];
      description = "The synthetic source records exclusion; this UI cannot change that decision.";
      break;
    case "PMK_LIFECYCLE_CLOSED":
      statuses = ["pending", "pending", "pending", "pending", "pending", "current"];
      description = "The synthetic case is closed outside this recovery path.";
      break;
    default:
      return assertNever(state);
  }

  return steps.map((label, index) => ({
    id: label.toLocaleLowerCase().replaceAll(/[^a-z]+/g, "-"),
    label,
    status: statuses[index] ?? "pending",
    description:
      statuses[index] === "current" || statuses[index] === "attention" ? description : undefined,
  }));
}

function eKycPresentation(status: SyntheticCitizenAccount["eKyc"]["status"]): {
  label: string;
  tone: PaymentTone;
  summary: string;
  icon: ReactNode;
} {
  switch (status) {
    case "DONE":
      return {
        label: "Completed in account snapshot",
        tone: "success",
        summary: "Financial-year eKYC is complete in this synthetic account snapshot.",
        icon: <Check size={19} />,
      };
    case "NOT_DONE":
      return {
        label: "Action needed in account snapshot",
        tone: "warning",
        summary: "Financial-year eKYC is not complete in this account snapshot.",
        icon: <Landmark size={19} />,
      };
    case "PENDING":
      return {
        label: "Pending in account snapshot",
        tone: "info",
        summary: "The account snapshot records eKYC as pending, not completed.",
        icon: <Clock3 size={19} />,
      };
    case "FAILED":
      return {
        label: "Failed in account snapshot",
        tone: "danger",
        summary: "The account snapshot records a failed eKYC state that needs review.",
        icon: <CircleAlert size={19} />,
      };
    default:
      return assertNever(status);
  }
}

function paymentStatusIcon(icon: PaymentStatusPresentation["icon"]) {
  switch (icon) {
    case "action":
      return <CircleAlert size={22} />;
    case "processing":
      return <Clock3 size={22} />;
    case "credited":
      return <Check size={22} />;
    case "returned":
      return <RotateCcw size={22} />;
    case "future":
      return <Circle size={22} />;
    case "absent":
      return <FileQuestion size={22} />;
    default:
      return assertNever(icon);
  }
}

function friendlyLifecycle(value: PmkLifecycleState): string {
  return value.replace("PMK_LIFECYCLE_", "").replaceAll("_", " ").toLocaleLowerCase();
}

function ordinal(value: number): string {
  const suffix =
    value % 100 >= 11 && value % 100 <= 13
      ? "th"
      : value % 10 === 1
        ? "st"
        : value % 10 === 2
          ? "nd"
          : value % 10 === 3
            ? "rd"
            : "th";
  return `${value}${suffix}`;
}

function assertNever(value: never): never {
  throw new Error(`Unhandled payment presentation value: ${String(value)}`);
}
