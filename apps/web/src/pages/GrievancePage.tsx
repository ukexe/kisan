import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPin,
  MessagesSquare,
  Scale,
  Sparkles,
  UserPlus,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  DetailList,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import { SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import { formatDisplayDate } from "../lib/format";

type GrievanceCategory =
  | "SYNTH-PAYMENT-NOT-RECEIVED"
  | "SYNTH-PROFILE-ISSUE"
  | "SYNTH-REGISTRATION-DELAY"
  | "SYNTH-LAND-ISSUE"
  | "SYNTH-OTHER-QUERY";

const grievanceCategories = [
  {
    id: "SYNTH-PAYMENT-NOT-RECEIVED",
    label: "Payment",
    description: "A payment is missing, returned, or waiting.",
    icon: WalletCards,
  },
  {
    id: "SYNTH-PROFILE-ISSUE",
    label: "Profile",
    description: "A name, mobile, or account detail is wrong.",
    icon: UserRound,
  },
  {
    id: "SYNTH-REGISTRATION-DELAY",
    label: "Registration",
    description: "A new or pending registration needs review.",
    icon: UserPlus,
  },
  {
    id: "SYNTH-LAND-ISSUE",
    label: "Land",
    description: "A fictional land-location detail is involved.",
    icon: MapPin,
  },
  {
    id: "SYNTH-OTHER-QUERY",
    label: "Other",
    description: "The problem does not fit these common choices.",
    icon: MessagesSquare,
  },
] as const satisfies ReadonlyArray<{
  id: GrievanceCategory;
  label: string;
  description: string;
  icon: typeof WalletCards;
}>;

export function GrievancePage() {
  const { account, requestsFor, error, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  const [appropriate, setAppropriate] = useState<"YES" | "NO" | "UNSURE">();
  const [drafted, setDrafted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<GrievanceCategory>(
    "SYNTH-PAYMENT-NOT-RECEIVED",
  );
  const existing = requestsFor("GRIEVANCE");
  const openExisting = existing.find((request) =>
    ["READY_FOR_REVIEW", "MOCK_VERIFIED", "SUBMITTED_TO_DEMO", "UNDER_SYNTHETIC_REVIEW"].includes(
      request.status,
    ),
  );
  const [existingOnEntry] = useState(() => Boolean(openExisting));

  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>{error ? "We could not prepare Grievance Centre" : "Preparing Grievance Centre"}</h1>
        <p>{error || "Checking open requests and linked synthetic context…"}</p>
        {error && (
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading Grievance Centre again
          </ActionButton>
        )}
      </div>
    );
  }

  return (
    <div className="grievance-page">
      <ServicePageHeader
        eyebrow="Grievance Centre"
        title={t("grievance.title")}
        description={t("grievance.description")}
        status="NOT FILED WITH GOVERNMENT"
        statusTone="synthetic"
        backTo="/app"
        backLabel="Home"
      />

      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="When to use this" eyebrow="Avoid duplicate queries">
              <ul className="plain-check-list">
                <li>
                  <CheckCircle2 size={16} /> You completed the relevant recovery actions.
                </li>
                <li>
                  <CheckCircle2 size={16} /> A reasonable recheck still shows the issue.
                </li>
                <li>
                  <CheckCircle2 size={16} /> You can describe the unresolved outcome factually.
                </li>
              </ul>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        {existingOnEntry && openExisting && (
          <div className="existing-request-warning">
            <AlertCircle size={21} aria-hidden="true" />
            <div>
              <strong>An open synthetic grievance already exists</strong>
              <p>
                Kisan Sahayak avoids duplicate submissions. Continue with{" "}
                {openExisting.receiptReference} instead of creating another copy.
              </p>
            </div>
            <LabelChip tone="warning">{grievanceStatusLabel(openExisting.status)}</LabelChip>
            <a href="#grievance-history">View this request</a>
          </div>
        )}

        <ServicePanel title="What went wrong?" eyebrow="Choose the closest topic">
          <div className="grievance-category-grid">
            {grievanceCategories.map((category) => {
              const Icon = category.icon;
              const selected = selectedCategory === category.id;
              return (
                <button
                  type="button"
                  key={category.id}
                  className={selected ? "is-selected" : ""}
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setDrafted(false);
                  }}
                >
                  <span>
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <strong>{category.label}</strong>
                  <small>{category.description}</small>
                  {selected && <CheckCircle2 size={18} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </ServicePanel>

        <ServicePanel title="Is a grievance the right next step?" eyebrow="Start here">
          <div className="appropriateness-check">
            <p>
              In this demo, a grievance is appropriate only after the relevant payment, correction,
              or registration action has been attempted and the problem remains.
            </p>
            <fieldset>
              <legend>
                Have the relevant synthetic recovery steps been completed and rechecked?
              </legend>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "YES"}
                  onChange={() => setAppropriate("YES")}
                />
                Yes, the issue remains after a recheck
              </label>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "NO"}
                  onChange={() => setAppropriate("NO")}
                />
                No, I still have an action to complete
              </label>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "UNSURE"}
                  onChange={() => setAppropriate("UNSURE")}
                />
                I am not sure — help me decide
              </label>
            </fieldset>
            {appropriate === "NO" && (
              <div className="grievance-not-ready" role="status">
                <Scale size={19} aria-hidden="true" />
                <div>
                  <strong>Finish the current action first</strong>
                  <p>
                    Open Payment Centre or the relevant correction service. A grievance draft will
                    remain available if the synthetic issue persists.
                  </p>
                </div>
                <Link className="button button--secondary" to="/payments">
                  Open Payment Centre <ArrowRight size={15} />
                </Link>
              </div>
            )}
            {appropriate === "UNSURE" && (
              <div className="grievance-not-ready" role="status">
                <Scale size={19} aria-hidden="true" />
                <div>
                  <strong>Start with guided help</strong>
                  <p>
                    Explain what happened first. Kisan Sahayak will show the relevant service or
                    recovery action before you prepare a grievance.
                  </p>
                </div>
                <Link className="button button--secondary" to="/help">
                  Help me choose <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </ServicePanel>

        {appropriate === "YES" && !existingOnEntry && (
          <>
            <ServicePanel
              title="Build a clear case"
              eyebrow="Writing assistance"
              action={<LabelChip tone="future">STRUCTURED HELPER</LabelChip>}
            >
              <div className="grievance-draft-helper">
                <Sparkles size={22} aria-hidden="true" />
                <div>
                  <strong>Help me write this</strong>
                  <p>
                    Kisan Sahayak can turn the structured synthetic status into a concise draft. It
                    cannot invent facts, choose an authoritative outcome, or file it.
                  </p>
                </div>
                <ActionButton onClick={() => setDrafted(true)}>
                  <FileText size={16} /> Build safe draft
                </ActionButton>
              </div>
              {drafted && (
                <div className="generated-draft-preview" role="status">
                  <small>STRUCTURED FROM SYNTHETIC CASE FACTS</small>
                  <p>“{grievanceDraft(selectedCategory)}”</p>
                  <span>Assisted draft · requires user review · no official submission</span>
                </div>
              )}
            </ServicePanel>

            <ServicePanel title="Prepare the grievance" eyebrow="Synthetic workflow">
              <SyntheticServiceFlow
                key={`${drafted ? "drafted" : "manual"}-${selectedCategory}`}
                serviceId="GRIEVANCE"
                requestType="GRIEVANCE"
                reviewTitle="Review the grievance case"
                verificationTitle="Check category and duplicates"
                submitLabel="Submit to demo grievance inbox"
                confirmationTitle="Grievance saved in the demo"
                confirmationDescription="The case now has a synthetic grievance reference and timeline. It was not filed on PM-KISAN or CPGRAMS."
                fields={[
                  {
                    name: "category",
                    label: "Suggested category",
                    help: "The deterministic case suggests a category; you remain in control of the demo selection.",
                    type: "select",
                    required: true,
                    defaultValue: selectedCategory,
                    options: [
                      {
                        label: "Synthetic payment not received",
                        value: "SYNTH-PAYMENT-NOT-RECEIVED",
                      },
                      { label: "Synthetic eKYC issue", value: "SYNTH-EKYC-ISSUE" },
                      {
                        label: "Synthetic profile issue",
                        value: "SYNTH-PROFILE-ISSUE",
                      },
                      {
                        label: "Synthetic registration delay",
                        value: "SYNTH-REGISTRATION-DELAY",
                      },
                      { label: "Synthetic land issue", value: "SYNTH-LAND-ISSUE" },
                      { label: "Other demo query", value: "SYNTH-OTHER-QUERY" },
                    ],
                  },
                  {
                    name: "description",
                    label: "Description",
                    help: "Maximum 500 characters. Do not include real identifiers or personal details.",
                    type: "textarea",
                    required: true,
                    defaultValue: drafted
                      ? grievanceDraft(selectedCategory)
                      : `Synthetic ${selectedCategoryLabel(selectedCategory).toLowerCase()} issue remains after the documented demo steps.`,
                  },
                  {
                    name: "evidence",
                    label: "Evidence bundle",
                    help: "Only bundled, visibly watermarked synthetic evidence is available.",
                    type: "select",
                    required: true,
                    defaultValue: "SYNTH-CASE-TIMELINE",
                    options: [
                      {
                        label: "Synthetic case timeline and actions",
                        value: "SYNTH-CASE-TIMELINE",
                      },
                      {
                        label: "Synthetic status summary",
                        value: "SYNTH-STATUS-SUMMARY",
                      },
                    ],
                  },
                  {
                    name: "confirmReview",
                    label: "I reviewed the synthetic case summary",
                    help: "Required before it can enter the demo inbox.",
                    type: "checkbox",
                    required: true,
                  },
                ]}
              />
            </ServicePanel>
          </>
        )}

        {existing.length > 0 && (
          <ServicePanel id="grievance-history" title="Grievance history" eyebrow="Track status">
            <div className="grievance-history">
              {existing.map((request) => (
                <article key={request.serviceRequestId}>
                  <ClipboardList size={20} aria-hidden="true" />
                  <div>
                    <strong>{request.receiptReference}</strong>
                    <p>{String(request.payload.category ?? "Synthetic grievance")}</p>
                    <time>{formatDisplayDate(request.createdAt)}</time>
                  </div>
                  <LabelChip
                    tone={request.status === "COMPLETED_SYNTHETIC" ? "success" : "warning"}
                  >
                    {grievanceStatusLabel(request.status)}
                  </LabelChip>
                </article>
              ))}
            </div>
          </ServicePanel>
        )}

        <ServicePanel title="Linked case context" eyebrow="No need to start over">
          <DetailList
            items={[
              { label: "Synthetic account", value: "Demo farmer account linked" },
              { label: "Registration", value: "Available in the same isolated demo" },
              {
                label: "Payment period",
                value: account.installments[0]
                  ? `${account.installments[0].period} ${account.installments[0].financialYear}`
                  : "Loading",
              },
              { label: "Filing status", value: "NOT FILED IN PROTOTYPE" },
            ]}
          />
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function grievanceStatusLabel(status: string): string {
  if (status === "COMPLETED_SYNTHETIC") return "Completed in demo";
  if (status === "ACTION_NEEDED") return "Needs your attention";
  if (status === "UNDER_SYNTHETIC_REVIEW") return "Under demo review";
  if (status === "SUBMITTED_TO_DEMO") return "Saved to demo";
  return status.replaceAll("_", " ").toLowerCase();
}

function selectedCategoryLabel(category: GrievanceCategory): string {
  return grievanceCategories.find((item) => item.id === category)?.label ?? "service";
}

function grievanceDraft(category: GrievanceCategory): string {
  const drafts: Record<GrievanceCategory, string> = {
    "SYNTH-PAYMENT-NOT-RECEIVED":
      "My synthetic April–July installment remains unresolved after the eKYC and bank DBT steps were reviewed. Please review the demo timeline and confirm the next action.",
    "SYNTH-PROFILE-ISSUE":
      "A synthetic profile detail remains incorrect after I reviewed the available correction route. Please review the demo request and confirm the next action.",
    "SYNTH-REGISTRATION-DELAY":
      "My synthetic registration remains under review after the documented wait and recheck. Please review the demo timeline and confirm the next action.",
    "SYNTH-LAND-ISSUE":
      "A fictional cultivable-land location issue remains after I reviewed the available correction route. Please confirm the next demo action.",
    "SYNTH-OTHER-QUERY":
      "My synthetic service issue remains unresolved after I reviewed the available guidance. Please review the demo context and confirm the next action.",
  };
  return drafts[category];
}
