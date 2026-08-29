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
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import {
  DetailList,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import {
  type SyntheticFlowField,
  type SyntheticFlowStage,
  type SyntheticFlowValues,
  SyntheticServiceFlow,
} from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type {
  CitizenProfile,
  ServiceRequestStatus,
  ServiceRequestType,
  SyntheticServiceRequest,
} from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";
import type { PortalServiceId } from "../lib/portalCatalog";

export function ProfilePage() {
  const { account, serviceRequests, error, loading, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>
          {loading
            ? "Preparing your synthetic profile"
            : error
              ? "We could not load your profile"
              : "Your synthetic profile is unavailable"}
        </h1>
        <p>
          {error ||
            (loading
              ? "Loading profile details and request history…"
              : "The account projection did not arrive. You can safely try again.")}
        </p>
        {!loading && (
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
  const orderedRequests = [...correctionRequests].sort(
    (left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt),
  );
  const attentionRequest = orderedRequests.find((request) => request.status === "ACTION_NEEDED");
  const profile = account.profile;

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
        <section className="profile-identity-summary" aria-labelledby="profile-identity-title">
          <div className="profile-identity-summary__icon" aria-hidden="true">
            <UserRound size={24} />
          </div>
          <div>
            <span className="eyebrow">Synthetic beneficiary</span>
            <h2 id="profile-identity-title">{formatSyntheticName(profile.displayName)}</h2>
            <p>
              This is the friendly view of one isolated demo account. Exact safe source tokens stay
              available in technical details.
            </p>
          </div>
          <LabelChip tone="success">DEMO ACCOUNT ACTIVE</LabelChip>
        </section>

        {attentionRequest && (
          <section className="profile-attention-summary" aria-labelledby="profile-attention-title">
            <CircleAlert size={22} aria-hidden="true" />
            <div>
              <span className="eyebrow">Needs attention</span>
              <h2 id="profile-attention-title">
                {formatRequestType(attentionRequest.type)} needs another demo step
              </h2>
              <p>
                Current step: {attentionRequest.currentStep}. Nothing has been filed with a
                government service.
              </p>
              <a href="#profile-request-history">
                View this request in history
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </section>
        )}

        <ServicePanel title="Recorded details" eyebrow="Grouped for easier review">
          <div className="profile-field-groups">
            <ProfileFieldGroup
              title="Identity and registration"
              description="How this demo identifies the synthetic account."
            >
              <ProfileFieldRow
                icon={<UserRound size={20} />}
                label="Profile name shown in this demo"
                value={formatSyntheticName(profile.displayName)}
                description="A friendly presentation of the exact synthetic source value."
                action={
                  <Link to="/profile/name">
                    Request a demo name correction
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
              <ProfileFieldRow
                icon={<FilePenLine size={20} />}
                label="Registration state"
                value={formatRegistrationStatus(account.registration.status)}
                description="Registration and payment remain separate journeys."
                action={
                  <Link to="/registration/status">
                    Open registration status
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
            </ProfileFieldGroup>

            <ProfileFieldGroup
              title="Contact and language"
              description="Safe aliases used for this interface only."
            >
              <ProfileFieldRow
                icon={<Smartphone size={20} />}
                label="Demo contact alias"
                value={formatSyntheticMobile(profile.mobileAlias)}
                description="This never represents or contacts a real phone number."
                action={
                  <Link to="/profile/mobile">
                    Start a demo mobile correction
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
              <ProfileFieldRow
                icon={<Languages size={20} />}
                label="Preferred interface language"
                value={formatLanguage(profile.languageCode)}
                description="Use the language control in the page header to change it."
              />
            </ProfileFieldGroup>

            <ProfileFieldGroup
              title="Farm and location"
              description="Fictional geography, never a real land record."
            >
              <ProfileFieldRow
                icon={<MapPin size={20} />}
                label="Fictional farm location"
                value={formatSyntheticLocation(profile.village, profile.district, profile.state)}
                description="No land registry or location service is connected."
                action={
                  <Link to="/profile/missing">
                    Start a missing-information request
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
            </ProfileFieldGroup>

            <ProfileFieldGroup
              title="Payment setup"
              description="Where the synthetic payment story points."
            >
              <ProfileFieldRow
                icon={<Landmark size={20} />}
                label="Demo payment destination"
                value={formatSyntheticBank(profile.bankAlias)}
                description="A safe label only; no bank account is connected."
                action={
                  <Link to="/payments">
                    Open Payment Centre
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
              <ProfileFieldRow
                icon={<Check size={20} />}
                label="eKYC account snapshot"
                value={formatEkycStatus(account.eKyc.status)}
                description="This snapshot does not authenticate a person."
                action={
                  <Link to="/ekyc">
                    Open eKYC guidance
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                }
              />
            </ProfileFieldGroup>
          </div>

          <details className="profile-technical-details">
            <summary>Demo technical details and exact safe tokens</summary>
            <p>
              These values support auditability inside this synthetic run. They are not real
              identity, registration, mobile, land, or bank identifiers.
            </p>
            <DetailList
              items={[
                { label: "Profile source", value: profile.displayName },
                { label: "Identity token", value: profile.identityToken },
                { label: "Farmer ID", value: profile.farmerId },
                { label: "Registration reference", value: profile.registrationReference },
                { label: "Mobile alias", value: profile.mobileAlias },
                { label: "State alias", value: profile.state },
                { label: "District alias", value: profile.district },
                { label: "Village alias", value: profile.village },
                { label: "Bank alias", value: profile.bankAlias },
              ]}
            />
          </details>
        </ServicePanel>

        <ServicePanel
          id="profile-request-history"
          title="Request history"
          eyebrow="What has happened"
        >
          {orderedRequests.length ? (
            <div className="profile-request-history">
              {orderedRequests.map((request) => (
                <ProfileRequestRow request={request} key={request.serviceRequestId} />
              ))}
            </div>
          ) : (
            <div className="profile-empty-history">
              <FilePenLine size={24} aria-hidden="true" />
              <strong>No correction requests yet</strong>
              <p>
                A completed demo correction will appear here with its current step, receipt, and
                timeline. This empty history does not mean every account detail is complete.
              </p>
            </div>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function ProfileFieldGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="profile-field-group">
      <header>
        <h3>{title}</h3>
        <p>{description}</p>
      </header>
      <div className="profile-field-list">{children}</div>
    </section>
  );
}

function ProfileFieldRow({
  icon,
  label,
  value,
  description,
  action,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  description: string;
  action?: ReactNode;
}) {
  return (
    <dl className="profile-field-row">
      <dt>
        <span className="profile-field-row__icon" aria-hidden="true">
          {icon}
        </span>
        <span>{label}</span>
      </dt>
      <dd>
        <strong>{value}</strong>
        <p>{description}</p>
      </dd>
      {action && <dd className="profile-field-row__action">{action}</dd>}
    </dl>
  );
}

function ProfileRequestRow({ request }: { request: SyntheticServiceRequest }) {
  const status = requestStatusPresentation(request.status);
  return (
    <details className="profile-request-row" data-status={request.status.toLowerCase()}>
      <summary>
        <span className={`profile-request-row__status is-${status.state}`} aria-hidden="true">
          {status.icon}
        </span>
        <span className="profile-request-row__summary">
          <strong>{formatRequestType(request.type)}</strong>
          <span>{requestChangeSummary(request)}</span>
          <small>{formatDemoReference(request.receiptReference)}</small>
        </span>
        <LabelChip tone={status.tone}>{status.label}</LabelChip>
      </summary>
      <div className="profile-request-row__detail">
        <p className="profile-request-row__next">
          <strong>Next action:</strong> {status.next}
        </p>
        <DetailList
          items={[
            { label: "Current step", value: request.currentStep },
            {
              label: "Created",
              value: formatDisplayDate(request.createdAt, {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }),
            },
            {
              label: "Last updated",
              value: formatDisplayDate(request.updatedAt, {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              }),
            },
            {
              label: "Demo reference",
              value: <span className="technical-reference">{request.receiptReference}</span>,
            },
            { label: "Official filing", value: "Not filed in prototype" },
          ]}
        />
        {request.status === "ACTION_NEEDED" && (
          <Link className="profile-request-row__action" to={correctionRoute(request.type)}>
            Start a separate {formatRequestType(request.type).toLowerCase()}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
        <section className="profile-request-timeline" aria-label="Request timeline">
          <h4>Request timeline</h4>
          <ol>
            {request.timeline.map((event) => (
              <li key={event.eventId}>
                <strong>{event.label}</strong>
                <span>{event.summary}</span>
                <time dateTime={event.createdAt}>{formatDisplayDate(event.createdAt)}</time>
              </li>
            ))}
          </ol>
        </section>
        <details className="friendly-technical-value">
          <summary>Exact synthetic payload</summary>
          <DetailList
            items={Object.entries(request.payload).map(([label, value]) => ({
              label: humanizeKey(label),
              value: (
                <span className="technical-reference">
                  {Array.isArray(value) ? value.join(", ") : String(value)}
                </span>
              ),
            }))}
          />
        </details>
      </div>
    </details>
  );
}

function requestStatusPresentation(status: ServiceRequestStatus): {
  label: string;
  tone: "neutral" | "mocked" | "success" | "warning" | "danger";
  state: "complete" | "attention" | "review" | "cancelled";
  icon: ReactNode;
  next: string;
} {
  const presentations: Record<
    ServiceRequestStatus,
    {
      label: string;
      tone: "neutral" | "mocked" | "success" | "warning" | "danger";
      state: "complete" | "attention" | "review" | "cancelled";
      icon: ReactNode;
      next: string;
    }
  > = {
    DRAFT: {
      label: "Draft in demo",
      tone: "neutral",
      state: "review",
      icon: <FilePenLine size={16} />,
      next: "Review the saved draft before any later demo step.",
    },
    READY_FOR_REVIEW: {
      label: "Ready for review",
      tone: "warning",
      state: "review",
      icon: <Clock3 size={16} />,
      next: "View this request, or start a separate correction if another request is needed.",
    },
    MOCK_VERIFIED: {
      label: "Synthetic review start recorded",
      tone: "mocked",
      state: "review",
      icon: <Check size={16} />,
      next: "View the returned request and its synthetic timeline.",
    },
    SUBMITTED_TO_DEMO: {
      label: "Created and submitted to demo",
      tone: "warning",
      state: "review",
      icon: <Clock3 size={16} />,
      next: "Synthetic review has not started; inspect this request before any reviewer demo step.",
    },
    UNDER_SYNTHETIC_REVIEW: {
      label: "Synthetic review started",
      tone: "warning",
      state: "review",
      icon: <Clock3 size={16} />,
      next: "No official action is happening; follow the demo timeline.",
    },
    ACTION_NEEDED: {
      label: "Needs your attention",
      tone: "danger",
      state: "attention",
      icon: <CircleAlert size={16} />,
      next: "View this request. The correction link starts a separate request rather than resuming it.",
    },
    COMPLETED_SYNTHETIC: {
      label: "Completed in demo",
      tone: "success",
      state: "complete",
      icon: <Check size={16} />,
      next: "No further demo action is required. The official record was not changed.",
    },
    CANCELLED: {
      label: "Cancelled in demo",
      tone: "neutral",
      state: "cancelled",
      icon: <XCircle size={16} />,
      next: "Nothing was filed. Start a new supported correction only if it is still needed.",
    },
  };
  return presentations[status];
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
    currentLabel: string;
    currentValue: (profile: CitizenProfile) => string;
    currentTechnical: (profile: CitizenProfile) => string;
    requestedLabel: (values: SyntheticFlowValues) => string;
    requestedValue: (values: SyntheticFlowValues, request?: SyntheticServiceRequest) => string;
    requestedTechnical: (values: SyntheticFlowValues, request?: SyntheticServiceRequest) => string;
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
        persistence: "REQUEST_FIELD",
      },
      {
        name: "verificationMethod",
        label: "Demo verification method",
        help: "This UI-only preparation choice is reviewed here and is not stored in the returned request.",
        type: "select",
        required: true,
        defaultValue: "MOCK-SELF-VERIFICATION",
        options: [
          { label: "Mock self-verification", value: "MOCK-SELF-VERIFICATION" },
          { label: "Mock assisted verification", value: "MOCK-ASSISTED-VERIFICATION" },
        ],
        persistence: "UI_ONLY_PREPARATION",
      },
      {
        name: "confirmSynthetic",
        label: "I confirm these are synthetic demo values",
        help: "This UI-only safety confirmation is not stored as a request field.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned mobile-correction request completed its synthetic flow. No phone, OTP, Aadhaar, or PM-KISAN record changed.",
    currentLabel: "Current demo contact alias",
    currentValue: (profile) => formatSyntheticMobile(profile.mobileAlias),
    currentTechnical: (profile) => profile.mobileAlias,
    requestedLabel: () => "Requested demo contact alias",
    requestedValue: (values, request) =>
      formatSyntheticMobile(String(request?.payload.requestedMobileToken ?? values.newMobileAlias)),
    requestedTechnical: (values, request) =>
      String(request?.payload.requestedMobileToken ?? values.newMobileAlias),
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
        safePattern: /^SYNTH-FARMER-[A-Z0-9-]+$/u,
        reviewValue: (value) => formatSyntheticName(String(value)),
        persistence: "REQUEST_FIELD",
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
        persistence: "UI_ONLY_PREPARATION",
      },
      {
        name: "confirmSynthetic",
        label: "I confirm no real identity data is included",
        help: "Kisan Sahayak cannot authenticate Aadhaar or a real identity.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned name-correction request completed its synthetic flow and contains the requested synthetic name alias. It was not sent to PM-KISAN or UIDAI.",
    currentLabel: "Profile name shown in this demo",
    currentValue: (profile) => formatSyntheticName(profile.displayName),
    currentTechnical: (profile) => profile.displayName,
    requestedLabel: () => "Requested synthetic profile name",
    requestedValue: (values, request) =>
      formatSyntheticName(String(request?.payload.requestedNameAlias ?? values.targetName)),
    requestedTechnical: (values, request) =>
      String(request?.payload.requestedNameAlias ?? values.targetName),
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
          { label: "Synthetic address or location detail", value: "SYNTH-ADDRESS-DETAIL" },
          { label: "Synthetic profile category", value: "SYNTH-PROFILE-CATEGORY" },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "replacementValue",
        label: "Replacement demo value",
        help: "Use a clear SYNTH-* token.",
        type: "text",
        required: true,
        defaultValue: "SYNTH-DETAIL-READY",
        safePattern: /^SYNTH-[A-Z-]+$/u,
        reviewValue: (value) => formatSyntheticDetail(String(value)),
        persistence: "REQUEST_FIELD",
      },
      {
        name: "confirmSynthetic",
        label: "I confirm this request contains demo values only",
        help: "No real land or registration detail is accepted.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned missing-information request completed its synthetic flow with a receipt and the mapped contract field.",
    currentLabel: "Current recorded state",
    currentValue: () => "Not recorded in this synthetic projection",
    currentTechnical: () => "No current source value",
    requestedLabel: (values) =>
      missingFieldLabel(String(values.missingField ?? "SYNTH-LAND-LOCATION")),
    requestedValue: (values, request) =>
      formatSyntheticDetail(
        String(request?.payload.syntheticValueToken ?? values.replacementValue),
      ),
    requestedTechnical: (values, request) =>
      String(request?.payload.syntheticValueToken ?? values.replacementValue),
  },
};

export function CorrectionPage() {
  const { kind } = useParams<{ kind: CorrectionKind }>();
  const { account, error, loading, refreshCitizen } = useCitizen();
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
        <nav className="correction-valid-routes" aria-label="Available profile corrections">
          <Link to="/profile/mobile">Change the demo mobile alias</Link>
          <Link to="/profile/name">Request a demo name correction</Link>
          <Link to="/profile/missing">Review missing demo information</Link>
        </nav>
      </div>
    );
  }
  const config = correctionConfig[kind];
  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>
          {loading ? "Preparing the correction centre" : "The current demo record is unavailable"}
        </h1>
        <p>{error || "Loading the current synthetic record before any change can be reviewed."}</p>
        {!loading && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading the correction again
          </ActionButton>
        )}
      </div>
    );
  }
  const fields = correctionFieldsFor(kind, config.fields, account.runId);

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
        <ServicePanel title="Start a new correction request" eyebrow="Before and after">
          <SyntheticServiceFlow
            key={`${account.runId}:${kind}`}
            serviceId={config.serviceId}
            requestType={config.requestType}
            fields={fields}
            confirmationTitle="Correction demo completed"
            confirmationDescription={config.confirmation}
            verificationTitle="Create the correction request and start synthetic review"
            submitLabel="Complete the synthetic correction demo"
            progressLabels={{
              input: "Correction details",
              review: "Review change",
              verify: "Request and review",
              receipt: "Completion",
            }}
            reviewEyebrow="Before request creation"
            verificationResultEyebrow="Request created · review started"
            verificationResultTitle="Correction request created; synthetic review started"
            verificationResultDescription="The returned request is now under synthetic review. No PM-KISAN, identity, phone, bank, or land system was contacted."
            verificationResultItems={[
              { label: "Request", value: "Created and submitted to this demo" },
              { label: "Review", value: "Synthetic review started" },
              { label: "Next", value: "Complete the synthetic correction demo" },
            ]}
            reviewNote={
              <div className="correction-boundary-note">
                <strong>What will happen</strong>
                <p>
                  The next action creates and submits a demo correction request, then starts its
                  synthetic review.
                </p>
                <strong>What will not happen</strong>
                <p>No PM-KISAN, UIDAI, phone, bank, identity, or land record will change.</p>
              </div>
            }
            confirmationNote={
              <Link className="button button--secondary" to="/profile">
                Return to Profile and request history
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
            renderComparison={(values, stage, request) => (
              <CorrectionComparison
                config={config}
                profile={account.profile}
                request={request}
                stage={stage}
                values={values}
              />
            )}
          />
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

type CorrectionConfig = (typeof correctionConfig)[CorrectionKind];

function correctionFieldsFor(
  kind: CorrectionKind,
  fields: SyntheticFlowField[],
  runId: string,
): SyntheticFlowField[] {
  if (kind === "mobile") {
    const options = [
      {
        label: "Demo mobile — Harvest",
        value: `DEMO-MOBILE-RUN-${runId}-HARVEST`,
      },
      {
        label: "Demo mobile — Family helper",
        value: `DEMO-MOBILE-RUN-${runId}-FAMILY`,
      },
    ];
    return fields.map((field) =>
      field.name === "newMobileAlias"
        ? { ...field, defaultValue: options[0]?.value ?? "", options }
        : field,
    );
  }
  if (kind === "name") {
    return fields.map((field) =>
      field.name === "targetName"
        ? { ...field, defaultValue: `SYNTH-FARMER-RUN-${runId}-CORRECTED` }
        : field,
    );
  }
  return fields;
}

function CorrectionComparison({
  config,
  profile,
  request,
  stage,
  values,
}: {
  config: CorrectionConfig;
  profile: CitizenProfile;
  request?: SyntheticServiceRequest;
  stage: SyntheticFlowStage;
  values: SyntheticFlowValues;
}) {
  const currentTechnical = config.currentTechnical(profile);
  const requestedTechnical = config.requestedTechnical(values, request);
  const unchanged = currentTechnical === requestedTechnical;
  const contextLabel =
    stage === "INPUT"
      ? "Live comparison"
      : stage === "REVIEW"
        ? "Review comparison"
        : "Returned request comparison";

  return (
    <section className="correction-comparison" aria-label={contextLabel}>
      <div className="correction-comparison__value">
        <span>Current recorded value</span>
        <strong>{config.currentValue(profile)}</strong>
        <small>{config.currentLabel}</small>
      </div>
      <ArrowRight className="correction-comparison__relationship" size={22} aria-hidden="true" />
      <div className="correction-comparison__value is-requested">
        <span>{request ? "Returned request value" : "Requested demo value"}</span>
        <strong>{config.requestedValue(values, request)}</strong>
        <small>{config.requestedLabel(values)}</small>
      </div>
      <p className={`correction-comparison__status ${unchanged ? "is-unchanged" : ""}`}>
        {unchanged
          ? "The requested value is unchanged. Choose or enter a different demo value."
          : stage === "CONFIRMATION"
            ? "The requested side comes from the completed request returned by the API."
            : "The requested side updates as you change the form. It is not sent anywhere yet."}
      </p>
      <details className="friendly-technical-value">
        <summary>Exact synthetic source values</summary>
        <DetailList
          items={[
            {
              label: "Current source",
              value: <span className="technical-reference">{currentTechnical}</span>,
            },
            {
              label: "Requested source",
              value: <span className="technical-reference">{requestedTechnical}</span>,
            },
          ]}
        />
      </details>
    </section>
  );
}

function formatSyntheticName(value: string): string {
  if (value.includes("CORRECTED")) {
    return "Demo corrected farmer";
  }
  return value ? "Demo farmer" : "Synthetic profile name not recorded";
}

function formatSyntheticMobile(value: string): string {
  const label = value.includes("FAMILY")
    ? "Family helper"
    : value.includes("HARVEST")
      ? "Harvest"
      : value.includes("REGISTRATION")
        ? "Registration"
        : value.includes("HELPER")
          ? "Helper"
          : "Primary";
  return `Demo mobile · ${label}`;
}

function formatSyntheticLocation(village: string, district: string, state: string): string {
  return `${friendlyAlias(village)}, ${friendlyAlias(district)}, ${friendlyAlias(state)} (fictional)`;
}

function formatSyntheticBank(value: string): string {
  return `Demo bank · ${friendlyAlias(value)}`;
}

function formatLanguage(value: CitizenProfile["languageCode"]): string {
  const labels: Record<CitizenProfile["languageCode"], string> = {
    en: "English",
    hi: "हिन्दी",
    "hi-Latn": "Hinglish (Roman Hindi)",
  };
  return labels[value];
}

function formatRegistrationStatus(status: string): string {
  const labels: Record<string, string> = {
    SUBMITTED: "Submitted to this demo",
    UNDER_REVIEW: "Under synthetic review",
    APPROVED_SYNTHETIC: "Active in this demo",
    NEEDS_CORRECTION: "Needs a demo correction",
  };
  return labels[status] ?? "Synthetic registration status available";
}

function formatEkycStatus(status: string): string {
  const labels: Record<string, string> = {
    DONE: "Complete in the account snapshot",
    NOT_DONE: "Not complete in the account snapshot",
    PENDING: "Pending in the account snapshot",
    FAILED: "Needs attention in the account snapshot",
  };
  return labels[status] ?? "Snapshot unavailable";
}

function formatSyntheticDetail(value: string): string {
  if (!value) {
    return "No demo value selected";
  }
  return `Demo detail · ${friendlyAlias(value)}`;
}

function friendlyAlias(value: string): string {
  const stripped = value
    .replace(
      /^(?:SYNTH|DEMO)-(?:STATE|DISTRICT|VILLAGE|BANK|DETAIL|FARMER|MOBILE|PROFILE|REGISTRATION|LAND|IDENTITY)-/u,
      "",
    )
    .replace(/^RUN-[^-]+-/u, "");
  return stripped
    .split("-")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`)
    .join(" ");
}

function formatRequestType(type: ServiceRequestType): string {
  const labels: Record<ServiceRequestType, string> = {
    REGISTRATION: "Registration request",
    MOBILE_CORRECTION: "Demo mobile correction",
    NAME_CORRECTION: "Demo name correction",
    MISSING_INFORMATION: "Missing-information correction",
    GRIEVANCE: "Grievance request",
    EKYC: "eKYC demo request",
    REFUND: "Refund demo request",
    SURRENDER: "Surrender demo request",
    SURRENDER_REVOCATION: "Surrender-revocation request",
    STATE_TRANSFER: "Land-location correction",
  };
  return labels[type];
}

function requestChangeSummary(request: SyntheticServiceRequest): string {
  if (request.type === "MOBILE_CORRECTION") {
    return `Requested ${formatSyntheticMobile(String(request.payload.requestedMobileToken ?? ""))}`;
  }
  if (request.type === "NAME_CORRECTION") {
    return `Requested ${formatSyntheticName(String(request.payload.requestedNameAlias ?? ""))}`;
  }
  if (request.type === "MISSING_INFORMATION") {
    return `${friendlyAlias(String(request.payload.field ?? "detail"))}: ${formatSyntheticDetail(
      String(request.payload.syntheticValueToken ?? ""),
    )}`;
  }
  return "A synthetic profile-related change";
}

function formatDemoReference(reference: string): string {
  const suffix = reference.slice(-8);
  return suffix ? `Demo request · ending ${suffix}` : "Demo request reference available";
}

function correctionRoute(type: ServiceRequestType): string {
  if (type === "MOBILE_CORRECTION") return "/profile/mobile";
  if (type === "NAME_CORRECTION") return "/profile/name";
  if (type === "MISSING_INFORMATION") return "/profile/missing";
  return "/profile";
}

function missingFieldLabel(value: string): string {
  if (value.includes("LAND")) return "Requested cultivable-land location";
  if (value.includes("ADDRESS")) return "Requested address or location detail";
  if (value.includes("CATEGORY")) return "Requested profile category";
  return "Requested missing demo detail";
}

function humanizeKey(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/gu, "$1 $2")
    .replaceAll("_", " ")
    .replace(/^./u, (character) => character.toUpperCase());
}
