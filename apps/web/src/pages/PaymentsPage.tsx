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
import { useEffect, useRef } from "react";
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
import { ActionButton, LabelChip } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useDemo } from "../context/DemoContext";
import type { CitizenInstallment } from "../lib/citizenApi";

export function PaymentsPage() {
  const { account } = useCitizen();
  const { activeCase, sendMessage, advancePaymentStep, loading } = useDemo();
  const location = useLocation();
  const initiated = useRef(false);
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
        <h1>Loading synthetic payments</h1>
      </div>
    );
  }

  const latest = account.installments[0];
  const blockers = activeCase?.diagnosis ?? [];
  const actionNeeded = latest?.status === "ACTION_NEEDED" || blockers.length > 0;
  const steps =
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
            ? formatDate(stage.at)
            : undefined,
    })) ?? [];

  const startRecovery = () =>
    void sendMessage("PM Kisan ka paisa nahi aaya").then(() =>
      window.requestAnimationFrame(() =>
        document.getElementById("embedded-recovery")?.scrollIntoView({ block: "start" }),
      ),
    );

  return (
    <div className="payments-page">
      <ServicePageHeader
        eyebrow="Payment Centre"
        title="Your PM-KISAN payments"
        description="Status first, explanation second, technical details when you need them."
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
          status={actionNeeded ? "ACTION NEEDED" : installmentStatus(latest)}
          statusTone={actionNeeded ? "warning" : "success"}
          why={
            blockers.length
              ? `The deterministic recovery engine found ${blockers.length} separate prerequisite${blockers.length === 1 ? "" : "s"} in the synthetic account.`
              : (latest?.reason ??
                "The visible synthetic stages show the current position of this installment.")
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
          {blockers.length > 0 && (
            <div className="payment-blocker-summary">
              <strong>What to do first</strong>
              <p>{blockers[0]?.nextAction}</p>
              {blockers.length > 1 && <small>Then: {blockers[1]?.nextAction}</small>}
            </div>
          )}
        </StatusCaseCard>

        <ServicePanel
          title="Where your latest installment is"
          eyebrow="Payment journey"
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
          <div className="installment-history">
            {account.installments.map((installment) => (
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
                  <strong>₹{installment.amountInr.toLocaleString("en-IN")}</strong>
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
                          ? formatDate(installment.creditedAt)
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
            <ShieldStatus done={account.eKyc.status === "DONE"} />
            <div>
              <strong>{account.eKyc.financialYear}</strong>
              <p>
                {account.eKyc.status === "DONE"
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
                    Each click persists exactly one mock FTO, sanction, PFMS, bank-response, or
                    credit transition.
                  </p>
                </div>
                <ActionButton onClick={() => void advancePaymentStep()} disabled={loading}>
                  Advance one stage <ArrowRight size={16} />
                </ActionButton>
              </div>
            </ServicePanel>
          )}

        {activeCase && (
          <section id="embedded-recovery" className="embedded-recovery" aria-label="Recovery plan">
            <CaseWorkspace embedded />
          </section>
        )}
      </ServicePageLayout>
    </div>
  );
}

function ShieldStatus({ done }: { done: boolean }) {
  return (
    <span className={done ? "is-done" : "is-attention"}>
      {done ? <Check size={19} aria-hidden="true" /> : <Landmark size={19} aria-hidden="true" />}
    </span>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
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
): "success" | "warning" | "danger" | "neutral" {
  if (installment.status === "CREDITED_SYNTHETIC") {
    return "success";
  }
  if (installment.status === "ACTION_NEEDED" || installment.status === "PROCESSING") {
    return "warning";
  }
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
