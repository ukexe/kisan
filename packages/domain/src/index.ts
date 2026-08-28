export const PRODUCT_NAME = "Kisan Sahayak";
export const PRODUCT_TAGLINE = "PM-KISAN Payment Rescue Desk";
export const DISCLAIMER = "Independent hackathon prototype - not an official government service.";
export const SENSITIVE_DATA_WARNING =
  "Do not enter Aadhaar, OTP, bank account, real PM-KISAN registration, phone, land, or grievance details. This demo uses synthetic data only.";
export const SYNTHETIC_WATERMARK = "SYNTHETIC DEMO DATA - NOT PM-KISAN";
export const PACKET_WATERMARK = "SYNTHETIC DRAFT ONLY - NOT FILED";
export const DISCLOSURE_VERSION = "ks-disclosure-2026-08-18";
export const FIXTURE_VERSION = "2026-08-18.v1";
export const RULE_VERSION = "ks-rules-2026-08-18.v1";

export const SMS_PROVIDER_IDS = [
  "simulator",
  "development",
  "sinch",
  "exotel",
  "httpsms",
  "production-placeholder",
] as const;
export type SmsProviderId = (typeof SMS_PROVIDER_IDS)[number];

export const DATA_LABELS = [
  "SYNTHETIC",
  "MOCKED",
  "SYNTHETIC_SMS_SIMULATOR",
  "FUTURE_AUTHORIZED_PLACEHOLDER",
] as const;
export type DataLabel = (typeof DATA_LABELS)[number];

export const ADAPTER_LABELS = ["MOCKED", "FUTURE_AUTHORIZED_PLACEHOLDER"] as const;
export type AdapterLabel = (typeof ADAPTER_LABELS)[number];

export const EVIDENCE_CONFIDENCES = [
  "VERIFIED_OFFICIAL",
  "SUPPORTED_OFFICIAL",
  "SUPPORTED_SECONDARY",
  "PROTOTYPE_SYNTHETIC",
  "UNRESOLVED",
] as const;
export type EvidenceConfidence = (typeof EVIDENCE_CONFIDENCES)[number];

export const PMK_LIFECYCLE_STATES = [
  "PMK_LIFECYCLE_NOT_REGISTERED",
  "PMK_LIFECYCLE_REGISTRATION_STARTED",
  "PMK_LIFECYCLE_PENDING_STATE_VERIFICATION",
  "PMK_LIFECYCLE_BENEFICIARY_UPLOADED",
  "PMK_LIFECYCLE_LAND_SEEDING_PENDING",
  "PMK_LIFECYCLE_EKYC_PENDING",
  "PMK_LIFECYCLE_AADHAAR_PAYMENT_PENDING",
  "PMK_LIFECYCLE_PHYSICAL_VERIFICATION_PENDING",
  "PMK_LIFECYCLE_PREREQUISITES_VERIFIED",
  "PMK_LIFECYCLE_FTO_PENDING",
  "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE",
  "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED",
  "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING",
  "PMK_LIFECYCLE_BANK_RESPONSE_PENDING",
  "PMK_LIFECYCLE_PAYMENT_CREDITED",
  "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED",
  "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING",
  "PMK_LIFECYCLE_GRIEVANCE_QUERY_READY",
  "PMK_LIFECYCLE_REJECTED_CONFIRMED_EXCLUSION",
  "PMK_LIFECYCLE_CLOSED",
] as const;
export type PmkLifecycleState = (typeof PMK_LIFECYCLE_STATES)[number];

export const KS_CASE_STATES = [
  "KS_CASE_NEW",
  "KS_CASE_DISCLOSURE_ACCEPTED",
  "KS_CASE_SYNTHETIC_STATUS_IMPORTED",
  "KS_CASE_DIAGNOSING",
  "KS_CASE_NEEDS_CLARIFICATION",
  "KS_CASE_BLOCKER_CLASSIFIED",
  "KS_CASE_TASKS_CREATED",
  "KS_CASE_WAITING_USER_OFFICIAL_ACTION",
  "KS_CASE_TASK_MARKED_DONE",
  "KS_CASE_RECHECK_NEEDED",
  "KS_CASE_WAITING_OFFICIAL_PROCESSING",
  "KS_CASE_QUERY_PACKET_READY",
  "KS_CASE_USER_REVIEW_REQUIRED",
  "KS_CASE_NO_RECOVERY_RULE",
  "KS_CASE_CLOSED_OUTSIDE_PROTOTYPE",
] as const;
export type KsCaseState = (typeof KS_CASE_STATES)[number];

export const KS_SMS_STATES = [
  "KS_SMS_NEW",
  "KS_SMS_DISCLOSURE_SENT",
  "KS_SMS_AWAITING_CONSENT",
  "KS_SMS_ACTIVE",
  "KS_SMS_AWAITING_CASE_SELECTION",
  "KS_SMS_AWAITING_INTENT",
  "KS_SMS_AWAITING_CONFIRMATION",
  "KS_SMS_TASK_MARKED",
  "KS_SMS_HELP_REQUESTED",
  "KS_SMS_HANDOFF_IVR",
  "KS_SMS_STOPPED",
  "KS_SMS_EXPIRED",
  "KS_SMS_ABUSE_LOCKED",
] as const;
export type KsSmsState = (typeof KS_SMS_STATES)[number];

export const SMS_DELIVERY_STATES = [
  "QUEUED",
  "SUBMITTED",
  "SENT_TO_CARRIER",
  "DELIVERED",
  "FAILED",
  "UNDELIVERED",
  "BLOCKED_DLT",
  "BLOCKED_DND",
  "EXPIRED",
] as const;
export type SmsDeliveryState = (typeof SMS_DELIVERY_STATES)[number];

export const FAILURE_IDS = [
  "PMK-F001",
  "PMK-F002",
  "PMK-F003",
  "PMK-F004",
  "PMK-F005",
  "PMK-F006",
  "PMK-F007",
  "PMK-F008",
  "PMK-F009",
  "PMK-F010",
  "PMK-F011",
  "PMK-F012",
  "PMK-F013",
  "PMK-F014",
  "PMK-F015",
] as const;
export type FailureId = (typeof FAILURE_IDS)[number];

export const ACTOR_IDS = [
  "ACT_FARMER_OR_HELPER",
  "ACT_CSC_OR_ASSISTED_CHANNEL",
  "ACT_STATE_UT_LOCAL_OFFICE",
  "ACT_MH_REVENUE_AGRI_PILOT",
  "ACT_PMK_PORTAL_APP",
  "ACT_DACFW_PMK_PROGRAM",
  "ACT_PFMS",
  "ACT_BANK_NPCI",
  "ACT_UIDAI_EKYC",
  "ACT_GRIEVANCE_CHANNEL",
  "ACT_SMS_PROVIDER",
  "SYSTEM",
] as const;
export type ActorId = (typeof ACTOR_IDS)[number];

export const REGISTERED_EVENTS = [
  "PMK_REGISTRATION_STARTED",
  "PMK_REGISTRATION_SUBMITTED",
  "STATE_VERIFICATION_APPROVED",
  "STATE_VERIFICATION_REJECTED_EXCLUSION",
  "STATE_VERIFICATION_DELAYED",
  "LAND_SEEDING_MISSING",
  "EKYC_MISSING",
  "AADHAAR_BANK_MAPPING_MISSING",
  "PHYSICAL_VERIFICATION_REQUIRED",
  "PREREQUISITES_VERIFIED",
  "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
  "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC",
  "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
  "PHYSICAL_VERIFICATION_CLEARED_SYNTHETIC",
  "EXCLUSION_CONFIRMED_SYNTHETIC",
  "PAYMENT_CYCLE_OPENED",
  "FTO_SIGNED",
  "SANCTION_ORDER_ISSUED",
  "PAYMENT_FILE_SENT",
  "BANK_RESPONSE_WAITING",
  "BANK_RESPONSE_SUCCESS",
  "BANK_RESPONSE_FAILED",
  "FAILED_TXN_SENT_TO_STATE",
  "REPROCESSING_SUCCESS_SYNTHETIC",
  "REPROCESSING_STALLED_SYNTHETIC",
  "USER_ACKNOWLEDGED_SYNTHETIC",
  "EXPLANATION_DELIVERED",
  "QUERY_PACKET_REQUESTED",
  "CASE_DISCLOSURE_ACCEPTED",
  "SYNTHETIC_STATUS_IMPORTED",
  "SYNTHETIC_STATUS_UPDATED",
  "DIAGNOSIS_REQUESTED",
  "BLOCKER_CLASSIFIED",
  "STATUS_AMBIGUOUS",
  "CLARIFICATION_PROVIDED",
  "TASKS_GENERATED",
  "OFFICIAL_ACTION_REQUIRED",
  "WAIT_RECOMMENDED",
  "USER_MARKED_TASK_DONE",
  "RECHECK_RECOMMENDED",
  "TIMER_RECHECK_DUE",
  "UNRESOLVED_AFTER_TIMER",
  "PACKET_DRAFTED",
  "USER_CONTINUES_OFFICIAL_CHANNEL",
  "CONFIRMED_EXCLUSION_SYNTHETIC",
  "SMS_OPT_IN_REQUESTED",
  "SMS_DISCLOSURE_SENT",
  "SMS_CONSENT_RECEIVED",
  "SMS_RECEIVED",
  "SMS_COMMAND_PARSED",
  "SMS_COMMAND_AMBIGUOUS",
  "SMS_UNKNOWN_COMMAND",
  "SMS_STOP_RECEIVED",
  "SMS_START_RECEIVED",
  "SMS_HELP_RECEIVED",
  "SMS_CASE_SELECTED",
  "SMS_TASK_DONE_RECEIVED",
  "SMS_CONFIRMATION_RECEIVED",
  "SMS_IVR_HANDOFF_REQUESTED",
  "SMS_SESSION_EXPIRED",
  "SMS_RATE_LIMITED",
  "SMS_ABUSE_DETECTED",
  "SMS_SENSITIVE_INPUT_BLOCKED",
  "SMS_TASK_MARKED",
  "SMS_SENT",
  "SMS_DELIVERED",
  "SMS_FAILED",
  "PROVIDER_ACCEPTED",
  "CARRIER_SUBMITTED",
  "DELIVERY_CONFIRMED",
  "PROVIDER_FAILED",
  "CARRIER_UNDELIVERED",
  "DLT_TEMPLATE_REJECTED",
  "DND_BLOCKED",
  "DELIVERY_EXPIRED",
  "EVIDENCE_UPLOADED",
  "EVIDENCE_PARSED",
  "AI_EXPLANATION_GENERATED",
  "AI_FALLBACK_USED",
  "DEMO_RESET",
] as const;
export type RegisteredEvent = (typeof REGISTERED_EVENTS)[number];

export const TIMER_IDS = [
  "TMR_SMS_COMMAND_SESSION",
  "TMR_SMS_REMINDER_WINDOW",
  "TMR_DBT_RESPONSE_WINDOW",
  "TMR_BANK_VALIDATION_DELAY",
  "TMR_GRIEVANCE_EXPECTATION",
  "TMR_REPROCESSING_UNKNOWN",
  "TMR_STATE_VERIFICATION_UNKNOWN",
] as const;
export type TimerId = (typeof TIMER_IDS)[number];

export const ERROR_CODES = [
  "KS_ERR_AUTH_REQUIRED",
  "KS_ERR_SYNTHETIC_ONLY",
  "KS_ERR_REAL_IDENTIFIER_BLOCKED",
  "KS_ERR_DISCLOSURE_REQUIRED",
  "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
  "KS_ERR_FIXTURE_NOT_FOUND",
  "KS_ERR_CASE_NOT_FOUND",
  "KS_ERR_TASK_NOT_FOUND",
  "KS_ERR_INVALID_REQUEST",
  "KS_ERR_INVALID_STATE",
  "KS_ERR_INVALID_TRANSITION",
  "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
  "KS_ERR_STATUS_AMBIGUOUS",
  "KS_ERR_PACKET_NOT_SAFE",
  "KS_ERR_SMS_STOPPED",
  "KS_ERR_RATE_LIMITED",
  "KS_ERR_REQUEST_TOO_LARGE",
  "KS_ERR_INTERNAL_SYNTHETIC_FAILURE",
  "KS_ERR_UNSUPPORTED_ACTOR",
] as const;
export type KsErrorCode = (typeof ERROR_CODES)[number];

export const INSTALLMENT_PERIODS = ["APR_JUL", "AUG_NOV", "DEC_MAR"] as const;
export type InstallmentPeriod = (typeof INSTALLMENT_PERIODS)[number];

export const REGISTRATION_STATUSES = [
  "NOT_REGISTERED",
  "STARTED",
  "SUBMITTED",
  "BENEFICIARY_UPLOADED",
  "REJECTED_SYNTHETIC",
] as const;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export const STATE_VERIFICATION_STATUSES = [
  "NOT_STARTED",
  "PENDING",
  "APPROVED",
  "DELAYED",
  "REJECTED_EXCLUSION_SYNTHETIC",
] as const;
export type StateVerificationStatus = (typeof STATE_VERIFICATION_STATUSES)[number];

export const LAND_SEEDING_STATUSES = [
  "SEEDED",
  "NOT_SEEDED",
  "PENDING",
  "FAILED",
  "UNKNOWN",
] as const;
export type LandSeedingStatus = (typeof LAND_SEEDING_STATUSES)[number];

export const EKYC_STATUSES = ["DONE", "NOT_DONE", "PENDING", "FAILED", "UNKNOWN"] as const;
export type EkycStatus = (typeof EKYC_STATUSES)[number];

export const AADHAAR_BANK_STATUSES = [
  "MAPPER_ACTIVE",
  "MAPPER_PENDING",
  "NOT_LINKED",
  "FAILED",
  "UNKNOWN",
] as const;
export type AadhaarBankStatus = (typeof AADHAAR_BANK_STATUSES)[number];

export const PHYSICAL_VERIFICATION_STATUSES = [
  "NOT_REQUIRED",
  "PENDING",
  "CLEARED_SYNTHETIC",
  "EXCLUSION_CONFIRMED_SYNTHETIC",
  "UNKNOWN",
] as const;
export type PhysicalVerificationStatus = (typeof PHYSICAL_VERIFICATION_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "NOT_STARTED",
  "FTO_PENDING",
  "FTO_SIGNED",
  "SANCTION_ISSUED",
  "PFMS_PROCESSING",
  "BANK_RESPONSE_PENDING",
  "CREDITED_SYNTHETIC",
  "RETURNED",
  "REJECTED",
  "FAILED",
  "UNKNOWN",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const TASK_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "MARKED_DONE_BY_USER",
  "WAITING_OFFICIAL_PROCESSING",
  "BLOCKED",
  "SUPERSEDED",
  "CLOSED",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const LANGUAGES = ["en", "hi", "hi-Latn"] as const;
export type LanguageCode = (typeof LANGUAGES)[number];

export interface SyntheticPersona {
  personaId: string;
  dataLabel: "SYNTHETIC";
  displayRole: string;
  languageCode: LanguageCode;
  accessConstraint: string;
  syntheticLocationScope: string;
  scenarioGoal: string;
}

export interface StatusFlags {
  registrationStatus: RegistrationStatus;
  stateVerificationStatus: StateVerificationStatus;
  landSeedingStatus: LandSeedingStatus;
  eKycStatus: EkycStatus;
  aadhaarBankStatus: AadhaarBankStatus;
  physicalVerificationStatus: PhysicalVerificationStatus;
  paymentStatus: PaymentStatus;
  bankAccountStatus?:
    | "VALID"
    | "INVALID"
    | "WRONG_IFSC"
    | "CLOSED"
    | "FROZEN"
    | "DORMANT"
    | "KYC_PENDING"
    | "UNKNOWN";
  aadhaarStatus?: "ACTIVE" | "DESEEDED" | "UID_DISABLED_FOR_DBT" | "INVALID" | "CANCELLED";
  exclusionStatus?: "NONE" | "PENDING" | "CONFIRMED";
  userVisibleCredit?: "FOUND" | "NOT_FOUND" | "UNKNOWN";
}

export interface SyntheticEvidenceSeed {
  evidenceId: string;
  evidenceType: string;
  title: string;
  summary: string;
  watermark: string;
  extractedFields: Record<string, string>;
}

export interface SyntheticFixture {
  recordLabel: "SYNTHETIC";
  fixtureId: string;
  pmkRecordId: string;
  caseId: string;
  caseAlias: string;
  title: string;
  summary: string;
  fixtureVersion: typeof FIXTURE_VERSION;
  currentPmkState: PmkLifecycleState;
  installmentPeriod: InstallmentPeriod;
  installmentAmountInr: 2000;
  persona: SyntheticPersona;
  stateScope?: {
    stateCode: string;
    statePilot?: "MH";
    pilotWarning?: string;
  };
  flags: StatusFlags;
  activeFailureIds: FailureId[];
  claimRefs: string[];
  unresolvedIssueIds: string[];
  mockBankReturnReason?: string;
  syntheticHoldReason?: string;
  evidence: SyntheticEvidenceSeed[];
}

export interface RecoveryOutput {
  failureId: FailureId;
  ruleId: string;
  priority: number;
  blockerLabel: string;
  actorId: ActorId;
  actorLabel: string;
  whatThisMeans: string;
  whyItMatters: string;
  nextAction: string;
  whatToCarry: string[];
  whatToAsk: string;
  whatHappensNext: string;
  whatKisanSahayakCannotDo: string;
  evidenceConfidence: EvidenceConfidence;
  claimRefs: string[];
  sourceLimitations: string[];
  unresolvedIssueIds: string[];
  deterministicRule: boolean;
  prototypeSynthetic: boolean;
}

export interface CaseTask {
  taskId: string;
  caseId: string;
  failureId: FailureId;
  actorId: ActorId;
  taskType: string;
  title: string;
  instruction: string;
  why: string;
  whatToCarry: string[];
  whatToAsk: string;
  expectedNext: string;
  evidenceBasis: EvidenceConfidence;
  claimRefs: string[];
  status: TaskStatus;
  taskRevision: number;
  userMarkedAt?: string;
  adapterAppliedAt?: string;
}

export interface WorkflowEvent {
  eventId: string;
  caseId?: string;
  eventType: RegisteredEvent;
  stateMachine:
    | "PMK_LIFECYCLE"
    | "KS_CASE"
    | "KS_SMS"
    | "SMS_DELIVERY"
    | "ADAPTER"
    | "SAFETY"
    | "AI"
    | "EVIDENCE"
    | "SYSTEM";
  fromState?: string;
  toState?: string;
  actorId: ActorId;
  summary: string;
  payload: Record<string, unknown>;
  redactionStatus: "NOT_NEEDED" | "REDACTED" | "BLOCKED";
  evidenceRefs: string[];
  confidence: EvidenceConfidence;
  ruleVersion?: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface EvidenceItem {
  evidenceId: string;
  caseId: string;
  dataLabel: "SYNTHETIC";
  evidenceType: string;
  title: string;
  fileName: string;
  contentHash: string;
  redactionStatus: "NOT_NEEDED" | "REDACTED" | "BLOCKED";
  extractionMode: "DETERMINISTIC" | "OPENAI_VALIDATED" | "BUNDLED_FIXTURE";
  extractedFields: Record<string, string>;
  summary: string;
  usefulForFailureIds: FailureId[];
  usefulness: "RELEVANT" | "POSSIBLY_RELEVANT" | "NOT_RELEVANT";
  watermark: string;
  createdAt: string;
}

export interface QueryPacket {
  packetId: string;
  caseId: string;
  packetLabel: typeof PACKET_WATERMARK;
  packetVersion: number;
  failureIds: FailureId[];
  caseAlias: string;
  citizenStatement: string;
  issueSummary: string;
  installmentPeriod: InstallmentPeriod;
  timeline: Array<{ at: string; event: RegisteredEvent; summary: string }>;
  completedTasks: Array<{ title: string; status: TaskStatus; warning: string }>;
  evidenceList: Array<{ evidenceId: string; title: string; summary: string }>;
  unresolvedBlockers: string[];
  requestedAction: string;
  sourceRefs: string[];
  requiresUserReview: true;
  filedStatus: "NOT_FILED_IN_PROTOTYPE";
  disclaimer: string;
  createdAt: string;
}

export interface SmsMessage {
  smsMessageId: string;
  smsSessionId: string;
  provider: SmsProviderId;
  providerMessageId: string;
  direction: "INBOUND" | "OUTBOUND";
  body: string;
  templateId?: string;
  parsedIntent?: string;
  languageCode: LanguageCode;
  deliveryState: SmsDeliveryState;
  safetyResult: "PASS" | "REDACTED" | "BLOCKED";
  createdAt: string;
}

export interface SmsSession {
  smsSessionId: string;
  phoneHash: string;
  caseId: string;
  caseAlias: string;
  currentSmsState: KsSmsState;
  languageCode: LanguageCode;
  optInStatus: "NOT_REQUESTED" | "PENDING" | "OPTED_IN" | "OPTED_OUT";
  expiresAt: string;
  unknownCommandCount: number;
  pendingTaskId?: string;
  processedProviderMessageIds: string[];
  messages: SmsMessage[];
}

export interface IntentResult {
  service: "PM_KISAN" | "UNKNOWN";
  intent:
    | "PAYMENT_NOT_RECEIVED"
    | "EKYC_HELP"
    | "BANK_MAPPING_HELP"
    | "LAND_SEEDING_HELP"
    | "GRIEVANCE_HELP"
    | "STATUS"
    | "HELP"
    | "UNKNOWN";
  language: LanguageCode;
  confidence: number;
  entities: Record<string, string>;
  needsIdentity: boolean;
  source: "DETERMINISTIC" | "OPENAI_STRUCTURED" | "FALLBACK_MENU";
}

export interface AiExplanation {
  schemaVersion: "ks.ai.status_explanation.v1";
  caseId: string;
  language: LanguageCode;
  headline: string;
  summary: string;
  blockerExplanations: Array<{
    failureId: FailureId;
    whatHappened: string;
    whoActs: string;
    nextAction: string;
  }>;
  uncertainty: string;
  boundary: string;
  claimRefs: string[];
  sourceLimitations: string[];
  unresolvedIssueIds: string[];
  source: "OPENAI_STRUCTURED" | "DETERMINISTIC_FALLBACK";
  modelLabel?: string;
  latencyMs?: number;
}

export interface KisanSahayakCase {
  caseId: string;
  caseAlias: string;
  dataLabel: "SYNTHETIC";
  fixtureId: string;
  currentCaseState: KsCaseState;
  currentPmkState: PmkLifecycleState;
  languageCode: LanguageCode;
  disclosureVersion: string;
  disclosureAcceptedAt: string;
  activeFailureIds: FailureId[];
  resolvedFailureIds: FailureId[];
  unresolvedIssueIds: string[];
  status: StatusFlags;
  diagnosis: RecoveryOutput[];
  tasks: CaseTask[];
  evidence: EvidenceItem[];
  messages: SmsMessage[];
  events: WorkflowEvent[];
  packet?: QueryPacket;
  aiExplanation?: AiExplanation;
  fixture: SyntheticFixture;
  createdAt: string;
  updatedAt: string;
}

export interface FailureDefinition {
  failureId: FailureId;
  name: string;
  defaultActorId: ActorId;
  confidence: EvidenceConfidence;
  deterministic: boolean;
}

export const FAILURE_CATALOG: Record<FailureId, FailureDefinition> = {
  "PMK-F001": {
    failureId: "PMK-F001",
    name: "eKYC missing or not completed",
    defaultActorId: "ACT_CSC_OR_ASSISTED_CHANNEL",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F002": {
    failureId: "PMK-F002",
    name: "Land seeding or land-record verification missing",
    defaultActorId: "ACT_STATE_UT_LOCAL_OFFICE",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F003": {
    failureId: "PMK-F003",
    name: "Aadhaar not mapped to bank / NPCI mapper missing",
    defaultActorId: "ACT_BANK_NPCI",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F004": {
    failureId: "PMK-F004",
    name: "Wrong or incomplete bank account / IFSC details",
    defaultActorId: "ACT_STATE_UT_LOCAL_OFFICE",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F005": {
    failureId: "PMK-F005",
    name: "Bank account cannot receive DBT credit",
    defaultActorId: "ACT_BANK_NPCI",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F006": {
    failureId: "PMK-F006",
    name: "Aadhaar validation or DBT enablement failure",
    defaultActorId: "ACT_BANK_NPCI",
    confidence: "SUPPORTED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F007": {
    failureId: "PMK-F007",
    name: "Suspected exclusion pending physical verification",
    defaultActorId: "ACT_STATE_UT_LOCAL_OFFICE",
    confidence: "SUPPORTED_OFFICIAL",
    deterministic: false,
  },
  "PMK-F008": {
    failureId: "PMK-F008",
    name: "Confirmed exclusion or ineligibility",
    defaultActorId: "ACT_STATE_UT_LOCAL_OFFICE",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: false,
  },
  "PMK-F009": {
    failureId: "PMK-F009",
    name: "FTO/payment generated but response pending",
    defaultActorId: "ACT_PFMS",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F010": {
    failureId: "PMK-F010",
    name: "Payment returned/rejected after processing",
    defaultActorId: "ACT_BANK_NPCI",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F011": {
    failureId: "PMK-F011",
    name: "Beneficiary validation pending or no bank response",
    defaultActorId: "ACT_PFMS",
    confidence: "SUPPORTED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F012": {
    failureId: "PMK-F012",
    name: "Payment success but credit not visible in expected account",
    defaultActorId: "ACT_BANK_NPCI",
    confidence: "SUPPORTED_OFFICIAL",
    deterministic: false,
  },
  "PMK-F013": {
    failureId: "PMK-F013",
    name: "State upload, approval, or inclusion delay",
    defaultActorId: "ACT_STATE_UT_LOCAL_OFFICE",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F014": {
    failureId: "PMK-F014",
    name: "Structural payment file or authorization error",
    defaultActorId: "ACT_DACFW_PMK_PROGRAM",
    confidence: "SUPPORTED_OFFICIAL",
    deterministic: true,
  },
  "PMK-F015": {
    failureId: "PMK-F015",
    name: "Query or grievance needed after unresolved delay",
    defaultActorId: "ACT_GRIEVANCE_CHANNEL",
    confidence: "VERIFIED_OFFICIAL",
    deterministic: true,
  },
};

export const ACTOR_LABELS: Record<ActorId, string> = {
  ACT_FARMER_OR_HELPER: "Citizen / family helper",
  ACT_CSC_OR_ASSISTED_CHANNEL: "CSC / assisted channel",
  ACT_STATE_UT_LOCAL_OFFICE: "State / local agriculture or revenue office",
  ACT_MH_REVENUE_AGRI_PILOT: "Maharashtra revenue / agriculture pilot",
  ACT_PMK_PORTAL_APP: "PM-KISAN portal or app (future authorized)",
  ACT_DACFW_PMK_PROGRAM: "Government workflow",
  ACT_PFMS: "PFMS payment workflow",
  ACT_BANK_NPCI: "Bank / NPCI mapper team",
  ACT_UIDAI_EKYC: "Authorized eKYC channel",
  ACT_GRIEVANCE_CHANNEL: "Official query / grievance channel",
  ACT_SMS_PROVIDER: "SMS provider",
  SYSTEM: "Kisan Sahayak system",
};

export function isFailureId(value: string): value is FailureId {
  return (FAILURE_IDS as readonly string[]).includes(value);
}

export function isRegisteredEvent(value: string): value is RegisteredEvent {
  return (REGISTERED_EVENTS as readonly string[]).includes(value);
}

export function humanizeState(value: string): string {
  return value
    .replace(/^PMK_LIFECYCLE_/, "")
    .replace(/^KS_CASE_/, "")
    .replace(/^KS_SMS_/, "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^\w/, (character) => character.toUpperCase());
}

export * from "./citizen";
