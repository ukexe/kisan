import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { useCitizen } from "../context/CitizenContext";
import type { ServiceRequestType, SyntheticServiceRequest } from "../lib/citizenApi";
import { formatDisplayDate } from "../lib/format";
import type { PortalServiceId } from "../lib/portalCatalog";
import { DetailList, ProgressSteps, SyntheticNotice } from "./PortalShared";
import { ActionButton, LabelChip } from "./Shared";

export type SyntheticFlowValues = Record<string, string | boolean>;
export type SyntheticFlowStage = "INPUT" | "REVIEW" | "VERIFY" | "CONFIRMATION";

export interface SyntheticFlowField {
  name: string;
  label: string;
  help: string;
  type: "text" | "textarea" | "select" | "checkbox" | "hidden";
  options?: Array<{ label: string; value: string }>;
  defaultValue?: string | boolean;
  required?: boolean;
  safePattern?: RegExp;
  maxLength?: number;
  persistence?: "REQUEST_FIELD" | "UI_ONLY_PREPARATION";
  reviewValue?: (value: string | boolean, values: SyntheticFlowValues) => ReactNode;
}

export interface SyntheticFlowGroup {
  id: string;
  label: string;
  description: string;
  fieldNames: string[];
}

export interface SyntheticFlowInputJourney {
  eyebrow?: string;
  explainTitle: string;
  explainDescription: string;
  appliesWhen: string[];
  doesNotDo: string[];
  continueLabel: string;
  notForMe?: ReactNode;
  confirmTitle: string;
  confirmDescription: string;
  acknowledgements?: Array<{
    id: string;
    label: string;
    help: string;
  }>;
}

type FlowOperation = "VERIFY" | "SUBMIT";
type FlowInputSubstate = "EXPLAIN" | "CONFIRM";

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
  verificationTitle = "Create the request and start synthetic review",
  confirmationTitle = "Synthetic flow completed",
  confirmationDescription,
  submitLabel = "Complete the synthetic flow",
  destructive = false,
  beforeForm,
  groups,
  inputJourney,
  progressLabels,
  reviewEyebrow = "Before request creation",
  verificationResultEyebrow = "Request created · review started",
  verificationResultTitle = "The request was created and synthetic review started",
  verificationResultDescription = "The request was created and submitted to this demo, then synthetic review started. No government, identity, mobile, bank, land, or payment record was checked.",
  verificationResultItems,
  reviewNote,
  confirmationNote,
  renderComparison,
  reviewBlock,
  onValuesChange,
  onRequestCreated,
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
  inputJourney?: SyntheticFlowInputJourney;
  progressLabels?: Partial<Record<"input" | "review" | "verify" | "receipt", string>>;
  reviewEyebrow?: string;
  verificationResultEyebrow?: string;
  verificationResultTitle?: string;
  verificationResultDescription?: string;
  verificationResultItems?: Array<{ label: string; value: ReactNode }>;
  reviewNote?: ReactNode;
  confirmationNote?: ReactNode;
  renderComparison?: (
    values: SyntheticFlowValues,
    stage: SyntheticFlowStage,
    request?: SyntheticServiceRequest,
  ) => ReactNode;
  reviewBlock?: ReactNode;
  onValuesChange?: (values: SyntheticFlowValues) => void;
  onRequestCreated?: (request: SyntheticServiceRequest) => void;
}) {
  const { createServiceRequest, transitionServiceRequest, loading } = useCitizen();
  const reactId = useId();
  const instanceId = `synthetic-flow-${reactId.replaceAll(":", "")}`;
  const initialValues = useMemo(
    () =>
      Object.fromEntries(
        fields.map((field) => [
          field.name,
          field.defaultValue ?? (field.type === "checkbox" ? false : ""),
        ]),
      ) as SyntheticFlowValues,
    [fields],
  );
  const [values, setValues] = useState<SyntheticFlowValues>(initialValues);
  const [stage, setStage] = useState<SyntheticFlowStage>("INPUT");
  const [inputSubstate, setInputSubstate] = useState<FlowInputSubstate>(
    inputJourney ? "EXPLAIN" : "CONFIRM",
  );
  const [journeyAcknowledgements, setJourneyAcknowledgements] = useState<Record<string, boolean>>(
    {},
  );
  const [request, setRequest] = useState<SyntheticServiceRequest>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorSummaryFocusRequest, setErrorSummaryFocusRequest] = useState(0);
  const [operation, setOperation] = useState<FlowOperation>();
  const [operationFailure, setOperationFailure] = useState<OperationFailure>();
  const [groupIndex, setGroupIndex] = useState(0);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const operationErrorRef = useRef<HTMLDivElement>(null);
  const stageHeadingRef = useRef<HTMLHeadingElement>(null);
  const inputHeadingRef = useRef<HTMLHeadingElement>(null);
  const groupHeadingRef = useRef<HTMLHeadingElement>(null);
  const operationRef = useRef<FlowOperation | null>(null);
  const mountedRef = useRef(true);
  const previousInputSubstateRef = useRef(inputSubstate);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      operationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (errorSummaryFocusRequest > 0) {
      focusAndReveal(errorSummaryRef.current);
    }
  }, [errorSummaryFocusRequest]);

  useEffect(() => {
    if (stage !== "INPUT") {
      focusAndReveal(stageHeadingRef.current);
    }
  }, [stage]);

  useEffect(() => {
    if (operationFailure) {
      focusAndReveal(operationErrorRef.current);
    }
  }, [operationFailure]);

  useEffect(() => {
    if (previousInputSubstateRef.current !== inputSubstate) {
      previousInputSubstateRef.current = inputSubstate;
      focusAndReveal(inputHeadingRef.current);
    }
  }, [inputSubstate]);

  const progress = [
    {
      id: "details",
      label: progressLabels?.input ?? (inputJourney ? "Explain and confirm" : "Details"),
      status: stage === "INPUT" ? ("current" as const) : ("complete" as const),
    },
    {
      id: "review",
      label: progressLabels?.review ?? "Review",
      status:
        stage === "REVIEW"
          ? ("current" as const)
          : stage === "INPUT"
            ? ("pending" as const)
            : ("complete" as const),
    },
    {
      id: "verify",
      label: progressLabels?.verify ?? "Request and review",
      status:
        stage === "VERIFY"
          ? ("current" as const)
          : stage === "CONFIRMATION"
            ? ("complete" as const)
            : ("pending" as const),
    },
    {
      id: "receipt",
      label: progressLabels?.receipt ?? "Completion",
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
      if (field.type === "hidden") {
        continue;
      }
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
          `${field.label}: use only the clearly synthetic format shown. Do not enter a real identifier.`;
      }
    }
    if (!activeGroup || !groups || groupIndex === groups.length - 1) {
      for (const acknowledgement of inputJourney?.acknowledgements ?? []) {
        if (!journeyAcknowledgements[acknowledgement.id]) {
          nextErrors[`acknowledgement-${acknowledgement.id}`] =
            `${acknowledgement.label} must be confirmed.`;
        }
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
    setValues((current) => {
      const next = { ...current, [name]: value };
      onValuesChange?.(next);
      return next;
    });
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

  const updateAcknowledgement = (id: string, checked: boolean) => {
    setJourneyAcknowledgements((current) => ({ ...current, [id]: checked }));
    setErrors((current) => {
      const key = `acknowledgement-${id}`;
      if (!current[key]) {
        return current;
      }
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const review = (event: FormEvent) => {
    event.preventDefault();
    if (validate(visibleFields)) {
      setOperationFailure(undefined);
      if (groups && groupIndex < groups.length - 1) {
        setGroupIndex((current) => current + 1);
        focusAndReveal(groupHeadingRef.current);
      } else {
        setStage("REVIEW");
      }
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
        if (!mountedRef.current) {
          return;
        }
        setRequest(currentRequest);
        onRequestCreated?.(currentRequest);
      }

      const verified = await transitionServiceRequest(
        currentRequest.serviceRequestId,
        "MOCK_VERIFY",
      );
      if (!mountedRef.current) {
        return;
      }
      setRequest(verified);
      setOperationFailure(undefined);
      setStage("VERIFY");
    } catch (caught) {
      if (!mountedRef.current) {
        return;
      }
      setOperationFailure({
        operation: "VERIFY",
        title: "Request creation or synthetic review start did not finish",
        message: operationErrorMessage(
          caught,
          "The demo could not create the request and start its synthetic review.",
        ),
        guidance: currentRequest
          ? "The request was created and submitted to this demo. Retry the review start for this same request; nothing was filed with a government service."
          : "Your answers are unchanged. Retry creating the submitted demo request and starting its synthetic review.",
      });
    } finally {
      operationRef.current = null;
      if (mountedRef.current) {
        setOperation(undefined);
      }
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
      if (!mountedRef.current) {
        return;
      }
      setRequest(submitted);
      setOperationFailure(undefined);
      setStage("CONFIRMATION");
    } catch (caught) {
      if (!mountedRef.current) {
        return;
      }
      setOperationFailure({
        operation: "SUBMIT",
        title: "Synthetic completion was not confirmed",
        message: operationErrorMessage(
          caught,
          "The demo could not confirm the synthetic completion.",
        ),
        guidance:
          "The request remains in its previous synthetic review state. Retry completion for this same request; nothing was filed with a government service.",
      });
    } finally {
      operationRef.current = null;
      if (mountedRef.current) {
        setOperation(undefined);
      }
    }
  };

  const changeAnswers = () => {
    setOperationFailure(undefined);
    setStage("INPUT");
  };

  const previousGroup = () => {
    setErrors({});
    setGroupIndex((current) => Math.max(0, current - 1));
    focusAndReveal(groupHeadingRef.current);
  };

  const flowBusy = operation !== undefined || loading;
  const verificationFailure =
    operationFailure?.operation === "VERIFY" ? operationFailure : undefined;
  const submissionFailure = operationFailure?.operation === "SUBMIT" ? operationFailure : undefined;
  const verificationButtonLabel =
    operation === "VERIFY"
      ? request
        ? "Starting synthetic review…"
        : "Creating submitted demo request and starting synthetic review…"
      : verificationFailure
        ? request
          ? "Retry synthetic review start"
          : "Retry request creation and review start"
        : verificationTitle;
  const verificationActionLabel =
    operation === "VERIFY"
      ? verificationButtonLabel
      : verificationFailure
        ? verificationButtonLabel
        : `${verificationTitle}: create and submit the demo request, then start synthetic review`;
  const submissionButtonLabel =
    operation === "SUBMIT"
      ? "Completing the synthetic flow and preparing its receipt…"
      : submissionFailure
        ? "Retry synthetic completion and show its receipt"
        : submitLabel;
  const submissionActionLabel =
    operation === "SUBMIT"
      ? submissionButtonLabel
      : submissionFailure
        ? submissionButtonLabel
        : `${submitLabel}: complete this request in the demo and show its returned receipt`;
  const errorSummaryTitleId = `${instanceId}-error-summary-title`;
  const verificationTitleId = `${instanceId}-verification-title`;
  const confirmationTitleId = `${instanceId}-confirmation-title`;
  const verificationErrorId = `${instanceId}-verification-operation-error`;
  const verificationErrorTitleId = `${verificationErrorId}-title`;
  const submissionErrorId = `${instanceId}-submission-operation-error`;
  const submissionErrorTitleId = `${submissionErrorId}-title`;

  const controlIdForError = (name: string) =>
    name.startsWith("acknowledgement-") ? `${instanceId}-${name}` : `${instanceId}-field-${name}`;

  return (
    <div
      className="synthetic-service-flow"
      data-stage={stage}
      data-input-substate={stage === "INPUT" ? inputSubstate : undefined}
      aria-busy={operation !== undefined ? "true" : undefined}
    >
      <ProgressSteps steps={progress} label="Synthetic service request progress" />

      {stage === "INPUT" && inputJourney && inputSubstate === "EXPLAIN" && (
        <section
          className="flow-input-substate flow-input-substate--explain"
          aria-labelledby={`${instanceId}-explain-title`}
        >
          <span className="eyebrow">{inputJourney.eyebrow ?? "Before you continue"}</span>
          <h2 id={`${instanceId}-explain-title`} ref={inputHeadingRef} tabIndex={-1}>
            {inputJourney.explainTitle}
          </h2>
          <p className="flow-input-substate__lead">{inputJourney.explainDescription}</p>
          <div className="flow-consequence-grid">
            <section aria-labelledby={`${instanceId}-applies-title`}>
              <h3 id={`${instanceId}-applies-title`}>Use this when</h3>
              <ul>
                {inputJourney.appliesWhen.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby={`${instanceId}-limits-title`}>
              <h3 id={`${instanceId}-limits-title`}>What this demo will not do</h3>
              <ul>
                {inputJourney.doesNotDo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
          <div className="flow-actions">
            {inputJourney.notForMe}
            <button
              className="button button--primary"
              type="button"
              onClick={() => setInputSubstate("CONFIRM")}
            >
              {inputJourney.continueLabel}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {stage === "INPUT" && (!inputJourney || inputSubstate === "CONFIRM") && (
        <div className="flow-input-stage" data-enter={inputJourney ? "result" : undefined}>
          {inputJourney && (
            <header className="flow-question-intro flow-question-intro--confirm">
              <span className="eyebrow">Input · Confirm</span>
              <h2 ref={inputHeadingRef} tabIndex={-1}>
                {inputJourney.confirmTitle}
              </h2>
              <p>{inputJourney.confirmDescription}</p>
            </header>
          )}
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
          {renderComparison?.(values, stage, request)}
          {Object.keys(errors).length > 0 && (
            <div
              ref={errorSummaryRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby={errorSummaryTitleId}
              tabIndex={-1}
            >
              <strong id={errorSummaryTitleId}>There is a problem</strong>
              <p>Correct the following answers. Your other entries are unchanged.</p>
              <ul>
                {Object.entries(errors).map(([name, message]) => {
                  const controlId = controlIdForError(name);
                  return (
                    <li key={name}>
                      <a
                        href={`#${controlId}`}
                        onClick={(event) => {
                          event.preventDefault();
                          const control = document.getElementById(controlId);
                          control?.focus({ preventScroll: true });
                          control?.scrollIntoView({ behavior: "auto", block: "center" });
                        }}
                      >
                        {message}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <form className="synthetic-flow-form" onSubmit={review} noValidate>
            {visibleFields.map((field) => {
              const fieldId = `${instanceId}-field-${field.name}`;
              if (field.type === "hidden") {
                return (
                  <input
                    id={fieldId}
                    key={field.name}
                    name={field.name}
                    type="hidden"
                    value={String(values[field.name])}
                  />
                );
              }

              const fieldError = errors[field.name];
              const helpId = `${instanceId}-help-${field.name}`;
              const errorId = `${instanceId}-error-${field.name}`;
              const countId = `${instanceId}-count-${field.name}`;
              const maxLength = field.maxLength ?? 500;
              const describedBy = [
                helpId,
                field.type === "textarea" ? countId : undefined,
                fieldError ? errorId : undefined,
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div
                  className={`synthetic-flow-field ${fieldError ? "has-error" : ""}`}
                  key={field.name}
                >
                  {field.type === "checkbox" ? (
                    <>
                      <label className="synthetic-checkbox" htmlFor={fieldId}>
                        <input
                          id={fieldId}
                          name={field.name}
                          type="checkbox"
                          checked={Boolean(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.checked)}
                          required={field.required}
                          aria-required={field.required || undefined}
                          aria-invalid={fieldError ? "true" : undefined}
                          aria-describedby={describedBy}
                        />
                        <span>
                          <strong>
                            {field.label}
                            {field.required && (
                              <>
                                <span aria-hidden="true"> *</span>
                                <span className="sr-only"> (required)</span>
                              </>
                            )}
                          </strong>
                          <small id={helpId}>{field.help}</small>
                        </span>
                      </label>
                      {fieldError && (
                        <p id={errorId} className="field-error">
                          <span aria-hidden="true">Error: </span>
                          {fieldError}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <label htmlFor={fieldId}>
                        {field.label}
                        {field.required && (
                          <>
                            <span aria-hidden="true"> *</span>
                            <span className="sr-only"> (required)</span>
                          </>
                        )}
                      </label>
                      <small id={helpId}>{field.help}</small>
                      {field.type === "select" ? (
                        <select
                          id={fieldId}
                          name={field.name}
                          value={String(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          required={field.required}
                          aria-required={field.required || undefined}
                          aria-invalid={fieldError ? "true" : undefined}
                          aria-describedby={describedBy}
                        >
                          <option value="">Select an option</option>
                          {field.options?.map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <>
                          <textarea
                            id={fieldId}
                            name={field.name}
                            value={String(values[field.name])}
                            onChange={(event) => updateField(field.name, event.target.value)}
                            rows={6}
                            maxLength={maxLength}
                            required={field.required}
                            aria-required={field.required || undefined}
                            aria-invalid={fieldError ? "true" : undefined}
                            aria-describedby={describedBy}
                          />
                          <small id={countId} className="field-character-count">
                            {String(values[field.name]).length} of {maxLength} characters
                          </small>
                        </>
                      ) : (
                        <input
                          id={fieldId}
                          name={field.name}
                          type="text"
                          value={String(values[field.name])}
                          onChange={(event) => updateField(field.name, event.target.value)}
                          autoComplete="off"
                          required={field.required}
                          aria-required={field.required || undefined}
                          aria-invalid={fieldError ? "true" : undefined}
                          aria-describedby={describedBy}
                        />
                      )}
                      {fieldError && (
                        <p id={errorId} className="field-error">
                          <span aria-hidden="true">Error: </span>
                          {fieldError}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}
            {(inputJourney?.acknowledgements ?? []).map((acknowledgement) => {
              const errorKey = `acknowledgement-${acknowledgement.id}`;
              const acknowledgementId = `${instanceId}-${errorKey}`;
              const helpId = `${acknowledgementId}-help`;
              const errorId = `${acknowledgementId}-error`;
              const acknowledgementError = errors[errorKey];
              return (
                <div
                  className={`synthetic-flow-field ${acknowledgementError ? "has-error" : ""}`}
                  key={acknowledgement.id}
                >
                  <label className="synthetic-checkbox" htmlFor={acknowledgementId}>
                    <input
                      id={acknowledgementId}
                      type="checkbox"
                      checked={Boolean(journeyAcknowledgements[acknowledgement.id])}
                      onChange={(event) =>
                        updateAcknowledgement(acknowledgement.id, event.target.checked)
                      }
                      required
                      aria-required="true"
                      aria-invalid={acknowledgementError ? "true" : undefined}
                      aria-describedby={`${helpId}${acknowledgementError ? ` ${errorId}` : ""}`}
                    />
                    <span>
                      <strong>
                        {acknowledgement.label}
                        <span aria-hidden="true"> *</span>
                        <span className="sr-only"> (required)</span>
                      </strong>
                      <small id={helpId}>{acknowledgement.help}</small>
                    </span>
                  </label>
                  {acknowledgementError && (
                    <p id={errorId} className="field-error">
                      <span aria-hidden="true">Error: </span>
                      {acknowledgementError}
                    </p>
                  )}
                </div>
              );
            })}
            <SyntheticNotice>
              Do not enter Aadhaar, OTP, bank, phone, land, registration, or grievance details. Only
              conspicuous demo tokens are accepted.
            </SyntheticNotice>
            {reviewBlock && <div className="flow-review-block">{reviewBlock}</div>}
            <div className="flow-actions">
              {inputJourney && (
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => setInputSubstate("EXPLAIN")}
                >
                  <ArrowLeft size={16} aria-hidden="true" /> Back to consequence
                </button>
              )}
              {activeGroup && groupIndex > 0 && (
                <button className="button button--secondary" type="button" onClick={previousGroup}>
                  <ArrowLeft size={16} aria-hidden="true" /> Previous step
                </button>
              )}
              <button
                className="button button--primary"
                type="submit"
                disabled={Boolean(reviewBlock)}
              >
                {activeGroup && groups && groupIndex < groups.length - 1
                  ? `Next: ${groups[groupIndex + 1]?.label}`
                  : "Continue to review"}{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      )}

      {stage === "REVIEW" && (
        <section
          className="flow-review"
          data-enter="stage"
          aria-labelledby={`${instanceId}-review-title`}
          aria-busy={flowBusy}
        >
          <span className="eyebrow">{reviewEyebrow}</span>
          <h2 id={`${instanceId}-review-title`} ref={stageHeadingRef} tabIndex={-1}>
            {reviewTitle}
          </h2>
          <p>
            Confirm the synthetic details below. No request has been created yet, and nothing is
            filed with a government service.
          </p>
          {renderComparison?.(values, stage, request)}
          <DetailList
            items={fields.map((field) => ({
              label:
                field.persistence === "UI_ONLY_PREPARATION"
                  ? `${field.label} · UI-only preparation`
                  : field.label,
              value: formatReviewValue(field, values),
            }))}
          />
          {reviewNote}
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
              id={verificationErrorId}
              ref={operationErrorRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby={verificationErrorTitleId}
              tabIndex={-1}
            >
              <strong id={verificationErrorTitleId}>{verificationFailure.title}</strong>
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
              aria-describedby={verificationFailure ? verificationErrorId : undefined}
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
          data-enter="stage"
          aria-labelledby={verificationTitleId}
          aria-busy={flowBusy}
        >
          <span className="flow-success-icon">
            <Check size={23} aria-hidden="true" />
          </span>
          <span className="eyebrow">{verificationResultEyebrow}</span>
          <h2 id={verificationTitleId} ref={stageHeadingRef} tabIndex={-1}>
            {verificationResultTitle}
          </h2>
          <p>{verificationResultDescription}</p>
          <DetailList
            items={
              verificationResultItems ?? [
                { label: "Request", value: "Created and submitted to this demo" },
                { label: "Review", value: "Synthetic review started" },
                { label: "Next", value: "Complete this synthetic flow" },
                { label: "Official filing", value: "Not filed" },
              ]
            }
          />
          {submissionFailure && (
            <div
              id={submissionErrorId}
              ref={operationErrorRef}
              className="form-error-summary"
              role="alert"
              aria-labelledby={submissionErrorTitleId}
              tabIndex={-1}
            >
              <strong id={submissionErrorTitleId}>{submissionFailure.title}</strong>
              <p>{submissionFailure.message}</p>
              <p>{submissionFailure.guidance}</p>
            </div>
          )}
          <ActionButton
            onClick={() => void submitToDemo()}
            disabled={flowBusy}
            aria-disabled={flowBusy}
            aria-label={submissionActionLabel}
            aria-describedby={submissionFailure ? submissionErrorId : undefined}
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
        <section
          className="flow-confirmation"
          data-enter="result"
          aria-labelledby={confirmationTitleId}
        >
          <span className="flow-success-icon">
            <Check size={26} aria-hidden="true" />
          </span>
          <LabelChip tone="mocked">COMPLETED IN DEMO · NOT OFFICIAL</LabelChip>
          <h2 id={confirmationTitleId} ref={stageHeadingRef} tabIndex={-1}>
            {confirmationTitle}
          </h2>
          <p>{confirmationDescription}</p>
          {renderComparison?.(values, stage, request)}
          <div className="flow-receipt">
            <strong>Demo receipt</strong>
            <DetailList
              items={[
                {
                  label: "Reference",
                  value: <span className="technical-reference">{request.receiptReference}</span>,
                },
                { label: "Current status", value: requestStatusLabel(request.status) },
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
                { label: "Official filing", value: "Not filed in prototype" },
              ]}
            />
            {Object.keys(request.payload).length > 0 && (
              <>
                <p>
                  These recorded values come from the request returned by the API. Form values
                  marked “UI-only preparation” are not claimed as stored.
                </p>
                <DetailList
                  items={Object.entries(request.payload).map(([key, value]) => ({
                    label: humanizePayloadKey(key),
                    value: Array.isArray(value) ? value.join(", ") : String(value),
                  }))}
                />
              </>
            )}
          </div>
          {confirmationNote}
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

function focusAndReveal(node: HTMLElement | null): void {
  window.requestAnimationFrame(() => {
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ behavior: "auto", block: "start" });
  });
}

function formatReviewValue(field: SyntheticFlowField, values: SyntheticFlowValues): ReactNode {
  const value = values[field.name] ?? (field.type === "checkbox" ? false : "");
  if (field.reviewValue) {
    return field.reviewValue(value, values);
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (field.type === "select") {
    return field.options?.find((option) => option.value === value)?.label ?? value;
  }
  return value;
}

function requestStatusLabel(status: SyntheticServiceRequest["status"]): string {
  const labels: Record<SyntheticServiceRequest["status"], string> = {
    DRAFT: "Draft in this demo",
    READY_FOR_REVIEW: "Ready for demo review",
    MOCK_VERIFIED: "Synthetic review start recorded",
    SUBMITTED_TO_DEMO: "Created and submitted to demo",
    UNDER_SYNTHETIC_REVIEW: "Synthetic review started",
    ACTION_NEEDED: "Needs another demo step",
    COMPLETED_SYNTHETIC: "Completed in demo",
    CANCELLED: "Cancelled in demo",
  };
  return labels[status];
}

function humanizePayloadKey(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/gu, "$1 $2")
    .replaceAll("_", " ")
    .replace(/^./u, (character) => character.toUpperCase());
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
