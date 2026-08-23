import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useCitizen } from "../context/CitizenContext";
import type { ServiceRequestType, SyntheticServiceRequest } from "../lib/citizenApi";
import type { PortalServiceId } from "../lib/portalCatalog";
import { DetailList, ProgressSteps, SyntheticNotice } from "./PortalShared";
import { ActionButton, LabelChip } from "./Shared";

export interface SyntheticFlowField {
  name: string;
  label: string;
  help: string;
  type: "text" | "textarea" | "select" | "checkbox";
  options?: Array<{ label: string; value: string }>;
  defaultValue?: string | boolean;
  required?: boolean;
  safePattern?: RegExp;
}

export function SyntheticServiceFlow({
  serviceId,
  requestType,
  fields,
  reviewTitle = "Check your answers",
  verificationTitle = "Run mock verification",
  confirmationTitle = "Request saved in the demo",
  confirmationDescription,
  submitLabel = "Submit to demo",
  destructive = false,
  beforeForm,
}: {
  serviceId: PortalServiceId;
  requestType: ServiceRequestType;
  fields: SyntheticFlowField[];
  reviewTitle?: string;
  verificationTitle?: string;
  confirmationTitle?: string;
  confirmationDescription: string;
  submitLabel?: string;
  destructive?: boolean;
  beforeForm?: ReactNode;
}) {
  const { createServiceRequest, transitionServiceRequest, loading } = useCitizen();
  const initialValues = useMemo(
    () =>
      Object.fromEntries(
        fields.map((field) => [
          field.name,
          field.defaultValue ?? (field.type === "checkbox" ? false : ""),
        ]),
      ) as Record<string, string | boolean>,
    [fields],
  );
  const [values, setValues] = useState<Record<string, string | boolean>>(initialValues);
  const [stage, setStage] = useState<"INPUT" | "REVIEW" | "VERIFY" | "CONFIRMATION">("INPUT");
  const [request, setRequest] = useState<SyntheticServiceRequest>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      errorSummaryRef.current?.focus();
    }
  }, [errors]);

  const progress = [
    {
      id: "details",
      label: "Details",
      status: stage === "INPUT" ? ("current" as const) : ("complete" as const),
    },
    {
      id: "review",
      label: "Review",
      status:
        stage === "REVIEW"
          ? ("current" as const)
          : stage === "INPUT"
            ? ("pending" as const)
            : ("complete" as const),
    },
    {
      id: "verify",
      label: "Mock verification",
      status:
        stage === "VERIFY"
          ? ("current" as const)
          : stage === "CONFIRMATION"
            ? ("complete" as const)
            : ("pending" as const),
    },
    {
      id: "receipt",
      label: "Receipt",
      status: stage === "CONFIRMATION" ? ("complete" as const) : ("pending" as const),
    },
  ];

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    for (const field of fields) {
      const value = values[field.name];
      if (field.required && (value === "" || value === false)) {
        nextErrors[field.name] = `${field.label} is required.`;
      } else if (
        typeof value === "string" &&
        value &&
        field.safePattern &&
        !field.safePattern.test(value)
      ) {
        nextErrors[field.name] =
          "Use only the clearly synthetic format shown. Do not enter a real identifier.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const review = (event: FormEvent) => {
    event.preventDefault();
    if (validate()) {
      setStage("REVIEW");
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const runVerification = async () => {
    const created = await createServiceRequest(
      requestType,
      serviceId,
      Object.fromEntries(
        Object.entries(values).map(([key, value]) => [
          key,
          typeof value === "boolean" ? value : value,
        ]),
      ),
    );
    const verified = await transitionServiceRequest(created.serviceRequestId, "MOCK_VERIFY");
    setRequest(verified);
    setStage("VERIFY");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const submitToDemo = async () => {
    if (!request) {
      return;
    }
    const submitted = await transitionServiceRequest(request.serviceRequestId, "SUBMIT_TO_DEMO");
    setRequest(submitted);
    setStage("CONFIRMATION");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  return (
    <div className="synthetic-service-flow">
      <ProgressSteps steps={progress} label="Synthetic service request progress" />

      {stage === "INPUT" && (
        <>
          {beforeForm}
          {Object.keys(errors).length > 0 && (
            <div ref={errorSummaryRef} className="form-error-summary" role="alert" tabIndex={-1}>
              <strong>There is a problem</strong>
              <ul>
                {Object.entries(errors).map(([name, message]) => (
                  <li key={name}>
                    <a href={`#field-${name}`}>{message}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <form className="synthetic-flow-form" onSubmit={review} noValidate>
            {fields.map((field) => (
              <div
                className={`synthetic-flow-field ${errors[field.name] ? "has-error" : ""}`}
                key={field.name}
              >
                {field.type === "checkbox" ? (
                  <label className="synthetic-checkbox" htmlFor={`field-${field.name}`}>
                    <input
                      id={`field-${field.name}`}
                      type="checkbox"
                      checked={Boolean(values[field.name])}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [field.name]: event.target.checked,
                        }))
                      }
                    />
                    <span>
                      <strong>{field.label}</strong>
                      <small>{field.help}</small>
                    </span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={`field-${field.name}`}>
                      {field.label}
                      {field.required && <span aria-hidden="true"> *</span>}
                    </label>
                    <small id={`help-${field.name}`}>{field.help}</small>
                    {errors[field.name] && (
                      <p id={`error-${field.name}`} className="field-error">
                        Error: {errors[field.name]}
                      </p>
                    )}
                    {field.type === "select" ? (
                      <select
                        id={`field-${field.name}`}
                        value={String(values[field.name])}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            [field.name]: event.target.value,
                          }))
                        }
                        aria-describedby={`${field.help ? `help-${field.name}` : ""} ${errors[field.name] ? `error-${field.name}` : ""}`.trim()}
                      >
                        <option value="">Select</option>
                        {field.options?.map((option) => (
                          <option value={option.value} key={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        id={`field-${field.name}`}
                        value={String(values[field.name])}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            [field.name]: event.target.value,
                          }))
                        }
                        rows={6}
                        maxLength={500}
                        aria-describedby={`help-${field.name}`}
                      />
                    ) : (
                      <input
                        id={`field-${field.name}`}
                        value={String(values[field.name])}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            [field.name]: event.target.value,
                          }))
                        }
                        autoComplete="off"
                        aria-describedby={`help-${field.name}`}
                      />
                    )}
                  </>
                )}
              </div>
            ))}
            <SyntheticNotice>
              Do not enter Aadhaar, OTP, bank, phone, land, registration, or grievance details. Only
              conspicuous demo tokens are accepted.
            </SyntheticNotice>
            <button className="button button--primary" type="submit">
              Continue to review <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        </>
      )}

      {stage === "REVIEW" && (
        <section className="flow-review" aria-labelledby="flow-review-title">
          <span className="eyebrow">Before mock verification</span>
          <h2 id="flow-review-title">{reviewTitle}</h2>
          <p>Confirm the synthetic details below. Nothing is sent to a government service.</p>
          <DetailList
            items={fields.map((field) => ({
              label: field.label,
              value:
                typeof values[field.name] === "boolean"
                  ? values[field.name]
                    ? "Yes"
                    : "No"
                  : String(values[field.name]),
            }))}
          />
          {destructive && (
            <div className="destructive-warning">
              <ShieldCheck size={19} aria-hidden="true" />
              <p>
                This demonstrates a consequential service. The action affects only this isolated
                synthetic run and can never change PM-KISAN.
              </p>
            </div>
          )}
          <div className="flow-actions">
            <ActionButton variant="secondary" onClick={() => setStage("INPUT")}>
              <ArrowLeft size={16} aria-hidden="true" /> Change answers
            </ActionButton>
            <ActionButton onClick={() => void runVerification()} disabled={loading}>
              {loading ? <LoaderCircle className="spin" size={16} /> : <ClipboardCheck size={16} />}
              {verificationTitle}
            </ActionButton>
          </div>
        </section>
      )}

      {stage === "VERIFY" && request && (
        <section className="flow-verification" aria-labelledby="flow-verification-title">
          <span className="flow-success-icon">
            <Check size={23} aria-hidden="true" />
          </span>
          <span className="eyebrow">Mock verification complete</span>
          <h2 id="flow-verification-title">The demo fields passed synthetic checks</h2>
          <p>
            No government, identity, mobile, bank, land, or payment record was checked. The request
            is ready for the demo inbox.
          </p>
          <DetailList
            items={[
              { label: "Request", value: request.serviceRequestId },
              { label: "Status", value: request.status.replaceAll("_", " ") },
              { label: "Filing", value: request.filedStatus.replaceAll("_", " ") },
            ]}
          />
          <ActionButton onClick={() => void submitToDemo()} disabled={loading}>
            {loading ? <LoaderCircle className="spin" size={16} /> : <ShieldCheck size={16} />}
            {submitLabel}
          </ActionButton>
        </section>
      )}

      {stage === "CONFIRMATION" && request && (
        <section className="flow-confirmation" aria-labelledby="flow-confirmation-title">
          <span className="flow-success-icon">
            <Check size={26} aria-hidden="true" />
          </span>
          <LabelChip tone="mocked">SUBMITTED TO DEMO ONLY</LabelChip>
          <h2 id="flow-confirmation-title">{confirmationTitle}</h2>
          <p>{confirmationDescription}</p>
          <div className="flow-receipt">
            <strong>Demo receipt</strong>
            <DetailList
              items={[
                { label: "Reference", value: request.receiptReference },
                { label: "Current status", value: request.status.replaceAll("_", " ") },
                { label: "Created", value: formatDate(request.createdAt) },
                { label: "Official filing", value: "Not filed in prototype" },
              ]}
            />
          </div>
          <details className="flow-timeline">
            <summary>View request timeline</summary>
            <ol>
              {request.timeline.map((event) => (
                <li key={event.eventId}>
                  <span aria-hidden="true" />
                  <div>
                    <strong>{event.label}</strong>
                    <p>{event.summary}</p>
                    <time>{formatDate(event.createdAt)}</time>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </section>
      )}
    </div>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
