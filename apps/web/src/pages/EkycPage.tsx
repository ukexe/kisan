import {
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LoaderCircle,
  ScanFace,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  DetailList,
  ExplainThis,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import { SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type {
  CitizenServiceRequestEvent,
  ServiceRequestStatus,
  SyntheticServiceRequest,
} from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";

export function EkycPage() {
  const { account, requestsFor, transitionServiceRequest, loading, error, refreshCitizen } =
    useCitizen();
  const { t } = useLanguage();
  const requests = requestsFor("EKYC");
  const latestRequest = requests[0];
  const accountComplete = account?.eKyc.status === "DONE";
  const requestComplete = latestRequest?.status === "COMPLETED_SYNTHETIC";
  const [completionPending, setCompletionPending] = useState(false);
  const [completionError, setCompletionError] = useState("");
  const [flowOwnedRequestId, setFlowOwnedRequestId] = useState("");
  const completionOperationRef = useRef(false);
  const completionErrorRef = useRef<HTMLDivElement>(null);

  const completeSyntheticRequest = async () => {
    if (!latestRequest || completionOperationRef.current) {
      return;
    }
    completionOperationRef.current = true;
    setCompletionPending(true);
    setCompletionError("");
    try {
      const event = existingRequestTransition(latestRequest.status);
      if (!event) {
        return;
      }
      const transitionWithResume = transitionServiceRequest as (
        serviceRequestId: string,
        transition: CitizenServiceRequestEvent,
      ) => Promise<SyntheticServiceRequest>;
      await transitionWithResume(latestRequest.serviceRequestId, event);
    } catch (caught) {
      setCompletionError(
        safeOperationMessage(
          caught,
          "The selected synthetic request transition could not be recorded. The request is unchanged.",
        ),
      );
      window.requestAnimationFrame(() => {
        completionErrorRef.current?.focus({ preventScroll: true });
        completionErrorRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
      });
    } finally {
      completionOperationRef.current = false;
      setCompletionPending(false);
    }
  };

  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>{loading ? "Checking the synthetic eKYC snapshot" : "eKYC guidance is unavailable"}</h1>
        <p>{error || "Preparing the current state and documented completion choices."}</p>
        {!loading && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading eKYC guidance again
          </ActionButton>
        )}
      </div>
    );
  }

  return (
    <div className="ekyc-page">
      <ServicePageHeader
        eyebrow="eKYC Centre"
        title={t("ekyc.title")}
        description={t("ekyc.description")}
        status={
          accountComplete
            ? "ACCOUNT SNAPSHOT COMPLETE"
            : requestComplete
              ? "REQUEST COMPLETE · SNAPSHOT PENDING"
              : "ACTION NEEDED"
        }
        statusTone={accountComplete ? "success" : "warning"}
        backTo="/services"
      />
      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="Plain-language help" eyebrow="Explain this">
              <ExplainThis term="ekyc" prompt="Explain eKYC" />
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <section className="ekyc-status-overview" aria-labelledby="ekyc-status-title">
          <header>
            <div>
              <span className="eyebrow">Status and next action</span>
              <h2 id="ekyc-status-title">
                {accountComplete
                  ? "No eKYC action is shown as pending"
                  : requestComplete
                    ? "The request is complete; the account snapshot is still pending"
                    : "Choose a documented channel or return to payment guidance"}
              </h2>
            </div>
            <LabelChip tone={accountComplete ? "success" : "warning"}>
              {accountComplete ? "ACCOUNT SNAPSHOT COMPLETE" : "ACCOUNT SNAPSHOT NEEDS ACTION"}
            </LabelChip>
          </header>
          <div className="ekyc-status-overview__grid">
            <article>
              <span className={accountComplete ? "is-complete" : "is-attention"} aria-hidden="true">
                {accountComplete ? <CheckCircle2 size={22} /> : <CircleAlert size={22} />}
              </span>
              <div>
                <small>Account snapshot</small>
                <h3>{ekycAccountStatus(account.eKyc.status)}</h3>
                <p>
                  {accountComplete
                    ? "The isolated account projection records completion. This is not authentication evidence."
                    : "The account projection still records an eKYC prerequisite. No external check was run here."}
                </p>
              </div>
            </article>
            <article>
              <span className={requestComplete ? "is-complete" : "is-review"} aria-hidden="true">
                {requestComplete ? <CheckCircle2 size={22} /> : <Clock3 size={22} />}
              </span>
              <div>
                <small>Latest demo request</small>
                <h3>
                  {latestRequest
                    ? ekycRequestStatus(latestRequest.status)
                    : "No eKYC request in this run"}
                </h3>
                <p>
                  {latestRequest
                    ? `Current step: ${latestRequest.currentStep}. This does not change the account snapshot automatically.`
                    : "Choosing a channel below prepares a separate synthetic request only."}
                </p>
              </div>
            </article>
          </div>
          <DetailList
            items={[
              { label: "Financial year", value: account.eKyc.financialYear },
              {
                label: "Last account-snapshot check",
                value: account.eKyc.lastCheckedAt
                  ? formatDisplayDate(account.eKyc.lastCheckedAt)
                  : "Not checked in this demo",
              },
              { label: "Authentication performed here", value: "None" },
            ]}
          />
          <Link className="button button--secondary" to="/payments">
            Return to Payment Centre
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <ServicePanel
          title="Documented channels—not authentication tools"
          eyebrow="Choose guidance only"
        >
          <div className="ekyc-channel-grid">
            <article data-channel="otp">
              <span className="ekyc-channel-grid__icon">
                <Smartphone size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="danger">PUBLIC WEB ROUTE GAP</LabelChip>
              <h3>OTP-based eKYC</h3>
              <p>
                Official process notes describe portal/app OTP eKYC, but the referenced public web
                action returned 404 during research.
              </p>
              <small>
                Official prerequisite: an active Aadhaar-linked mobile on an authorized channel.
                This card cannot send or validate an OTP.
              </small>
            </article>
            <article data-channel="csc">
              <span className="ekyc-channel-grid__icon">
                <Store size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="neutral">DOCUMENTED</LabelChip>
              <h3>Biometric eKYC</h3>
              <p>Official information directs farmers to an authorized CSC or State Seva Kendra.</p>
              <small>This prototype does not capture biometrics or find a real CSC.</small>
            </article>
            <article data-channel="face">
              <span className="ekyc-channel-grid__icon">
                <ScanFace size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="neutral">DOCUMENTED</LabelChip>
              <h3>Face authentication</h3>
              <p>Official process notes describe the PM-KISAN mobile app and Aadhaar Face RD.</p>
              <small>This prototype never requests a camera or face scan.</small>
            </article>
          </div>
        </ServicePanel>

        <ServicePanel
          title={
            flowOwnedRequestId
              ? "Current synthetic eKYC request"
              : latestRequest
                ? "Start another synthetic eKYC request"
                : "Start a synthetic eKYC request"
          }
          eyebrow="Creates a separate demo request"
        >
          <SyntheticServiceFlow
            key={account.runId}
            serviceId="EKYC"
            requestType="EKYC"
            reviewTitle="Review the selected demo channel"
            verificationTitle="Create the eKYC request and start synthetic review"
            submitLabel="Complete the synthetic eKYC demo"
            confirmationTitle="Synthetic eKYC demo completed"
            confirmationDescription="The returned eKYC request completed its synthetic flow. This did not update the separate account snapshot, authenticate anyone, or use an OTP, biometric, face scan, Aadhaar, or PM-KISAN system."
            progressLabels={{
              input: "Channel choice",
              review: "Review",
              verify: "Request and review",
              receipt: "Completion",
            }}
            reviewEyebrow="Before request creation"
            verificationResultEyebrow="Request created · review started"
            verificationResultTitle="eKYC request created; synthetic review started"
            verificationResultDescription="The selected supported method is in the returned request payload and synthetic review has started. No OTP was sent, no biometric was captured, no camera was used, and no identity system authenticated this request."
            verificationResultItems={[
              { label: "Request", value: "Created and submitted to this demo" },
              { label: "Review", value: "Synthetic review started" },
              { label: "Authentication", value: "Not performed" },
              { label: "Next", value: "Complete the synthetic eKYC demo" },
            ]}
            onRequestCreated={(request) => setFlowOwnedRequestId(request.serviceRequestId)}
            reviewNote={
              <div className="ekyc-review-boundary">
                <strong>Account snapshot and request are separate</strong>
                <p>
                  Creating, reviewing, and completing this request cannot silently change the eKYC
                  state shown at the top of the page.
                </p>
              </div>
            }
            confirmationNote={
              <Link className="button button--secondary" to="/payments">
                Return to Payment Centre
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
            fields={[
              {
                name: "method",
                label: "Demo method",
                help: "Choose a documented channel to demonstrate—no authentication occurs.",
                type: "select",
                required: true,
                defaultValue: "MOCK-CSC-BIOMETRIC",
                options: [
                  { label: "Mock CSC biometric route", value: "MOCK-CSC-BIOMETRIC" },
                  { label: "Mock mobile face route", value: "MOCK-MOBILE-FACE" },
                ],
                persistence: "REQUEST_FIELD",
              },
              {
                name: "identityToken",
                label: "Demo identity",
                help: "Use the bundled synthetic account. No Aadhaar detail is requested.",
                type: "select",
                required: true,
                defaultValue: account.profile.identityToken,
                options: [
                  {
                    label: "Current synthetic account",
                    value: account.profile.identityToken,
                  },
                ],
                persistence: "REQUEST_FIELD",
              },
              {
                name: "consent",
                label: "I consent to the synthetic eKYC demonstration",
                help: "This maps only to the synthetic consent literal stored on the returned request.",
                type: "checkbox",
                required: true,
                persistence: "REQUEST_FIELD",
              },
            ]}
          />
        </ServicePanel>

        {latestRequest &&
          latestRequest.serviceRequestId !== flowOwnedRequestId &&
          !["COMPLETED_SYNTHETIC", "CANCELLED"].includes(latestRequest.status) && (
            <ServicePanel
              title="Existing request synthetic control"
              eyebrow="Does not create another request"
            >
              <div className="ekyc-recheck-card">
                <Clock3 size={22} aria-hidden="true" />
                <div>
                  <strong>{existingRequestActionTitle(latestRequest.status)}</strong>
                  <p>
                    The request is {ekycRequestStatus(latestRequest.status).toLowerCase()}. This
                    control applies the next supported synthetic transition to that request; it does
                    not authenticate anyone or silently rewrite the account snapshot.
                  </p>
                  <details>
                    <summary>View exact demo request reference</summary>
                    <span className="technical-reference">{latestRequest.receiptReference}</span>
                  </details>
                </div>
                <ActionButton
                  onClick={() => void completeSyntheticRequest()}
                  disabled={loading || completionPending}
                  aria-busy={completionPending}
                >
                  {completionPending ? (
                    <LoaderCircle className="spin" size={16} aria-hidden="true" />
                  ) : (
                    <Check size={16} aria-hidden="true" />
                  )}
                  {completionPending
                    ? "Updating the existing synthetic request…"
                    : completionError
                      ? `Retry ${existingRequestActionLabel(latestRequest.status).toLowerCase()}`
                      : existingRequestActionLabel(latestRequest.status)}
                </ActionButton>
              </div>
              {completionError && (
                <div
                  ref={completionErrorRef}
                  className="form-error-summary"
                  role="alert"
                  tabIndex={-1}
                >
                  <strong>The request transition was not recorded</strong>
                  <p>{completionError}</p>
                  <p>The existing request and account snapshot are unchanged. You can retry.</p>
                </div>
              )}
            </ServicePanel>
          )}

        <div className="source-qualified-note">
          <ShieldCheck size={20} aria-hidden="true" />
          <p>
            The official process note says successful eKYC should appear after about 24 hours. That
            is source-qualified information, not a guarantee from this prototype.
          </p>
        </div>
      </ServicePageLayout>
    </div>
  );
}

function ekycAccountStatus(status: "DONE" | "NOT_DONE" | "PENDING" | "FAILED"): string {
  const labels = {
    DONE: "Complete in the account snapshot",
    NOT_DONE: "Not complete in the account snapshot",
    PENDING: "Pending in the account snapshot",
    FAILED: "Needs attention in the account snapshot",
  } as const;
  return labels[status];
}

function ekycRequestStatus(status: ServiceRequestStatus): string {
  const labels: Record<ServiceRequestStatus, string> = {
    DRAFT: "Draft in this demo",
    READY_FOR_REVIEW: "Ready for demo review",
    MOCK_VERIFIED: "Ready to start synthetic review",
    SUBMITTED_TO_DEMO: "Created and submitted; review not started",
    UNDER_SYNTHETIC_REVIEW: "Synthetic review started",
    ACTION_NEEDED: "Needs another demo step",
    COMPLETED_SYNTHETIC: "Completed in this demo",
    CANCELLED: "Cancelled in this demo",
  };
  return labels[status];
}

function existingRequestTransition(
  status: ServiceRequestStatus,
): CitizenServiceRequestEvent | undefined {
  if (["DRAFT", "READY_FOR_REVIEW", "MOCK_VERIFIED", "SUBMITTED_TO_DEMO"].includes(status)) {
    return "START_REVIEW";
  }
  if (status === "ACTION_NEEDED") {
    return "RESUME_DEMO_REVIEW";
  }
  if (status === "UNDER_SYNTHETIC_REVIEW") {
    return "COMPLETE_SYNTHETIC";
  }
  return undefined;
}

function existingRequestActionTitle(status: ServiceRequestStatus): string {
  if (status === "ACTION_NEEDED") {
    return "Resume this synthetic review";
  }
  if (status === "UNDER_SYNTHETIC_REVIEW") {
    return "Complete this synthetic eKYC demo";
  }
  return "Start this synthetic review";
}

function existingRequestActionLabel(status: ServiceRequestStatus): string {
  if (status === "ACTION_NEEDED") {
    return "Resume synthetic review";
  }
  if (status === "UNDER_SYNTHETIC_REVIEW") {
    return "Complete synthetic eKYC demo";
  }
  return "Start synthetic review";
}

function safeOperationMessage(caught: unknown, fallback: string): string {
  if (caught && typeof caught === "object" && "safeUserMessage" in caught) {
    const safeUserMessage = (caught as { safeUserMessage?: unknown }).safeUserMessage;
    if (typeof safeUserMessage === "string" && safeUserMessage.trim()) {
      return safeUserMessage;
    }
  }
  if (caught instanceof Error && caught.message.trim()) {
    return caught.message;
  }
  return fallback;
}
