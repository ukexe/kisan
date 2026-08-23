import { ArrowRight, Building2, CheckCircle2, CircleAlert, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DetailList,
  ProgressSteps,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { LabelChip } from "../components/Shared";
import { SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";

export function RegistrationPage() {
  const { account } = useCitizen();
  return (
    <div className="registration-page">
      <ServicePageHeader
        eyebrow="New farmer registration"
        title="Register without decoding the portal"
        description="An independent synthetic onboarding journey based on the publicly observable PM-KISAN registration surface."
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
                  <CheckCircle2 size={16} /> A synthetic identity token
                </li>
                <li>
                  <CheckCircle2 size={16} /> A demo mobile alias
                </li>
                <li>
                  <CheckCircle2 size={16} /> State and rural/urban selection
                </li>
                <li>
                  <CheckCircle2 size={16} /> A bundled synthetic land declaration
                </li>
              </ul>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <ServicePanel title="Start registration" eyebrow="One clear process">
          <SyntheticServiceFlow
            serviceId="REGISTRATION"
            requestType="REGISTRATION"
            reviewTitle="Check the registration details"
            verificationTitle="Run synthetic identity check"
            submitLabel="Submit synthetic registration"
            confirmationTitle="Registration received by the demo"
            confirmationDescription="A synthetic temporary reference and farmer ID were created. The request is ready for a mocked State-review status; no official registration occurred."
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
              },
              {
                name: "identityToken",
                label: "Synthetic identity token",
                help: "Use SYNTH-IDENTITY-* only. A real Aadhaar number is blocked.",
                type: "text",
                required: true,
                defaultValue: "SYNTH-IDENTITY-NEW-FARMER",
                safePattern: /^SYNTH-IDENTITY-[A-Z-]+$/u,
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
              },
              {
                name: "consent",
                label: "I consent to this synthetic demo registration",
                help: "The checkbox starts empty. It authorizes only this isolated demo state—not identity or government processing.",
                type: "checkbox",
                required: true,
              },
            ]}
          />
        </ServicePanel>
        {account && (
          <ServicePanel title="Existing demo account" eyebrow="Returning reviewer">
            <DetailList
              items={[
                { label: "Temporary ID", value: account.registration.temporaryId },
                { label: "Synthetic farmer ID", value: account.registration.farmerId },
                { label: "Channel", value: account.registration.channel },
                {
                  label: "Current status",
                  value: account.registration.status.replaceAll("_", " "),
                },
              ]}
            />
            <Link className="button button--secondary" to="/registration/status">
              Track registration status <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </ServicePanel>
        )}
      </ServicePageLayout>
    </div>
  );
}

export function RegistrationStatusPage() {
  const { account, requestsFor } = useCitizen();
  const registrationRequests = requestsFor("REGISTRATION");
  const latestRequest = registrationRequests[0];
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        Loading registration status…
      </div>
    );
  }

  const status = latestRequest?.status ?? account.registration.status;
  const needsCorrection = status === "ACTION_NEEDED" || status === "NEEDS_CORRECTION";
  return (
    <div className="registration-status-page">
      <ServicePageHeader
        eyebrow="Self / CSC registration status"
        title="Your registration journey"
        description="Application status is separate from payment status. See who owns the next step and what happens next."
        status={status.replaceAll("_", " ")}
        statusTone={needsCorrection ? "danger" : "warning"}
        backTo="/registration"
        backLabel="Registration"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="Current status" eyebrow="What you need to know">
          <div className="registration-current-status">
            <span className={needsCorrection ? "is-attention" : "is-review"}>
              {needsCorrection ? (
                <CircleAlert size={22} aria-hidden="true" />
              ) : (
                <Clock3 size={22} aria-hidden="true" />
              )}
            </span>
            <div>
              <LabelChip tone={needsCorrection ? "danger" : "warning"}>
                {needsCorrection ? "NEEDS CORRECTION" : "UNDER SYNTHETIC REVIEW"}
              </LabelChip>
              <h2>
                {needsCorrection
                  ? "One demo detail needs attention"
                  : "The synthetic application is with the State-review stage"}
              </h2>
              <p>
                {needsCorrection
                  ? "Open Correction Centre to prepare the requested update."
                  : "No citizen action is needed while this demo stage remains under review."}
              </p>
            </div>
          </div>
        </ServicePanel>
        <ServicePanel title="Registration stages" eyebrow="What happens next">
          <ProgressSteps
            steps={[
              { id: "submitted", label: "Submitted", status: "complete" },
              {
                id: "review",
                label: "State review",
                description: "Mocked review of synthetic details",
                status: needsCorrection ? "attention" : "current",
              },
              {
                id: "decision",
                label: "Decision",
                description: "Approved, needs correction, or rejected only in demo state",
                status: "pending",
              },
              {
                id: "farmer-id",
                label: "Synthetic farmer ID active",
                status: "pending",
              },
            ]}
          />
        </ServicePanel>
        <ServicePanel title="Application details" eyebrow="View details">
          <DetailList
            items={[
              { label: "Temporary ID", value: account.registration.temporaryId },
              { label: "Farmer ID", value: account.registration.farmerId },
              { label: "Registration channel", value: account.registration.channel },
              { label: "Submitted", value: formatDate(account.registration.submittedAt) },
              { label: "Identity", value: account.profile.identityToken },
            ]}
          />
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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
