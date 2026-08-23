import {
  ArrowRight,
  Check,
  FilePenLine,
  Languages,
  MapPin,
  ShieldAlert,
  Smartphone,
  UserRound,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  DetailList,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { LabelChip } from "../components/Shared";
import { type SyntheticFlowField, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import type { ServiceRequestType } from "../lib/citizenApi";
import type { PortalServiceId } from "../lib/portalCatalog";

export function ProfilePage() {
  const { account, serviceRequests } = useCitizen();
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        Loading synthetic profile…
      </div>
    );
  }

  return (
    <div className="profile-page">
      <ServicePageHeader
        eyebrow="Correction Centre"
        title="Your synthetic profile"
        description="See what is on the demo record, understand why it matters, and fix one thing at a time."
        status="NO REAL IDENTITY"
        statusTone="synthetic"
        backTo="/app"
        backLabel="Home"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="Profile summary" eyebrow="My PM-KISAN">
          <div className="profile-summary-card">
            <span>
              <UserRound size={24} aria-hidden="true" />
            </span>
            <div>
              <small>SYNTHETIC BENEFICIARY</small>
              <h2>{account.profile.displayName}</h2>
              <p>{account.profile.farmerId}</p>
            </div>
            <LabelChip tone="success">DEMO ACCOUNT ACTIVE</LabelChip>
          </div>
          <DetailList
            items={[
              { label: "Identity token", value: account.profile.identityToken },
              { label: "Mobile", value: account.profile.mobileAlias },
              { label: "Bank", value: account.profile.bankAlias },
              {
                label: "Location",
                value: `${account.profile.village}, ${account.profile.district}`,
              },
              { label: "Preferred language", value: account.profile.languageCode },
            ]}
          />
        </ServicePanel>

        <ServicePanel title="Fix my details" eyebrow="Choose a correction">
          <div className="correction-choice-grid">
            <Link to="/profile/mobile">
              <span>
                <Smartphone size={21} aria-hidden="true" />
              </span>
              <div>
                <strong>Update mobile number</strong>
                <p>Change from one obvious demo alias to another.</p>
              </div>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/profile/name">
              <span>
                <FilePenLine size={21} aria-hidden="true" />
              </span>
              <div>
                <strong>Correct my name</strong>
                <p>Use a guided synthetic alternative to the broken official public route.</p>
              </div>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/profile/missing">
              <span>
                <MapPin size={21} aria-hidden="true" />
              </span>
              <div>
                <strong>Add missing information</strong>
                <p>Prepare a compact correction for an incomplete demo record.</p>
              </div>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/ekyc">
              <span>
                <Languages size={21} aria-hidden="true" />
              </span>
              <div>
                <strong>Understand eKYC</strong>
                <p>See current state and documented completion routes.</p>
              </div>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </ServicePanel>

        <ServicePanel title="Request history" eyebrow="What has happened">
          {serviceRequests.length ? (
            <div className="profile-request-history">
              {serviceRequests.map((request) => (
                <article key={request.serviceRequestId}>
                  <span className="is-complete">
                    <Check size={15} aria-hidden="true" />
                  </span>
                  <div>
                    <strong>{request.type.replaceAll("_", " ")}</strong>
                    <small>{request.receiptReference}</small>
                  </div>
                  <LabelChip
                    tone={
                      request.status === "COMPLETED_SYNTHETIC"
                        ? "success"
                        : request.status === "ACTION_NEEDED"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {request.status.replaceAll("_", " ")}
                  </LabelChip>
                </article>
              ))}
            </div>
          ) : (
            <div className="profile-empty-history">
              <FilePenLine size={24} aria-hidden="true" />
              <strong>No correction requests yet</strong>
              <p>Complete any working synthetic flow to create an audited request and receipt.</p>
            </div>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

type CorrectionKind = "mobile" | "name" | "missing";

const correctionConfig: Record<
  CorrectionKind,
  {
    title: string;
    description: string;
    serviceId: PortalServiceId;
    requestType: ServiceRequestType;
    fields: SyntheticFlowField[];
    confirmation: string;
  }
> = {
  mobile: {
    title: "Update mobile number",
    description:
      "Experience current mobile, new mobile, mock verification, confirmation, and status without sending an OTP.",
    serviceId: "MOBILE_UPDATE",
    requestType: "MOBILE_CORRECTION",
    fields: [
      {
        name: "newMobileAlias",
        label: "New demo mobile",
        help: "Choose a non-numeric alias. No SMS or OTP is sent.",
        type: "select",
        required: true,
        defaultValue: "DEMO-MOBILE-HARVEST",
        options: [
          { label: "Demo mobile — Harvest", value: "DEMO-MOBILE-HARVEST" },
          { label: "Demo mobile — Family helper", value: "DEMO-MOBILE-FAMILY" },
        ],
      },
      {
        name: "verificationMethod",
        label: "Demo verification method",
        help: "This only records how the synthetic flow was demonstrated.",
        type: "select",
        required: true,
        defaultValue: "MOCK-SELF-VERIFICATION",
        options: [
          { label: "Mock self-verification", value: "MOCK-SELF-VERIFICATION" },
          { label: "Mock assisted verification", value: "MOCK-ASSISTED-VERIFICATION" },
        ],
      },
      {
        name: "confirmSynthetic",
        label: "I confirm these are synthetic demo values",
        help: "Required before the demo request can continue.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The new mobile alias is now under synthetic review. No phone, OTP, Aadhaar, or PM-KISAN record changed.",
  },
  name: {
    title: "Correct my name",
    description:
      "The official public name-correction route was broken during research. This guided flow demonstrates the intended citizen experience without claiming hidden official behavior.",
    serviceId: "NAME_CORRECTION",
    requestType: "NAME_CORRECTION",
    fields: [
      {
        name: "targetName",
        label: "Corrected synthetic name",
        help: "Use the required SYNTH-FARMER-* format, never a real person's name.",
        type: "text",
        required: true,
        defaultValue: "SYNTH-FARMER-CORRECTED",
        safePattern: /^SYNTH-FARMER-[A-Z-]+$/u,
      },
      {
        name: "evidenceAlias",
        label: "Supporting evidence",
        help: "Select a bundled, watermarked demo document.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-EVIDENCE-NAME",
        options: [
          { label: "Synthetic name comparison", value: "SYNTH-EVIDENCE-NAME" },
          { label: "Synthetic assisted-note", value: "SYNTH-EVIDENCE-ASSISTED" },
        ],
      },
      {
        name: "confirmSynthetic",
        label: "I confirm no real identity data is included",
        help: "Kisan Sahayak cannot authenticate Aadhaar or a real identity.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The corrected synthetic name is saved in the demo request. It has not been sent to PM-KISAN or UIDAI.",
  },
  missing: {
    title: "Add missing information",
    description:
      "Identify the incomplete synthetic field, understand why it matters, and create a focused correction request.",
    serviceId: "MISSING_INFORMATION",
    requestType: "MISSING_INFORMATION",
    fields: [
      {
        name: "missingField",
        label: "Which detail is missing?",
        help: "Only the publicly documented correction concepts are represented.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-LAND-LOCATION",
        options: [
          { label: "Synthetic cultivable-land location", value: "SYNTH-LAND-LOCATION" },
          { label: "Synthetic registration detail", value: "SYNTH-REGISTRATION-DETAIL" },
          { label: "Synthetic profile category", value: "SYNTH-PROFILE-CATEGORY" },
        ],
      },
      {
        name: "replacementValue",
        label: "Replacement demo value",
        help: "Use a clear SYNTH-* token.",
        type: "text",
        required: true,
        defaultValue: "SYNTH-DETAIL-READY",
        safePattern: /^SYNTH-[A-Z-]+$/u,
      },
      {
        name: "confirmSynthetic",
        label: "I confirm this request contains demo values only",
        help: "No real land or registration detail is accepted.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The missing-information request is now in the synthetic workflow with a receipt and trackable status.",
  },
};

export function CorrectionPage() {
  const { kind } = useParams<{ kind: CorrectionKind }>();
  const { account } = useCitizen();
  const config = correctionConfig[kind ?? "mobile"] ?? correctionConfig.mobile;

  return (
    <div className="correction-page">
      <ServicePageHeader
        eyebrow="Correction Centre"
        title={config.title}
        description={config.description}
        status="SYNTHETIC WORKFLOW"
        statusTone="synthetic"
        backTo="/profile"
        backLabel="Profile"
      />
      <ServicePageLayout
        aside={
          <>
            {kind === "name" && (
              <aside className="route-gap-card">
                <ShieldAlert size={20} aria-hidden="true" />
                <strong>Official route gap</strong>
                <p>
                  `NameCorrection.aspx` returned a public 404 on 23 August 2026. This demo does not
                  invent the unobserved post-verification form.
                </p>
              </aside>
            )}
            <PrototypeBoundaryCard />
          </>
        }
      >
        <ServicePanel title="Current demo record" eyebrow="Before the change">
          <DetailList
            items={[
              { label: "Name", value: account?.profile.displayName ?? "Loading" },
              { label: "Mobile", value: account?.profile.mobileAlias ?? "Loading" },
              { label: "Identity", value: account?.profile.identityToken ?? "Loading" },
              {
                label: "Location",
                value: account
                  ? `${account.profile.village}, ${account.profile.district}`
                  : "Loading",
              },
            ]}
          />
        </ServicePanel>
        <ServicePanel title="Make the correction" eyebrow="Guided synthetic flow">
          <SyntheticServiceFlow
            serviceId={config.serviceId}
            requestType={config.requestType}
            fields={config.fields}
            confirmationDescription={config.confirmation}
          />
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}
