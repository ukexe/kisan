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
import { useLanguage } from "../context/LanguageContext";
import { formatDisplayDate } from "../lib/format";

export function EkycPage() {
  const { account, requestsFor, transitionServiceRequest, loading } = useCitizen();
  const { t } = useLanguage();
  const requests = requestsFor("EKYC");
  const latestRequest = requests[0];
  const accountComplete = account?.eKyc.status === "DONE";
  const requestComplete = latestRequest?.status === "COMPLETED_SYNTHETIC";
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        <h1>Checking the synthetic eKYC snapshot</h1>
        <p>Preparing the current state and documented completion choices.</p>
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
        <StatusCaseCard
          status={
            accountComplete
              ? "ACCOUNT COMPLETE"
              : requestComplete
                ? "REQUEST COMPLETE"
                : "ACTION NEEDED"
          }
          statusTone={accountComplete ? "success" : "warning"}
          why={
            accountComplete
              ? "The synthetic account snapshot records eKYC as complete. No identity system was contacted."
              : requestComplete
                ? "The demo service request is complete, but the separate account snapshot still records eKYC as pending. The prototype does not silently merge those records."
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
              { label: "Current state", value: account.eKyc.status },
              { label: "Financial year", value: account.eKyc.financialYear },
              {
                label: "Last synthetic check",
                value: account.eKyc.lastCheckedAt
                  ? formatDisplayDate(account.eKyc.lastCheckedAt)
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

        {!requestComplete && (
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
                  <Check size={16} /> Record synthetic completion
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
