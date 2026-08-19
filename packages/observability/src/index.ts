import {
  type ActorId,
  type EvidenceConfidence,
  isRegisteredEvent,
  type RegisteredEvent,
  RULE_VERSION,
  type WorkflowEvent,
} from "@ks/domain";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface StructuredLog {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  caseId?: string;
  endpoint?: string;
  eventTypes?: string[];
  failureIds?: string[];
  adapterId?: string;
  errorCode?: string;
  latencyMs?: number;
  dataLabel: "SYNTHETIC" | "MOCKED";
  fields: Record<string, unknown>;
}

const prohibitedLogKeys = new Set([
  "body",
  "content",
  "raw",
  "rawbody",
  "phone",
  "phonenumber",
  "aadhaar",
  "account",
  "otp",
  "password",
  "apikey",
  "secret",
  "authorization",
]);

export function sanitizeLogFields(fields: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([key]) => !prohibitedLogKeys.has(key.toLowerCase()))
      .map(([key, value]) => [key, sanitizeLogValue(value)]),
  );
}

function sanitizeLogValue(value: unknown): unknown {
  if (typeof value === "string") {
    const redacted = value
      .replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[REDACTED_DATABASE_URL]")
      .replace(
        /\b(?:sk|npg|ghp|xox[baprs])_[A-Za-z0-9_-]{12,}\b|github_pat_[A-Za-z0-9_]{20,}|\bAKIA[0-9A-Z]{16}\b/g,
        "[REDACTED_CREDENTIAL]",
      );
    return redacted.length > 240 ? `${redacted.slice(0, 237)}...` : redacted;
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeLogValue);
  }
  if (value && typeof value === "object") {
    return sanitizeLogFields(value as Record<string, unknown>);
  }
  return value;
}

export function logStructured(
  level: LogLevel,
  message: string,
  input: Partial<Omit<StructuredLog, "timestamp" | "level" | "message" | "fields">> & {
    fields?: Record<string, unknown>;
  } = {},
): StructuredLog {
  const entry: StructuredLog = {
    timestamp: new Date().toISOString(),
    level,
    message,
    dataLabel: input.dataLabel ?? "SYNTHETIC",
    fields: sanitizeLogFields(input.fields ?? {}),
    ...(input.requestId ? { requestId: input.requestId } : {}),
    ...(input.caseId ? { caseId: input.caseId } : {}),
    ...(input.endpoint ? { endpoint: input.endpoint } : {}),
    ...(input.eventTypes ? { eventTypes: input.eventTypes } : {}),
    ...(input.failureIds ? { failureIds: input.failureIds } : {}),
    ...(input.adapterId ? { adapterId: input.adapterId } : {}),
    ...(input.errorCode ? { errorCode: input.errorCode } : {}),
    ...(input.latencyMs !== undefined ? { latencyMs: input.latencyMs } : {}),
  };
  const writer = level === "error" ? console.error : level === "warn" ? console.warn : console.log;
  writer(JSON.stringify(entry));
  return entry;
}

export const METRIC_NAMES = [
  "ks_api_requests_total",
  "ks_safety_blocks_total",
  "ks_rule_evaluations_total",
  "ks_mock_adapter_calls_total",
  "ks_task_created_total",
  "ks_packet_drafts_total",
  "ks_sms_inbound_total",
  "ks_sms_delivery_total",
] as const;
export type MetricName = (typeof METRIC_NAMES)[number];

export class MetricsRegistry {
  private readonly counters = new Map<string, number>();

  increment(metric: MetricName, labels: Record<string, string> = {}, amount = 1): void {
    const labelKey = Object.entries(labels)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, value]) => `${key}=${value}`)
      .join(",");
    const key = `${metric}{${labelKey}}`;
    this.counters.set(key, (this.counters.get(key) ?? 0) + amount);
  }

  snapshot(): Array<{ metric: string; value: number }> {
    return [...this.counters.entries()].map(([metric, value]) => ({ metric, value }));
  }

  reset(): void {
    this.counters.clear();
  }
}

export function requestId(): string {
  return `REQ-SYNTH-${crypto.randomUUID()}`;
}

export async function sha256(value: unknown): Promise<string> {
  const input = typeof value === "string" ? value : stableStringify(value);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return `sha256:${[...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")}`;
}

export async function createWorkflowEvent(input: {
  caseId?: string;
  eventType: RegisteredEvent;
  stateMachine: WorkflowEvent["stateMachine"];
  fromState?: string;
  toState?: string;
  actorId?: ActorId;
  summary: string;
  payload?: Record<string, unknown>;
  redactionStatus?: WorkflowEvent["redactionStatus"];
  evidenceRefs?: string[];
  confidence?: EvidenceConfidence;
  idempotencyKey: string;
  createdAt?: string;
}): Promise<WorkflowEvent> {
  if (!isRegisteredEvent(input.eventType)) {
    throw new Error(`Unknown workflow event: ${input.eventType}`);
  }
  const payload = sanitizeLogFields(input.payload ?? {});
  return {
    eventId: `EVT-SYNTH-${crypto.randomUUID()}`,
    ...(input.caseId ? { caseId: input.caseId } : {}),
    eventType: input.eventType,
    stateMachine: input.stateMachine,
    ...(input.fromState ? { fromState: input.fromState } : {}),
    ...(input.toState ? { toState: input.toState } : {}),
    actorId: input.actorId ?? "SYSTEM",
    summary: input.summary,
    payload,
    redactionStatus: input.redactionStatus ?? "NOT_NEEDED",
    evidenceRefs: input.evidenceRefs ?? [],
    confidence: input.confidence ?? "PROTOTYPE_SYNTHETIC",
    ruleVersion: RULE_VERSION,
    idempotencyKey: input.idempotencyKey,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(sortRecursively(value));
}

function sortRecursively(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortRecursively);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, sortRecursively(item)]),
    );
  }
  return value;
}
