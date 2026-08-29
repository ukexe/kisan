import { MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemo } from "../context/DemoContext";
import type { CaseDetail } from "../lib/api";
import { RecoveryPlan, type RecoveryPlanVariant } from "./RecoveryPlan";

interface CaseWorkspaceProps {
  embedded?: boolean;
  variant?: RecoveryPlanVariant;
  caseDetail?: CaseDetail;
}

/**
 * Connected compatibility boundary. Presentation stays pure in RecoveryPlan;
 * the existing DemoContext remains the sole owner of mutations and case state.
 */
export function CaseWorkspace({ embedded = false, variant, caseDetail }: CaseWorkspaceProps) {
  const {
    activeCase,
    markTaskDone,
    applyMockTask,
    advancePayment,
    generatePacket,
    loading,
    error,
  } = useDemo();
  const resolvedVariant = variant ?? (embedded ? "embedded" : "full");
  const selectedCase = caseDetail ?? activeCase;

  if (!selectedCase) {
    if (resolvedVariant !== "full") {
      return (
        <section className="payment-recovery-summary" aria-labelledby="recovery-empty-title">
          <div className="payment-recovery-summary__header">
            <div className="payment-recovery-summary__copy">
              <small>RECOVERY CASE · SYNTHETIC SIMULATION</small>
              <h2 id="recovery-empty-title">No recovery plan is open</h2>
              <p>Start with a payment message to create an actor-owned synthetic recovery plan.</p>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="case-route-state empty-state" aria-labelledby="recovery-empty-title">
        <MessageSquareText size={30} aria-hidden="true" />
        <div>
          <h1 id="recovery-empty-title">Start with a payment message</h1>
          <p>
            Tell Kisan Sahayak what happened to open a synthetic recovery plan. Do not enter real
            Aadhaar, bank, phone, land, OTP, PIN, or password details.
          </p>
          <div className="payment-recovery-summary__actions">
            <Link className="button button--primary" to="/conversation">
              Start with a message
            </Link>
            <Link className="button button--secondary" to="/payments">
              Open Payment Centre
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <RecoveryPlan
      caseDetail={selectedCase}
      variant={resolvedVariant}
      loading={loading}
      operationError={error || undefined}
      onMarkTaskDone={markTaskDone}
      onApplyMockTask={applyMockTask}
      onAdvancePayment={advancePayment}
      onGeneratePacket={generatePacket}
    />
  );
}
