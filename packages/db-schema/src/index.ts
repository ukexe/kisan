import type {
  KisanSahayakCase,
  SmsSession,
  SyntheticCitizenAccount,
  SyntheticServiceRequest,
} from "@ks/domain";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const createdAt = timestamp("created_at", { withTimezone: true, mode: "string" })
  .notNull()
  .defaultNow();
const updatedAt = timestamp("updated_at", { withTimezone: true, mode: "string" })
  .notNull()
  .defaultNow();

export const syntheticPersonas = pgTable(
  "synthetic_personas",
  {
    personaId: text("persona_id").primaryKey(),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    displayRole: text("display_role").notNull(),
    languageCode: text("language_code").notNull(),
    accessConstraint: text("access_constraint"),
    syntheticLocationScope: text("synthetic_location_scope"),
    scenarioGoal: text("scenario_goal").notNull(),
    createdAt,
  },
  (table) => [
    check("synthetic_personas_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
    index("synthetic_personas_language_idx").on(table.languageCode),
  ],
);

export const syntheticPmkRecords = pgTable(
  "synthetic_pmk_records",
  {
    pmkRecordId: text("pmk_record_id").primaryKey(),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    fixtureId: text("fixture_id").notNull(),
    fixtureVersion: text("fixture_version").notNull(),
    currentPmkState: text("current_pmk_state").notNull(),
    stateCode: text("state_code"),
    statePilot: text("state_pilot"),
    pilotWarning: text("pilot_warning"),
    registrationStatus: text("registration_status").notNull(),
    stateVerificationStatus: text("state_verification_status").notNull(),
    landSeedingStatus: text("land_seeding_status").notNull(),
    eKycStatus: text("e_kyc_status").notNull(),
    aadhaarBankStatus: text("aadhaar_bank_status").notNull(),
    physicalVerificationStatus: text("physical_verification_status").notNull(),
    paymentStatus: text("payment_status").notNull(),
    bankAccountStatus: text("bank_account_status"),
    aadhaarStatus: text("aadhaar_status"),
    exclusionStatus: text("exclusion_status"),
    userVisibleCredit: text("user_visible_credit"),
    syntheticPersonaId: text("synthetic_persona_id")
      .notNull()
      .references(() => syntheticPersonas.personaId),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("synthetic_pmk_fixture_version_idx").on(table.fixtureId, table.fixtureVersion),
    index("synthetic_pmk_state_idx").on(table.currentPmkState),
    check("synthetic_pmk_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
    check(
      "synthetic_pmk_pilot_warning_check",
      sql`${table.statePilot} IS DISTINCT FROM 'MH' OR ${table.pilotWarning} = 'Maharashtra pilot only - do not generalize nationally.'`,
    ),
  ],
);

export const syntheticCitizenAccounts = pgTable(
  "synthetic_citizen_accounts",
  {
    accountId: text("account_id").primaryKey(),
    reviewerRunId: text("reviewer_run_id").notNull(),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    schemaVersion: text("schema_version").notNull(),
    projectionVersion: integer("projection_version").notNull().default(1),
    accountProjection: jsonb("account_projection").$type<SyntheticCitizenAccount>().notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("synthetic_citizen_accounts_run_unique").on(table.reviewerRunId),
    index("synthetic_citizen_accounts_run_version_idx").on(
      table.reviewerRunId,
      table.schemaVersion,
    ),
    check("synthetic_citizen_accounts_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
    check(
      "synthetic_citizen_accounts_id_check",
      sql`${table.accountId} LIKE 'SYNTH-CITIZEN-ACCOUNT-RUN-%'`,
    ),
    check(
      "synthetic_citizen_accounts_run_check",
      sql`${table.reviewerRunId} ~ '^[A-Z0-9]{12,16}$'`,
    ),
  ],
);

export const syntheticServiceRequests = pgTable(
  "synthetic_service_requests",
  {
    serviceRequestId: text("service_request_id").primaryKey(),
    accountId: text("account_id")
      .notNull()
      .references(() => syntheticCitizenAccounts.accountId),
    reviewerRunId: text("reviewer_run_id").notNull(),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    schemaVersion: text("schema_version").notNull(),
    projectionVersion: integer("projection_version").notNull().default(1),
    requestType: text("request_type").notNull(),
    serviceId: text("service_id").notNull(),
    status: text("status").notNull(),
    filingStatus: text("filing_status").notNull().default("NOT_FILED_IN_PROTOTYPE"),
    submissionChannel: text("submission_channel").notNull().default("SUBMITTED_TO_DEMO"),
    idempotencyKey: text("idempotency_key").notNull(),
    requestProjection: jsonb("request_projection").$type<SyntheticServiceRequest>().notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("synthetic_service_requests_run_idempotency_unique").on(
      table.reviewerRunId,
      table.idempotencyKey,
    ),
    index("synthetic_service_requests_run_version_idx").on(
      table.reviewerRunId,
      table.schemaVersion,
    ),
    index("synthetic_service_requests_run_status_idx").on(table.reviewerRunId, table.status),
    index("synthetic_service_requests_account_idx").on(table.accountId),
    check("synthetic_service_requests_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
    check(
      "synthetic_service_requests_id_check",
      sql`${table.serviceRequestId} LIKE 'SYNTH-SERVICE-REQUEST-RUN-%'`,
    ),
    check(
      "synthetic_service_requests_filing_check",
      sql`${table.filingStatus} = 'NOT_FILED_IN_PROTOTYPE'`,
    ),
    check(
      "synthetic_service_requests_submission_check",
      sql`${table.submissionChannel} = 'SUBMITTED_TO_DEMO'`,
    ),
    check(
      "synthetic_service_requests_run_check",
      sql`${table.reviewerRunId} ~ '^[A-Z0-9]{12,16}$'`,
    ),
  ],
);

export const ruleVersions = pgTable(
  "rule_versions",
  {
    ruleVersion: text("rule_version").primaryKey(),
    sourceFreeze: text("source_freeze").notNull(),
    basedOnFiles: text("based_on_files").array().notNull(),
    createdAt,
    isActive: boolean("is_active").notNull().default(false),
  },
  (table) => [
    uniqueIndex("rule_versions_one_active").on(table.isActive).where(sql`${table.isActive} = true`),
  ],
);

export const kisanSahayakCases = pgTable(
  "kisan_sahayak_cases",
  {
    caseId: text("case_id").primaryKey(),
    caseAlias: text("case_alias").notNull().unique(),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    fixtureId: text("fixture_id").notNull(),
    currentCaseState: text("current_case_state").notNull(),
    linkedPmkRecordId: text("linked_pmk_record_id")
      .notNull()
      .references(() => syntheticPmkRecords.pmkRecordId),
    languageCode: text("language_code").notNull(),
    disclosureVersion: text("disclosure_version").notNull(),
    disclosureAcceptedAt: timestamp("disclosure_accepted_at", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    activeFailureIds: text("active_failure_ids").array().notNull(),
    resolvedFailureIds: text("resolved_failure_ids").array().notNull().default(sql`'{}'::text[]`),
    unresolvedIssueIds: text("unresolved_issue_ids").array().notNull(),
    currentRuleVersion: text("current_rule_version")
      .notNull()
      .references(() => ruleVersions.ruleVersion),
    caseProjection: jsonb("case_projection").$type<KisanSahayakCase>().notNull(),
    createdAt,
    updatedAt,
    closedAt: timestamp("closed_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    index("ks_cases_state_updated_idx").on(table.currentCaseState, table.updatedAt),
    index("ks_cases_active_failures_idx").using("gin", table.activeFailureIds),
    check("ks_cases_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
  ],
);

export const pmkInstallments = pgTable(
  "pmk_installments",
  {
    installmentId: text("installment_id").primaryKey(),
    pmkRecordId: text("pmk_record_id")
      .notNull()
      .references(() => syntheticPmkRecords.pmkRecordId),
    installmentPeriod: text("installment_period").notNull(),
    benefitYear: integer("benefit_year").notNull(),
    amountInr: integer("amount_inr").notNull().default(2000),
    paymentStatus: text("payment_status").notNull(),
    ftoStatus: text("fto_status").notNull(),
    sanctionStatus: text("sanction_status").notNull(),
    mockBankReturnReason: text("mock_bank_return_reason"),
    creditedAt: timestamp("credited_at", { withTimezone: true, mode: "string" }),
    createdAt,
  },
  (table) => [
    uniqueIndex("pmk_installment_period_unique").on(
      table.pmkRecordId,
      table.benefitYear,
      table.installmentPeriod,
    ),
    check("pmk_installments_amount_check", sql`${table.amountInr} = 2000`),
  ],
);

export const pmkStatusSnapshots = pgTable(
  "pmk_status_snapshots",
  {
    snapshotId: text("snapshot_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    pmkRecordId: text("pmk_record_id")
      .notNull()
      .references(() => syntheticPmkRecords.pmkRecordId),
    snapshotLabel: text("snapshot_label").notNull().default("SYNTHETIC"),
    statusHash: text("status_hash").notNull(),
    normalizedPayload: jsonb("normalized_payload").$type<Record<string, unknown>>().notNull(),
    redactionStatus: text("redaction_status").notNull(),
    sourceAdapterId: text("source_adapter_id").notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("pmk_snapshot_case_hash_unique").on(table.caseId, table.statusHash),
    index("pmk_snapshot_record_time_idx").on(table.pmkRecordId, table.capturedAt),
    check("pmk_snapshot_label_check", sql`${table.snapshotLabel} = 'SYNTHETIC'`),
  ],
);

export const failureCatalog = pgTable("failure_catalog", {
  failureId: text("failure_id").primaryKey(),
  failureName: text("failure_name").notNull(),
  defaultActorId: text("default_actor_id").notNull(),
  evidenceConfidence: text("evidence_confidence").notNull(),
  canonicalSourceFile: text("canonical_source_file").notNull(),
  claimRefs: text("claim_refs").array().notNull(),
  allowedForDeterministicRule: boolean("allowed_for_deterministic_rule").notNull(),
});

export const caseFailures = pgTable(
  "case_failures",
  {
    caseFailureId: text("case_failure_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    failureId: text("failure_id")
      .notNull()
      .references(() => failureCatalog.failureId),
    status: text("status").notNull(),
    confidence: text("confidence").notNull(),
    sourceSnapshotId: text("source_snapshot_id").references(() => pmkStatusSnapshots.snapshotId),
    ruleId: text("rule_id").notNull(),
    createdAt,
    resolvedAt: timestamp("resolved_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    uniqueIndex("case_failures_active_unique")
      .on(table.caseId, table.failureId)
      .where(sql`${table.status} = 'ACTIVE'`),
    index("case_failures_status_idx").on(table.failureId, table.status),
  ],
);

export const caseTasks = pgTable(
  "case_tasks",
  {
    taskId: text("task_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    failureId: text("failure_id")
      .notNull()
      .references(() => failureCatalog.failureId),
    actorId: text("actor_id").notNull(),
    taskType: text("task_type").notNull(),
    title: text("title").notNull(),
    instruction: text("instruction").notNull(),
    why: text("why").notNull(),
    whatToCarry: text("what_to_carry").array().notNull(),
    whatToAsk: text("what_to_ask").notNull(),
    expectedNext: text("expected_next").notNull(),
    evidenceBasis: text("evidence_basis").notNull(),
    claimRefs: text("claim_refs").array().notNull(),
    notAllowedCopy: text("not_allowed_copy").notNull(),
    ruleVersion: text("rule_version")
      .notNull()
      .references(() => ruleVersions.ruleVersion),
    status: text("status").notNull(),
    taskRevision: integer("task_revision").notNull().default(1),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    userMarkedAt: timestamp("user_marked_at", { withTimezone: true, mode: "string" }),
    adapterAppliedAt: timestamp("adapter_applied_at", { withTimezone: true, mode: "string" }),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("case_tasks_semantic_unique")
      .on(table.caseId, table.failureId, table.actorId, table.taskType, table.ruleVersion)
      .where(
        sql`${table.status} IN ('OPEN', 'IN_PROGRESS', 'MARKED_DONE_BY_USER', 'WAITING_OFFICIAL_PROCESSING')`,
      ),
    index("case_tasks_case_status_idx").on(table.caseId, table.status),
    index("case_tasks_actor_status_idx").on(table.actorId, table.status),
  ],
);

export const workflowEvents = pgTable(
  "workflow_events",
  {
    eventId: text("event_id").primaryKey(),
    caseId: text("case_id").references(() => kisanSahayakCases.caseId),
    eventType: text("event_type").notNull(),
    stateMachine: text("state_machine").notNull(),
    fromState: text("from_state"),
    toState: text("to_state"),
    actorId: text("actor_id").notNull(),
    summary: text("summary").notNull(),
    payloadHash: text("payload_hash").notNull(),
    payloadRedacted: jsonb("payload_redacted").$type<Record<string, unknown>>(),
    redactionStatus: text("redaction_status").notNull(),
    evidenceRefs: text("evidence_refs").array().notNull(),
    confidence: text("confidence").notNull(),
    ruleVersion: text("rule_version").references(() => ruleVersions.ruleVersion),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    createdAt,
  },
  (table) => [
    index("workflow_events_case_time_idx").on(table.caseId, table.createdAt),
    index("workflow_events_type_time_idx").on(table.eventType, table.createdAt),
    index("workflow_events_machine_time_idx").on(table.stateMachine, table.createdAt),
    index("workflow_events_evidence_idx").using("gin", table.evidenceRefs),
  ],
);

export const taskStatusHistory = pgTable(
  "task_status_history",
  {
    taskHistoryId: text("task_history_id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => caseTasks.taskId),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    eventId: text("event_id")
      .notNull()
      .references(() => workflowEvents.eventId),
    changedByActorId: text("changed_by_actor_id").notNull(),
    createdAt,
  },
  (table) => [index("task_history_task_time_idx").on(table.taskId, table.createdAt)],
);

export const mockAdapterCalls = pgTable(
  "mock_adapter_calls",
  {
    adapterCallId: text("adapter_call_id").primaryKey(),
    caseId: text("case_id").references(() => kisanSahayakCases.caseId),
    adapterId: text("adapter_id").notNull(),
    adapterLabel: text("adapter_label").notNull(),
    operation: text("operation").notNull(),
    requestHash: text("request_hash").notNull(),
    responseHash: text("response_hash"),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    resultStatus: text("result_status").notNull(),
    errorCode: text("error_code"),
    createdAt,
  },
  (table) => [
    index("adapter_calls_adapter_time_idx").on(table.adapterId, table.createdAt),
    index("adapter_calls_result_time_idx").on(table.resultStatus, table.createdAt),
    check(
      "adapter_calls_label_check",
      sql`${table.adapterLabel} IN ('MOCKED', 'FUTURE_AUTHORIZED_PLACEHOLDER')`,
    ),
  ],
);

export const evidenceItems = pgTable(
  "evidence_items",
  {
    evidenceId: text("evidence_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    dataLabel: text("data_label").notNull().default("SYNTHETIC"),
    evidenceType: text("evidence_type").notNull(),
    title: text("title").notNull(),
    fileName: text("file_name").notNull(),
    storageUri: text("storage_uri"),
    contentHash: text("content_hash").notNull(),
    redactionStatus: text("redaction_status").notNull(),
    extractionMode: text("extraction_mode").notNull(),
    aiReadabilityScore: numeric("ai_readability_score"),
    extractedFields: jsonb("extracted_fields").$type<Record<string, string>>().notNull(),
    summaryRedacted: text("summary_redacted").notNull(),
    usefulForFailureIds: text("useful_for_failure_ids").array().notNull(),
    usefulness: text("usefulness").notNull(),
    watermark: text("watermark").notNull(),
    createdAt,
  },
  (table) => [
    uniqueIndex("evidence_case_hash_unique").on(table.caseId, table.contentHash),
    index("evidence_case_type_idx").on(table.caseId, table.evidenceType),
    check("evidence_data_label_check", sql`${table.dataLabel} = 'SYNTHETIC'`),
    check("evidence_not_blocked_check", sql`${table.redactionStatus} <> 'BLOCKED'`),
  ],
);

export const queryPackets = pgTable(
  "query_packets",
  {
    packetId: text("packet_id").notNull(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    packetLabel: text("packet_label").notNull(),
    packetVersion: integer("packet_version").notNull().default(1),
    failureIds: text("failure_ids").array().notNull(),
    evidenceHash: text("evidence_hash").notNull(),
    packetTemplateVersion: text("packet_template_version").notNull().default("v1"),
    ruleVersion: text("rule_version")
      .notNull()
      .references(() => ruleVersions.ruleVersion),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    packetPayload: jsonb("packet_payload").$type<Record<string, unknown>>().notNull(),
    requiresUserReview: boolean("requires_user_review").notNull().default(true),
    filedStatus: text("filed_status").notNull().default("NOT_FILED_IN_PROTOTYPE"),
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.packetId, table.packetVersion] }),
    uniqueIndex("query_packet_case_version_unique").on(table.caseId, table.packetVersion),
    uniqueIndex("query_packet_evidence_version_unique").on(
      table.caseId,
      table.evidenceHash,
      table.packetTemplateVersion,
      table.ruleVersion,
    ),
    check("query_packet_never_filed_check", sql`${table.filedStatus} = 'NOT_FILED_IN_PROTOTYPE'`),
    check("query_packet_label_check", sql`${table.packetLabel} LIKE '%SYNTHETIC%NOT FILED%'`),
  ],
);

export const aiExplanations = pgTable(
  "ai_explanations",
  {
    aiExplanationId: text("ai_explanation_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    promptType: text("prompt_type").notNull(),
    inputHash: text("input_hash").notNull(),
    outputRedacted: jsonb("output_redacted").$type<Record<string, unknown>>().notNull(),
    modelLabel: text("model_label"),
    citedClaimRefs: text("cited_claim_refs").array().notNull(),
    confidence: text("confidence").notNull(),
    reviewRequired: boolean("review_required").notNull(),
    latencyMs: integer("latency_ms"),
    createdAt,
  },
  (table) => [
    index("ai_explanations_case_time_idx").on(table.caseId, table.createdAt),
    index("ai_explanations_claims_idx").using("gin", table.citedClaimRefs),
  ],
);

export const smsContacts = pgTable(
  "sms_contacts",
  {
    phoneHash: text("phone_hash").primaryKey(),
    contactLabel: text("contact_label").notNull().default("SYNTHETIC_SMS_CONTACT"),
    languageCode: text("language_code").notNull(),
    optInStatus: text("opt_in_status").notNull(),
    optInSource: text("opt_in_source"),
    optInAt: timestamp("opt_in_at", { withTimezone: true, mode: "string" }),
    optOutAt: timestamp("opt_out_at", { withTimezone: true, mode: "string" }),
    suppressionReason: text("suppression_reason"),
    createdAt,
  },
  (table) => [
    index("sms_contacts_opt_in_idx").on(table.optInStatus),
    check("sms_contact_label_check", sql`${table.contactLabel} = 'SYNTHETIC_SMS_CONTACT'`),
  ],
);

export const smsSessions = pgTable(
  "sms_sessions",
  {
    smsSessionId: text("sms_session_id").primaryKey(),
    phoneHash: text("phone_hash")
      .notNull()
      .references(() => smsContacts.phoneHash),
    caseId: text("case_id").references(() => kisanSahayakCases.caseId),
    caseAlias: text("case_alias"),
    currentSmsState: text("current_sms_state").notNull(),
    languageCode: text("language_code").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "string" }).notNull(),
    lastInboundAt: timestamp("last_inbound_at", { withTimezone: true, mode: "string" }),
    lastOutboundAt: timestamp("last_outbound_at", { withTimezone: true, mode: "string" }),
    unknownCommandCount: integer("unknown_command_count").notNull().default(0),
    rateLimitBucket: text("rate_limit_bucket").notNull(),
    pendingTaskId: text("pending_task_id"),
    processedProviderMessageIds: text("processed_provider_message_ids")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    sessionProjection: jsonb("session_projection").$type<SmsSession>().notNull(),
  },
  (table) => [
    index("sms_sessions_contact_state_idx").on(table.phoneHash, table.currentSmsState),
    index("sms_sessions_expiry_idx").on(table.expiresAt),
  ],
);

export const smsMessages = pgTable(
  "sms_messages",
  {
    smsMessageId: text("sms_message_id").primaryKey(),
    smsSessionId: text("sms_session_id")
      .notNull()
      .references(() => smsSessions.smsSessionId),
    provider: text("provider").notNull(),
    providerMessageId: text("provider_message_id").notNull(),
    direction: text("direction").notNull(),
    templateId: text("template_id"),
    renderedBodyHash: text("rendered_body_hash").notNull(),
    segmentCount: integer("segment_count").notNull(),
    deliveryState: text("delivery_state").notNull(),
    parsedIntent: text("parsed_intent"),
    safetyResult: text("safety_result").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("sms_message_provider_unique").on(
      table.provider,
      table.providerMessageId,
      table.direction,
    ),
    index("sms_messages_session_time_idx").on(table.smsSessionId, table.createdAt),
    index("sms_messages_delivery_time_idx").on(table.deliveryState, table.updatedAt),
    check(
      "sms_outbound_template_check",
      sql`${table.direction} <> 'OUTBOUND' OR ${table.templateId} IS NOT NULL`,
    ),
  ],
);

export const smsWebhookEvents = pgTable(
  "sms_webhook_events",
  {
    smsWebhookEventId: text("sms_webhook_event_id").primaryKey(),
    provider: text("provider").notNull(),
    providerEventId: text("provider_event_id").notNull(),
    providerMessageId: text("provider_message_id"),
    eventType: text("event_type").notNull(),
    rawPayloadHash: text("raw_payload_hash").notNull(),
    idempotencyStatus: text("idempotency_status").notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true, mode: "string" })
      .notNull()
      .defaultNow(),
    processedAt: timestamp("processed_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    uniqueIndex("sms_webhook_provider_event_unique").on(table.provider, table.providerEventId),
    index("sms_webhook_message_time_idx").on(table.providerMessageId, table.receivedAt),
  ],
);

export const sourceClaimRefs = pgTable(
  "source_claim_refs",
  {
    claimRef: text("claim_ref").primaryKey(),
    claimClass: text("claim_class").notNull(),
    confidence: text("confidence").notNull(),
    sourceFile: text("source_file").notNull(),
    implementationConsequence: text("implementation_consequence").notNull(),
  },
  (table) => [index("source_claim_confidence_idx").on(table.confidence, table.claimClass)],
);

export const ruleEvaluations = pgTable(
  "rule_evaluations",
  {
    ruleEvaluationId: text("rule_evaluation_id").primaryKey(),
    caseId: text("case_id")
      .notNull()
      .references(() => kisanSahayakCases.caseId),
    ruleVersion: text("rule_version")
      .notNull()
      .references(() => ruleVersions.ruleVersion),
    ruleId: text("rule_id").notNull(),
    statusHash: text("status_hash").notNull(),
    emittedFailureIds: text("emitted_failure_ids").array().notNull(),
    emittedEventTypes: text("emitted_event_types").array().notNull(),
    confidence: text("confidence").notNull(),
    claimRefs: text("claim_refs").array().notNull(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    createdAt,
  },
  (table) => [
    index("rule_evaluations_case_version_idx").on(table.caseId, table.ruleVersion),
    index("rule_evaluations_failures_idx").using("gin", table.emittedFailureIds),
  ],
);

export const apiIdempotencyKeys = pgTable(
  "api_idempotency_keys",
  {
    idempotencyKey: text("idempotency_key").primaryKey(),
    operation: text("operation").notNull(),
    caseId: text("case_id").references(() => kisanSahayakCases.caseId),
    requestHash: text("request_hash").notNull(),
    responseHash: text("response_hash"),
    responsePayload: jsonb("response_payload").$type<Record<string, unknown>>(),
    status: text("status").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "string" }).notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("api_idempotency_case_operation_idx").on(table.caseId, table.operation),
    index("api_idempotency_expiry_idx").on(table.expiresAt),
  ],
);

export const allTables = {
  syntheticPersonas,
  syntheticPmkRecords,
  syntheticCitizenAccounts,
  syntheticServiceRequests,
  ruleVersions,
  kisanSahayakCases,
  pmkInstallments,
  pmkStatusSnapshots,
  failureCatalog,
  caseFailures,
  caseTasks,
  workflowEvents,
  taskStatusHistory,
  mockAdapterCalls,
  evidenceItems,
  queryPackets,
  aiExplanations,
  smsContacts,
  smsSessions,
  smsMessages,
  smsWebhookEvents,
  sourceClaimRefs,
  ruleEvaluations,
  apiIdempotencyKeys,
};
