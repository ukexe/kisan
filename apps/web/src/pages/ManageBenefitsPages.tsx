import {
  ArrowRight,
  Building2,
  Check,
  CircleAlert,
  HandCoins,
  History,
  MapPin,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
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
import { type SyntheticFlowField, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import type { ServiceRequestType } from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";
import type { PortalServiceId } from "../lib/portalCatalog";

export function ManageBenefitsPage() {
  const { serviceRequests } = useCitizen();
  const managed = serviceRequests.filter((request) =>
    ["REFUND", "SURRENDER", "SURRENDER_REVOCATION", "STATE_TRANSFER"].includes(request.type),
  );
  const services = [
    {
      to: "/manage/refund",
      icon: HandCoins,
      title: "Refund ineligible benefits",
      text: "Review a synthetic amount, use explicit consent, and create a mock receipt.",
    },
    {
      to: "/manage/surrender",
      icon: ShieldAlert,
      title: "Surrender benefits",
      text: "Understand the consequences before a destructive demo confirmation.",
    },
    {
      to: "/manage/revocation",
      icon: RotateCcw,
      title: "Revoke a surrender",
      text: "Create a synthetic revocation request and follow district/state review.",
    },
    {
      to: "/manage/revocation-status",
      icon: History,
      title: "Check revocation status",
      text: "See the latest synthetic request timeline in one place.",
    },
    {
      to: "/manage/state-transfer",
      icon: MapPin,
      title: "Correct cultivable-land location",
      text: "Only for the documented wrong State/District ineligibility scenario.",
    },
  ];
  return (
    <div className="manage-benefits-page">
      <ServicePageHeader
        eyebrow="More services"
        title="Manage benefits"
        description="Compact, functional synthetic versions of refund, surrender, revocation, and the narrow land-location correction."
        status="GUIDED SYNTHETIC SERVICES"
        statusTone="success"
        backTo="/services"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <section className="manage-service-grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <Link to={service.to} key={service.to}>
                <span>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div>
                  <h2>{service.title}</h2>
                  <p>{service.text}</p>
                </div>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            );
          })}
        </section>
        <ServicePanel title="Manage-benefit history" eyebrow="Synthetic requests">
          {managed.length ? (
            <div className="manage-request-history">
              {managed.map((request) => (
                <article key={request.serviceRequestId}>
                  <History size={18} aria-hidden="true" />
                  <div>
                    <strong>{request.type.replaceAll("_", " ")}</strong>
                    <small>{request.receiptReference}</small>
                  </div>
                  <LabelChip
                    tone={request.status === "COMPLETED_SYNTHETIC" ? "success" : "warning"}
                  >
                    {manageStatusLabel(request.status)}
                  </LabelChip>
                </article>
              ))}
            </div>
          ) : (
            <p className="service-panel-note">
              No requests yet. Each service creates a working demo receipt and audit timeline.
            </p>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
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
}

const manageConfig: Record<ManageAction, ManageFlowConfig> = {
  refund: {
    title: "Refund ineligible benefits",
    description:
      "A consolidated synthetic experience for the two public refund concepts discovered during research.",
    serviceId: "REFUND",
    requestType: "REFUND",
    fields: [
      {
        name: "refundCase",
        label: "Synthetic refund case",
        help: "Select a bundled case. No real payment or person is searched.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-REFUND-ONE-INSTALLMENT",
        options: [
          {
            label: "One synthetic installment — ₹2,000",
            value: "SYNTH-REFUND-ONE-INSTALLMENT",
          },
          {
            label: "Two synthetic installments — ₹4,000",
            value: "SYNTH-REFUND-TWO-INSTALLMENTS",
          },
        ],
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
      },
      {
        name: "consent",
        label: "I understand this creates only a mock refund",
        help: "Consent starts unchecked. No payment gateway or government account is used.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "A mock refund receipt was created inside this isolated run. No money moved and no official recovery record changed.",
    destructive: true,
    sourceNote:
      "The current public surface exposes both Recovery_Public.aspx and SingleWindowRefund.aspx. This redesign consolidates their purpose without reproducing hidden payment steps.",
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
      },
      {
        name: "consequence",
        label: "I understand future demo benefits will stop",
        help: "The official surrender page warns future benefits and re-registration stop, while a separate revocation service also exists.",
        type: "checkbox",
        required: true,
      },
      {
        name: "finalConfirmation",
        label: "I want to submit this surrender to the demo only",
        help: "A second explicit confirmation prevents accidental activation.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The synthetic account now has a surrender request and receipt. It was not submitted to PM-KISAN and can be explored through the demo revocation flow.",
    destructive: true,
    sourceNote:
      "Official wording says surrender prevents future benefits and re-registration, but the live portal also exposes revocation. The exact legal interaction was not publicly explained.",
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
        defaultValue: "SYNTH-SURRENDER-CANONICAL",
        safePattern: /^SYNTH-SURRENDER-[A-Z-]+$/u,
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
      },
      {
        name: "consent",
        label: "I want to create a revocation request in the demo",
        help: "This does not restore a government benefit.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The revocation request is in the synthetic district/state review timeline. Restoration is not guaranteed or performed.",
    sourceNote:
      "The public status client indicates pending, forwarded, rejected, district, and state concepts, but exact post-OTP behavior remains unobserved.",
  },
  "state-transfer": {
    title: "Correct cultivable-land location",
    description:
      "The official ‘State Transfer Request’ is actually a narrow address correction for one recorded ineligibility reason.",
    serviceId: "STATE_TRANSFER",
    requestType: "STATE_TRANSFER",
    fields: [
      {
        name: "ineligibilityReason",
        label: "Current synthetic reason",
        help: "This flow is available only for the documented State/District mismatch.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-WRONG-STATE-DISTRICT",
        options: [
          {
            label: "Beneficiary does not belong to recorded State/District — synthetic",
            value: "SYNTH-WRONG-STATE-DISTRICT",
          },
        ],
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
      },
      {
        name: "landProof",
        label: "Cultivable-land proof",
        help: "Select a bundled watermarked synthetic PDF alias.",
        type: "select",
        required: true,
        defaultValue: "SYNTH-LAND-PROOF-PDF",
        options: [{ label: "Synthetic land proof (PDF alias)", value: "SYNTH-LAND-PROOF-PDF" }],
      },
      {
        name: "consent",
        label: "I consent to this synthetic correction request",
        help: "Consent starts unchecked; no real document is uploaded.",
        type: "checkbox",
        required: true,
      },
    ],
    confirmation:
      "The land-location correction is under synthetic review. A current payment stage may delay a real official change, but this demo promises no timing.",
    sourceNote:
      "The official page defines address as cultivable-land location and says an under-process payment may delay correction until the current trimester is disbursed.",
  },
};

export function ManageBenefitFlowPage() {
  const { action } = useParams<{ action: ManageAction }>();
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
      </div>
    );
  }
  const config = manageConfig[action];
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
        {config.destructive && (
          <NoticeCard title="Review the consequence before you start" tone="warning">
            <p>
              This is a reversible synthetic demonstration. A real surrender or refund could affect
              future benefits, but this page cannot contact PM-KISAN or move money.
            </p>
          </NoticeCard>
        )}
        <ServicePanel title={config.title} eyebrow="Functional compact service">
          <SyntheticServiceFlow
            serviceId={config.serviceId}
            requestType={config.requestType}
            fields={config.fields}
            confirmationDescription={config.confirmation}
            destructive={config.destructive}
            verificationTitle="Check this synthetic request"
            submitLabel="Save this request in the demo"
          />
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

export function RevocationStatusPage() {
  const { requestsFor, transitionServiceRequest, loading } = useCitizen();
  const requests = requestsFor("SURRENDER_REVOCATION");
  const request = requests[0];
  const currentIndex =
    request?.status === "COMPLETED_SYNTHETIC"
      ? 3
      : request?.status === "UNDER_SYNTHETIC_REVIEW"
        ? 2
        : request
          ? 1
          : 0;
  const completed = request?.status === "COMPLETED_SYNTHETIC";
  return (
    <div className="revocation-status-page">
      <ServicePageHeader
        eyebrow="Surrender revocation status"
        title="Track the request in one place"
        description="See synthetic district and State review stages without entering another identifier."
        status={request ? request.status.replaceAll("_", " ") : "NO REQUEST"}
        statusTone={completed ? "success" : request ? "warning" : "neutral"}
        backTo="/manage"
        backLabel="Manage benefits"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        {request ? (
          <>
            <ServicePanel title="Current status" eyebrow="What you need to know">
              <DetailList
                items={[
                  { label: "Reference", value: request.receiptReference },
                  { label: "Status", value: request.status.replaceAll("_", " ") },
                  { label: "Official filing", value: "NOT FILED IN PROTOTYPE" },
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
            </ServicePanel>
            <ServicePanel title="Review stages" eyebrow="Synthetic progression">
              <ProgressSteps
                steps={[
                  { id: "request", label: "Request prepared", status: "complete" },
                  {
                    id: "district",
                    label: "District-level review",
                    status: currentIndex > 1 ? "complete" : "current",
                  },
                  {
                    id: "state",
                    label: "State-level review",
                    status:
                      currentIndex > 2 ? "complete" : currentIndex === 2 ? "current" : "pending",
                  },
                  {
                    id: "outcome",
                    label: "Synthetic outcome",
                    status: currentIndex === 3 ? "complete" : "pending",
                  },
                ]}
              />
              <div className="flow-actions">
                {currentIndex === 1 && (
                  <ActionButton
                    onClick={() =>
                      void transitionServiceRequest(request.serviceRequestId, "START_REVIEW")
                    }
                    disabled={loading}
                  >
                    Start synthetic review
                  </ActionButton>
                )}
                {currentIndex === 2 && (
                  <ActionButton
                    onClick={() =>
                      void transitionServiceRequest(request.serviceRequestId, "COMPLETE_SYNTHETIC")
                    }
                    disabled={loading}
                  >
                    <Check size={16} /> Complete synthetic review
                  </ActionButton>
                )}
              </div>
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

function manageStatusLabel(status: string): string {
  if (status === "COMPLETED_SYNTHETIC") return "Completed in demo";
  if (status === "ACTION_NEEDED") return "Needs your attention";
  if (status === "UNDER_SYNTHETIC_REVIEW") return "Under demo review";
  if (status === "SUBMITTED_TO_DEMO") return "Saved to demo";
  return status.replaceAll("_", " ").toLowerCase();
}
