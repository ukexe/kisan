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
import { formatDisplayDate } from "../lib/format";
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

export interface SyntheticFlowGroup {
  id: string;
  label: string;
  description: string;
  fieldNames: string[];
}

type FlowStage = "INPUT" | "REVIEW" | "VERIFY" | "CONFIRMATION";
type FlowOperation = "VERIFY" | "SUBMIT";

interface OperationFailure {
  operation: FlowOperation;
  title: string;
  message: string;
  guidance: string;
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
  groups,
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
  groups?: SyntheticFlowGroup[];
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
  const [stage, setStage] = useState<FlowStage>("INPUT");
  const [request, setRequest] = useState<SyntheticServiceRequest>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorSummaryFocusRequest, setErrorSummaryFocusRequest] = useState(0);
  const [operation, setOperation] = useState<FlowOperation>();
  const [operationFailure, setOperationFailure] = useState<OperationFailure>();
  const [groupIndex, setGroupIndex] = useState(0);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const operationErrorRef = useRef<HTMLDivElement>(null);
  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const groupHeadingRef = useRef<HTMLHeadingElement>(null);
  const operationRef = useRef<FlowOperation | null>(null);

  useEffect(() => {
    if (errorSummaryFocusRequest > 0) {
      errorSummaryRef.current?.focus();
    }
  }, [errorSummaryFocusRequest]);

  useEffect(() => {
    if (stage !== "INPUT") {
      stageHeadingRef.current?.focus();
    }
  }, [stage]);

  useEffect(() => {
    if (operationFailure) {
      operationErrorRef.current?.focus();
    }
  }, [operationFailure]);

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
  const activeGroup = groups?.[groupIndex];
  const visibleFields = activeGroup
    ? fields.filter((field) => activeGroup.fieldNames.includes(field.name))
    : fields;

  const validate = (fieldsToValidate = fields) => {
    const nextErrors: Record<string, string> = {};
    for (const field of fieldsToValidate) {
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
    const isValid = Object.keys(nextErrors).length === 0;
    if (!isValid) {
      setErrorSummaryFocusRequest((current) => current + 1);
    }
    return isValid;
  };

  const updateField = (name: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const next = { ...current };
      delete next[name];
      return next;
    });
    setOperationFailure(undefined);
    setRequest(undefined);
  };

  const review = (event: FormEvent) => {
    event.preventDefault();
    if (validate(visibleFields)) {
      setOperationFailure(undefined);
      if (groups && groupIndex < groups.length - 1) {
        setGroupIndex((current) => current + 1);
        window.requestAnimationFrame(() => groupHeadingRef.current?.focus());
      } else {
        setStage("REVIEW");
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  const runVerification = async () => {
    if (operationRef.current) {
      return;
    }

    operationRef.current = "VERIFY";
    setOperation("VERIFY");
    setOperationFailure(undefined);
    let currentRequest = request;

    try {
      if (!currentRequest) {
        currentRequest = await createServiceRequest(
          requestType,
          serviceId,
          Object.fromEntries(
            Object.entries(values).map(([key, value]) => [
              key,
              typeof value === "boolean" ? value : value,
            ]),
          ),
        );
        setRequest(currentRequest);
      }

      const verified = await transitionServiceRequest(
        currentRequest.serviceRequestId,
        "MOCK_VERIFY",
      );
      setRequest(verified);
      setOperationFailure(undefined);
      setStage("VERIFY");
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (caught) {
      setOperationFailure({
        operation: "VERIFY",
        title: "Synthetic checks did not finish",
        message: operationErrorMessage(caught, "The demo could not complete the synthetic checks."),
        guidance: currentRequest
          ? "The demo request was created. Retry the checks for this same request; nothing was sent to a government service."
          : "Your answers are unchanged. Retry creating the demo request and running its synthetic checks.",
      });
    } finally {
      operationRef.current = null;
      setOperation(undefined);
    }
  };

  const submitToDemo = async () => {
    if (!request || operationRef.current) {
      return;
    }

    operationRef.current = "SUBMIT";
    setOperation("SUBMIT");
    setOperationFailure(undefined);

    try {
      const submitted = await transitionServiceRequest(request.serviceRequestId, "SUBMIT_TO_DEMO");
      setRequest(submitted);
      setOperationFailure(undefined);
      setStage("CONFIRMATION");
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (caught) {
      setOperationFailure({
        operation: "SUBMIT",
        title: "Demo save was not confirmed",
        message: operationErrorMessage(
          caught,
          "The demo could not confirm that the request was saved.",
        ),
        guidance:
          "Your synthetic check result and answers remain available. Retry this demo-only step; nothing was filed with a government service.",
      });
    } finally {
      operationRef.current = null;
      setOperation(undefined);
    }
  };

  const changeAnswers = () => {
    setOperationFailure(undefined);
    setStage("INPUT");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const previousGroup = () => {
    setErrors({});
    setGroupIndex((current) => Math.max(0, current - 1));
    window.requestAnimationFrame(() => groupHeadingRef.current?.focus());
  };

  const flowBusy = operation !== undefined || loading;
  const verificationFailure =
    operationFailure?.operation === "VERIFY" ? operationFailure : undefined;
  const submissionFailure = operationFailure?.operation === "SUBMIT" ? operationFailure : undefined;
  const verificationButtonLabel =
    operation === "VERIFY"
      ? request
        ? "Running synthetic checks…"
        : "Creating demo request and running synthetic checks…"
      : verificationFailure
        ? request
          ? "Retry synthetic checks and show results"
          : "Retry demo request and synthetic checks"
        : verificationTitle;
  const verificationActionLabel =
    operation === "VERIFY"
      ? verificationButtonLabel
      : verificationFailure
        ? verificationButtonLabel
        : `${verificationTitle}: create the demo request and show synthetic check results`;
  const submissionButtonLabel =
    operation === "SUBMIT"
      ? "Saving to the demo and preparing its receipt…"
      : submissionFailure
        ? "Retry saving to the demo and show its receipt"
        : submitLabel;
  const submissionActionLabel =
    operation === "SUBMIT"
      ? submissionButtonLabel
      : submissionFailure
        ? submissionButtonLabel
        : `${submitLabel}: save the request in the demo and show its demo receipt`;

  return (
    <div
      className="synthetic-service-flow"
      aria-busy={operation !== undefined ? "true" : undefined}
    >
      <ProgressSteps steps={progress} label="Synthetic service request progress" />

      {stage === "INPUT" && (
        <>
          {beforeForm}
          {activeGroup && (
            <header className="flow-question-intro">
              <span className="eyebrow">
                Step {groupIndex + 1} of {(groups?.length ?? 0) + 2}
              </span>
              <h2 ref={groupHeadingRef} tabIndex={-1}>
                {activeGroup.label}
              </h2>
              <p>{activeGroup.description}</p>
            </header>
          )}
          {Object.keys(errors).length > 0 && (
            <div
              ref={errorSummaryRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby="flow-error-summary-title"
              tabIndex={-1}
            >
              <strong id="flow-error-summary-title">There is a problem</strong>
              <ul>
                {Object.entries(errors).map(([name, message]) => (
                  <li key={name}>
                    <a
                      href={`#field-${name}`}
                      onClick={(event) => {
                        event.preventDefault();
                        document.getElementById(`field-${name}`)?.focus();
                      }}
                    >
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <form className="synthetic-flow-form" onSubmit={review} noValidate>
            {visibleFields.map((field) => {
              const fieldError = errors[field.name];
              const helpId = `help-${field.name}`;
              const errorId = `error-${field.name}`;
              const describedBy = `${helpId}${fieldError ? ` ${errorId}` : ""}`;

              return (
                <div
                  className={`synthetic-flow-field ${fieldError ? "has-error" : ""}`}
                  key={field.name}
                >
                  {field.type === "checkbox" ? (
                    <>
                      <label className="synthetic-checkbox" htmlFor={`field-${field.name}`}>
                        <input
                          id={`field-${field.name}`}
                          type="checkbox"
                          checked={Boolean(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.checked)}
                          required={field.required}
                          aria-required={field.required}
                          aria-invalid={Boolean(fieldError)}
                          aria-describedby={describedBy}
                        />
                        <span>
                          <strong>
                            {field.label}
                            {field.required && <span aria-hidden="true"> *</span>}
                          </strong>
                          <small id={helpId}>{field.help}</small>
                        </span>
                      </label>
                      {fieldError && (
                        <p id={errorId} className="field-error">
                          Error: {fieldError}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <label htmlFor={`field-${field.name}`}>
                        {field.label}
                        {field.required && <span aria-hidden="true"> *</span>}
                      </label>
                      <small id={helpId}>{field.help}</small>
                      {fieldError && (
                        <p id={errorId} className="field-error">
                          Error: {fieldError}
                        </p>
                      )}
                      {field.type === "select" ? (
                        <select
                          id={`field-${field.name}`}
                          value={String(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          required={field.required}
                          aria-required={field.required}
                          aria-invalid={Boolean(fieldError)}
                          aria-describedby={describedBy}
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
                          onChange={(event) => updateField(field.name, event.target.value)}
                          rows={6}
                          maxLength={500}
                          required={field.required}
                          aria-required={field.required}
                          aria-invalid={Boolean(fieldError)}
                          aria-describedby={describedBy}
                        />
                      ) : (
                        <input
                          id={`field-${field.name}`}
                          value={String(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          autoComplete="off"
                          required={field.required}
                          aria-required={field.required}
                          aria-invalid={Boolean(fieldError)}
                          aria-describedby={describedBy}
                        />
                      )}
                    </>
                  )}
                </div>
              );
            })}
            <SyntheticNotice>
              Do not enter Aadhaar, OTP, bank, phone, land, registration, or grievance details. Only
              conspicuous demo tokens are accepted.
            </SyntheticNotice>
            <div className="flow-actions">
              {activeGroup && groupIndex > 0 && (
                <button className="button button--secondary" type="button" onClick={previousGroup}>
                  <ArrowLeft size={16} aria-hidden="true" /> Previous step
                </button>
              )}
              <button className="button button--primary" type="submit">
                {activeGroup && groups && groupIndex < groups.length - 1
                  ? `Next: ${groups[groupIndex + 1]?.label}`
                  : "Continue to review"}{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        </>
      )}

      {stage === "REVIEW" && (
        <section className="flow-review" aria-labelledby="flow-review-title" aria-busy={flowBusy}>
          <span className="eyebrow">Before mock verification</span>
          <h2 id="flow-review-title" ref={stageHeadingRef} tabIndex={-1}>
            {reviewTitle}
          </h2>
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
          {verificationFailure && (
            <div
              id="flow-verification-operation-error"
              ref={operationErrorRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby="flow-verification-operation-error-title"
              tabIndex={-1}
            >
              <strong id="flow-verification-operation-error-title">
                {verificationFailure.title}
              </strong>
              <p>{verificationFailure.message}</p>
              <p>{verificationFailure.guidance}</p>
            </div>
          )}
          <div className="flow-actions">
            <ActionButton variant="secondary" onClick={changeAnswers} disabled={flowBusy}>
              <ArrowLeft size={16} aria-hidden="true" /> Change answers
            </ActionButton>
            <ActionButton
              onClick={() => void runVerification()}
              disabled={flowBusy}
              aria-disabled={flowBusy}
              aria-label={verificationActionLabel}
              aria-describedby={
                verificationFailure ? "flow-verification-operation-error" : undefined
              }
            >
              {operation === "VERIFY" ? (
                <LoaderCircle className="spin" size={16} aria-hidden="true" />
              ) : (
                <ClipboardCheck size={16} aria-hidden="true" />
              )}
              {verificationButtonLabel}
            </ActionButton>
          </div>
        </section>
      )}

      {stage === "VERIFY" && request && (
        <section
          className="flow-verification"
          aria-labelledby="flow-verification-title"
          aria-busy={flowBusy}
        >
          <span className="flow-success-icon">
            <Check size={23} aria-hidden="true" />
          </span>
          <span className="eyebrow">Mock verification complete</span>
          <h2 id="flow-verification-title" ref={stageHeadingRef} tabIndex={-1}>
            The demo fields passed synthetic checks
          </h2>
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
          {submissionFailure && (
            <div
              id="flow-submission-operation-error"
              ref={operationErrorRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby="flow-submission-operation-error-title"
              tabIndex={-1}
            >
              <strong id="flow-submission-operation-error-title">{submissionFailure.title}</strong>
              <p>{submissionFailure.message}</p>
              <p>{submissionFailure.guidance}</p>
            </div>
          )}
          <ActionButton
            onClick={() => void submitToDemo()}
            disabled={flowBusy}
            aria-disabled={flowBusy}
            aria-label={submissionActionLabel}
            aria-describedby={submissionFailure ? "flow-submission-operation-error" : undefined}
          >
            {operation === "SUBMIT" ? (
              <LoaderCircle className="spin" size={16} aria-hidden="true" />
            ) : (
              <ShieldCheck size={16} aria-hidden="true" />
            )}
            {submissionButtonLabel}
          </ActionButton>
        </section>
      )}

      {stage === "CONFIRMATION" && request && (
        <section className="flow-confirmation" aria-labelledby="flow-confirmation-title">
          <span className="flow-success-icon">
            <Check size={26} aria-hidden="true" />
          </span>
          <LabelChip tone="mocked">SUBMITTED TO DEMO ONLY</LabelChip>
          <h2 id="flow-confirmation-title" ref={stageHeadingRef} tabIndex={-1}>
            {confirmationTitle}
          </h2>
          <p>{confirmationDescription}</p>
          <div className="flow-receipt">
            <strong>Demo receipt</strong>
            <DetailList
              items={[
                { label: "Reference", value: request.receiptReference },
                { label: "Current status", value: request.status.replaceAll("_", " ") },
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
                    <time>
                      {formatDisplayDate(event.createdAt, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </time>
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

function operationErrorMessage(caught: unknown, fallback: string): string {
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
