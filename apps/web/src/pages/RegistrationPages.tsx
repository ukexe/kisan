import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FilePlus2,
  SearchCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  DetailList,
  ProgressSteps,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton } from "../components/Shared";
import { type SyntheticFlowGroup, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type { ServiceRequestStatus } from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";

export function RegistrationPage() {
  const { account } = useCitizen();
  const { t } = useLanguage();
  return (
    <div className="registration-page">
      <ServicePageHeader
        eyebrow="New farmer registration"
        title={t("registration.title")}
        description={t("registration.description")}
        status="NO UIDAI AUTHENTICATION"
        statusTone="synthetic"
        backTo="/services"
      />
      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="What you need" eyebrow="Before you start">
              <ul className="plain-check-list">
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" /> A synthetic identity token
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" /> A demo mobile alias
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" /> State and rural/urban selection
                </li>
                <li>
                  <CheckCircle2 size={16} aria-hidden="true" /> A bundled synthetic land declaration
                </li>
              </ul>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <section className="registration-entry-choice" aria-labelledby="registration-choice-title">
          <span className="eyebrow">Choose what you need</span>
          <h2 id="registration-choice-title">
            {account ? "You already have a synthetic registration" : "Start a synthetic request"}
          </h2>
          <p>
            {account
              ? "Check the existing account without creating anything, or explore a separate new demo request below."
              : "Explore the five-part request without entering any real identity or land details."}
          </p>
          <div className="registration-entry-choice__options">
            {account && (
              <Link className="registration-entry-option" to="/registration/status">
                <SearchCheck size={22} aria-hidden="true" />
                <span>
                  <strong>View my existing demo registration</strong>
                  <small>Read-only account and request status</small>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            <a className="registration-entry-option" href="#registration-explorer-title">
              <FilePlus2 size={22} aria-hidden="true" />
              <span>
                <strong>Explore a new registration request</strong>
                <small>Creates a separate demo request only after review</small>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </section>
        <ServicePanel title="Five clear stages" eyebrow="Your registration journey">
          <ol className="registration-roadmap" aria-label="Five registration stages">
            {[
              ["1", "Basic information", "Choose the request type and bundled demo identity."],
              ["2", "State and land", "Select fictional location and land-declaration values."],
              ["3", "Contact and consent", "Choose a demo mobile alias and confirm the boundary."],
              [
                "4",
                "Create and start review",
                "Read every answer, create the submitted request, and start synthetic review.",
              ],
              [
                "5",
                "Synthetic completion",
                "Complete the demo flow and see the returned request receipt.",
              ],
            ].map(([number, label, description]) => (
              <li key={number}>
                <span>{number}</span>
                <div>
                  <strong>{label}</strong>
                  <small>{description}</small>
                </div>
              </li>
            ))}
          </ol>
        </ServicePanel>
        <ServicePanel
          id="registration-explorer-title"
          title="Explore a new registration request"
          eyebrow="Grouped synthetic form"
        >
          <SyntheticServiceFlow
            serviceId="REGISTRATION"
            requestType="REGISTRATION"
            reviewTitle="Check the registration details"
            verificationTitle="Create the registration request and start synthetic review"
            submitLabel="Complete the synthetic registration demo"
            confirmationTitle="Synthetic registration demo completed"
            confirmationDescription="The returned registration request completed its synthetic flow. Its receipt and payload do not create a temporary registration ID, activate a farmer ID, or represent an official registration."
            progressLabels={{
              input: "Grouped details",
              review: "Review",
              verify: "Request and review",
              receipt: "Completion",
            }}
            reviewEyebrow="Before request creation"
            verificationResultEyebrow="Request created · review started"
            verificationResultTitle="Registration request created; synthetic review started"
            verificationResultDescription="The request was created and submitted to this demo, then synthetic review started. Only the returned contract payload is stored; no UIDAI, State, land, mobile, or government identity system was contacted."
            verificationResultItems={[
              { label: "Request", value: "Created and submitted to this demo" },
              { label: "Review", value: "Synthetic review started" },
              { label: "Next", value: "Complete the synthetic registration demo" },
            ]}
            reviewNote={
              <div className="registration-review-boundary">
                <strong>Existing account remains separate</strong>
                <p>
                  This review describes a new demo request. It does not replace or authenticate the
                  account snapshot shown on the status page.
                </p>
              </div>
            }
            confirmationNote={
              <Link className="button button--secondary" to="/registration/status">
                Open registration status
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
            groups={registrationGroups}
            fields={[
              {
                name: "registrationType",
                label: "Registration type",
                help: "The current public service starts with rural or urban registration.",
                type: "select",
                required: true,
                defaultValue: "RURAL_SYNTHETIC",
                options: [
                  { label: "Rural farmer — synthetic", value: "RURAL_SYNTHETIC" },
                  { label: "Urban farmer — synthetic", value: "URBAN_SYNTHETIC" },
                ],
                persistence: "UI_ONLY_PREPARATION",
              },
              {
                name: "identityToken",
                label: "Demo identity",
                help: "Choose a bundled identity used only to prepare a run-bound farmer alias. The identity choice itself is not stored.",
                type: "select",
                required: true,
                defaultValue: "SYNTH-IDENTITY-NEW-FARMER",
                options: [
                  {
                    label: "Demo identity — New farmer",
                    value: "SYNTH-IDENTITY-NEW-FARMER",
                  },
                  {
                    label: "Demo identity — Assisted registration",
                    value: "SYNTH-IDENTITY-ASSISTED",
                  },
                ],
                persistence: "UI_ONLY_PREPARATION",
              },
              {
                name: "registrationMode",
                label: "Demo registration channel",
                help: "This selection maps to the mode field in the returned request.",
                type: "select",
                required: true,
                defaultValue: "SELF_DEMO",
                options: [
                  { label: "Self demo channel", value: "SELF_DEMO" },
                  { label: "Assisted CSC demo channel", value: "CSC_DEMO" },
                ],
                persistence: "REQUEST_FIELD",
              },
              {
                name: "mobileAlias",
                label: "Demo mobile",
                help: "This is an alias, not a phone number. No OTP is sent.",
                type: "select",
                required: true,
                defaultValue: "DEMO-MOBILE-REGISTRATION",
                options: [
                  {
                    label: "Demo mobile — Registration",
                    value: "DEMO-MOBILE-REGISTRATION",
                  },
                  { label: "Demo mobile — Helper", value: "DEMO-MOBILE-HELPER" },
                ],
                persistence: "UI_ONLY_PREPARATION",
              },
              {
                name: "state",
                label: "State",
                help: "The demo uses an explicitly fictional administrative area.",
                type: "select",
                required: true,
                defaultValue: "SYNTH-STATE-GREEN",
                options: [
                  { label: "Synthetic State Green", value: "SYNTH-STATE-GREEN" },
                  { label: "Synthetic State River", value: "SYNTH-STATE-RIVER" },
                ],
                persistence: "UI_ONLY_PREPARATION",
              },
              {
                name: "landDeclaration",
                label: "Cultivable-land declaration",
                help: "Choose a bundled demo declaration; no document upload or legal check occurs.",
                type: "select",
                required: true,
                defaultValue: "SYNTH-LAND-DECLARATION-A",
                options: [
                  {
                    label: "Synthetic cultivable-land declaration A",
                    value: "SYNTH-LAND-DECLARATION-A",
                  },
                  {
                    label: "Synthetic cultivable-land declaration B",
                    value: "SYNTH-LAND-DECLARATION-B",
                  },
                ],
                persistence: "UI_ONLY_PREPARATION",
              },
              {
                name: "consent",
                label: "I consent to this synthetic demo registration",
                help: "The checkbox starts empty. It authorizes only this isolated demo state—not identity or government processing.",
                type: "checkbox",
                required: true,
                persistence: "REQUEST_FIELD",
              },
            ]}
          />
        </ServicePanel>
        {account && (
          <ServicePanel title="Existing demo account" eyebrow="Read-only snapshot">
            <p className="service-panel-note">
              {registrationAccountStatus(account.registration.status)} ·{" "}
              {account.registration.channel === "CSC"
                ? "Assisted demo channel"
                : "Self demo channel"}
            </p>
            <Link className="button button--secondary" to="/registration/status">
              Track registration status <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <details className="registration-technical-details">
              <summary>Exact synthetic registration identifiers</summary>
              <DetailList
                items={[
                  { label: "Temporary ID", value: account.registration.temporaryId },
                  { label: "Synthetic farmer ID", value: account.registration.farmerId },
                  { label: "Channel", value: account.registration.channel },
                ]}
              />
            </details>
          </ServicePanel>
        )}
      </ServicePageLayout>
    </div>
  );
}

const registrationGroups: SyntheticFlowGroup[] = [
  {
    id: "basic",
    label: "Basic information",
    description: "Choose a registration type, bundled demo identity, and request channel.",
    fieldNames: ["registrationType", "identityToken", "registrationMode"],
  },
  {
    id: "state",
    label: "State and land",
    description: "Choose a fictional State and bundled land declaration.",
    fieldNames: ["state", "landDeclaration"],
  },
  {
    id: "contact",
    label: "Contact and consent",
    description: "Choose a demo mobile alias and confirm this synthetic journey.",
    fieldNames: ["mobileAlias", "consent"],
  },
];

export function RegistrationStatusPage() {
  const { account, requestsFor, error, loading, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  const registrationRequests = requestsFor("REGISTRATION");
  const latestRequest = registrationRequests[0];
  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>{loading ? "Checking registration status" : "Registration status is unavailable"}</h1>
        <p>{error || "Preparing the synthetic application stages and next action…"}</p>
        {!loading && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading registration status again
          </ActionButton>
        )}
      </div>
    );
  }

  const accountComplete = account.registration.status === "APPROVED_SYNTHETIC";
  const accountNeedsCorrection = account.registration.status === "NEEDS_CORRECTION";
  const requestComplete = latestRequest?.status === "COMPLETED_SYNTHETIC";
  const requestNeedsCorrection = latestRequest?.status === "ACTION_NEEDED";
  const needsCorrection = requestNeedsCorrection || (!latestRequest && accountNeedsCorrection);
  const complete = latestRequest ? requestComplete : accountComplete;
  return (
    <div className="registration-status-page">
      <ServicePageHeader
        eyebrow="Self / CSC registration status"
        title={t("registrationStatus.title")}
        description="Application status is separate from payment status. See who owns the next step and what happens next."
        status={
          complete
            ? "SYNTHETIC REGISTRATION ACTIVE"
            : needsCorrection
              ? "NEEDS CORRECTION"
              : "UNDER SYNTHETIC REVIEW"
        }
        statusTone={needsCorrection ? "danger" : complete ? "success" : "warning"}
        backTo="/registration"
        backLabel="Registration"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="Current status" eyebrow="What you need to know">
          <div className="registration-status-split">
            <article className="registration-status-card">
              <span
                className={
                  accountNeedsCorrection
                    ? "is-attention"
                    : accountComplete
                      ? "is-complete"
                      : "is-review"
                }
                aria-hidden="true"
              >
                {accountNeedsCorrection ? (
                  <CircleAlert size={22} />
                ) : accountComplete ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <Clock3 size={22} />
                )}
              </span>
              <div>
                <small>Account snapshot</small>
                <h3>{registrationAccountStatus(account.registration.status)}</h3>
                <p>
                  This is the current synthetic registration record. It is separate from any newer
                  request below.
                </p>
              </div>
            </article>
            <article className="registration-status-card">
              <span
                className={
                  requestNeedsCorrection
                    ? "is-attention"
                    : requestComplete
                      ? "is-complete"
                      : "is-review"
                }
                aria-hidden="true"
              >
                {requestNeedsCorrection ? (
                  <CircleAlert size={22} />
                ) : requestComplete ? (
                  <CheckCircle2 size={22} />
                ) : (
                  <Clock3 size={22} />
                )}
              </span>
              <div>
                <small>Latest registration request</small>
                <h3>
                  {latestRequest
                    ? registrationRequestStatus(latestRequest.status)
                    : "No separate request in this run"}
                </h3>
                <p>
                  {latestRequest
                    ? `Current step: ${latestRequest.currentStep}. Not filed with a government service.`
                    : "The account snapshot above remains available without creating another request."}
                </p>
              </div>
            </article>
          </div>
          {needsCorrection ? (
            <Link className="button button--primary" to="/profile/missing">
              Start a separate missing-information correction
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : (
            <p className="service-panel-note">
              {complete
                ? "No registration action is needed. Payment and eKYC have their own separate status."
                : "No citizen action is needed while the current demo review is waiting."}
            </p>
          )}
        </ServicePanel>
        <ServicePanel title="Registration stages" eyebrow="What happens next">
          <ProgressSteps
            steps={[
              { id: "submitted", label: "Submitted", status: "complete" },
              {
                id: "review",
                label: "State review",
                description: "Mocked review of synthetic details",
                status: complete ? "complete" : needsCorrection ? "attention" : "current",
              },
              {
                id: "decision",
                label: "Decision",
                description: "Approved, needs correction, or rejected only in demo state",
                status: complete ? "complete" : "pending",
              },
              {
                id: "farmer-id",
                label: "Synthetic farmer ID active",
                status: complete ? "complete" : "pending",
              },
            ]}
          />
        </ServicePanel>
        <ServicePanel title="Application details" eyebrow="Friendly account snapshot">
          <DetailList
            items={[
              {
                label: "Registration channel",
                value:
                  account.registration.channel === "CSC"
                    ? "Assisted demo channel"
                    : "Self demo channel",
              },
              { label: "Submitted", value: formatDisplayDate(account.registration.submittedAt) },
              {
                label: "Account state",
                value: registrationAccountStatus(account.registration.status),
              },
            ]}
          />
          <details className="registration-technical-details">
            <summary>Exact synthetic identifiers</summary>
            <DetailList
              items={[
                { label: "Temporary ID", value: account.registration.temporaryId },
                { label: "Farmer ID", value: account.registration.farmerId },
                { label: "Identity token", value: account.profile.identityToken },
                ...(latestRequest
                  ? [{ label: "Latest request reference", value: latestRequest.receiptReference }]
                  : []),
              ]}
            />
          </details>
        </ServicePanel>
        <div className="registration-help-route">
          <Building2 size={21} aria-hidden="true" />
          <div>
            <strong>Need help with a pending application?</strong>
            <p>
              The official grievance page says new or pending registrations can use a Temporary ID.
              This demo keeps that context attached.
            </p>
          </div>
          <Link to="/grievances">
            Open Grievance Centre <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </ServicePageLayout>
    </div>
  );
}

function registrationAccountStatus(status: string): string {
  const labels: Record<string, string> = {
    SUBMITTED: "Submitted in this demo",
    UNDER_REVIEW: "Under synthetic State review",
    APPROVED_SYNTHETIC: "Active in this demo",
    NEEDS_CORRECTION: "Needs a demo correction",
  };
  return labels[status] ?? "Synthetic registration status available";
}

function registrationRequestStatus(status: ServiceRequestStatus): string {
  const labels: Record<ServiceRequestStatus, string> = {
    DRAFT: "Draft request",
    READY_FOR_REVIEW: "Ready for demo review",
    MOCK_VERIFIED: "Synthetic review start recorded",
    SUBMITTED_TO_DEMO: "Created and submitted; review not started",
    UNDER_SYNTHETIC_REVIEW: "Synthetic review started",
    ACTION_NEEDED: "Needs another demo step",
    COMPLETED_SYNTHETIC: "Completed in this demo",
    CANCELLED: "Cancelled in this demo",
  };
  return labels[status];
}
