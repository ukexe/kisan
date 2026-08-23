import { ArrowRight, Check, Clock3, ScanFace, ShieldCheck, Smartphone, Store } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DetailList,
  ExplainThis,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
  StatusCaseCard,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import { SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";

export function EkycPage() {
  const { account, requestsFor, transitionServiceRequest, loading } = useCitizen();
  const requests = requestsFor("EKYC");
  const latestRequest = requests[0];
  const completed =
    account?.eKyc.status === "DONE" || latestRequest?.status === "COMPLETED_SYNTHETIC";

  return (
    <div className="ekyc-page">
      <ServicePageHeader
        eyebrow="eKYC Centre"
        title="Understand and complete the right demo step"
        description="See what eKYC means, why it matters, documented official channels, and what happens after completion."
        status={completed ? "SYNTHETIC COMPLETE" : "ACTION NEEDED"}
        statusTone={completed ? "success" : "warning"}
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
        <StatusCaseCard
          status={completed ? "COMPLETED" : "ACTION NEEDED"}
          statusTone={completed ? "success" : "warning"}
          why={
            completed
              ? "A synthetic service request completed the demo eKYC state. No identity system was contacted."
              : "The canonical synthetic payment account shows eKYC as an unresolved prerequisite."
          }
          actions={
            <Link className="button button--secondary" to="/payments">
              Return to Payment Centre <ArrowRight size={16} />
            </Link>
          }
        >
          <DetailList
            items={[
              { label: "Current state", value: account?.eKyc.status ?? "Loading" },
              { label: "Financial year", value: account?.eKyc.financialYear ?? "Loading" },
              {
                label: "Last synthetic check",
                value: account?.eKyc.lastCheckedAt
                  ? formatDate(account.eKyc.lastCheckedAt)
                  : "Not checked",
              },
            ]}
          />
        </StatusCaseCard>

        <ServicePanel title="Documented completion channels" eyebrow="Choose the appropriate route">
          <div className="ekyc-channel-grid">
            <article>
              <span>
                <Smartphone size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="danger">PUBLIC WEB ROUTE GAP</LabelChip>
              <h3>OTP-based eKYC</h3>
              <p>
                Official process notes describe portal/app OTP eKYC, but the referenced public web
                action returned 404 during research.
              </p>
              <small>Requires an active Aadhaar-linked mobile on an authorized channel.</small>
            </article>
            <article>
              <span>
                <Store size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="neutral">DOCUMENTED</LabelChip>
              <h3>Biometric eKYC</h3>
              <p>Official information directs farmers to an authorized CSC or State Seva Kendra.</p>
              <small>This prototype does not capture biometrics or find a real CSC.</small>
            </article>
            <article>
              <span>
                <ScanFace size={22} aria-hidden="true" />
              </span>
              <LabelChip tone="neutral">DOCUMENTED</LabelChip>
              <h3>Face authentication</h3>
              <p>Official process notes describe the PM-KISAN mobile app and Aadhaar Face RD.</p>
              <small>This prototype never requests a camera or face scan.</small>
            </article>
          </div>
        </ServicePanel>

        {!completed && (
          <ServicePanel title="Demonstrate the eKYC workflow" eyebrow="Synthetic completion">
            <SyntheticServiceFlow
              serviceId="EKYC"
              requestType="EKYC"
              reviewTitle="Review the selected demo channel"
              verificationTitle="Run mock eKYC check"
              submitLabel="Save synthetic eKYC request"
              confirmationTitle="eKYC request saved in the demo"
              confirmationDescription="The request is ready for a separate synthetic completion and recheck. No OTP, biometric, face scan, Aadhaar, or PM-KISAN system was used."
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
                    { label: "Mock portal OTP route", value: "MOCK-PORTAL-OTP" },
                  ],
                },
                {
                  name: "identityToken",
                  label: "Synthetic identity token",
                  help: "A clear SYNTH-IDENTITY-* token replaces Aadhaar.",
                  type: "text",
                  required: true,
                  defaultValue: account?.profile.identityToken ?? "SYNTH-IDENTITY-CANONICAL",
                  safePattern: /^SYNTH-IDENTITY-[A-Z-]+$/u,
                },
                {
                  name: "consent",
                  label: "I consent to the synthetic eKYC demonstration",
                  help: "This authorizes only a mock state transition in this isolated run.",
                  type: "checkbox",
                  required: true,
                },
              ]}
            />
          </ServicePanel>
        )}

        {latestRequest &&
          !["COMPLETED_SYNTHETIC", "DRAFT", "READY_FOR_REVIEW"].includes(latestRequest.status) && (
            <ServicePanel
              title="Separate synthetic recheck"
              eyebrow="User report is not confirmation"
            >
              <div className="ekyc-recheck-card">
                <Clock3 size={22} aria-hidden="true" />
                <div>
                  <strong>{latestRequest.receiptReference}</strong>
                  <p>
                    The request is {latestRequest.status.replaceAll("_", " ").toLowerCase()}. Run a
                    separate mock completion to prove the state boundary.
                  </p>
                </div>
                <ActionButton
                  onClick={() =>
                    void transitionServiceRequest(
                      latestRequest.serviceRequestId,
                      "COMPLETE_SYNTHETIC",
                    )
                  }
                  disabled={loading}
                >
                  <Check size={16} /> Complete and recheck
                </ActionButton>
              </div>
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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
