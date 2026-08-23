import {
  AADHAAR_BANK_STATUSES,
  ACTOR_IDS,
  DATA_LABELS,
  DISCLAIMER,
  EKYC_STATUSES,
  EVIDENCE_CONFIDENCES,
  FAILURE_IDS,
  FIXTURE_VERSION,
  INSTALLMENT_PERIODS,
  KS_CASE_STATES,
  KS_SMS_STATES,
  type KsErrorCode,
  LAND_SEEDING_STATUSES,
  LANGUAGES,
  PACKET_WATERMARK,
  PAYMENT_STATUSES,
  PHYSICAL_VERIFICATION_STATUSES,
  PMK_LIFECYCLE_STATES,
  REGISTRATION_STATUSES,
  STATE_VERIFICATION_STATUSES,
  SYNTHETIC_WATERMARK,
  TASK_STATUSES,
} from "@ks/domain";
import { z } from "zod";

export const RequestLabelSchema = z.enum(DATA_LABELS);
export const LanguageCodeSchema = z.enum(LANGUAGES);
export const FailureIdSchema = z.enum(FAILURE_IDS);
export const ActorIdSchema = z.enum(ACTOR_IDS);

export const StatusFlagsSchema = z
  .object({
    registrationStatus: z.enum(REGISTRATION_STATUSES),
    stateVerificationStatus: z.enum(STATE_VERIFICATION_STATUSES),
    landSeedingStatus: z.enum(LAND_SEEDING_STATUSES),
    eKycStatus: z.enum(EKYC_STATUSES),
    aadhaarBankStatus: z.enum(AADHAAR_BANK_STATUSES),
    physicalVerificationStatus: z.enum(PHYSICAL_VERIFICATION_STATUSES),
    paymentStatus: z.enum(PAYMENT_STATUSES),
    bankAccountStatus: z
      .enum([
        "VALID",
        "INVALID",
        "WRONG_IFSC",
        "CLOSED",
        "FROZEN",
        "DORMANT",
        "KYC_PENDING",
        "UNKNOWN",
      ])
      .optional(),
    aadhaarStatus: z
      .enum(["ACTIVE", "DESEEDED", "UID_DISABLED_FOR_DBT", "INVALID", "CANCELLED"])
      .optional(),
    exclusionStatus: z.enum(["NONE", "PENDING", "CONFIRMED"]).optional(),
    userVisibleCredit: z.enum(["FOUND", "NOT_FOUND", "UNKNOWN"]).optional(),
  })
  .strict();

export const SyntheticPersonaSchema = z
  .object({
    personaId: z.string().regex(/^SYNTH-PERSONA-\d{3}$/),
    dataLabel: z.literal("SYNTHETIC"),
    displayRole: z.string().min(1).max(80),
    languageCode: LanguageCodeSchema,
    accessConstraint: z.string().min(1).max(160),
    syntheticLocationScope: z.string().startsWith("SYNTH-"),
    scenarioGoal: z.string().min(1).max(200),
  })
  .strict();

export const SyntheticEvidenceSeedSchema = z
  .object({
    evidenceId: z.string().startsWith("SYNTH-EVID-"),
    evidenceType: z.string().min(1).max(80),
    title: z.string().min(1).max(120),
    summary: z.string().min(1).max(300),
    watermark: z.string().min(1),
    extractedFields: z.record(z.string(), z.string()),
  })
  .strict();

export const SyntheticFixtureSchema = z
  .object({
    recordLabel: z.literal("SYNTHETIC"),
    fixtureId: z.string().regex(/^SYNTH-PMK-\d{3}$/),
    pmkRecordId: z.string().regex(/^SYNTH-PMK-\d{3}(?:-RUN-[A-Z0-9]{12,16})?$/),
    caseId: z.string().regex(/^SYNTH-CASE-\d{3}(?:-RUN-[A-Z0-9]{12,16})?$/),
    caseAlias: z.string().regex(/^KS-\d{2}(?:-[A-Z0-9]{12,16})?$/),
    title: z.string().min(1).max(120),
    summary: z.string().min(1).max(320),
    fixtureVersion: z.literal(FIXTURE_VERSION),
    currentPmkState: z.enum(PMK_LIFECYCLE_STATES),
    installmentPeriod: z.enum(INSTALLMENT_PERIODS),
    installmentAmountInr: z.literal(2000),
    persona: SyntheticPersonaSchema,
    stateScope: z
      .object({
        stateCode: z.string().startsWith("SYNTH-"),
        statePilot: z.literal("MH").optional(),
        pilotWarning: z.string().optional(),
      })
      .strict()
      .optional(),
    flags: StatusFlagsSchema,
    activeFailureIds: z.array(FailureIdSchema),
    claimRefs: z.array(z.string().min(1)),
    unresolvedIssueIds: z.array(z.string().startsWith("U-")),
    mockBankReturnReason: z.string().optional(),
    syntheticHoldReason: z.string().optional(),
    evidence: z.array(SyntheticEvidenceSeedSchema),
  })
  .strict()
  .superRefine((fixture, context) => {
    if (fixture.fixtureId !== fixture.pmkRecordId) {
      context.addIssue({
        code: "custom",
        message: "fixtureId and pmkRecordId must match",
      });
    }
    if (fixture.stateScope?.statePilot === "MH") {
      const expected = "Maharashtra pilot only - do not generalize nationally.";
      if (fixture.stateScope.pilotWarning !== expected) {
        context.addIssue({
          code: "custom",
          path: ["stateScope", "pilotWarning"],
          message: `Maharashtra fixtures require: ${expected}`,
        });
      }
    }
  });

export const CreateCaseRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    fixtureId: z.string().regex(/^SYNTH-PMK-\d{3}$/),
    languageCode: LanguageCodeSchema.default("en"),
    demoRunId: z
      .string()
      .regex(/^[A-Z0-9]{12,16}$/)
      .optional(),
    disclosureAccepted: z.literal(true),
    disclosureVersion: z.string().min(1),
    clientContext: z
      .object({
        channel: z.enum(["web-demo", "sms-simulator", "test-harness"]),
      })
      .strict(),
  })
  .strict();

export const DemoResetRequestSchema = z
  .object({
    requestLabel: z.literal("MOCKED"),
    confirmation: z.literal("RESET_SYNTHETIC_DEMO"),
  })
  .strict();

export const ReviewerLoginRequestSchema = z
  .object({
    username: z.string().min(1).max(80),
    password: z.string().min(1).max(120),
  })
  .strict();

export const InboundSmsRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC_SMS_SIMULATOR"),
    provider: z.enum(["simulator", "development"]),
    providerMessageId: z.string().min(3).max(100),
    phoneHash: z.string().regex(/^PHONE-HASH-DEMO-[A-Z0-9-]{2,32}$/),
    body: z.string().min(1).max(500),
    receivedAt: z.iso.datetime().optional(),
    fixtureId: z
      .string()
      .regex(/^SYNTH-PMK-\d{3}$/)
      .optional(),
    languageCode: LanguageCodeSchema.optional(),
  })
  .strict();

export const CreateSmsSessionRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC_SMS_SIMULATOR"),
    caseId: z.string().regex(/^SYNTH-CASE-\d{3}(?:-RUN-[A-Z0-9]{12,16})?$/),
    phoneHash: z.string().regex(/^PHONE-HASH-DEMO-[A-Z0-9-]{2,32}$/),
    languageCode: LanguageCodeSchema,
    optInSource: z.enum(["WEB_DEMO", "INBOUND_SIMULATOR", "ALLOWLIST_TEST"]),
  })
  .strict();

export const MarkTaskDoneRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    confirmation: z.literal("YES"),
    sourceChannel: z.enum(["web-demo", "sms-simulator", "test-harness"]),
    userAttestation: z.string().min(1).max(200),
  })
  .strict();

export const MockTransitionRequestSchema = z
  .object({
    requestLabel: z.literal("MOCKED"),
    adapterId: z.enum([
      "mockPmkisanStatus",
      "mockEkyc",
      "mockLandRecord",
      "mockBankMapper",
      "mockPfmsPayment",
      "mockGrievancePacket",
      "mockSmsIvr",
    ]),
    eventType: z.string().min(1).max(100),
    fixtureVersion: z.literal(FIXTURE_VERSION),
    payload: z.record(z.string(), z.unknown()).default({}),
  })
  .strict();

export const SafetyScanRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    inputType: z.enum(["USER_TEXT", "SMS", "EVIDENCE_TEXT", "PACKET_TEXT"]),
    text: z.string().max(10_000),
  })
  .strict();

export const EvidenceUploadRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    fileName: z.string().min(1).max(120),
    mediaType: z.enum(["text/plain", "application/json", "text/markdown"]),
    content: z.string().min(1).max(50_000),
    declaredSynthetic: z.literal(true),
  })
  .strict();

export const PacketRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    packetType: z.literal("PMKISAN_QUERY_DRAFT"),
    includeTaskHistory: z.boolean().default(true),
    includeSourceRefs: z.boolean().default(true),
  })
  .strict();

export const DeliveryCallbackRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC_SMS_SIMULATOR"),
    provider: z.enum(["simulator", "development"]),
    providerEventId: z.string().min(3).max(100),
    providerMessageId: z.string().min(3).max(100),
    status: z.enum([
      "QUEUED",
      "SUBMITTED",
      "SENT_TO_CARRIER",
      "DELIVERED",
      "FAILED",
      "UNDELIVERED",
      "BLOCKED_DLT",
      "BLOCKED_DND",
      "EXPIRED",
    ]),
    occurredAt: z.iso.datetime().optional(),
  })
  .strict();

export const IntentResultSchema = z
  .object({
    service: z.enum(["PM_KISAN", "UNKNOWN"]),
    intent: z.enum([
      "PAYMENT_NOT_RECEIVED",
      "EKYC_HELP",
      "BANK_MAPPING_HELP",
      "LAND_SEEDING_HELP",
      "GRIEVANCE_HELP",
      "STATUS",
      "HELP",
      "UNKNOWN",
    ]),
    language: LanguageCodeSchema,
    confidence: z.number().min(0).max(1),
    entities: z.record(z.string(), z.string()),
    needsIdentity: z.boolean(),
    source: z.enum(["DETERMINISTIC", "OPENAI_STRUCTURED", "FALLBACK_MENU"]),
  })
  .strict();

export const AiStatusExplanationSchema = z
  .object({
    schemaVersion: z.literal("ks.ai.status_explanation.v1"),
    caseId: z.string().regex(/^SYNTH-CASE-\d{3}(?:-RUN-[A-Z0-9]{12,16})?$/),
    language: LanguageCodeSchema,
    headline: z.string().min(1).max(100),
    summary: z.string().min(1).max(600),
    blockerExplanations: z.array(
      z
        .object({
          failureId: FailureIdSchema,
          whatHappened: z.string().min(1).max(300),
          whoActs: z.string().min(1).max(140),
          nextAction: z.string().min(1).max(320),
        })
        .strict(),
    ),
    uncertainty: z.string().min(1).max(400),
    boundary: z.string().min(1).max(300),
    claimRefs: z.array(z.string().min(1)),
    sourceLimitations: z.array(z.string().min(1)),
    unresolvedIssueIds: z.array(z.string().min(1)),
    source: z.enum(["OPENAI_STRUCTURED", "DETERMINISTIC_FALLBACK"]),
    modelLabel: z.string().optional(),
    latencyMs: z.number().nonnegative().optional(),
  })
  .strict();

export const TaskStatusSchema = z.enum(TASK_STATUSES);
export const CaseStateSchema = z.enum(KS_CASE_STATES);
export const SmsStateSchema = z.enum(KS_SMS_STATES);
export const EvidenceConfidenceSchema = z.enum(EVIDENCE_CONFIDENCES);

export interface ApiTrace {
  caseId?: string;
  ruleVersion?: string;
  eventIds: string[];
  claimRefs: string[];
}

export interface ApiSuccess<T> {
  requestId: string;
  dataLabel: "SYNTHETIC";
  adapterLabel?: "MOCKED";
  disclaimer: typeof DISCLAIMER;
  result: T;
  warnings: string[];
  trace: ApiTrace;
}

export interface ApiError {
  requestId: string;
  dataLabel: "SYNTHETIC";
  error: {
    code: KsErrorCode;
    message: string;
    safeUserMessage: string;
    retryable: boolean;
    details: Record<string, unknown>;
  };
}

export function successEnvelope<T>(
  requestId: string,
  result: T,
  options: {
    adapterLabel?: "MOCKED";
    warnings?: string[];
    trace?: Partial<ApiTrace>;
  } = {},
): ApiSuccess<T> {
  return {
    requestId,
    dataLabel: "SYNTHETIC",
    ...(options.adapterLabel ? { adapterLabel: options.adapterLabel } : {}),
    disclaimer: DISCLAIMER,
    result,
    warnings: options.warnings ?? [],
    trace: {
      eventIds: options.trace?.eventIds ?? [],
      claimRefs: options.trace?.claimRefs ?? [],
      ...(options.trace?.caseId ? { caseId: options.trace.caseId } : {}),
      ...(options.trace?.ruleVersion ? { ruleVersion: options.trace.ruleVersion } : {}),
    },
  };
}

export function errorEnvelope(
  requestId: string,
  code: KsErrorCode,
  message: string,
  safeUserMessage: string,
  retryable = false,
  details: Record<string, unknown> = {},
): ApiError {
  return {
    requestId,
    dataLabel: "SYNTHETIC",
    error: { code, message, safeUserMessage, retryable, details },
  };
}

export const REQUIRED_COPY = {
  disclaimer: DISCLAIMER,
  syntheticWatermark: SYNTHETIC_WATERMARK,
  packetWatermark: PACKET_WATERMARK,
} as const;

export * from "./citizen";
