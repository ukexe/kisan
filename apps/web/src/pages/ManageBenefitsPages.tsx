import {
  ArrowRight,
  Building2,
  Check,
  CircleAlert,
  HandCoins,
  History,
  LoaderCircle,
  MapPin,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  DetailList,
  ProgressSteps,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip, NoticeCard } from "../components/Shared";
import {
  type SyntheticFlowField,
  type SyntheticFlowInputJourney,
  SyntheticServiceFlow,
} from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import type {
  CitizenServiceRequestEvent,
  ServiceRequestStatus,
  ServiceRequestType,
  SyntheticCitizenAccount,
  SyntheticServiceRequest,
} from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";
import type { PortalServiceId } from "../lib/portalCatalog";

export function ManageBenefitsPage() {
  const { account, serviceRequests, error, loading, refreshCitizen } = useCitizen();
  const managed = serviceRequests.filter((request) =>
    ["REFUND", "SURRENDER", "SURRENDER_REVOCATION", "STATE_TRANSFER"].includes(request.type),
  );
  const latestRequest = managed[0];
  const hasSurrender = managed.some((request) => request.type === "SURRENDER");
  const revocations = managed.filter((request) => request.type === "SURRENDER_REVOCATION");

  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>{loading ? "Preparing Manage Benefits" : "Manage Benefits is unavailable"}</h1>
        <p>
          {error ||
            "The synthetic account signals are not available, so consequential tasks are not shown yet."}
        </p>
        {!loading && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading Manage Benefits again
          </ActionButton>
        )}
      </div>
    );
  }

  return (
    <div className="manage-benefits-page">
      <ServicePageHeader
        eyebrow="Manage Benefits"
        title="Manage or correct a benefit"
        description="Choose carefully: some tasks only check status, while others create a consequential demo request."
        status="SYNTHETIC SERVICES · NO OFFICIAL CHANGES"
        statusTone="synthetic"
        backTo="/services"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <section className="manage-safety-match" aria-labelledby="manage-safety-match-title">
          <div>
            <span className="eyebrow">Start with the safest match</span>
            <h2 id="manage-safety-match-title">Current synthetic signals</h2>
            <p>
              These facts orient the choice. They do not decide eligibility or create a request.
            </p>
          </div>
          <dl>
            <div>
              <dt>Manage requests</dt>
              <dd>{managed.length ? `${managed.length} in this run` : "None in this run"}</dd>
            </div>
            <div>
              <dt>Latest status</dt>
              <dd>{latestRequest ? manageStatusLabel(latestRequest.status) : "No request"}</dd>
            </div>
            <div>
              <dt>Surrender request</dt>
              <dd>{hasSurrender ? "Exists in this run" : "Not found in this run"}</dd>
            </div>
            <div>
              <dt>Revocation tracking</dt>
              <dd>{revocations.length ? "Available" : "No request to track"}</dd>
            </div>
          </dl>
        </section>

        <div className="manage-risk-groups">
          {manageTaskGroups.map((group) => (
            <section className="manage-risk-group" data-risk={group.risk} key={group.risk}>
              <header>
                <span className="manage-risk-group__label">{group.label}</span>
                <h2>{group.title}</h2>
                <p>{group.description}</p>
              </header>
              <div className="manage-service-grid">
                {group.tasks.map((service) => {
                  const Icon = service.icon;
                  return (
                    <Link to={service.to} key={service.to} data-risk={group.risk}>
                      <span className="manage-service-grid__icon" aria-hidden="true">
                        <Icon size={22} />
                      </span>
                      <div>
                        <h3>{service.title}</h3>
                        <p>{service.text}</p>
                        {service.gate && <small>{service.gate}</small>}
                        <strong className="manage-service-grid__action">
                          {service.action}
                          <ArrowRight size={16} aria-hidden="true" />
                        </strong>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <ServicePanel title="Manage-benefit history" eyebrow="Synthetic requests">
          {managed.length ? (
            <div className="manage-request-history">
              {managed.map((request) => (
                <ManageHistoryRow request={request} key={request.serviceRequestId} />
              ))}
            </div>
          ) : (
            <p className="service-panel-note">
              No manage-benefit requests in this synthetic run. This does not imply that an official
              account is complete or eligible.
            </p>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

const manageTaskGroups = [
  {
    risk: "low",
    label: "Low risk · Read only",
    title: "Check and track",
    description: "Read an existing request. These tasks create or change nothing.",
    tasks: [
      {
        to: "/manage/revocation-status",
        icon: History,
        title: "Check revocation status",
        text: "Read an existing demo request and its review timeline.",
        gate: undefined,
        action: "Track a request",
      },
    ],
  },
  {
    risk: "medium",
    label: "Medium risk · Narrow correction",
    title: "Correct a recorded problem",
    description: "Use only when the specific recorded precondition matches.",
    tasks: [
      {
        to: "/manage/state-transfer",
        icon: MapPin,
        title: "Correct cultivable-land location",
        text: "A narrow correction—not a general relocation or postal-address service.",
        gate: "The account does not prove a mismatch; choose this only as a demo scenario.",
        action: "Check whether this applies",
      },
    ],
  },
  {
    risk: "high",
    label: "High risk · Separate review",
    title: "Reverse an earlier request",
    description: "A revocation request is not an undo and cannot guarantee restoration.",
    tasks: [
      {
        to: "/manage/revocation",
        icon: RotateCcw,
        title: "Request surrender revocation",
        text: "Ask for review of an earlier synthetic surrender.",
        gate: "Restoration is not guaranteed or performed here.",
        action: "Understand revocation",
      },
    ],
  },
  {
    risk: "highest",
    label: "Highest risk · Money or benefit consequences",
    title: "Understand the consequence first",
    description: "These actions could be consequential on an official service.",
    tasks: [
      {
        to: "/manage/refund",
        icon: HandCoins,
        title: "Record an ineligible-benefit refund",
        text: "Review a selected demo scenario without moving money.",
        gate: undefined,
        action: "Understand refund",
      },
      {
        to: "/manage/surrender",
        icon: ShieldAlert,
        title: "Voluntarily surrender benefits",
        text: "Review what surrender could mean before confirming intent.",
        gate: undefined,
        action: "Understand surrender",
      },
    ],
  },
] as const;

function ManageHistoryRow({ request }: { request: SyntheticServiceRequest }) {
  return (
    <details className="manage-history-row">
      <summary>
        <History size={18} aria-hidden="true" />
        <span>
          <strong>{manageRequestTypeLabel(request.type)}</strong>
          <small>{formatManageReference(request.receiptReference)}</small>
        </span>
        <LabelChip tone={manageStatusTone(request.status)}>
          {manageStatusLabel(request.status)}
        </LabelChip>
      </summary>
      <div>
        <DetailList
          items={[
            { label: "Current step", value: request.currentStep },
            { label: "Created", value: formatDisplayDate(request.createdAt) },
            { label: "Updated", value: formatDisplayDate(request.updatedAt) },
            { label: "Official filing", value: "Not filed officially" },
          ]}
        />
        <details className="friendly-technical-value">
          <summary>Exact demo reference and request timeline</summary>
          <p className="technical-reference">{request.receiptReference}</p>
          <ol>
            {request.timeline.map((event) => (
              <li key={event.eventId}>
                <strong>{event.label}</strong>
                <span>{event.summary}</span>
                <time dateTime={event.createdAt}>{formatDisplayDate(event.createdAt)}</time>
              </li>
            ))}
          </ol>
        </details>
        <Link className="manage-history-row__action" to={manageRouteForType(request.type)}>
          {request.type === "SURRENDER_REVOCATION" ? "Track this request" : "Review this service"}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </details>
  );
}

type ManageAction = "refund" | "surrender" | "revocation" | "state-transfer";

interface ManageFlowConfig {
  title: string;
  description: string;
  serviceId: PortalServiceId;
  requestType: ServiceRequestType;
  fields: SyntheticFlowField[];
  confirmation: string;
  destructive?: boolean;
  sourceNote: string;
  explainTitle: string;
  explainDescription: string;
  appliesWhen: string[];
  doesNotDo: string[];
  continueLabel: string;
  confirmTitle: string;
  confirmDescription: string;
  acknowledgements?: SyntheticFlowInputJourney["acknowledgements"];
  verificationTitle: string;
  verificationResultTitle: string;
  submitLabel: string;
  confirmationTitle: string;
  reviewRecord: string;
  reviewDoesNot: string;
}

const manageConfig: Record<ManageAction, ManageFlowConfig> = {
  refund: {
    title: "Refund ineligible benefits",
    description:
      "Select one installment from this synthetic account and create a demo-only refund request without moving money.",
    serviceId: "REFUND",
    requestType: "REFUND",
    fields: [
      {
        name: "installmentId",
        label: "Synthetic installment",
        help: "Select one installment from this account. The returned request stores this installment ID.",
        type: "select",
        required: true,
        options: [],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "reason",
        label: "Reason",
        help: "This is a demo classification, not an eligibility decision.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-INELIGIBLE-SELF-REPORT",
        options: [
          {
            label: "Synthetic self-reported ineligibility",
            value: "SYNTH-INELIGIBLE-SELF-REPORT",
          },
          { label: "Synthetic duplicate benefit", value: "SYNTH-DUPLICATE-BENEFIT" },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "consent",
        label: "I want to record this synthetic refund request",
        help: "This UI-only confirmation starts unchecked. It is not a field in the returned request.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned refund request completed its synthetic flow. It records one installment ID and the selected reason; no amount was paid, refunded, settled, or recovered.",
    destructive: true,
    sourceNote:
      "The current public surface exposes both Recovery_Public.aspx and SingleWindowRefund.aspx. This redesign consolidates their purpose without reproducing hidden payment steps.",
    explainTitle: "Understand the refund consequence before choosing details",
    explainDescription:
      "An official refund can involve money and recovery records. This page only records a synthetic request scenario.",
    appliesWhen: [
      "You are exploring a refund request for one installment in this synthetic account.",
      "You understand the displayed ₹2,000 is fixture context, not money due or moved.",
    ],
    doesNotDo: [
      "Move money or open a payment gateway.",
      "Decide eligibility or change a government recovery record.",
      "Prove that ₹2,000 was refunded.",
    ],
    continueLabel: "This matches my demo scenario",
    confirmTitle: "Choose the scenario and confirm your intent",
    confirmDescription:
      "Review the selected installment period, reason, and both no-money and request-intent confirmations.",
    acknowledgements: [
      {
        id: "refund-no-money",
        label: "I understand no money will move",
        help: "This extra confirmation protects the review step and authorizes no real payment.",
      },
    ],
    verificationTitle: "Create the refund request and start synthetic review",
    verificationResultTitle: "Refund request created; synthetic review started",
    submitLabel: "Complete the synthetic refund demo",
    confirmationTitle: "Refund demo completed",
    reviewRecord: "One request containing the selected installment ID and reason.",
    reviewDoesNot: "No installment amount is processed, paid, refunded, settled, or recovered.",
  },
  surrender: {
    title: "Voluntarily surrender benefits",
    description:
      "Understand the consequence, review the synthetic case, and use a separate final confirmation.",
    serviceId: "SURRENDER",
    requestType: "SURRENDER",
    fields: [
      {
        name: "benefit",
        label: "Benefit to surrender",
        help: "Only the canonical synthetic PM-KISAN account is available.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-PM-KISAN-BENEFIT",
        options: [
          {
            label: "Synthetic PM-KISAN benefit",
            value: "SYNTH-PM-KISAN-BENEFIT",
          },
        ],
        persistence: "UI_ONLY_PREPARATION",
      },
      {
        name: "reason",
        label: "Demo reason",
        help: "A reason helps the user review a consequential action.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-NO-LONGER-REQUIRED",
        options: [
          { label: "No longer required — synthetic", value: "SYNTH-NO-LONGER-REQUIRED" },
          { label: "Potential ineligibility — synthetic", value: "SYNTH-POTENTIAL-INELIGIBILITY" },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "consequence",
        label: "I understand an official surrender could stop future benefits",
        help: "This demo does not stop benefits. Revocation is a separate request and not a guaranteed undo.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
      {
        name: "finalConfirmation",
        label: "I want to submit this surrender to the demo only",
        help: "A second explicit confirmation prevents accidental activation.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned surrender request completed its synthetic flow. It was not filed with PM-KISAN; revocation would be a separate request, not an undo.",
    destructive: true,
    sourceNote:
      "Official wording says surrender prevents future benefits and re-registration, but the live portal also exposes revocation. The exact legal interaction was not publicly explained.",
    explainTitle: "Understand what surrender could mean",
    explainDescription:
      "On an official service, voluntary surrender could stop future benefits. This demo cannot stop benefits.",
    appliesWhen: [
      "You deliberately want to explore a voluntary surrender request.",
      "You have read that revocation is separate and restoration is not guaranteed.",
    ],
    doesNotDo: [
      "Stop PM-KISAN benefits or block re-registration.",
      "Create a guaranteed undo or restoration route.",
      "Contact any government or payment system.",
    ],
    continueLabel: "I want to review this demo action",
    confirmTitle: "Confirm consequence and intent separately",
    confirmDescription:
      "Choose the bundled benefit and reason, then complete both full-sentence confirmations.",
    verificationTitle: "Create the surrender request and start synthetic review",
    verificationResultTitle: "Surrender request created; synthetic review started",
    submitLabel: "Complete the synthetic surrender demo",
    confirmationTitle: "Surrender demo completed",
    reviewRecord: "One request containing the selected reason and synthetic declaration.",
    reviewDoesNot: "No future benefit is stopped and no restoration is promised.",
  },
  revocation: {
    title: "Revoke a surrender",
    description:
      "Create a history-aware synthetic request instead of making citizens find a separate disconnected form.",
    serviceId: "SURRENDER_REVOCATION",
    requestType: "SURRENDER_REVOCATION",
    fields: [
      {
        name: "surrenderReference",
        label: "Synthetic surrender reference",
        help: "Use the conspicuous demo token only.",
        type: "text",
        required: true,
        defaultValue: "DEMO-REFERENCE-RUN-SYNTHETIC-SURRENDER",
        safePattern: /^DEMO-REFERENCE-RUN-[A-Z0-9-]+$/u,
        persistence: "REQUEST_FIELD",
      },
      {
        name: "reason",
        label: "Why revoke it?",
        help: "This explanation is stored only in the synthetic request.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-REQUEST-RECONSIDERED",
        options: [
          {
            label: "Synthetic request reconsidered",
            value: "SYNTH-REQUEST-RECONSIDERED",
          },
          { label: "Synthetic submission mistake", value: "SYNTH-SUBMISSION-MISTAKE" },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "consent",
        label: "I want to create a revocation request in the demo",
        help: "This does not restore a government benefit.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned revocation request completed its generic synthetic review flow. No district or State stage is inferred, and restoration is not guaranteed or performed.",
    sourceNote:
      "The public status client indicates pending, forwarded, rejected, district, and state concepts, but exact post-OTP behavior remains unobserved.",
    explainTitle: "Understand revocation as a separate request",
    explainDescription:
      "Revocation asks for review of an earlier synthetic surrender. It is not an undo button and cannot guarantee restoration.",
    appliesWhen: [
      "A surrender reference exists or you are using the clearly labelled bundled demo reference.",
      "You want to request review rather than claim that benefits were restored.",
    ],
    doesNotDo: [
      "Restore a benefit or reverse an official surrender.",
      "Confirm a district or State outcome.",
      "Contact PM-KISAN or an identity system.",
    ],
    continueLabel: "I understand this is a separate request",
    confirmTitle: "Confirm the surrender reference and reason",
    confirmDescription:
      "Use only the conspicuous synthetic reference, choose a reason, and explicitly request demo review.",
    acknowledgements: [
      {
        id: "revocation-not-undo",
        label: "I understand revocation is not a guaranteed undo",
        help: "The demo records a review request only; it performs no restoration.",
      },
    ],
    verificationTitle: "Create the revocation request and start synthetic review",
    verificationResultTitle: "Revocation request created; synthetic review started",
    submitLabel: "Complete the synthetic revocation demo",
    confirmationTitle: "Revocation demo completed",
    reviewRecord: "One request containing the surrender reference and selected reason.",
    reviewDoesNot: "No benefit is restored and no review outcome is guaranteed.",
  },
  "state-transfer": {
    title: "Correct cultivable-land location",
    description:
      "Explore the narrow public ‘State Transfer Request’ concept without claiming this account has a recorded mismatch.",
    serviceId: "STATE_TRANSFER",
    requestType: "STATE_TRANSFER",
    fields: [
      {
        name: "ineligibilityReason",
        label: "Demo precondition to explore",
        help: "This selection is stored as the request reason; it is not evidence about the account.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-WRONG-STATE-DISTRICT",
        options: [
          {
            label: "Wrong State or District scenario — synthetic",
            value: "SYNTH-WRONG-STATE-DISTRICT",
          },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "targetLocation",
        label: "Correct cultivable-land location",
        help: "Choose a fictional destination; no real land location is accepted.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-STATE-RIVER-DISTRICT-TWO",
        options: [
          {
            label: "Synthetic State River · Demo District Two",
            value: "SYNTH-STATE-RIVER-DISTRICT-TWO",
          },
          {
            label: "Synthetic State Green · Demo District Three",
            value: "SYNTH-STATE-GREEN-DISTRICT-THREE",
          },
        ],
        persistence: "REQUEST_FIELD",
      },
      {
        name: "landProof",
        label: "Cultivable-land proof",
        help: "Select a bundled watermarked synthetic PDF alias.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-LAND-PROOF-PDF",
        options: [{ label: "Synthetic land proof (PDF alias)", value: "SYNTH-LAND-PROOF-PDF" }],
        persistence: "UI_ONLY_PREPARATION",
      },
      {
        name: "consent",
        label: "I consent to this synthetic correction request",
        help: "Consent starts unchecked; no real document is uploaded.",
        type: "checkbox",
        required: true,
        persistence: "UI_ONLY_PREPARATION",
      },
    ],
    confirmation:
      "The returned location-correction request completed its synthetic flow. It does not prove a mismatch, change land or State records, or promise timing.",
    sourceNote:
      "The official page defines address as cultivable-land location and says an under-process payment may delay correction until the current trimester is disbursed.",
    explainTitle: "Choose the narrow wrong State or District demo scenario",
    explainDescription:
      "The account has no mismatch evidence. Use this only to explore the public wrong-State-or-District scenario.",
    appliesWhen: [
      "You are deliberately choosing the bundled wrong State or District demo precondition.",
      "You need a cultivable-land location correction, not a postal-address change.",
    ],
    doesNotDo: [
      "Confirm that this account has a recorded State or District mismatch.",
      "Provide a general relocation or postal-address service.",
      "Upload or verify a real land document.",
      "Promise when any official payment-stage correction would finish.",
    ],
    continueLabel: "Explore this narrow demo scenario",
    confirmTitle: "Review the fictional source and target location",
    confirmDescription:
      "Choose the bundled target and proof alias, then confirm this narrow synthetic correction.",
    verificationTitle: "Create the correction request and start synthetic review",
    verificationResultTitle: "Correction request created; synthetic review started",
    submitLabel: "Complete the synthetic correction demo",
    confirmationTitle: "Location-correction demo completed",
    reviewRecord:
      "One request containing returned source, target, address-alias, and reason fields.",
    reviewDoesNot: "No postal address, land record, State record, or payment stage is changed.",
  },
};

export function ManageBenefitFlowPage() {
  const { action } = useParams<{ action: ManageAction }>();
  const { account, serviceRequests, error, loading, refreshCitizen } = useCitizen();
  if (!action || !(action in manageConfig)) {
    return (
      <div className="manage-benefit-flow-page">
        <ServicePageHeader
          eyebrow="Service not found"
          title="That manage-benefit service is not available"
          description="Choose refund, surrender, revocation, or land-location correction from the service centre."
          status="NO CHANGE MADE"
          statusTone="neutral"
          backTo="/manage"
          backLabel="Manage benefits"
        />
        <div className="manage-invalid-options">
          {manageTaskGroups.map((group) => (
            <section key={group.risk}>
              <h2>{group.title}</h2>
              <ul>
                {group.tasks.map((task) => (
                  <li key={task.to}>
                    <Link to={task.to}>{task.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    );
  }
  const config = manageConfig[action];
  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>{loading ? `Preparing ${config.title}` : "This demo task is unavailable"}</h1>
        <p>
          {error ||
            "The synthetic account is not ready, so no consequential request can be reviewed."}
        </p>
        {!loading && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading this task again
          </ActionButton>
        )}
      </div>
    );
  }

  return (
    <ManageBenefitFlowForAction
      key={`${account.runId}:${action}`}
      account={account}
      action={action}
      config={config}
      serviceRequests={serviceRequests}
    />
  );
}

function ManageBenefitFlowForAction({
  account,
  action,
  config,
  serviceRequests,
}: {
  account: SyntheticCitizenAccount;
  action: ManageAction;
  config: ManageFlowConfig;
  serviceRequests: SyntheticServiceRequest[];
}) {
  const preExistingRequestId = useRef(
    serviceRequests.find(
      (request) => request.type === config.requestType && request.status !== "CANCELLED",
    )?.serviceRequestId,
  ).current;
  const matchingRequest = serviceRequests.find(
    (request) =>
      request.serviceRequestId === preExistingRequestId && request.status !== "CANCELLED",
  );
  const fields = useMemo(
    () => manageFieldsForAction(action, config.fields, account, serviceRequests),
    [account, action, config.fields, serviceRequests],
  );
  const inputJourney: SyntheticFlowInputJourney = {
    eyebrow: "Input · Explain",
    explainTitle: config.explainTitle,
    explainDescription: config.explainDescription,
    appliesWhen: config.appliesWhen,
    doesNotDo: config.doesNotDo,
    continueLabel: config.continueLabel,
    notForMe: (
      <Link className="button button--secondary" to="/manage">
        This does not match my situation
      </Link>
    ),
    confirmTitle: config.confirmTitle,
    confirmDescription: config.confirmDescription,
    acknowledgements: config.acknowledgements,
  };

  return (
    <div className="manage-benefit-flow-page">
      <ServicePageHeader
        eyebrow="Manage benefits"
        title={config.title}
        description={config.description}
        status="SYNTHETIC WORKFLOW"
        statusTone="synthetic"
        backTo="/manage"
        backLabel="Manage benefits"
      />
      <ServicePageLayout
        aside={
          <>
            <section className="source-context-card" aria-label="Public source context">
              <Building2 size={20} aria-hidden="true" />
              <strong>Public-source context</strong>
              <p>{config.sourceNote}</p>
            </section>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <NoticeCard title="Consequential on an official service" tone="warning">
          <p>
            This page records only a reviewable request in an isolated demo. No government, bank,
            identity, land, benefit, or payment system is contacted.
          </p>
        </NoticeCard>
        {matchingRequest ? (
          <section className="manage-duplicate-state" aria-labelledby="manage-existing-title">
            <CircleAlert size={24} aria-hidden="true" />
            <div>
              <span className="eyebrow">Existing request found</span>
              <h2 id="manage-existing-title">Use the request already in this synthetic run</h2>
              <p>
                A {manageRequestTypeLabel(matchingRequest.type).toLowerCase()} already exists with
                status “{manageStatusLabel(matchingRequest.status)}.” No duplicate request was
                created.
              </p>
              <DetailList
                items={[
                  { label: "Current step", value: matchingRequest.currentStep },
                  { label: "Official filing", value: "Not filed officially" },
                  {
                    label: "Last updated",
                    value: formatDisplayDate(matchingRequest.updatedAt),
                  },
                ]}
              />
              <details>
                <summary>View exact demo reference and timeline</summary>
                <p className="technical-reference">{matchingRequest.receiptReference}</p>
                <ol>
                  {matchingRequest.timeline.map((event) => (
                    <li key={event.eventId}>
                      <strong>{event.label}</strong> · {formatDisplayDate(event.createdAt)}
                    </li>
                  ))}
                </ol>
              </details>
              <div className="flow-actions">
                <Link className="button button--secondary" to="/manage">
                  Return to Manage Benefits
                </Link>
                {matchingRequest.type === "SURRENDER_REVOCATION" && (
                  <Link className="button button--primary" to="/manage/revocation-status">
                    Track this request
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </section>
        ) : (
          <ServicePanel title={config.title} eyebrow="Explain, confirm, then review">
            <SyntheticServiceFlow
              key={`${account.runId}:${action}`}
              serviceId={config.serviceId}
              requestType={config.requestType}
              fields={fields}
              confirmationTitle={config.confirmationTitle}
              confirmationDescription={config.confirmation}
              destructive={config.destructive}
              inputJourney={inputJourney}
              reviewTitle={`Review ${config.title.toLowerCase()}`}
              progressLabels={{
                input: "Explain and confirm",
                review: "Review",
                verify: "Request and review",
                receipt: "Completion",
              }}
              reviewEyebrow="Before request creation"
              verificationTitle={config.verificationTitle}
              verificationResultEyebrow="Request created · review started"
              verificationResultTitle={config.verificationResultTitle}
              verificationResultDescription="The request was created and submitted to this demo, then its synthetic review was started. No external record, eligibility, payment, surrender, restoration, or location was verified."
              verificationResultItems={[
                { label: "Request", value: "Created and submitted to this demo" },
                { label: "Review", value: "Synthetic review started" },
                { label: "External systems contacted", value: "None" },
                { label: "Next", value: "Complete the synthetic demo" },
              ]}
              submitLabel={config.submitLabel}
              reviewNote={
                <div className="manage-review-boundary">
                  <section>
                    <h3>What you selected</h3>
                    <p>The human-readable values shown above.</p>
                  </section>
                  <section>
                    <h3>What the demo will record</h3>
                    <p>{config.reviewRecord}</p>
                  </section>
                  <section>
                    <h3>What will not happen</h3>
                    <p>{config.reviewDoesNot}</p>
                  </section>
                </div>
              }
              confirmationNote={
                <div className="manage-confirmation-actions">
                  <p>
                    This receipt and its payload come from the completed request returned by the
                    API. They do not prove an official outcome.
                  </p>
                  <div className="flow-actions">
                    <Link className="button button--secondary" to="/manage">
                      Return to Manage Benefits
                    </Link>
                    {action === "revocation" && (
                      <Link className="button button--primary" to="/manage/revocation-status">
                        Track this request
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              }
            />
          </ServicePanel>
        )}
      </ServicePageLayout>
    </div>
  );
}

function manageFieldsForAction(
  action: ManageAction,
  fields: SyntheticFlowField[],
  account: SyntheticCitizenAccount,
  serviceRequests: SyntheticServiceRequest[],
): SyntheticFlowField[] {
  if (action === "refund") {
    const options = account.installments.map((installment) => ({
      label: `${ordinalInstallment(installment.installmentNumber)} installment · ${installment.period} ${installment.financialYear} · ₹2,000`,
      value: installment.installmentId,
    }));
    return fields.map((field) =>
      field.name === "installmentId"
        ? { ...field, defaultValue: options[0]?.value ?? "", options }
        : field,
    );
  }

  if (action === "revocation") {
    const surrenderReference =
      serviceRequests.find((request) => request.type === "SURRENDER")?.receiptReference ??
      `DEMO-REFERENCE-RUN-${account.runId}-SURRENDER`;
    return fields.map((field) =>
      field.name === "surrenderReference" ? { ...field, defaultValue: surrenderReference } : field,
    );
  }

  return fields;
}

function ordinalInstallment(value: number): string {
  const remainder = value % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;
  if (value % 10 === 1) return `${value}st`;
  if (value % 10 === 2) return `${value}nd`;
  if (value % 10 === 3) return `${value}rd`;
  return `${value}th`;
}

export function RevocationStatusPage() {
  const { requestsFor, transitionServiceRequest, loading } = useCitizen();
  const requests = requestsFor("SURRENDER_REVOCATION");
  const pickerId = `revocation-picker-${useId().replaceAll(":", "")}`;
  const [selectedRequestId, setSelectedRequestId] = useState(requests[0]?.serviceRequestId ?? "");
  const [reviewOperation, setReviewOperation] = useState<
    "START_REVIEW" | "RESUME_DEMO_REVIEW" | "COMPLETE_SYNTHETIC"
  >();
  const [reviewError, setReviewError] = useState("");
  const reviewOperationRef = useRef<
    "START_REVIEW" | "RESUME_DEMO_REVIEW" | "COMPLETE_SYNTHETIC" | null
  >(null);
  const reviewErrorRef = useRef<HTMLDivElement>(null);
  const request =
    requests.find((candidate) => candidate.serviceRequestId === selectedRequestId) ?? requests[0];

  useEffect(() => {
    if (requests.length && !requests.some((item) => item.serviceRequestId === selectedRequestId)) {
      setSelectedRequestId(requests[0]?.serviceRequestId ?? "");
    }
  }, [requests, selectedRequestId]);

  const advanceReview = async (
    event: "START_REVIEW" | "RESUME_DEMO_REVIEW" | "COMPLETE_SYNTHETIC",
  ) => {
    if (!request || reviewOperationRef.current) {
      return;
    }
    reviewOperationRef.current = event;
    setReviewOperation(event);
    setReviewError("");
    try {
      const transitionWithResume = transitionServiceRequest as (
        serviceRequestId: string,
        transition: CitizenServiceRequestEvent,
      ) => Promise<SyntheticServiceRequest>;
      await transitionWithResume(request.serviceRequestId, event);
    } catch (caught) {
      setReviewError(
        manageOperationMessage(
          caught,
          "The reviewer demo control could not update this synthetic request.",
        ),
      );
      window.requestAnimationFrame(() => {
        reviewErrorRef.current?.focus({ preventScroll: true });
        reviewErrorRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
      });
    } finally {
      reviewOperationRef.current = null;
      setReviewOperation(undefined);
    }
  };
  return (
    <div className="revocation-status-page">
      <ServicePageHeader
        eyebrow="Surrender revocation status"
        title="Track the request in one place"
        description="See the returned request status and generic synthetic review stages without inferring a district or State action."
        status={request ? manageStatusLabel(request.status).toUpperCase() : "NO REQUEST"}
        statusTone={revocationStatusTone(request?.status)}
        backTo="/manage"
        backLabel="Manage benefits"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        {request ? (
          <>
            {requests.length > 1 && (
              <div className="revocation-request-picker">
                <label htmlFor={pickerId}>Choose a revocation request to track</label>
                <small id={`${pickerId}-hint`}>
                  The most recently loaded request is selected first. Choosing another request is
                  read-only.
                </small>
                <select
                  id={pickerId}
                  value={request.serviceRequestId}
                  onChange={(event) => setSelectedRequestId(event.target.value)}
                  aria-describedby={`${pickerId}-hint`}
                >
                  {requests.map((item, index) => (
                    <option value={item.serviceRequestId} key={item.serviceRequestId}>
                      Request {index + 1} · {manageStatusLabel(item.status)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <ServicePanel title="Current status" eyebrow="What you need to know">
              <div className="revocation-status-message" data-status={request.status.toLowerCase()}>
                {request.status === "COMPLETED_SYNTHETIC" ? (
                  <Check size={20} aria-hidden="true" />
                ) : request.status === "CANCELLED" ? (
                  <XCircle size={20} aria-hidden="true" />
                ) : request.status === "ACTION_NEEDED" ? (
                  <CircleAlert size={20} aria-hidden="true" />
                ) : (
                  <History size={20} aria-hidden="true" />
                )}
                <div>
                  <strong>{manageStatusLabel(request.status)}</strong>
                  <p>{revocationStatusDescription(request.status)}</p>
                </div>
              </div>
              <DetailList
                items={[
                  { label: "Current step", value: request.currentStep },
                  { label: "Official filing", value: "Not filed officially" },
                  {
                    label: "Updated",
                    value: formatDisplayDate(request.updatedAt, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    }),
                  },
                ]}
              />
              <details className="friendly-technical-value">
                <summary>Exact demo request reference</summary>
                <span className="technical-reference">{request.receiptReference}</span>
              </details>
            </ServicePanel>
            <ServicePanel title="Review stages" eyebrow="Synthetic progression">
              <ProgressSteps steps={revocationProgress(request.status)} />
              <p className="service-panel-note">
                This timeline represents only the synthetic request. Even a completed timeline does
                not mean an official surrender was reversed or a benefit was restored.
              </p>
              {reviewError && (
                <div ref={reviewErrorRef} className="form-error-summary" role="alert" tabIndex={-1}>
                  <strong>Reviewer demo update did not finish</strong>
                  <p>{reviewError}</p>
                  <p>
                    The request remains at its previous status. Retry the same control if needed.
                  </p>
                </div>
              )}
              <details className="reviewer-demo-control">
                <summary>Reviewer demo control</summary>
                <p>
                  These controls exist only to demonstrate the already-supported synthetic
                  transitions. They are not citizen actions and contact no official reviewer.
                </p>
                <div className="flow-actions">
                  {["DRAFT", "READY_FOR_REVIEW", "MOCK_VERIFIED", "SUBMITTED_TO_DEMO"].includes(
                    request.status,
                  ) && (
                    <ActionButton
                      onClick={() => void advanceReview("START_REVIEW")}
                      disabled={loading || reviewOperation !== undefined}
                      aria-busy={reviewOperation === "START_REVIEW"}
                    >
                      {reviewOperation === "START_REVIEW" && (
                        <LoaderCircle className="spin" size={16} aria-hidden="true" />
                      )}
                      {reviewError ? "Retry synthetic review start" : "Start synthetic review"}
                    </ActionButton>
                  )}
                  {request.status === "ACTION_NEEDED" && (
                    <ActionButton
                      onClick={() => void advanceReview("RESUME_DEMO_REVIEW")}
                      disabled={loading || reviewOperation !== undefined}
                      aria-busy={reviewOperation === "RESUME_DEMO_REVIEW"}
                    >
                      {reviewOperation === "RESUME_DEMO_REVIEW" && (
                        <LoaderCircle className="spin" size={16} aria-hidden="true" />
                      )}
                      {reviewError ? "Retry synthetic review resume" : "Resume synthetic review"}
                    </ActionButton>
                  )}
                  {request.status === "UNDER_SYNTHETIC_REVIEW" && (
                    <ActionButton
                      onClick={() => void advanceReview("COMPLETE_SYNTHETIC")}
                      disabled={loading || reviewOperation !== undefined}
                      aria-busy={reviewOperation === "COMPLETE_SYNTHETIC"}
                    >
                      {reviewOperation === "COMPLETE_SYNTHETIC" ? (
                        <LoaderCircle className="spin" size={16} aria-hidden="true" />
                      ) : (
                        <Check size={16} aria-hidden="true" />
                      )}
                      {reviewError
                        ? "Retry synthetic review completion"
                        : "Complete synthetic review"}
                    </ActionButton>
                  )}
                  {["COMPLETED_SYNTHETIC", "CANCELLED"].includes(request.status) && (
                    <p>No reviewer demo transition is available from this final state.</p>
                  )}
                </div>
              </details>
            </ServicePanel>
          </>
        ) : (
          <div className="no-revocation-request">
            <CircleAlert size={25} aria-hidden="true" />
            <h2>No revocation request exists in this run</h2>
            <p>Create a synthetic request first; the status page will then show its timeline.</p>
            <Link className="button button--primary" to="/manage/revocation">
              Create revocation request <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </ServicePageLayout>
    </div>
  );
}

function manageStatusLabel(status: ServiceRequestStatus): string {
  const labels: Record<ServiceRequestStatus, string> = {
    DRAFT: "Draft in this demo",
    READY_FOR_REVIEW: "Ready for demo review",
    MOCK_VERIFIED: "Synthetic review start recorded",
    SUBMITTED_TO_DEMO: "Created and submitted; review has not started",
    UNDER_SYNTHETIC_REVIEW: "Synthetic review started",
    ACTION_NEEDED: "The demo needs another step",
    COMPLETED_SYNTHETIC: "Synthetic review completed; no official outcome occurred",
    CANCELLED: "Request cancelled in this demo",
  };
  return labels[status];
}

function manageStatusTone(
  status: ServiceRequestStatus,
): "neutral" | "mocked" | "success" | "warning" | "danger" {
  if (status === "COMPLETED_SYNTHETIC") return "success";
  if (status === "ACTION_NEEDED") return "danger";
  if (status === "CANCELLED" || status === "DRAFT") return "neutral";
  if (status === "MOCK_VERIFIED") return "mocked";
  return "warning";
}

function revocationStatusTone(
  status?: ServiceRequestStatus,
): "neutral" | "success" | "warning" | "danger" {
  if (!status || status === "CANCELLED" || status === "DRAFT") return "neutral";
  if (status === "COMPLETED_SYNTHETIC") return "success";
  if (status === "ACTION_NEEDED") return "danger";
  return "warning";
}

function revocationStatusDescription(status: ServiceRequestStatus): string {
  const descriptions: Record<ServiceRequestStatus, string> = {
    DRAFT: "A local draft exists; no demo review has started.",
    READY_FOR_REVIEW: "The request is ready for a synthetic review step.",
    MOCK_VERIFIED: "The synthetic request details were checked inside this demo.",
    SUBMITTED_TO_DEMO: "The request is recorded; demo review has not started.",
    UNDER_SYNTHETIC_REVIEW:
      "Synthetic review is in progress. The request contains no evidence of a district or State stage.",
    ACTION_NEEDED: "The demo needs another step before this request can progress.",
    COMPLETED_SYNTHETIC:
      "Synthetic review completed. No official restoration or benefit change occurred.",
    CANCELLED: "The request was cancelled in this demo and no official action occurred.",
  };
  return descriptions[status];
}

function revocationProgress(status: ServiceRequestStatus): Array<{
  id: string;
  label: string;
  description?: string;
  status: "complete" | "current" | "pending" | "attention";
}> {
  if (status === "COMPLETED_SYNTHETIC") {
    return [
      { id: "request", label: "Request recorded", status: "complete" },
      { id: "review", label: "Synthetic review", status: "complete" },
      {
        id: "outcome",
        label: "Synthetic review complete",
        description: "No official restoration occurred",
        status: "complete",
      },
    ];
  }
  if (status === "CANCELLED") {
    return [
      { id: "request", label: "Request recorded", status: "complete" },
      { id: "review", label: "Synthetic review", status: "pending" },
      {
        id: "outcome",
        label: "Cancelled in this demo",
        description: "No official restoration occurred",
        status: "attention",
      },
    ];
  }
  if (status === "UNDER_SYNTHETIC_REVIEW") {
    return [
      { id: "request", label: "Request recorded", status: "complete" },
      { id: "review", label: "Synthetic review", status: "current" },
      { id: "outcome", label: "Synthetic outcome", status: "pending" },
    ];
  }
  if (status === "ACTION_NEEDED") {
    return [
      { id: "request", label: "Request recorded", status: "complete" },
      { id: "review", label: "Synthetic review paused", status: "attention" },
      { id: "action", label: "Additional demo action", status: "current" },
      { id: "outcome", label: "Synthetic outcome", status: "pending" },
    ];
  }
  return [
    { id: "request", label: "Request recorded", status: "complete" },
    { id: "review", label: "Synthetic review", status: "current" },
    { id: "outcome", label: "Synthetic outcome", status: "pending" },
  ];
}

function manageRequestTypeLabel(type: ServiceRequestType): string {
  const labels: Record<ServiceRequestType, string> = {
    REGISTRATION: "Registration request",
    MOBILE_CORRECTION: "Mobile correction",
    NAME_CORRECTION: "Name correction",
    MISSING_INFORMATION: "Missing-information correction",
    GRIEVANCE: "Grievance request",
    EKYC: "eKYC request",
    REFUND: "Synthetic refund request",
    SURRENDER: "Voluntary-surrender request",
    SURRENDER_REVOCATION: "Surrender-revocation request",
    STATE_TRANSFER: "Cultivable-land location correction",
  };
  return labels[type];
}

function manageRouteForType(type: ServiceRequestType): string {
  if (type === "REFUND") return "/manage/refund";
  if (type === "SURRENDER") return "/manage/surrender";
  if (type === "SURRENDER_REVOCATION") return "/manage/revocation-status";
  if (type === "STATE_TRANSFER") return "/manage/state-transfer";
  return "/manage";
}

function formatManageReference(reference: string): string {
  return reference ? `Demo request · ending ${reference.slice(-8)}` : "Demo request";
}

function manageOperationMessage(caught: unknown, fallback: string): string {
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
