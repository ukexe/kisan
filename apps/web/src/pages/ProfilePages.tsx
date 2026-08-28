import {
  ArrowRight,
  Check,
  CircleAlert,
  Clock3,
  FilePenLine,
  Landmark,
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
import { ServiceIllustration } from "../components/ServiceIllustration";
import { ActionButton, LabelChip } from "../components/Shared";
import { type SyntheticFlowField, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type { ServiceRequestType } from "../lib/citizenApi";
import type { PortalServiceId } from "../lib/portalCatalog";

export function ProfilePage() {
  const { account, serviceRequests, error, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        <h1>{error ? "We could not load your profile" : "Preparing your synthetic profile"}</h1>
        <p>{error || "Loading profile details and request history…"}</p>
        {error && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading profile again
          </ActionButton>
        )}
      </div>
    );
  }
  const correctionRequests = serviceRequests.filter((request) =>
    ["MOBILE_CORRECTION", "NAME_CORRECTION", "MISSING_INFORMATION"].includes(request.type),
  );

  return (
    <div className="profile-page">
      <ServicePageHeader
        eyebrow="Correction Centre"
        title={t("profile.title")}
        description={t("profile.description")}
        status="NO REAL IDENTITY"
        statusTone="synthetic"
        backTo="/app"
        backLabel="Home"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="Profile summary" eyebrow="My PM-KISAN">
          <div className="profile-identity-hero">
            <div className="profile-identity-hero__visual">
              <ServiceIllustration
                kind="profile"
                title="An illustrated farmer profile with an edit pencil"
              />
            </div>
            <div>
              <small>SYNTHETIC BENEFICIARY</small>
              <h2>Demo farmer</h2>
              <p>Illustrated profile for this isolated demo</p>
              <LabelChip tone="success">DEMO ACCOUNT ACTIVE</LabelChip>
            </div>
          </div>
          <div className="profile-detail-grid">
            <article data-profile-detail="name">
              <span>
                <UserRound size={20} aria-hidden="true" />
              </span>
              <div>
                <small>Name</small>
                <strong>Demo farmer</strong>
                <p>Your visible synthetic profile name.</p>
              </div>
              <Link to="/profile/name">
                Correct <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
            <article data-profile-detail="mobile">
              <span>
                <Smartphone size={20} aria-hidden="true" />
              </span>
              <div>
                <small>Mobile</small>
                <strong>{account.profile.mobileAlias}</strong>
                <p>A safe alias—never a real phone number.</p>
              </div>
              <Link to="/profile/mobile">
                Change <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
            <article data-profile-detail="location">
              <span>
                <MapPin size={20} aria-hidden="true" />
              </span>
              <div>
                <small>Farm location</small>
                <strong>
                  {account.profile.village}, {account.profile.district}
                </strong>
                <p>Fictional geography used only in this demo.</p>
              </div>
              <Link to="/profile/missing">
                Review <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
            <article data-profile-detail="bank">
              <span>
                <Landmark size={20} aria-hidden="true" />
              </span>
              <div>
                <small>Bank setup</small>
                <strong>{account.profile.bankAlias}</strong>
                <p>Synthetic account label; no bank is connected.</p>
              </div>
              <Link to="/payments">
                Check payment <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
            <article data-profile-detail="language">
              <span>
                <Languages size={20} aria-hidden="true" />
              </span>
              <div>
                <small>Preferred language</small>
                <strong>{account.profile.languageCode}</strong>
                <p>Change the interface language from the header.</p>
              </div>
            </article>
          </div>
          <details className="profile-technical-details">
            <summary>View demo data boundaries</summary>
            <DetailList
              items={[
                { label: "Identity", value: "Bundled synthetic identity only" },
                { label: "Registration", value: "Linked within this isolated demo account" },
              ]}
            />
          </details>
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
          {correctionRequests.length ? (
            <div className="profile-request-history">
              {correctionRequests.map((request) => (
                <article key={request.serviceRequestId}>
                  <span
                    className={
                      request.status === "COMPLETED_SYNTHETIC"
                        ? "is-complete"
                        : request.status === "ACTION_NEEDED"
                          ? "is-attention"
                          : "is-review"
                    }
                  >
                    {request.status === "COMPLETED_SYNTHETIC" ? (
                      <Check size={15} aria-hidden="true" />
                    ) : request.status === "ACTION_NEEDED" ? (
                      <CircleAlert size={15} aria-hidden="true" />
                    ) : (
                      <Clock3 size={15} aria-hidden="true" />
                    )}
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
                    {requestStatusLabel(request.status)}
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

function requestStatusLabel(status: string): string {
  if (status === "COMPLETED_SYNTHETIC") return "Completed in demo";
  if (status === "ACTION_NEEDED") return "Needs your attention";
  if (status === "UNDER_SYNTHETIC_REVIEW") return "Under demo review";
  if (status === "SUBMITTED_TO_DEMO") return "Saved to demo";
  return status.replaceAll("_", " ").toLowerCase();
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
    targetSummary: string;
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
    targetSummary: "A new demo mobile alias",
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
    targetSummary: "The reviewed synthetic name",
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
    targetSummary: "The selected missing demo detail",
  },
};

export function CorrectionPage() {
  const { kind } = useParams<{ kind: CorrectionKind }>();
  const { account } = useCitizen();
  if (!kind || !(kind in correctionConfig)) {
    return (
      <div className="correction-page">
        <ServicePageHeader
          eyebrow="Correction not found"
          title="Choose the detail you want to fix"
          description="Mobile number, name, and missing-information corrections are available from your profile."
          status="NO CHANGE MADE"
          statusTone="neutral"
          backTo="/profile"
          backLabel="Profile"
        />
      </div>
    );
  }
  const config = correctionConfig[kind];
  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        <h1>Preparing the correction centre</h1>
        <p>Loading the current synthetic record before any change can be reviewed.</p>
      </div>
    );
  }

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
              <section className="route-gap-card" aria-label="Official source route gap">
                <ShieldAlert size={20} aria-hidden="true" />
                <strong>Official route gap</strong>
                <p>
                  `NameCorrection.aspx` returned a public 404 on 23 August 2026. This demo does not
                  invent the unobserved post-verification form.
                </p>
              </section>
            )}
            <PrototypeBoundaryCard />
          </>
        }
      >
        <ServicePanel title="Compare the change" eyebrow="Before and after">
          <div className="correction-before-after">
            <div>
              <small>WHAT IS RECORDED</small>
              <DetailList
                items={[
                  { label: "Name", value: "Demo farmer" },
                  { label: "Mobile", value: account.profile.mobileAlias },
                  { label: "Identity", value: account.profile.identityToken },
                  {
                    label: "Location",
                    value: `${account.profile.village}, ${account.profile.district}`,
                  },
                ]}
              />
            </div>
            <ArrowRight size={22} aria-hidden="true" />
            <div>
              <small>WHAT YOU WANT TO CHANGE</small>
              <strong>{config.targetSummary}</strong>
              <p>The exact demo value is shown again before the request is saved.</p>
            </div>
          </div>
        </ServicePanel>
        <ServicePanel title="Make the correction" eyebrow="Guided synthetic flow">
          <SyntheticServiceFlow
            serviceId={config.serviceId}
            requestType={config.requestType}
            fields={config.fields}
            confirmationDescription={config.confirmation}
            verificationTitle="Check the synthetic values"
            submitLabel="Save this correction in the demo"
          />
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}
