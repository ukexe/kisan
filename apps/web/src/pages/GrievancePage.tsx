import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  Scale,
  Sparkles,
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

export function GrievancePage() {
  const { account, requestsFor } = useCitizen();
  const [appropriate, setAppropriate] = useState<boolean>();
  const [drafted, setDrafted] = useState(false);
  const existing = requestsFor("GRIEVANCE");
  const openExisting = existing.find((request) =>
    ["READY_FOR_REVIEW", "MOCK_VERIFIED", "SUBMITTED_TO_DEMO", "UNDER_SYNTHETIC_REVIEW"].includes(
      request.status,
    ),
  );
  const [existingOnEntry] = useState(() => Boolean(openExisting));

  return (
    <div className="grievance-page">
      <ServicePageHeader
        eyebrow="Grievance Centre"
        title="Raise or track a grievance"
        description="Understand whether a grievance is appropriate, prepare a factual case, and follow a synthetic timeline."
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
            <LabelChip tone="warning">{openExisting.status.replaceAll("_", " ")}</LabelChip>
          </div>
        )}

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
                  checked={appropriate === true}
                  onChange={() => setAppropriate(true)}
                />
                Yes, the issue remains after a recheck
              </label>
              <label>
                <input
                  type="radio"
                  name="appropriate"
                  checked={appropriate === false}
                  onChange={() => setAppropriate(false)}
                />
                No, I still have an action to complete
              </label>
            </fieldset>
            {appropriate === false && (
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
          </div>
        </ServicePanel>

        {appropriate && !existingOnEntry && (
          <>
            <ServicePanel
              title="Build a clear case"
              eyebrow="Contextual AI assistance"
              action={<LabelChip tone="future">BOUNDED DRAFTING</LabelChip>}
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
                  <p>
                    “My synthetic April–July installment remains unresolved after the eKYC and bank
                    DBT steps were reviewed. Please review the attached demo timeline and confirm
                    the next official action.”
                  </p>
                  <span>AI-style draft · requires user review · no official submission</span>
                </div>
              )}
            </ServicePanel>

            <ServicePanel title="Prepare the grievance" eyebrow="Synthetic workflow">
              <SyntheticServiceFlow
                key={drafted ? "drafted" : "manual"}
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
                    defaultValue: "SYNTH-PAYMENT-NOT-RECEIVED",
                    options: [
                      {
                        label: "Synthetic payment not received",
                        value: "SYNTH-PAYMENT-NOT-RECEIVED",
                      },
                      { label: "Synthetic eKYC issue", value: "SYNTH-EKYC-ISSUE" },
                      {
                        label: "Synthetic registration delay",
                        value: "SYNTH-REGISTRATION-DELAY",
                      },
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
                      ? "My synthetic April–July installment remains unresolved after the eKYC and bank DBT steps were reviewed. Please review the demo timeline and confirm the next action."
                      : "Synthetic payment issue remains after the documented demo steps.",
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
          <ServicePanel title="Grievance history" eyebrow="Track status">
            <div className="grievance-history">
              {existing.map((request) => (
                <article key={request.serviceRequestId}>
                  <ClipboardList size={20} aria-hidden="true" />
                  <div>
                    <strong>{request.receiptReference}</strong>
                    <p>{String(request.payload.category ?? "Synthetic grievance")}</p>
                    <time>{formatDate(request.createdAt)}</time>
                  </div>
                  <LabelChip tone="warning">{request.status.replaceAll("_", " ")}</LabelChip>
                </article>
              ))}
            </div>
          </ServicePanel>
        )}

        <ServicePanel title="Linked case context" eyebrow="No need to start over">
          <DetailList
            items={[
              { label: "Synthetic account", value: account?.accountId ?? "Loading" },
              { label: "Registration", value: account?.profile.registrationReference ?? "Loading" },
              {
                label: "Payment period",
                value: account?.installments[0]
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

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
