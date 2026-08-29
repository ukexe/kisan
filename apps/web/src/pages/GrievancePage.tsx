import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  HelpCircle,
  History,
  MapPin,
  MessagesSquare,
  Scale,
  Sparkles,
  UserPlus,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  DetailList,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import { type SyntheticFlowValues, SyntheticServiceFlow } from "../components/SyntheticServiceFlow";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type { ServiceRequestStatus, SyntheticServiceRequest } from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";

type GrievanceCategory =
  | "SYNTH-PAYMENT-NOT-RECEIVED"
  | "SYNTH-PROFILE-ISSUE"
  | "SYNTH-REGISTRATION-DELAY"
  | "SYNTH-LAND-ISSUE"
  | "SYNTH-OTHER-QUERY";

type GrievanceIssueValue = GrievanceCategory | "SYNTH-EKYC-ISSUE";

const grievanceCategories = [
  {
    id: "SYNTH-PAYMENT-NOT-RECEIVED",
    label: "Payment not received or returned",
    description: "A payment remains missing, returned, or waiting after recheck.",
    icon: WalletCards,
    recoveryTo: "/payments",
    recoveryLabel: "Review payment and recovery",
  },
  {
    id: "SYNTH-PROFILE-ISSUE",
    label: "Profile or eKYC detail",
    description: "A name, mobile, profile, or eKYC detail remains unresolved.",
    icon: UserRound,
    recoveryTo: "/profile",
    recoveryLabel: "Review profile and eKYC guidance",
  },
  {
    id: "SYNTH-REGISTRATION-DELAY",
    label: "Registration delayed or needs correction",
    description: "A new or pending registration still needs review.",
    icon: UserPlus,
    recoveryTo: "/registration/status",
    recoveryLabel: "Review registration status",
  },
  {
    id: "SYNTH-LAND-ISSUE",
    label: "Land or recorded-location issue",
    description: "A fictional cultivable-land or recorded-location detail is involved.",
    icon: MapPin,
    recoveryTo: "/manage/state-transfer",
    recoveryLabel: "Check the narrow location correction",
  },
  {
    id: "SYNTH-OTHER-QUERY",
    label: "Another PM-KISAN service issue",
    description: "The unresolved problem does not fit the common choices above.",
    icon: MessagesSquare,
    recoveryTo: "/help",
    recoveryLabel: "Open guided help",
  },
] as const satisfies ReadonlyArray<{
  id: GrievanceCategory;
  label: string;
  description: string;
  icon: typeof WalletCards;
  recoveryTo: string;
  recoveryLabel: string;
}>;

export function GrievancePage() {
  const { account, requestsFor, error, loading, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  const [appropriate, setAppropriate] = useState<"YES" | "NO" | "UNSURE">();
  const [selectedCategory, setSelectedCategory] = useState<GrievanceCategory>();
  const [profileIssueValue, setProfileIssueValue] = useState<
    "SYNTH-PROFILE-ISSUE" | "SYNTH-EKYC-ISSUE"
  >();
  const [evidence, setEvidence] = useState("SYNTH-CASE-TIMELINE");
  const [draftText, setDraftText] = useState("");
  const [draftAnnouncement, setDraftAnnouncement] = useState("");
  const [draftRevision, setDraftRevision] = useState(0);
  const [flowValues, setFlowValues] = useState<SyntheticFlowValues>({});
  const [flowOwnedRequestId, setFlowOwnedRequestId] = useState("");
  const reactId = useId().replaceAll(":", "");
  const gateLegendId = `grievance-gate-${reactId}`;
  const evidenceId = `grievance-evidence-${reactId}`;
  const decisionResultRef = useRef<HTMLDivElement>(null);
  const previousAppropriateRef = useRef(appropriate);
  const existing = requestsFor("GRIEVANCE");
  const openExisting = existing.find((request) =>
    [
      "READY_FOR_REVIEW",
      "MOCK_VERIFIED",
      "SUBMITTED_TO_DEMO",
      "UNDER_SYNTHETIC_REVIEW",
      "ACTION_NEEDED",
    ].includes(request.status),
  );
  const selectedCategoryInfo = selectedCategory
    ? grievanceCategories.find((category) => category.id === selectedCategory)
    : undefined;
  const issueValue: GrievanceIssueValue | undefined =
    selectedCategory === "SYNTH-PROFILE-ISSUE" ? profileIssueValue : selectedCategory;
  const issueLabel =
    issueValue === "SYNTH-EKYC-ISSUE" ? "eKYC detail" : selectedCategoryInfo?.label;
  const issueBucket = issueValue ? storedGrievanceBucket(issueValue) : undefined;
  const recoveryDestination =
    issueValue === "SYNTH-EKYC-ISSUE"
      ? { to: "/ekyc", label: "Review eKYC guidance" }
      : {
          to: selectedCategoryInfo?.recoveryTo ?? "/help",
          label: selectedCategoryInfo?.recoveryLabel ?? "Open guided help",
        };
  const matchingExisting = issueBucket
    ? existing.find(
        (request) =>
          [
            "READY_FOR_REVIEW",
            "MOCK_VERIFIED",
            "SUBMITTED_TO_DEMO",
            "UNDER_SYNTHETIC_REVIEW",
            "ACTION_NEEDED",
          ].includes(request.status) &&
          request.serviceRequestId !== flowOwnedRequestId &&
          String(request.payload.category ?? "") === issueBucket,
      )
    : undefined;

  useEffect(() => {
    if (previousAppropriateRef.current !== appropriate && appropriate) {
      previousAppropriateRef.current = appropriate;
      window.requestAnimationFrame(() => {
        decisionResultRef.current?.focus({ preventScroll: true });
        decisionResultRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
      });
    }
  }, [appropriate]);

  const chooseAppropriateness = (value: "YES" | "NO" | "UNSURE") => {
    setAppropriate(value);
    setSelectedCategory(undefined);
    setProfileIssueValue(undefined);
    setDraftText("");
    setDraftAnnouncement("");
    setFlowValues({});
    setFlowOwnedRequestId("");
    setDraftRevision((current) => current + 1);
  };

  if (!account) {
    return (
      <div className="citizen-loading" role={error ? "alert" : "status"}>
        <h1>
          {loading
            ? "Preparing Grievance Centre"
            : error
              ? "We could not prepare Grievance Centre"
              : "Grievance Centre is unavailable"}
        </h1>
        <p>
          {error ||
            (loading
              ? "Checking open requests and linked synthetic context…"
              : "The account projection did not arrive, so no grievance can be prepared.")}
        </p>
        {!loading && (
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
        {openExisting && (
          <div className="existing-request-warning">
            <AlertCircle size={21} aria-hidden="true" />
            <div>
              <strong>An open synthetic grievance exists</strong>
              <p>
                First answer the appropriateness question. If the selected issue matches this
                request, the page will block a duplicate and show a comparison.
              </p>
            </div>
            <LabelChip tone="warning">{grievanceStatusLabel(openExisting.status)}</LabelChip>
            <a href="#grievance-history">View this request</a>
          </div>
        )}

        <ServicePanel title="Is a grievance the right next step?" eyebrow="Start here">
          <div className="appropriateness-check">
            <p>
              A grievance is appropriate only after the relevant action, a reasonable processing
              period, and a recheck—and only when the issue still remains.
            </p>
            <fieldset aria-describedby={`${gateLegendId}-hint`}>
              <legend id={gateLegendId}>
                Have you completed the relevant action, allowed a reasonable processing period, and
                checked again?
              </legend>
              <p id={`${gateLegendId}-hint`}>
                Choose one answer. No issue topic is selected and no request is created by this
                decision.
              </p>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "YES"}
                  onChange={() => chooseAppropriateness("YES")}
                />
                <span>
                  <strong>Yes, the issue remains after a recheck</strong>
                  <small>Continue to build one factual demo grievance.</small>
                </span>
              </label>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "NO"}
                  onChange={() => chooseAppropriateness("NO")}
                />
                <span>
                  <strong>No, I still have an action to complete</strong>
                  <small>Use the relevant recovery or correction route first.</small>
                </span>
              </label>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === "UNSURE"}
                  onChange={() => chooseAppropriateness("UNSURE")}
                />
                <span>
                  <strong>I am not sure — help me decide</strong>
                  <small>Review a short checklist and guided help before drafting.</small>
                </span>
              </label>
            </fieldset>
          </div>
        </ServicePanel>

        {(appropriate === "NO" || appropriate === "UNSURE") && (
          <div ref={decisionResultRef} className="grievance-decision-result" tabIndex={-1}>
            <ServicePanel
              title={
                appropriate === "NO"
                  ? "Finish the relevant action before preparing a grievance"
                  : "Use this checklist to choose the next step"
              }
              eyebrow={appropriate === "NO" ? "Grievance may be premature" : "Not sure yet"}
            >
              {appropriate === "UNSURE" && (
                <ul className="grievance-decision-checklist">
                  <li>
                    Is there an incomplete payment, correction, registration, or recovery task?
                  </li>
                  <li>Is a synthetic or documented processing stage still waiting?</li>
                  <li>Has the issue been checked again after the relevant action?</li>
                  <li>Is there already an open grievance for the same issue?</li>
                </ul>
              )}
              <GrievanceCategoryPicker
                legend="Which issue needs another action or more guidance?"
                selected={selectedCategory}
                onChange={(category) => {
                  setSelectedCategory(category);
                  setProfileIssueValue(undefined);
                  setDraftText("");
                  setDraftAnnouncement("");
                  setFlowValues({});
                  setFlowOwnedRequestId("");
                }}
              />
              {selectedCategory === "SYNTH-PROFILE-ISSUE" && (
                <ProfileEkycIssueChoice
                  value={profileIssueValue}
                  onChange={(value) => setProfileIssueValue(value)}
                />
              )}
              <div className="grievance-not-ready" role="status">
                <Scale size={19} aria-hidden="true" />
                <div>
                  <strong>
                    {issueValue
                      ? recoveryDestination.label
                      : "Choose an issue above for the closest route"}
                  </strong>
                  <p>
                    This handoff creates no grievance. Return after the relevant action and recheck
                    if the issue still remains.
                  </p>
                </div>
                <Link
                  className="button button--primary"
                  to={recoveryDestination.to}
                  state={{ fromGrievance: true }}
                >
                  {issueValue ? recoveryDestination.label : "Open guided help"}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              {appropriate === "UNSURE" && (
                <div className="grievance-support-links">
                  <Link to="/help">
                    <HelpCircle size={16} aria-hidden="true" />
                    Open guided help
                  </Link>
                  <Link to="/help/contacts">Find a help role</Link>
                  {selectedCategory === "SYNTH-PAYMENT-NOT-RECEIVED" && (
                    <Link to="/payments">Review payment recovery</Link>
                  )}
                </div>
              )}
            </ServicePanel>
          </div>
        )}

        {appropriate === "YES" && (
          <div ref={decisionResultRef} className="grievance-decision-result" tabIndex={-1}>
            <ServicePanel title="Linked issue context" eyebrow="No need to start over">
              <DetailList
                items={[
                  { label: "Synthetic account", value: "Demo farmer account linked" },
                  {
                    label: "Registration",
                    value:
                      account.registration.status === "APPROVED_SYNTHETIC"
                        ? "Active in this demo"
                        : "Available for review in this demo",
                  },
                  {
                    label: "Payment period",
                    value: account.installments[0]
                      ? `${account.installments[0].period} ${account.installments[0].financialYear}`
                      : "No payment period in this projection",
                  },
                  {
                    label: "Open grievance",
                    value: openExisting
                      ? "One open request will be compared after topic selection"
                      : "No open request detected",
                  },
                  { label: "Filing status", value: "Not filed in prototype" },
                ]}
              />
            </ServicePanel>

            <ServicePanel title="What is the unresolved issue?" eyebrow="Choose one topic">
              <GrievanceCategoryPicker
                legend="Choose the closest factual issue"
                selected={selectedCategory}
                onChange={(category) => {
                  setSelectedCategory(category);
                  setProfileIssueValue(undefined);
                  setDraftText("");
                  setDraftAnnouncement("");
                  setFlowValues({});
                  setFlowOwnedRequestId("");
                  setDraftRevision((current) => current + 1);
                }}
              />
              {selectedCategory === "SYNTH-PROFILE-ISSUE" && (
                <ProfileEkycIssueChoice
                  value={profileIssueValue}
                  onChange={(value) => {
                    setProfileIssueValue(value);
                    setDraftText("");
                    setDraftAnnouncement("");
                    setFlowValues({});
                    setFlowOwnedRequestId("");
                    setDraftRevision((current) => current + 1);
                  }}
                />
              )}
            </ServicePanel>

            {issueValue && issueLabel && issueBucket && selectedCategoryInfo && (
              <>
                <ServicePanel
                  title="What supports this grievance?"
                  eyebrow="Facts and evidence review"
                >
                  <div className="grievance-facts-grid">
                    <section>
                      <h3>Facts available in this synthetic run</h3>
                      <ul>
                        <li>The selected issue topic and its stored demo bucket.</li>
                        <li>The linked registration and payment-period summary above.</li>
                        <li>Existing demo request status and timeline, when available.</li>
                        <li>Your editable factual description.</li>
                      </ul>
                    </section>
                    <section>
                      <h3>Facts not available</h3>
                      <ul>
                        <li>No official case, officer, deadline, or entitlement decision.</li>
                        <li>No real attachment, identity, bank, land, or phone record.</li>
                      </ul>
                    </section>
                  </div>
                  <div className="grievance-evidence-field">
                    <label htmlFor={evidenceId}>Bundled evidence to review</label>
                    <small id={`${evidenceId}-hint`}>
                      This choice helps you review the UI. It is not attached, uploaded, or
                      persisted in the grievance record.
                    </small>
                    <select
                      id={evidenceId}
                      value={evidence}
                      onChange={(event) => {
                        setEvidence(event.target.value);
                        setFlowOwnedRequestId("");
                        setDraftRevision((current) => current + 1);
                      }}
                      aria-describedby={`${evidenceId}-hint`}
                    >
                      <option value="SYNTH-CASE-TIMELINE">
                        Synthetic case timeline and actions
                      </option>
                      <option value="SYNTH-STATUS-SUMMARY">Synthetic status summary</option>
                    </select>
                  </div>
                  <div className="grievance-evidence-disclosure">
                    <ClipboardList size={20} aria-hidden="true" />
                    <p>
                      The current grievance record stores category, subject, and description only.
                      This evidence selection is reviewed on screen; no evidence file is attached or
                      officially filed.
                    </p>
                  </div>
                </ServicePanel>

                <ServicePanel
                  title="Build an editable factual draft"
                  eyebrow="Deterministic drafting aid"
                  action={<LabelChip tone="future">NO FACTS INVENTED</LabelChip>}
                >
                  <div className="grievance-draft-helper">
                    <Sparkles size={22} aria-hidden="true" />
                    <div>
                      <strong>Start from the known demo facts</strong>
                      <p>
                        The helper uses the selected topic and linked synthetic context. It does not
                        use AI discovery, choose an outcome, or file a grievance.
                      </p>
                    </div>
                    <ActionButton
                      onClick={() => {
                        setDraftText(
                          grievanceDraft(
                            issueValue,
                            account.installments[0]
                              ? `${account.installments[0].period} ${account.installments[0].financialYear}`
                              : "latest synthetic installment",
                          ),
                        );
                        setDraftAnnouncement(
                          "A factual starting draft is ready. Review and edit the description below.",
                        );
                        setFlowValues({});
                        setFlowOwnedRequestId("");
                        setDraftRevision((current) => current + 1);
                      }}
                    >
                      <FileText size={16} aria-hidden="true" /> Build safe draft
                    </ActionButton>
                  </div>
                  <p className="sr-only" role="status" aria-live="polite">
                    {draftAnnouncement}
                  </p>
                  <div className="grievance-draft-facts">
                    <strong>Facts used</strong>
                    <span>{issueLabel}</span>
                    <span>{issueBucket.replaceAll("_", " ").toLowerCase()}</span>
                    <span>
                      {evidence === "SYNTH-CASE-TIMELINE"
                        ? "Synthetic case timeline selected for review"
                        : "Synthetic status summary selected for review"}
                    </span>
                  </div>
                  {draftText && (
                    <div className="generated-draft-preview">
                      <small>EDITABLE STARTING POINT</small>
                      <p>“{draftText}”</p>
                      <span>Requires your review · not sent or filed</span>
                    </div>
                  )}
                </ServicePanel>

                <ServicePanel title="Prepare the grievance" eyebrow="Synthetic workflow">
                  <SyntheticServiceFlow
                    key={`${issueValue}-${evidence}-${draftRevision}`}
                    serviceId="GRIEVANCE"
                    requestType="GRIEVANCE"
                    reviewTitle="Review the factual grievance"
                    verificationTitle="Create the grievance request and start synthetic review"
                    submitLabel="Complete the synthetic grievance demo"
                    confirmationTitle="Synthetic grievance demo completed"
                    confirmationDescription="The returned grievance request completed its synthetic flow and contains its stored category, subject, and description. It was not filed with PM-KISAN, CPGRAMS, a State, district, bank, or any other authority."
                    progressLabels={{
                      input: "Factual draft",
                      review: "Final review",
                      verify: "Request and review",
                      receipt: "Completion",
                    }}
                    reviewEyebrow="Before request creation"
                    verificationResultEyebrow="Request created · review started"
                    verificationResultTitle="Grievance request created; synthetic review started"
                    verificationResultDescription="Request creation performed the active-duplicate check, submitted the request to this demo, and synthetic review started. No government grievance system was checked or contacted."
                    verificationResultItems={[
                      { label: "Request", value: "Created and submitted to this demo" },
                      { label: "Review", value: "Synthetic review started" },
                      { label: "Stored category bucket", value: issueBucket },
                      { label: "External filing", value: "Not performed" },
                    ]}
                    onRequestCreated={(request) => setFlowOwnedRequestId(request.serviceRequestId)}
                    reviewBlock={
                      matchingExisting ? (
                        <DuplicateGrievanceReview
                          existing={matchingExisting}
                          proposedCategory={issueLabel}
                          proposedDescription={String(flowValues.description ?? draftText)}
                        />
                      ) : undefined
                    }
                    onValuesChange={(values) => {
                      setFlowValues(values);
                      setDraftText(String(values.description ?? ""));
                    }}
                    reviewNote={
                      <div className="grievance-final-review">
                        <section>
                          <h3>Issue</h3>
                          <p>
                            {issueLabel} · stored as{" "}
                            <span className="technical-reference">{issueBucket}</span>
                          </p>
                        </section>
                        <section>
                          <h3>Case</h3>
                          <p>
                            The description and bundled evidence choice were reviewed in this UI.
                            The evidence choice is not persisted as an attachment.
                          </p>
                        </section>
                        <section>
                          <h3>Boundaries</h3>
                          <p>Nothing is filed officially and no external system is contacted.</p>
                        </section>
                      </div>
                    }
                    confirmationNote={
                      <div className="grievance-confirmation-actions">
                        <p>
                          Evidence was reviewed in the UI and was not persisted as an attachment.
                          Continue resolving the underlying issue after saving this demo record.
                        </p>
                        <div className="flow-actions">
                          <a className="button button--secondary" href="#grievance-history">
                            View this grievance in history
                          </a>
                          <Link
                            className="button button--secondary"
                            to={recoveryDestination.to}
                            state={{ fromGrievance: true }}
                          >
                            Continue recovery
                          </Link>
                          <Link className="button button--primary" to="/app">
                            Return home
                          </Link>
                        </div>
                      </div>
                    }
                    fields={[
                      {
                        name: "category",
                        label: "Issue category",
                        help: "Chosen once above; shown again during review.",
                        type: "hidden",
                        required: true,
                        defaultValue: issueValue,
                        reviewValue: () => issueLabel,
                        persistence: "REQUEST_FIELD",
                      },
                      {
                        name: "description",
                        label: "Factual description",
                        help: "Edit this starting point. Maximum 500 characters. Do not include real identifiers or personal details.",
                        type: "textarea",
                        required: true,
                        maxLength: 500,
                        defaultValue: draftText,
                        persistence: "REQUEST_FIELD",
                      },
                      {
                        name: "evidence",
                        label: "Evidence reviewed in this page",
                        help: "This UI choice is not persisted as an attachment.",
                        type: "hidden",
                        required: true,
                        defaultValue: evidence,
                        reviewValue: () =>
                          evidence === "SYNTH-CASE-TIMELINE"
                            ? "Synthetic case timeline and actions"
                            : "Synthetic status summary",
                        persistence: "UI_ONLY_PREPARATION",
                      },
                      {
                        name: "confirmReview",
                        label:
                          "I reviewed this factual demo grievance and understand a request will be created only in Kisan Sahayak",
                        help: "This UI-only safety confirmation is required before request creation. Nothing is filed officially.",
                        type: "checkbox",
                        required: true,
                        persistence: "UI_ONLY_PREPARATION",
                      },
                    ]}
                  />
                </ServicePanel>
              </>
            )}
          </div>
        )}

        <ServicePanel id="grievance-history" title="Grievance history" eyebrow="Track status">
          {existing.length ? (
            <div className="grievance-history">
              {existing.map((request) => (
                <GrievanceHistoryItem request={request} key={request.serviceRequestId} />
              ))}
            </div>
          ) : (
            <div className="grievance-empty-history">
              <History size={22} aria-hidden="true" />
              <div>
                <strong>No grievance request exists in this synthetic run</strong>
                <p>
                  This is an empty history, not proof that an issue is resolved. Start with the
                  appropriateness question above.
                </p>
              </div>
            </div>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function GrievanceCategoryPicker({
  legend,
  selected,
  onChange,
}: {
  legend: string;
  selected?: GrievanceCategory;
  onChange: (category: GrievanceCategory) => void;
}) {
  const groupName = `grievance-category-${useId().replaceAll(":", "")}`;
  return (
    <fieldset className="grievance-category-picker">
      <legend>{legend}</legend>
      <div className="grievance-category-grid">
        {grievanceCategories.map((category) => {
          const Icon = category.icon;
          const checked = selected === category.id;
          return (
            <label
              className={checked ? "is-selected" : ""}
              data-category={category.id}
              key={category.id}
            >
              <input
                type="radio"
                name={groupName}
                value={category.id}
                checked={checked}
                onChange={() => onChange(category.id)}
              />
              <span className="grievance-category-grid__icon" aria-hidden="true">
                <Icon size={23} />
              </span>
              <span className="grievance-category-grid__copy">
                <strong>{category.label}</strong>
                <small>{category.description}</small>
              </span>
              {checked && (
                <CheckCircle2
                  className="grievance-category-grid__selected"
                  size={18}
                  aria-hidden="true"
                />
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ProfileEkycIssueChoice({
  value,
  onChange,
}: {
  value?: "SYNTH-PROFILE-ISSUE" | "SYNTH-EKYC-ISSUE";
  onChange: (value: "SYNTH-PROFILE-ISSUE" | "SYNTH-EKYC-ISSUE") => void;
}) {
  const groupName = `grievance-profile-kind-${useId().replaceAll(":", "")}`;
  return (
    <fieldset className="grievance-subcategory-picker">
      <legend>Is the unresolved detail in the profile or eKYC journey?</legend>
      <label>
        <input
          type="radio"
          name={groupName}
          value="SYNTH-PROFILE-ISSUE"
          checked={value === "SYNTH-PROFILE-ISSUE"}
          onChange={() => onChange("SYNTH-PROFILE-ISSUE")}
        />
        <span>
          <strong>Profile detail</strong>
          <small>Stored in the existing profile-correction demo bucket.</small>
        </span>
      </label>
      <label>
        <input
          type="radio"
          name={groupName}
          value="SYNTH-EKYC-ISSUE"
          checked={value === "SYNTH-EKYC-ISSUE"}
          onChange={() => onChange("SYNTH-EKYC-ISSUE")}
        />
        <span>
          <strong>eKYC detail</strong>
          <small>
            Preserves the existing eKYC issue value; this demo stores it in the service-access
            bucket.
          </small>
        </span>
      </label>
    </fieldset>
  );
}

function DuplicateGrievanceReview({
  existing,
  proposedCategory,
  proposedDescription,
}: {
  existing: SyntheticServiceRequest;
  proposedCategory: string;
  proposedDescription: string;
}) {
  return (
    <section className="grievance-duplicate-review" aria-labelledby="duplicate-review-title">
      <AlertCircle size={22} aria-hidden="true" />
      <div>
        <h3 id="duplicate-review-title">A matching active demo grievance already exists</h3>
        <p>
          The demo’s duplicate check uses the stored category and normalized subject. This proposed
          request matches that active record, so “submit anyway” is not available.
        </p>
        <div className="grievance-duplicate-comparison">
          <section>
            <h4>Existing grievance</h4>
            <dl>
              <div>
                <dt>Reference</dt>
                <dd className="technical-reference">{existing.receiptReference}</dd>
              </div>
              <div>
                <dt>Stored category</dt>
                <dd>{friendlyStoredCategory(String(existing.payload.category ?? ""))}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{grievanceStatusLabel(existing.status)}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDisplayDate(existing.createdAt)}</dd>
              </div>
            </dl>
          </section>
          <section>
            <h4>Proposed grievance</h4>
            <dl>
              <div>
                <dt>Issue</dt>
                <dd>{proposedCategory}</dd>
              </div>
              <div>
                <dt>Description</dt>
                <dd>{proposedDescription || "No factual description entered yet"}</dd>
              </div>
              <div>
                <dt>Filing</dt>
                <dd>Not filed</dd>
              </div>
            </dl>
          </section>
        </div>
        <a href="#grievance-history">Open the existing grievance in history</a>
      </div>
    </section>
  );
}

function GrievanceHistoryItem({ request }: { request: SyntheticServiceRequest }) {
  const category = categoryFromStoredBucket(String(request.payload.category ?? ""));
  return (
    <details className="grievance-history-item">
      <summary>
        <ClipboardList size={20} aria-hidden="true" />
        <span>
          <strong>{category.label}</strong>
          <small>{formatGrievanceReference(request.receiptReference)}</small>
          <time dateTime={request.createdAt}>{formatDisplayDate(request.createdAt)}</time>
        </span>
        <LabelChip tone={grievanceStatusTone(request.status)}>
          {grievanceStatusLabel(request.status)}
        </LabelChip>
      </summary>
      <div className="grievance-history-item__detail">
        <p>
          <strong>Next action:</strong> {grievanceNextAction(request.status)}
        </p>
        <DetailList
          items={[
            {
              label: "Description",
              value: String(request.payload.description ?? "No description stored"),
            },
            {
              label: "Stored demo category",
              value: friendlyStoredCategory(String(request.payload.category ?? "")),
            },
            { label: "Current step", value: request.currentStep },
            { label: "Official filing", value: "Not filed with PM-KISAN or CPGRAMS" },
          ]}
        />
        <details className="friendly-technical-value">
          <summary>Exact reference and request timeline</summary>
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
        <Link
          className="grievance-history-item__recovery"
          to={category.recoveryTo}
          state={{ fromGrievance: true }}
        >
          Continue resolving the underlying issue
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </details>
  );
}

function grievanceStatusLabel(status: ServiceRequestStatus): string {
  const labels: Record<ServiceRequestStatus, string> = {
    DRAFT: "Draft in this demo",
    READY_FOR_REVIEW: "Ready for demo review",
    MOCK_VERIFIED: "Synthetic review start recorded",
    SUBMITTED_TO_DEMO: "Created and submitted; review not started",
    UNDER_SYNTHETIC_REVIEW: "Synthetic review started",
    ACTION_NEEDED: "Needs another demo step",
    COMPLETED_SYNTHETIC: "Completed in demo; not an official resolution",
    CANCELLED: "Cancelled in demo",
  };
  return labels[status];
}

function grievanceStatusTone(
  status: ServiceRequestStatus,
): "neutral" | "mocked" | "success" | "warning" | "danger" {
  if (status === "COMPLETED_SYNTHETIC") return "success";
  if (status === "ACTION_NEEDED") return "danger";
  if (status === "DRAFT" || status === "CANCELLED") return "neutral";
  if (status === "MOCK_VERIFIED") return "mocked";
  return "warning";
}

function grievanceNextAction(status: ServiceRequestStatus): string {
  const actions: Record<ServiceRequestStatus, string> = {
    DRAFT: "Review the factual description before saving anything.",
    READY_FOR_REVIEW: "Review the case and current not-filed boundary.",
    MOCK_VERIFIED: "View the request and its synthetic review timeline.",
    SUBMITTED_TO_DEMO: "Start synthetic review before any synthetic completion.",
    UNDER_SYNTHETIC_REVIEW: "Follow the synthetic timeline and continue underlying recovery.",
    ACTION_NEEDED: "Review the request detail and complete the indicated demo step.",
    COMPLETED_SYNTHETIC: "Continue recovery if the underlying issue still remains.",
    CANCELLED: "No filing occurred; return to recovery or start a distinct issue if needed.",
  };
  return actions[status];
}

function categoryFromStoredBucket(bucket: string) {
  const categoryId =
    bucket === "PAYMENT_DELAY"
      ? "SYNTH-PAYMENT-NOT-RECEIVED"
      : bucket === "PROFILE_CORRECTION"
        ? "SYNTH-PROFILE-ISSUE"
        : "SYNTH-OTHER-QUERY";
  const category = grievanceCategories.find((item) => item.id === categoryId);
  if (!category) {
    throw new Error("The static grievance presentation category is missing.");
  }
  return category;
}

function friendlyStoredCategory(bucket: string): string {
  if (bucket === "PAYMENT_DELAY") return "Payment delay";
  if (bucket === "PROFILE_CORRECTION") return "Profile correction";
  if (bucket === "SERVICE_ACCESS") return "Service access";
  return "Synthetic grievance category";
}

function formatGrievanceReference(reference: string): string {
  return reference ? `Demo grievance · ending ${reference.slice(-8)}` : "Demo grievance";
}

function storedGrievanceBucket(
  category: GrievanceIssueValue,
): "PAYMENT_DELAY" | "PROFILE_CORRECTION" | "SERVICE_ACCESS" {
  if (category.includes("PAYMENT")) return "PAYMENT_DELAY";
  if (category.includes("PROFILE")) return "PROFILE_CORRECTION";
  return "SERVICE_ACCESS";
}

function grievanceDraft(category: GrievanceIssueValue, installmentPeriod: string): string {
  const drafts: Record<GrievanceIssueValue, string> = {
    "SYNTH-PAYMENT-NOT-RECEIVED": `My synthetic ${installmentPeriod} installment remains unresolved after the eKYC and bank DBT steps were reviewed. Please review the demo timeline and confirm the next action.`,
    "SYNTH-PROFILE-ISSUE":
      "A synthetic profile detail remains incorrect after I reviewed the available correction route. Please review the demo request and confirm the next action.",
    "SYNTH-EKYC-ISSUE":
      "The synthetic eKYC prerequisite remains unresolved after I reviewed the documented channel guidance and checked the account snapshot again. Please confirm the next demo action.",
    "SYNTH-REGISTRATION-DELAY":
      "My synthetic registration remains under review after the documented wait and recheck. Please review the demo timeline and confirm the next action.",
    "SYNTH-LAND-ISSUE":
      "A fictional cultivable-land location issue remains after I reviewed the available correction route. Please confirm the next demo action.",
    "SYNTH-OTHER-QUERY":
      "My synthetic service issue remains unresolved after I reviewed the available guidance. Please review the demo context and confirm the next action.",
  };
  return drafts[category];
}
