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
import { ServiceIllustration } from "../components/ServiceIllustration";
import { LabelChip, NoticeCard } from "../components/Shared";
import { type SyntheticFlowGroup, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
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
              <ServiceIllustration
                kind="documents"
                title="A registration document with a completed review mark"
              />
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
        {account && (
          <NoticeCard title="A synthetic registration already exists" tone="info">
            <p>
              Use the guided form only to explore a new demo request. To understand the existing
              account, open its separate registration status.
            </p>
            <Link to="/registration/status">See existing registration status</Link>
          </NoticeCard>
        )}
        <ServicePanel title="Five clear steps" eyebrow="Your registration journey">
          <ol className="registration-roadmap">
            {[
              ["1", "Basic information"],
              ["2", "State and land declaration"],
              ["3", "Contact choice"],
              ["4", "Check your answers"],
              ["5", "Demo confirmation"],
            ].map(([number, label]) => (
              <li key={number}>
                <span>{number}</span>
                <strong>{label}</strong>
              </li>
            ))}
          </ol>
        </ServicePanel>
        <ServicePanel title="Start registration" eyebrow="One clear process">
          <SyntheticServiceFlow
            serviceId="REGISTRATION"
            requestType="REGISTRATION"
            reviewTitle="Check the registration details"
            verificationTitle="Run synthetic identity check"
            submitLabel="Submit synthetic registration"
            confirmationTitle="Registration received by the demo"
            confirmationDescription="A synthetic temporary reference and farmer ID were created. The request is ready for a mocked State-review status; no official registration occurred."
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
              },
              {
                name: "identityToken",
                label: "Demo identity",
                help: "Choose a bundled identity. Never enter an Aadhaar number.",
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

const registrationGroups: SyntheticFlowGroup[] = [
  {
    id: "basic",
    label: "Basic information",
    description: "Choose a registration type and bundled demo identity.",
    fieldNames: ["registrationType", "identityToken"],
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
  const { account, requestsFor } = useCitizen();
  const { t } = useLanguage();
  const registrationRequests = requestsFor("REGISTRATION");
  const latestRequest = registrationRequests[0];
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        <h1>Checking registration status</h1>
        <p>Preparing the synthetic application stages and next action…</p>
      </div>
    );
  }

  const status = latestRequest?.status ?? account.registration.status;
  const needsCorrection = status === "ACTION_NEEDED" || status === "NEEDS_CORRECTION";
  const complete = status === "APPROVED_SYNTHETIC" || status === "COMPLETED_SYNTHETIC";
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
          <div className="registration-current-status">
            <span
              className={needsCorrection ? "is-attention" : complete ? "is-complete" : "is-review"}
            >
              {needsCorrection ? (
                <CircleAlert size={22} aria-hidden="true" />
              ) : complete ? (
                <CheckCircle2 size={22} aria-hidden="true" />
              ) : (
                <Clock3 size={22} aria-hidden="true" />
              )}
            </span>
            <div>
              <LabelChip tone={needsCorrection ? "danger" : complete ? "success" : "warning"}>
                {needsCorrection
                  ? "NEEDS CORRECTION"
                  : complete
                    ? "SYNTHETIC REGISTRATION ACTIVE"
                    : "UNDER SYNTHETIC REVIEW"}
              </LabelChip>
              <h2>
                {needsCorrection
                  ? "One demo detail needs attention"
                  : complete
                    ? "This synthetic registration is active"
                    : "The synthetic application is with the State-review stage"}
              </h2>
              <p>
                {needsCorrection
                  ? "Open Correction Centre to prepare the requested update."
                  : complete
                    ? "No registration action is needed. Payment and eKYC have their own separate status."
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
        <ServicePanel title="Application details" eyebrow="View details">
          <DetailList
            items={[
              { label: "Temporary ID", value: account.registration.temporaryId },
              { label: "Farmer ID", value: account.registration.farmerId },
              { label: "Registration channel", value: account.registration.channel },
              { label: "Submitted", value: formatDisplayDate(account.registration.submittedAt) },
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
