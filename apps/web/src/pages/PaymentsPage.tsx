import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  Landmark,
  ReceiptIndianRupee,
  RefreshCcw,
  WalletCards,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import {
  DetailList,
  ExplainThis,
  ProgressSteps,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
  StatusCaseCard,
} from "../components/PortalShared";
import { ServiceIllustration } from "../components/ServiceIllustration";
import { ActionButton, LabelChip } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useDemo } from "../context/DemoContext";
import { useLanguage } from "../context/LanguageContext";
import type { CitizenInstallment } from "../lib/citizenApi";
import { formatDisplayDate, formatDisplayNumber } from "../lib/format";

export function PaymentsPage() {
  const { account, error, refreshCitizen } = useCitizen();
  const { activeCase, sendMessage, advancePaymentStep, loading } = useDemo();
  const { t } = useLanguage();
  const location = useLocation();
  const initiated = useRef(false);
  const recoveryRef = useRef<HTMLElement>(null);
  const [historyYear, setHistoryYear] = useState("ALL");
  const assistance = location.state as
    | { assistance?: { serviceId?: string; query?: string; label?: string } }
    | undefined;

  useEffect(() => {
    if (
      initiated.current ||
      activeCase ||
      !assistance?.assistance ||
      !["PAYMENT_STATUS", "PAYMENT_RECOVERY"].includes(assistance.assistance.serviceId ?? "")
    ) {
      return;
    }
    initiated.current = true;
    void sendMessage(assistance.assistance.query || "PM Kisan ka paisa nahi aaya").catch(
      () => undefined,
    );
  }, [activeCase, assistance, sendMessage]);

  if (!account) {
    return (
      <div className="citizen-loading" role="status">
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
  const blockers = activeCase?.diagnosis ?? [];
  const recoveryCredited = activeCase?.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED";
  const actionNeeded =
    !recoveryCredited &&
    (latest?.status === "ACTION_NEEDED" || account.eKyc.status !== "DONE" || blockers.length > 0);
  const accountSteps =
    latest?.stages.map((stage) => ({
      id: stage.id,
      label: stage.label,
      status:
        stage.status === "COMPLETE"
          ? ("complete" as const)
          : stage.status === "CURRENT"
            ? ("current" as const)
            : stage.status === "ATTENTION"
              ? ("attention" as const)
              : ("pending" as const),
      description:
        stage.status === "ATTENTION"
          ? "This stage needs action in the synthetic account."
          : stage.at
            ? formatDisplayDate(stage.at)
            : undefined,
    })) ?? [];
  const steps = activeCase
    ? recoveryPaymentSteps(activeCase.currentPmkState, activeCase.activeFailureIds.length)
    : accountSteps;
  const historyYears = ["ALL", ...new Set(account.installments.map((item) => item.financialYear))];
  const visibleInstallments = account.installments.filter(
    (item) => historyYear === "ALL" || item.financialYear === historyYear,
  );

  const startRecovery = () =>
    void sendMessage("PM Kisan ka paisa nahi aaya").then(() =>
      window.requestAnimationFrame(() => {
        recoveryRef.current?.focus({ preventScroll: true });
        recoveryRef.current?.scrollIntoView({ block: "start" });
      }),
    );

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
            <p>We opened Payment Centre and checked the canonical synthetic account.</p>
          </div>
        </div>
      )}

      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="Payment terms" eyebrow="Explain this">
              <div className="term-help-list">
                <ExplainThis term="utr" />
                <ExplainThis term="dbt" />
                <ExplainThis term="fto" />
              </div>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <StatusCaseCard
          amount="₹2,000"
          status={
            recoveryCredited
              ? "SYNTHETIC CREDITED OUTCOME"
              : actionNeeded
                ? "ACTION NEEDED"
                : installmentStatus(latest)
          }
          statusTone={actionNeeded ? "warning" : "success"}
          why={
            recoveryCredited
              ? "The recovery simulation reached a credited outcome. The original account snapshot below is intentionally not rewritten."
              : blockers.length
                ? `The deterministic recovery engine found ${blockers.length} separate prerequisite${blockers.length === 1 ? "" : "s"} in the synthetic account.`
                : (latest?.reason ??
                  (account.eKyc.status !== "DONE"
                    ? "The account snapshot shows eKYC still needs attention before later stages."
                    : "The visible synthetic stages show the current position of this installment."))
          }
          actions={
            actionNeeded ? (
              <ActionButton onClick={startRecovery} disabled={loading}>
                <RefreshCcw size={16} aria-hidden="true" />{" "}
                {activeCase ? "Refresh recovery plan" : "Check likely reasons"}
              </ActionButton>
            ) : (
              <Link className="button button--secondary" to="/services">
                View related services <ArrowRight size={16} />
              </Link>
            )
          }
        >
          <div className="payment-hero-visual">
            <div>
              {blockers.length > 0 ? (
                <div className="payment-blocker-summary">
                  <strong>What to do first</strong>
                  <p>{blockers[0]?.nextAction}</p>
                  {blockers.length > 1 && <small>Then: {blockers[1]?.nextAction}</small>}
                </div>
              ) : (
                <p className="service-panel-note">
                  This account snapshot and any recovery outcome are shown separately so the
                  prototype never implies a government record changed.
                </p>
              )}
            </div>
            <ServiceIllustration
              kind="payment"
              title="A synthetic two-thousand-rupee payment card with a checked status"
            />
          </div>
        </StatusCaseCard>

        <ServicePanel
          title={activeCase ? "Recovery simulation journey" : "Account snapshot journey"}
          eyebrow={
            activeCase ? "Changes with each saved demo state" : "Latest installment snapshot"
          }
          id="payment-journey-title"
        >
          <ProgressSteps steps={steps} label="Synthetic installment stages" />
          <p className="service-panel-note">
            Stages animate only after a persisted synthetic state change. No real FTO, PFMS, or bank
            system is checked.
          </p>
        </ServicePanel>

        <ServicePanel
          title="Installment history"
          eyebrow="₹2,000 at a time"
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
          <div className="installment-history">
            {visibleInstallments.map((installment) => (
              <article key={installment.installmentId}>
                <span className={`installment-history__icon is-${installmentTone(installment)}`}>
                  {installment.status === "CREDITED_SYNTHETIC" ? (
                    <Check size={17} aria-hidden="true" />
                  ) : installment.status === "ACTION_NEEDED" ? (
                    <CircleAlert size={17} aria-hidden="true" />
                  ) : (
                    <Clock3 size={17} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <small>
                    {ordinal(installment.installmentNumber)} installment ·{" "}
                    {installment.financialYear}
                  </small>
                  <strong>₹{formatDisplayNumber(installment.amountInr)}</strong>
                  <p>{installment.period}</p>
                </div>
                <LabelChip tone={installmentTone(installment)}>
                  {installmentStatus(installment)}
                </LabelChip>
                <details>
                  <summary>View payment details</summary>
                  <DetailList
                    items={[
                      { label: "Payment status", value: installmentStatus(installment) },
                      { label: "Bank name", value: installment.bankAlias },
                      { label: "UTR No.", value: installment.utrReference ?? "Not generated" },
                      { label: "Payment mode", value: installment.paymentMode },
                      {
                        label: "Account credited",
                        value:
                          installment.status === "CREDITED_SYNTHETIC" ? "Yes — synthetic" : "No",
                      },
                      {
                        label: "Credited on",
                        value: installment.creditedAt
                          ? formatDisplayDate(installment.creditedAt)
                          : "Not credited",
                      },
                    ]}
                  />
                </details>
              </article>
            ))}
          </div>
        </ServicePanel>

        <ServicePanel title="Financial-year eKYC" eyebrow="Status prerequisite" id="fy-ekyc-title">
          <div className="fy-ekyc-card">
            <ShieldStatus
              state={
                recoveryCredited
                  ? "snapshot"
                  : account.eKyc.status === "DONE"
                    ? "done"
                    : "attention"
              }
            />
            <div>
              <strong>
                {account.eKyc.financialYear}{" "}
                {recoveryCredited && <LabelChip tone="neutral">ORIGINAL SNAPSHOT</LabelChip>}
              </strong>
              <p>
                {recoveryCredited
                  ? "The original account snapshot remains pending. It is separate from the completed recovery simulation above."
                  : account.eKyc.status === "DONE"
                    ? "Completed in this synthetic account."
                    : "Action needed before the payment path can continue."}
              </p>
            </div>
            <Link to="/ekyc">
              Open eKYC Centre <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </ServicePanel>

        {activeCase &&
          activeCase.activeFailureIds.length === 0 &&
          activeCase.currentPmkState !== "PMK_LIFECYCLE_PAYMENT_CREDITED" && (
            <ServicePanel
              title="Advance the payment example"
              eyebrow="One real demo state at a time"
            >
              <div className="staged-payment-control">
                <ReceiptIndianRupee size={23} aria-hidden="true" />
                <div>
                  <small>CURRENT SYNTHETIC STAGE</small>
                  <strong>
                    {activeCase.currentPmkState.replace("PMK_LIFECYCLE_", "").replaceAll("_", " ")}
                  </strong>
                  <p>
                    Each action records one truthful synthetic processing stage. It does not move
                    real money.
                  </p>
                </div>
                <ActionButton onClick={() => void advancePaymentStep()} disabled={loading}>
                  Show the next synthetic stage <ArrowRight size={16} />
                </ActionButton>
              </div>
            </ServicePanel>
          )}

        {activeCase && (
          <section
            ref={recoveryRef}
            id="embedded-recovery"
            className="embedded-recovery"
            aria-label="Recovery plan"
            tabIndex={-1}
          >
            <CaseWorkspace embedded />
          </section>
        )}
      </ServicePageLayout>
    </div>
  );
}

function recoveryPaymentSteps(state: string, blockerCount: number) {
  const credited = state === "PMK_LIFECYCLE_PAYMENT_CREDITED";
  const bankCurrent = state === "PMK_LIFECYCLE_BANK_RESPONSE_PENDING";
  const processing =
    state.includes("FTO") ||
    state.includes("SANCTION") ||
    state.includes("PFMS") ||
    bankCurrent ||
    credited;
  return [
    {
      id: "eligibility",
      label: "Eligibility record",
      description: "Available in this synthetic case",
      status: "complete" as const,
    },
    {
      id: "verification",
      label: "Required checks",
      description: blockerCount
        ? `${blockerCount} ${blockerCount === 1 ? "check needs" : "checks need"} attention`
        : "Visible synthetic prerequisites are clear",
      status: (blockerCount ? "attention" : "complete") as "attention" | "complete",
    },
    {
      id: "processing",
      label: "Payment processing",
      description: processing ? "Synthetic processing state recorded" : "Starts after checks clear",
      status:
        credited || bankCurrent
          ? ("complete" as const)
          : processing
            ? ("current" as const)
            : ("pending" as const),
    },
    {
      id: "bank",
      label: "Bank response",
      description: bankCurrent ? "Waiting in the synthetic case" : undefined,
      status: credited
        ? ("complete" as const)
        : bankCurrent
          ? ("current" as const)
          : ("pending" as const),
    },
    {
      id: "credited",
      label: "Account credited",
      description: credited ? "Synthetic outcome only" : "Not reached",
      status: credited ? ("complete" as const) : ("pending" as const),
    },
  ];
}

function ShieldStatus({ state }: { state: "done" | "attention" | "snapshot" }) {
  return (
    <span
      className={state === "done" ? "is-done" : state === "snapshot" ? "is-review" : "is-attention"}
    >
      {state === "done" ? (
        <Check size={19} aria-hidden="true" />
      ) : state === "snapshot" ? (
        <Clock3 size={19} aria-hidden="true" />
      ) : (
        <Landmark size={19} aria-hidden="true" />
      )}
    </span>
  );
}

function installmentStatus(installment?: CitizenInstallment): string {
  if (!installment) {
    return "Not available";
  }
  const labels: Record<CitizenInstallment["status"], string> = {
    ACTION_NEEDED: "Action needed",
    PROCESSING: "Processing",
    CREDITED_SYNTHETIC: "Credited",
    RETURNED_SYNTHETIC: "Returned",
    NOT_STARTED: "Not started",
  };
  return labels[installment.status];
}

function installmentTone(
  installment: CitizenInstallment,
): "success" | "warning" | "danger" | "neutral" | "future" {
  if (installment.status === "CREDITED_SYNTHETIC") {
    return "success";
  }
  if (installment.status === "ACTION_NEEDED") {
    return "warning";
  }
  if (installment.status === "PROCESSING") return "future";
  if (installment.status === "RETURNED_SYNTHETIC") {
    return "danger";
  }
  return "neutral";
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
