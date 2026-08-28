import type { AdapterRequestContext, MockPMKisanAdapter, SmsProvider } from "@ks/adapter-ports";
import {
  explainStatus,
  interpretSyntheticEvidence,
  type OpenAiConfiguration,
  resolveServiceIntent,
} from "@ks/ai-orchestration";
import {
  DISCLAIMER,
  DISCLOSURE_VERSION,
  type EvidenceItem,
  type FailureId,
  FIXTURE_VERSION,
  type IntentResult,
  type KisanSahayakCase,
  type LanguageCode,
  PACKET_WATERMARK,
  type RegisteredEvent,
  RULE_VERSION,
  SENSITIVE_DATA_WARNING,
  type SmsMessage,
  type SmsProviderId,
  type SmsSession,
  type StatusFlags,
  SYNTHETIC_WATERMARK,
  type SyntheticFixture,
  type WorkflowEvent,
} from "@ks/domain";
import { createMockPMKisanAdapter, MockAdapterError } from "@ks/mock-adapters";
import { createWorkflowEvent, MetricsRegistry, sha256 } from "@ks/observability";
import { buildQueryPacket } from "@ks/packet-builder";
import {
  buildDependencyGraph,
  createTasks,
  diagnoseFixture,
  diagnosisSummary,
  evaluateDependencies,
} from "@ks/rules-engine";
import { assertSyntheticDocument, SafetyError } from "@ks/safety";
import {
  applyMonotonicDeliveryState,
  MockSmsProvider,
  type ParsedSmsCommand,
  parseSmsCommand,
  renderSmsTemplate,
  resolveSmsCommand,
  type SmsCommand,
  type SmsTemplateId,
} from "@ks/sms";
import { getFixture, listFixtureSummaries, SYNTHETIC_FIXTURES } from "@ks/synthetic-fixtures";
import type { KisanSahayakRepository } from "./repository";

export interface ServiceConfiguration {
  openAi?: OpenAiConfiguration;
  smsProvider?: SmsProvider;
  smsRecipientForPhoneHash?: (phoneHash: string) => Promise<string | undefined>;
  mockAdapters?: MockPMKisanAdapter;
  now?: () => Date;
}

export interface InboundSmsInput {
  provider: SmsProviderId;
  providerMessageId: string;
  phoneHash: string;
  body: string;
  receivedAt?: string;
  fixtureId?: string;
  languageCode?: LanguageCode;
  replyTo?: string;
  preconsented?: boolean;
}

export interface InboundSmsResult {
  duplicate: boolean;
  parsedIntent: string;
  caseState: KisanSahayakCase;
  session: SmsSession;
  inbound: SmsMessage;
  outbound: SmsMessage;
  aiIntentSource: string;
  intentConfidence: number;
  languageCode: LanguageCode;
}

export class ServiceError extends Error {
  readonly code:
    | "KS_ERR_AUTH_REQUIRED"
    | "KS_ERR_FIXTURE_NOT_FOUND"
    | "KS_ERR_CASE_NOT_FOUND"
    | "KS_ERR_TASK_NOT_FOUND"
    | "KS_ERR_INVALID_REQUEST"
    | "KS_ERR_INVALID_STATE"
    | "KS_ERR_INVALID_TRANSITION"
    | "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY"
    | "KS_ERR_REAL_IDENTIFIER_BLOCKED"
    | "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
    | "KS_ERR_PACKET_NOT_SAFE"
    | "KS_ERR_SMS_STOPPED"
    | "KS_ERR_RATE_LIMITED"
    | "KS_ERR_REQUEST_TOO_LARGE"
    | "KS_ERR_INTERNAL_SYNTHETIC_FAILURE";
  readonly details: Record<string, unknown>;

  constructor(code: ServiceError["code"], message: string, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "ServiceError";
    this.code = code;
    this.details = details;
  }
}

export class KisanSahayakService {
  readonly metrics = new MetricsRegistry();
  private readonly adapters: MockPMKisanAdapter;
  private readonly smsProvider: SmsProvider;
  private readonly smsRecipientForPhoneHash: (phoneHash: string) => Promise<string | undefined>;
  private readonly now: () => Date;
  private readonly openAi: OpenAiConfiguration;

  constructor(
    private readonly repository: KisanSahayakRepository,
    configuration: ServiceConfiguration = {},
  ) {
    this.adapters = configuration.mockAdapters ?? createMockPMKisanAdapter();
    this.smsProvider = configuration.smsProvider ?? new MockSmsProvider();
    this.smsRecipientForPhoneHash =
      configuration.smsRecipientForPhoneHash ?? (async () => undefined);
    this.now = configuration.now ?? (() => new Date());
    this.openAi = configuration.openAi ?? {};
  }

  async initialize(): Promise<void> {
    const existing = await this.repository.listCases();
    if (existing.length === 0) {
      await this.seedDemo();
    }
  }

  async seedDemo(): Promise<KisanSahayakCase[]> {
    await this.repository.seedFixtures(SYNTHETIC_FIXTURES);
    return Promise.all(
      SYNTHETIC_FIXTURES.map(async (fixture) => {
        const caseState = await this.createBaseCase(fixture);
        await this.repository.saveCase(caseState);
        return caseState;
      }),
    );
  }

  async resetDemo(): Promise<KisanSahayakCase[]> {
    await this.repository.reset();
    this.metrics.reset();
    return this.seedDemo();
  }

  getFixtures() {
    return listFixtureSummaries();
  }

  async listCases(): Promise<KisanSahayakCase[]> {
    await this.initialize();
    return this.repository.listCases();
  }

  async getCase(caseIdOrAlias: string): Promise<KisanSahayakCase> {
    await this.initialize();
    const caseState =
      (await this.repository.getCase(caseIdOrAlias)) ??
      (await this.repository.getCaseByAlias(caseIdOrAlias));
    if (!caseState) {
      throw new ServiceError(
        "KS_ERR_CASE_NOT_FOUND",
        `Synthetic case ${caseIdOrAlias} was not found.`,
      );
    }
    return caseState;
  }

  async createCase(
    fixtureId: string,
    languageCode: LanguageCode = "en",
    demoRunId?: string,
  ): Promise<KisanSahayakCase> {
    const fixture = getFixture(fixtureId);
    if (!fixture) {
      throw new ServiceError(
        "KS_ERR_FIXTURE_NOT_FOUND",
        `Synthetic fixture ${fixtureId} was not found.`,
      );
    }
    const runId = demoRunId?.toUpperCase();
    if (runId && !/^[A-Z0-9]{12,16}$/.test(runId)) {
      throw new ServiceError("KS_ERR_INVALID_STATE", "Invalid synthetic demo run ID.");
    }
    const caseFixture: SyntheticFixture = runId
      ? {
          ...fixture,
          pmkRecordId: `${fixture.pmkRecordId}-RUN-${runId}`,
          caseId: `${fixture.caseId}-RUN-${runId}`,
          caseAlias: `${fixture.caseAlias}-${runId}`,
          evidence: fixture.evidence.map((item) => ({
            ...item,
            evidenceId: `${item.evidenceId}-RUN-${runId}`,
          })),
          persona: { ...fixture.persona, languageCode },
        }
      : {
          ...fixture,
          persona: { ...fixture.persona, languageCode },
        };
    const existing = await this.repository.getCase(caseFixture.caseId);
    if (existing) {
      return existing;
    }
    if (runId && (await this.repository.listCases()).length >= 500) {
      throw new ServiceError(
        "KS_ERR_RATE_LIMITED",
        "The public synthetic demo has reached its active-run capacity.",
      );
    }
    const caseState = await this.createBaseCase(caseFixture);
    await this.repository.saveCase(caseState);
    return caseState;
  }

  async prepareCase(caseId: string, languageCode?: LanguageCode): Promise<KisanSahayakCase> {
    const caseState = await this.getCase(caseId);
    if (caseState.events.some((event) => event.eventType === "DIAGNOSIS_REQUESTED")) {
      return caseState;
    }

    const fixture = getFixture(caseState.fixtureId);
    if (!fixture) {
      throw new ServiceError(
        "KS_ERR_FIXTURE_NOT_FOUND",
        `Fixture ${caseState.fixtureId} was not found.`,
      );
    }
    caseState.languageCode = languageCode ?? caseState.languageCode;

    await this.transitionCase(
      caseState,
      "SYNTHETIC_STATUS_IMPORTED",
      "KS_CASE_SYNTHETIC_STATUS_IMPORTED",
      "Synthetic PM-KISAN-like status imported through mockPmkisanStatus.",
      `${caseId}:status:${FIXTURE_VERSION}`,
    );
    await this.transitionCase(
      caseState,
      "DIAGNOSIS_REQUESTED",
      "KS_CASE_DIAGNOSING",
      "Deterministic dependency evaluation started.",
      `${caseId}:diagnosis-request:${RULE_VERSION}`,
    );

    const outputs = diagnoseFixture(fixture);
    caseState.diagnosis = outputs;
    caseState.activeFailureIds = outputs.map((output) => output.failureId);
    caseState.status = structuredClone(fixture.flags);

    await this.transitionCase(
      caseState,
      outputs.length > 0 ? "BLOCKER_CLASSIFIED" : "PREREQUISITES_VERIFIED",
      outputs.length > 0 ? "KS_CASE_BLOCKER_CLASSIFIED" : "KS_CASE_WAITING_OFFICIAL_PROCESSING",
      diagnosisSummary(outputs),
      `${caseId}:blockers:${RULE_VERSION}`,
      {
        failureIds: caseState.activeFailureIds,
        deterministic: true,
      },
      outputs.flatMap((output) => output.claimRefs),
    );

    caseState.tasks = createTasks(caseState.caseId, outputs);
    if (outputs.length > 0) {
      await this.transitionCase(
        caseState,
        "TASKS_GENERATED",
        "KS_CASE_TASKS_CREATED",
        `${caseState.tasks.length} actor-routed recovery task(s) created.`,
        `${caseId}:tasks:${RULE_VERSION}`,
        { taskIds: caseState.tasks.map((task) => task.taskId) },
        outputs.flatMap((output) => output.claimRefs),
      );
      const waitingOnly = caseState.tasks.every(
        (task) => task.status === "WAITING_OFFICIAL_PROCESSING",
      );
      await this.transitionCase(
        caseState,
        waitingOnly ? "WAIT_RECOMMENDED" : "OFFICIAL_ACTION_REQUIRED",
        waitingOnly
          ? "KS_CASE_WAITING_OFFICIAL_PROCESSING"
          : "KS_CASE_WAITING_USER_OFFICIAL_ACTION",
        waitingOnly
          ? "The synthetic payment is in a wait-and-recheck stage."
          : "The next step is outside the prototype and assigned to a named actor.",
        `${caseId}:waiting:${RULE_VERSION}`,
      );
    }

    const ai = await explainStatus(caseState, outputs, caseState.languageCode, this.openAi);
    caseState.aiExplanation = ai.result;
    const aiEvent = await createWorkflowEvent({
      caseId,
      eventType: ai.metadata.usedModel ? "AI_EXPLANATION_GENERATED" : "AI_FALLBACK_USED",
      stateMachine: "AI",
      actorId: "SYSTEM",
      summary: ai.metadata.usedModel
        ? "OpenAI produced a validated, source-bounded status explanation."
        : "Deterministic explanation fallback used.",
      payload: {
        modelLabel: ai.metadata.modelLabel,
        latencyMs: ai.metadata.latencyMs,
        attempts: ai.metadata.attempts,
        source: ai.result.source,
      },
      evidenceRefs: ai.result.claimRefs,
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey: `${caseId}:ai-explanation:${RULE_VERSION}`,
    });
    this.appendEvent(caseState, aiEvent);

    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);
    this.metrics.increment("ks_rule_evaluations_total", {
      result: outputs.length > 0 ? "BLOCKED" : "CLEAR",
      rule_version: RULE_VERSION,
    });
    for (const task of caseState.tasks) {
      this.metrics.increment("ks_task_created_total", {
        failure_id: task.failureId,
        actor_id: task.actorId,
      });
    }
    return this.getCase(caseId);
  }

  async createSmsSession(
    caseId: string,
    phoneHash: string,
    languageCode: LanguageCode,
    preconsented = true,
    sendWelcome = true,
  ): Promise<SmsSession> {
    const caseState = await this.getCase(caseId);
    caseState.languageCode = languageCode;
    const existing = await this.repository.getSmsSession(phoneHash);
    if (existing) {
      return existing;
    }

    const now = this.timestamp();
    const session: SmsSession = {
      smsSessionId: `SYNTH-SMS-SESSION-${crypto.randomUUID()}`,
      phoneHash,
      caseId: caseState.caseId,
      caseAlias: caseState.caseAlias,
      currentSmsState: preconsented ? "KS_SMS_AWAITING_INTENT" : "KS_SMS_AWAITING_CONSENT",
      languageCode,
      optInStatus: preconsented ? "OPTED_IN" : "PENDING",
      expiresAt: new Date(this.now().getTime() + 30 * 60 * 1000).toISOString(),
      unknownCommandCount: 0,
      processedProviderMessageIds: [],
      messages: [],
    };

    if (preconsented && sendWelcome) {
      const welcome = await this.sendTemplate(session, "KS_SMS_MENU_01", {}, languageCode);
      session.messages.push(welcome);
    }
    await this.repository.saveSmsSession(session);

    caseState.messages = session.messages;
    const events: WorkflowEvent[] = [
      await createWorkflowEvent({
        caseId,
        eventType: "SMS_OPT_IN_REQUESTED",
        stateMachine: "KS_SMS",
        actorId: "ACT_FARMER_OR_HELPER",
        summary: preconsented
          ? sendWelcome
            ? "Web demo disclosure accepted and synthetic SMS simulator opted in."
            : "Allowlisted live demo sender entered a pre-disclosed synthetic session."
          : "Inbound-first synthetic SMS session requested disclosure and consent.",
        payload: {
          phoneHash,
          source: preconsented
            ? sendWelcome
              ? "WEB_DEMO"
              : "LIVE_SMS_ALLOWLIST"
            : "INBOUND_SIMULATOR",
        },
        idempotencyKey: `${session.smsSessionId}:opt-in`,
      }),
    ];
    if (preconsented) {
      if (sendWelcome) {
        events.push(
          await createWorkflowEvent({
            caseId,
            eventType: "SMS_DISCLOSURE_SENT",
            stateMachine: "KS_SMS",
            fromState: "KS_SMS_NEW",
            toState: "KS_SMS_DISCLOSURE_SENT",
            actorId: "ACT_SMS_PROVIDER",
            summary: "Natural-language welcome and independent-prototype safety notice sent.",
            payload: { templateId: "KS_SMS_MENU_01" },
            idempotencyKey: `${session.smsSessionId}:disclosure`,
          }),
        );
      }
      events.push(
        await createWorkflowEvent({
          caseId,
          eventType: "SMS_CONSENT_RECEIVED",
          stateMachine: "KS_SMS",
          fromState: "KS_SMS_AWAITING_CONSENT",
          toState: "KS_SMS_AWAITING_INTENT",
          actorId: "ACT_FARMER_OR_HELPER",
          summary: sendWelcome
            ? "Explicit web-demo opt-in activated the synthetic SMS session."
            : "Allowlisted live demo handset initiated the disclosed conversation.",
          payload: { source: sendWelcome ? "WEB_DEMO" : "LIVE_SMS_ALLOWLIST" },
          idempotencyKey: `${session.smsSessionId}:consent`,
        }),
      );
    }
    for (const event of events) {
      this.appendEvent(caseState, event);
    }
    caseState.updatedAt = now;
    await this.repository.saveCase(caseState);
    return session;
  }

  async processInboundSms(input: InboundSmsInput): Promise<InboundSmsResult> {
    await this.initialize();
    let session = await this.repository.getSmsSession(input.phoneHash);
    if (!session) {
      const fixture = getFixture(input.fixtureId ?? "SYNTH-PMK-001");
      if (!fixture) {
        throw new ServiceError(
          "KS_ERR_FIXTURE_NOT_FOUND",
          `Synthetic fixture ${input.fixtureId} was not found.`,
        );
      }
      const caseState = await this.createCase(
        fixture.fixtureId,
        input.languageCode ?? fixture.persona.languageCode,
      );
      session = await this.createSmsSession(
        caseState.caseId,
        input.phoneHash,
        input.languageCode ?? fixture.persona.languageCode,
        input.preconsented ?? false,
        false,
      );
    }

    const awaitingConsent = [
      "KS_SMS_NEW",
      "KS_SMS_DISCLOSURE_SENT",
      "KS_SMS_AWAITING_CONSENT",
    ].includes(session.currentSmsState);
    let caseState = await this.getCase(session.caseId);
    const existingInbound = session.messages.find(
      (message) =>
        message.direction === "INBOUND" && message.providerMessageId === input.providerMessageId,
    );
    if (existingInbound) {
      const outbound = await this.sendTemplate(
        session,
        "KS_SMS_DUPLICATE_01",
        {},
        session.languageCode,
        input.replyTo,
      );
      session.messages.push(outbound);
      await this.repository.saveSmsSession(session);
      caseState.messages = session.messages;
      await this.repository.saveCase(caseState);
      return {
        duplicate: true,
        parsedIntent: existingInbound.parsedIntent ?? "DUPLICATE",
        caseState,
        session,
        inbound: existingInbound,
        outbound,
        aiIntentSource: "IDEMPOTENT_REPLAY",
        intentConfidence: 1,
        languageCode: existingInbound.languageCode,
      };
    }

    const parsed = parseSmsCommand(input.body);
    const now = this.now().getTime();
    if (
      new Date(session.expiresAt).getTime() <= now &&
      !["STOP", "START", "MENU"].includes(parsed.command)
    ) {
      session.currentSmsState = "KS_SMS_EXPIRED";
    }
    const recentInbound = session.messages.filter(
      (message) =>
        message.direction === "INBOUND" &&
        now - new Date(message.createdAt).getTime() <= 5 * 60 * 1000,
    ).length;
    const outboundToday = session.messages.filter(
      (message) =>
        message.direction === "OUTBOUND" &&
        now - new Date(message.createdAt).getTime() <= 24 * 60 * 60 * 1000,
    ).length;
    if (
      !["STOP", "START"].includes(parsed.command) &&
      (recentInbound >= 12 || outboundToday >= 24)
    ) {
      const rateEvent = await createWorkflowEvent({
        caseId: caseState.caseId,
        eventType: "SMS_RATE_LIMITED",
        stateMachine: "KS_SMS",
        actorId: "ACT_SMS_PROVIDER",
        summary: "Synthetic SMS session rate limit reached; no command was applied.",
        payload: { recentInbound, outboundToday },
        idempotencyKey: `${input.provider}:${input.providerMessageId}:SMS_RATE_LIMITED`,
      });
      this.appendEvent(caseState, rateEvent);
      await this.repository.saveCase(caseState);
      this.metrics.increment("ks_sms_inbound_total", {
        intent: "RATE_LIMITED",
        result: "BLOCKED",
      });
      throw new ServiceError(
        "KS_ERR_RATE_LIMITED",
        "Synthetic SMS command limit reached. Wait before trying again.",
        { retryAfterSeconds: 300 },
      );
    }

    const intent = await resolveServiceIntent(input.body, this.openAi).catch(() => ({
      result: {
        service: "UNKNOWN" as const,
        intent: "UNKNOWN" as const,
        language: parsed.languageCode,
        confidence: 0,
        entities: {},
        needsIdentity: true,
        source: "FALLBACK_MENU" as const,
      },
      metadata: {
        usedModel: false,
        modelLabel: "deterministic-fallback",
        latencyMs: 0,
        attempts: 0,
        fallbackReason: "Safety parser handled the message",
      },
    }));

    const routedParsed = routeAiIntent(parsed, intent.result.intent, intent.result.confidence);
    if (
      !awaitingConsent &&
      caseState.diagnosis.length === 0 &&
      shouldPrepareCaseFor(routedParsed.command)
    ) {
      caseState = await this.prepareCase(session.caseId, input.languageCode);
    }
    const resolvedIntent =
      intent.result.intent === "UNKNOWN" ? routedParsed.command : intent.result.intent;
    const intentConfidence =
      intent.result.intent === "UNKNOWN" ? routedParsed.confidence : intent.result.confidence;
    const interpretedLanguage =
      intent.result.intent === "UNKNOWN" ? routedParsed.languageCode : intent.result.language;
    const safeDisplayBody = safeInboundSummary(routedParsed, resolvedIntent, input.body);
    const inbound: SmsMessage = {
      smsMessageId: `SYNTH-SMS-MSG-${crypto.randomUUID()}`,
      smsSessionId: session.smsSessionId,
      provider: input.provider,
      providerMessageId: input.providerMessageId,
      direction: "INBOUND",
      body: safeDisplayBody,
      parsedIntent: resolvedIntent,
      languageCode: routedParsed.languageCode,
      deliveryState: "DELIVERED",
      safetyResult: parsed.safetyResult === "BLOCKED" ? "BLOCKED" : "PASS",
      createdAt: input.receivedAt ?? this.timestamp(),
    };
    session.messages.push(inbound);
    session.processedProviderMessageIds.push(input.providerMessageId);
    session.languageCode = input.languageCode ?? routedParsed.languageCode;

    const inboundEvent = await createWorkflowEvent({
      caseId: caseState.caseId,
      eventType: "SMS_RECEIVED",
      stateMachine: "KS_SMS",
      actorId: "ACT_FARMER_OR_HELPER",
      summary:
        routedParsed.safetyResult === "BLOCKED"
          ? "Inbound SMS was blocked before persistence or AI processing."
          : `Inbound SMS received; intent ${resolvedIntent} detected.`,
      payload: {
        provider: input.provider,
        providerMessageId: input.providerMessageId,
        displayText: safeDisplayBody,
        parsedIntent: resolvedIntent,
        intentSource: intent.result.source,
        safetyResult: inbound.safetyResult,
      },
      redactionStatus: routedParsed.safetyResult === "BLOCKED" ? "BLOCKED" : "REDACTED",
      idempotencyKey: `${input.provider}:${input.providerMessageId}:INBOUND`,
    });
    this.appendEvent(caseState, inboundEvent);

    const resolution = resolveSmsCommand(session, routedParsed, caseState);
    if (resolution.caseAction === "MARK_PENDING_TASK_DONE" && resolution.pendingTaskId) {
      caseState = await this.markTaskDone(
        resolution.pendingTaskId,
        "sms-simulator",
        `${input.providerMessageId}:YES`,
        caseState,
        false,
      );
    } else if (resolution.caseAction === "APPLY_PENDING_TASK_RECHECK" && resolution.pendingTaskId) {
      caseState = await this.applyTaskMockUpdate(
        caseState.caseId,
        resolution.pendingTaskId,
        caseState,
      );
    } else if (resolution.caseAction === "GENERATE_PACKET") {
      caseState = await this.generatePacket(caseState.caseId);
    }

    const previousSmsState = session.currentSmsState;
    session.currentSmsState = resolution.nextState;
    session.unknownCommandCount = resolution.unknownCommandCount;
    session.pendingTaskId =
      resolution.nextState === "KS_SMS_AWAITING_CONFIRMATION" ||
      resolution.nextState === "KS_SMS_TASK_MARKED"
        ? resolution.pendingTaskId
        : undefined;
    if (resolution.eventType === "SMS_STOP_RECEIVED") {
      session.optInStatus = "OPTED_OUT";
    } else if (resolution.eventType === "SMS_CONSENT_RECEIVED") {
      session.optInStatus = "OPTED_IN";
    }
    if (!["KS_SMS_STOPPED", "KS_SMS_EXPIRED"].includes(session.currentSmsState)) {
      session.expiresAt = new Date(this.now().getTime() + 30 * 60 * 1000).toISOString();
    }

    const outbound = await this.sendTemplate(
      session,
      resolution.templateId,
      resolution.variables,
      session.languageCode,
      input.replyTo,
    );
    session.messages.push(outbound);
    await this.repository.saveSmsSession(session);

    caseState.messages = session.messages;
    const commandEvent = await createWorkflowEvent({
      caseId: caseState.caseId,
      eventType: resolution.eventType,
      stateMachine: "KS_SMS",
      fromState: previousSmsState,
      toState: resolution.nextState,
      actorId: resolution.eventType === "SMS_SENT" ? "ACT_SMS_PROVIDER" : "ACT_FARMER_OR_HELPER",
      summary: `SMS command ${routedParsed.command} processed with template ${resolution.templateId}.`,
      payload: {
        command: routedParsed.command,
        templateId: resolution.templateId,
        providerMessageId: input.providerMessageId,
        confidence: intentConfidence,
      },
      redactionStatus: routedParsed.safetyResult === "BLOCKED" ? "BLOCKED" : "REDACTED",
      idempotencyKey: `${input.provider}:${input.providerMessageId}:${resolution.eventType}`,
    });
    this.appendEvent(caseState, commandEvent);
    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);

    this.metrics.increment("ks_sms_inbound_total", {
      intent: intent.result.intent,
      result: routedParsed.safetyResult,
    });
    return {
      duplicate: false,
      parsedIntent: resolvedIntent,
      caseState,
      session,
      inbound,
      outbound,
      aiIntentSource: intent.result.source,
      intentConfidence,
      languageCode: interpretedLanguage,
    };
  }

  async markTaskDone(
    taskId: string,
    source: "web-demo" | "sms-simulator" | "test-harness",
    confirmationEventId: string = crypto.randomUUID(),
    existingCase?: KisanSahayakCase,
    persist = true,
  ): Promise<KisanSahayakCase> {
    const containing =
      existingCase ??
      (await this.repository.listCases()).find((candidate) =>
        candidate.tasks.some((task) => task.taskId === taskId),
      );
    if (!containing) {
      throw new ServiceError("KS_ERR_TASK_NOT_FOUND", `Task ${taskId} was not found.`);
    }
    const task = containing.tasks.find((candidate) => candidate.taskId === taskId);
    if (!task) {
      throw new ServiceError("KS_ERR_TASK_NOT_FOUND", `Task ${taskId} was not found.`);
    }
    if (task.status === "MARKED_DONE_BY_USER" || task.status === "CLOSED") {
      return containing;
    }
    if (task.status !== "OPEN" && task.status !== "IN_PROGRESS") {
      throw new ServiceError(
        "KS_ERR_INVALID_STATE",
        `Task ${taskId} cannot be user-marked from ${task.status}.`,
      );
    }

    const fromState = containing.currentCaseState;
    task.status = "MARKED_DONE_BY_USER";
    task.userMarkedAt = this.timestamp();
    task.taskRevision += 1;
    containing.currentCaseState = "KS_CASE_TASK_MARKED_DONE";
    const event = await createWorkflowEvent({
      caseId: containing.caseId,
      eventType: "USER_MARKED_TASK_DONE",
      stateMachine: "KS_CASE",
      fromState,
      toState: containing.currentCaseState,
      actorId: "ACT_FARMER_OR_HELPER",
      summary: `${task.title} marked done by user self-report only.`,
      payload: {
        taskId,
        failureId: task.failureId,
        source,
        officialStatusChanged: false,
      },
      evidenceRefs: task.claimRefs,
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey: `${taskId}:${task.taskRevision}:${confirmationEventId}`,
    });
    this.appendEvent(containing, event);
    containing.updatedAt = this.timestamp();
    if (persist) {
      await this.repository.saveCase(containing);
    }
    return containing;
  }

  async applyTaskMockUpdate(
    caseId: string,
    taskId: string,
    existingCase?: KisanSahayakCase,
  ): Promise<KisanSahayakCase> {
    let caseState = existingCase ?? (await this.getCase(caseId));
    const task = caseState.tasks.find((candidate) => candidate.taskId === taskId);
    if (!task) {
      throw new ServiceError("KS_ERR_TASK_NOT_FOUND", `Task ${taskId} was not found.`);
    }
    if (task.status !== "MARKED_DONE_BY_USER" && task.status !== "CLOSED") {
      throw new ServiceError(
        "KS_ERR_INVALID_STATE",
        "A task must be explicitly user-marked before a separate mock adapter update.",
      );
    }
    if (task.adapterAppliedAt) {
      return caseState;
    }

    const context = await this.adapterContext(
      caseState,
      adapterForFailure(task.failureId),
      `apply:${task.failureId}`,
    );
    let eventType: RegisteredEvent;
    let summary: string;
    const fromPmkState = caseState.currentPmkState;

    switch (task.failureId) {
      case "PMK-F001": {
        await this.adapters.ekyc.markComplete(caseState, context);
        caseState.status.eKycStatus = "DONE";
        eventType = "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC";
        summary = "mockEkyc changed only the synthetic eKYC flag after user self-report.";
        break;
      }
      case "PMK-F002": {
        await this.adapters.land.markVerified(caseState, context);
        caseState.status.landSeedingStatus = "SEEDED";
        caseState.status.stateVerificationStatus = "PENDING";
        caseState.currentPmkState = "PMK_LIFECYCLE_PENDING_STATE_VERIFICATION";
        eventType = "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC";
        summary = "mockLandRecord marked synthetic land evidence ready for State verification.";
        break;
      }
      case "PMK-F003": {
        await this.adapters.bank.markMapped(caseState, context);
        caseState.status.aadhaarBankStatus = "MAPPER_ACTIVE";
        eventType = "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC";
        summary = "mockBankMapper changed only the synthetic mapper flag.";
        break;
      }
      case "PMK-F004":
      case "PMK-F005": {
        caseState.status.bankAccountStatus = "VALID";
        eventType = "FAILED_TXN_SENT_TO_STATE";
        caseState.currentPmkState = "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING";
        summary = "Mock bank correction moved the synthetic failure to State reprocessing.";
        break;
      }
      case "PMK-F006": {
        caseState.status.aadhaarStatus = "ACTIVE";
        eventType = "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC";
        summary = "Mock DBT identity flag was marked active for this synthetic fixture.";
        break;
      }
      case "PMK-F007": {
        caseState.status.physicalVerificationStatus = "CLEARED_SYNTHETIC";
        caseState.status.exclusionStatus = "NONE";
        eventType = "PHYSICAL_VERIFICATION_CLEARED_SYNTHETIC";
        summary = "Mock physical-verification hold cleared without an eligibility decision.";
        break;
      }
      case "PMK-F010": {
        caseState.currentPmkState = "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING";
        eventType = "FAILED_TXN_SENT_TO_STATE";
        summary = "Mock failed transaction moved to State verification and reprocessing.";
        break;
      }
      case "PMK-F013": {
        caseState.status.stateVerificationStatus = "APPROVED";
        eventType = "STATE_VERIFICATION_APPROVED";
        summary = "Mock State verification approved the synthetic record.";
        break;
      }
      case "PMK-F012":
      case "PMK-F015": {
        return this.generatePacket(caseId);
      }
      default:
        throw new ServiceError(
          "KS_ERR_INVALID_TRANSITION",
          `Failure ${task.failureId} has no user-driven mock update.`,
        );
    }

    task.adapterAppliedAt = this.timestamp();
    task.status = "CLOSED";
    if (allPrerequisitesClear(caseState.status)) {
      caseState.currentPmkState = "PMK_LIFECYCLE_PREREQUISITES_VERIFIED";
    }

    const event = await createWorkflowEvent({
      caseId,
      eventType,
      stateMachine: "PMK_LIFECYCLE",
      fromState: fromPmkState,
      toState: caseState.currentPmkState,
      actorId: actorForFailure(task.failureId),
      summary,
      payload: {
        adapterId: context.operation.split(":")[0],
        failureId: task.failureId,
        dataLabel: "MOCKED",
      },
      evidenceRefs: task.claimRefs,
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey: context.idempotencyKey,
    });
    this.appendEvent(caseState, event);
    this.metrics.increment("ks_mock_adapter_calls_total", {
      adapter_id: adapterForFailure(task.failureId),
      result: "OK",
    });

    caseState = await this.reconcileAfterSyntheticUpdate(caseState);
    await this.repository.saveCase(caseState);
    return caseState;
  }

  async advancePaymentStep(caseId: string): Promise<KisanSahayakCase> {
    const caseState = await this.getCase(caseId);
    if (!allPrerequisitesClear(caseState.status)) {
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        "The mock payment run cannot start while visible prerequisites remain blocked.",
        { activeFailureIds: caseState.activeFailureIds },
      );
    }

    if (caseState.currentPmkState === "PMK_LIFECYCLE_PREREQUISITES_VERIFIED") {
      caseState.currentPmkState = "PMK_LIFECYCLE_FTO_PENDING";
      caseState.status.paymentStatus = "FTO_PENDING";
      this.appendEvent(
        caseState,
        await createWorkflowEvent({
          caseId,
          eventType: "PAYMENT_CYCLE_OPENED",
          stateMachine: "PMK_LIFECYCLE",
          fromState: "PMK_LIFECYCLE_PREREQUISITES_VERIFIED",
          toState: "PMK_LIFECYCLE_FTO_PENDING",
          actorId: "ACT_DACFW_PMK_PROGRAM",
          summary: "Synthetic payment cycle opened as one persisted stage.",
          payload: { adapterId: "mockPfmsPayment", staged: true },
          idempotencyKey: `${caseId}:mockPfmsPayment:PAYMENT_CYCLE_OPENED:staged:${FIXTURE_VERSION}`,
        }),
      );
      caseState.updatedAt = this.timestamp();
      await this.repository.saveCase(caseState);
      return this.getCase(caseId);
    }

    const nextByState: Partial<
      Record<
        KisanSahayakCase["currentPmkState"],
        { event: RegisteredEvent; status: StatusFlags["paymentStatus"] }
      >
    > = {
      PMK_LIFECYCLE_FTO_PENDING: { event: "FTO_SIGNED", status: "FTO_SIGNED" },
      PMK_LIFECYCLE_FTO_SIGNED_BY_STATE: {
        event: "SANCTION_ORDER_ISSUED",
        status: "SANCTION_ISSUED",
      },
      PMK_LIFECYCLE_SANCTION_ORDER_ISSUED: {
        event: "PAYMENT_FILE_SENT",
        status: "PFMS_PROCESSING",
      },
      PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING: {
        event: "BANK_RESPONSE_WAITING",
        status: "BANK_RESPONSE_PENDING",
      },
      PMK_LIFECYCLE_BANK_RESPONSE_PENDING: {
        event: "BANK_RESPONSE_SUCCESS",
        status: "CREDITED_SYNTHETIC",
      },
    };
    const next = nextByState[caseState.currentPmkState];
    if (!next) {
      if (caseState.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED") {
        return caseState;
      }
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        `No staged mock payment transition is available from ${caseState.currentPmkState}.`,
      );
    }

    const context = await this.adapterContext(caseState, "mockPfmsPayment", `staged:${next.event}`);
    const transition = await this.adapters.payment.transitionState(
      caseState.currentPmkState,
      next.event,
      context,
    );
    caseState.currentPmkState = transition.result.toState;
    caseState.status.paymentStatus = next.status;
    this.appendEvent(
      caseState,
      await createWorkflowEvent({
        caseId,
        eventType: next.event,
        stateMachine: "PMK_LIFECYCLE",
        fromState: transition.result.fromState,
        toState: transition.result.toState,
        actorId: next.event === "BANK_RESPONSE_SUCCESS" ? "ACT_BANK_NPCI" : "ACT_PFMS",
        summary: paymentEventSummary(next.event),
        payload: { adapterId: "mockPfmsPayment", dataLabel: "MOCKED", staged: true },
        evidenceRefs: ["06:C-PMK-004"],
        confidence: "PROTOTYPE_SYNTHETIC",
        idempotencyKey: context.idempotencyKey,
      }),
    );

    if (caseState.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED") {
      caseState.activeFailureIds = [];
      caseState.resolvedFailureIds = [
        ...new Set([...caseState.resolvedFailureIds, ...caseState.fixture.activeFailureIds]),
      ];
      caseState.tasks = caseState.tasks.map((task) => ({ ...task, status: "CLOSED" }));
      caseState.currentCaseState = "KS_CASE_WAITING_OFFICIAL_PROCESSING";
      caseState.diagnosis = [];
      caseState.aiExplanation = (
        await explainStatus(caseState, [], caseState.languageCode, this.openAi)
      ).result;
    }
    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);
    if (caseState.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED") {
      await this.notifyCaseSessions(caseState, "KS_SMS_CREDITED_01", {
        case: caseState.caseAlias,
      });
    }
    return this.getCase(caseId);
  }

  async advancePayment(caseId: string): Promise<KisanSahayakCase> {
    const caseState = await this.getCase(caseId);
    if (!allPrerequisitesClear(caseState.status)) {
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        "The mock payment run cannot start while visible prerequisites remain blocked.",
        { activeFailureIds: caseState.activeFailureIds },
      );
    }

    if (caseState.currentPmkState === "PMK_LIFECYCLE_PREREQUISITES_VERIFIED") {
      caseState.currentPmkState = "PMK_LIFECYCLE_FTO_PENDING";
      caseState.status.paymentStatus = "FTO_PENDING";
      const event = await createWorkflowEvent({
        caseId,
        eventType: "PAYMENT_CYCLE_OPENED",
        stateMachine: "PMK_LIFECYCLE",
        fromState: "PMK_LIFECYCLE_PREREQUISITES_VERIFIED",
        toState: "PMK_LIFECYCLE_FTO_PENDING",
        actorId: "ACT_DACFW_PMK_PROGRAM",
        summary: "Synthetic payment cycle opened.",
        payload: { adapterId: "mockPfmsPayment" },
        idempotencyKey: `${caseId}:mockPfmsPayment:PAYMENT_CYCLE_OPENED:${FIXTURE_VERSION}`,
      });
      this.appendEvent(caseState, event);
    }

    const sequence: Array<{
      event: RegisteredEvent;
      status: StatusFlags["paymentStatus"];
    }> = [
      { event: "FTO_SIGNED", status: "FTO_SIGNED" },
      { event: "SANCTION_ORDER_ISSUED", status: "SANCTION_ISSUED" },
      { event: "PAYMENT_FILE_SENT", status: "PFMS_PROCESSING" },
      { event: "BANK_RESPONSE_WAITING", status: "BANK_RESPONSE_PENDING" },
      { event: "BANK_RESPONSE_SUCCESS", status: "CREDITED_SYNTHETIC" },
    ];

    for (const step of sequence) {
      const context = await this.adapterContext(caseState, "mockPfmsPayment", step.event);
      try {
        const transition = await this.adapters.payment.transitionState(
          caseState.currentPmkState,
          step.event,
          context,
        );
        const result = transition.result;
        caseState.currentPmkState = result.toState;
        caseState.status.paymentStatus = step.status;
        const event = await createWorkflowEvent({
          caseId,
          eventType: step.event,
          stateMachine: "PMK_LIFECYCLE",
          fromState: result.fromState,
          toState: result.toState,
          actorId: step.event === "BANK_RESPONSE_SUCCESS" ? "ACT_BANK_NPCI" : "ACT_PFMS",
          summary: paymentEventSummary(step.event),
          payload: { adapterId: "mockPfmsPayment", dataLabel: "MOCKED" },
          evidenceRefs: ["06:C-PMK-004"],
          confidence: "PROTOTYPE_SYNTHETIC",
          idempotencyKey: context.idempotencyKey,
        });
        this.appendEvent(caseState, event);
      } catch (error) {
        if (error instanceof MockAdapterError && error.code === "KS_ERR_INVALID_TRANSITION") {
          continue;
        }
        throw error;
      }
    }

    if (
      caseState.currentPmkState !== "PMK_LIFECYCLE_PAYMENT_CREDITED" ||
      caseState.status.paymentStatus !== "CREDITED_SYNTHETIC"
    ) {
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        "The synthetic payment sequence did not reach a credited bank response.",
        { currentPmkState: caseState.currentPmkState },
      );
    }

    caseState.activeFailureIds = [];
    caseState.resolvedFailureIds = [
      ...new Set([...caseState.resolvedFailureIds, ...caseState.fixture.activeFailureIds]),
    ];
    caseState.tasks = caseState.tasks.map((task) => ({ ...task, status: "CLOSED" }));
    caseState.currentCaseState = "KS_CASE_WAITING_OFFICIAL_PROCESSING";
    caseState.diagnosis = [];
    caseState.aiExplanation = (
      await explainStatus(caseState, [], caseState.languageCode, this.openAi)
    ).result;
    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);
    await this.notifyCaseSessions(caseState, "KS_SMS_CREDITED_01", {
      case: caseState.caseAlias,
    });
    return this.getCase(caseId);
  }

  async generatePacket(caseId: string): Promise<KisanSahayakCase> {
    let caseState = await this.getCase(caseId);
    if (caseState.diagnosis.length === 0) {
      caseState = await this.prepareCase(caseId, caseState.languageCode);
    }
    if (caseState.packet) {
      return caseState;
    }
    if (!isPacketReady(caseState)) {
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        "A draft packet is available only after an unresolved or waiting synthetic case.",
        {
          currentCaseState: caseState.currentCaseState,
          activeFailureIds: caseState.activeFailureIds,
        },
      );
    }
    const escalation = evaluateDependencies(caseState.status, {
      unresolvedRequested: true,
      statePilot: caseState.fixture.stateScope?.statePilot,
      mockBankReturnReason: caseState.fixture.mockBankReturnReason,
    }).find((output) => output.failureId === "PMK-F015");
    if (escalation && !caseState.activeFailureIds.includes("PMK-F015")) {
      caseState.activeFailureIds.push("PMK-F015");
      caseState.diagnosis.push(escalation);
    }
    const previousPmkState = caseState.currentPmkState;
    caseState.currentPmkState = "PMK_LIFECYCLE_GRIEVANCE_QUERY_READY";
    const queryEvent = await createWorkflowEvent({
      caseId,
      eventType: "QUERY_PACKET_REQUESTED",
      stateMachine: "KS_CASE",
      fromState: caseState.currentCaseState,
      toState: "KS_CASE_QUERY_PACKET_READY",
      actorId: "ACT_FARMER_OR_HELPER",
      summary: "Synthetic draft query packet requested.",
      payload: { filed: false },
      idempotencyKey: `${caseId}:packet-request:${RULE_VERSION}`,
    });
    this.appendEvent(caseState, queryEvent);
    caseState.currentCaseState = "KS_CASE_QUERY_PACKET_READY";
    this.appendEvent(
      caseState,
      await createWorkflowEvent({
        caseId,
        eventType: "UNRESOLVED_AFTER_TIMER",
        stateMachine: "PMK_LIFECYCLE",
        fromState: previousPmkState,
        toState: caseState.currentPmkState,
        actorId: "SYSTEM",
        summary: "The unresolved synthetic case is ready for a draft query packet.",
        payload: { filed: false, dataLabel: "MOCKED" },
        confidence: "PROTOTYPE_SYNTHETIC",
        idempotencyKey: `${caseId}:packet-ready:${RULE_VERSION}`,
      }),
    );

    const context = await this.adapterContext(caseState, "mockGrievancePacket", "createDraft");
    const packetResult = await this.adapters.grievance.generateGrievancePacket(caseState, context);
    const packet = packetResult.result ?? buildQueryPacket(caseState);
    if (
      packet.packetLabel !== PACKET_WATERMARK ||
      packet.filedStatus !== "NOT_FILED_IN_PROTOTYPE"
    ) {
      throw new ServiceError("KS_ERR_PACKET_NOT_SAFE", "Packet boundary invariant failed.");
    }
    caseState.packet = packet;
    caseState.currentCaseState = "KS_CASE_USER_REVIEW_REQUIRED";
    const packetEvent = await createWorkflowEvent({
      caseId,
      eventType: "PACKET_DRAFTED",
      stateMachine: "KS_CASE",
      fromState: "KS_CASE_QUERY_PACKET_READY",
      toState: "KS_CASE_USER_REVIEW_REQUIRED",
      actorId: "ACT_GRIEVANCE_CHANNEL",
      summary: "Draft-only synthetic query packet generated for user review.",
      payload: {
        packetId: packet.packetId,
        packetLabel: packet.packetLabel,
        filedStatus: packet.filedStatus,
      },
      evidenceRefs: packet.sourceRefs,
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey: context.idempotencyKey,
    });
    this.appendEvent(caseState, packetEvent);
    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);
    this.metrics.increment("ks_packet_drafts_total");
    return caseState;
  }

  async uploadSyntheticEvidence(
    caseId: string,
    fileName: string,
    content: string,
  ): Promise<KisanSahayakCase> {
    const caseState = await this.getCase(caseId);
    if (caseState.evidence.length >= 10) {
      throw new ServiceError(
        "KS_ERR_RATE_LIMITED",
        "This synthetic case already has the maximum number of evidence items.",
      );
    }
    try {
      assertSyntheticDocument(fileName, content);
    } catch (error) {
      if (error instanceof SafetyError) {
        this.metrics.increment("ks_safety_blocks_total", {
          category: error.categories[0] ?? "UNLABELED",
        });
        throw new ServiceError(
          error.code === "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
            ? "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
            : error.code === "KS_ERR_PACKET_NOT_SAFE"
              ? "KS_ERR_PACKET_NOT_SAFE"
              : "KS_ERR_REAL_IDENTIFIER_BLOCKED",
          error.message,
          { categories: error.categories },
        );
      }
      throw error;
    }

    const contentHash = await sha256(content);
    if (caseState.evidence.some((item) => item.contentHash === contentHash)) {
      return caseState;
    }
    const interpretation = await interpretSyntheticEvidence(
      content,
      caseState.activeFailureIds,
      this.openAi,
    );
    const evidence: EvidenceItem = {
      evidenceId: `SYNTH-EVID-${crypto.randomUUID()}`,
      caseId,
      dataLabel: "SYNTHETIC",
      evidenceType: interpretation.result.documentType,
      title: fileName.replace(/\.[^.]+$/, "").slice(0, 100),
      fileName,
      contentHash,
      redactionStatus: "NOT_NEEDED",
      extractionMode: interpretation.metadata.usedModel ? "OPENAI_VALIDATED" : "DETERMINISTIC",
      extractedFields: interpretation.result.extractedFields,
      summary: interpretation.result.explanation,
      usefulForFailureIds: interpretation.result.relevantFailureIds,
      usefulness: interpretation.result.usefulness,
      watermark: interpretation.result.detectedWatermark,
      createdAt: this.timestamp(),
    };
    caseState.evidence.push(evidence);
    const uploaded = await createWorkflowEvent({
      caseId,
      eventType: "EVIDENCE_UPLOADED",
      stateMachine: "EVIDENCE",
      actorId: "ACT_FARMER_OR_HELPER",
      summary: "Synthetic demo evidence uploaded and safety-scanned.",
      payload: { evidenceId: evidence.evidenceId, fileName, contentHash },
      idempotencyKey: `${caseId}:evidence-upload:${contentHash}`,
    });
    const parsed = await createWorkflowEvent({
      caseId,
      eventType: "EVIDENCE_PARSED",
      stateMachine: "EVIDENCE",
      actorId: "SYSTEM",
      summary: `${evidence.extractionMode} evidence interpretation completed without a legal-validity decision.`,
      payload: {
        evidenceId: evidence.evidenceId,
        usefulness: evidence.usefulness,
        extractionMode: evidence.extractionMode,
      },
      idempotencyKey: `${caseId}:evidence-parse:${contentHash}`,
    });
    this.appendEvent(caseState, uploaded);
    this.appendEvent(caseState, parsed);
    caseState.updatedAt = this.timestamp();
    await this.repository.saveCase(caseState);
    return caseState;
  }

  async applyRegisteredMockTransition(
    caseId: string,
    adapterId: string,
    eventType: RegisteredEvent,
    taskId?: string,
  ): Promise<KisanSahayakCase> {
    if (taskId) {
      return this.applyTaskMockUpdate(caseId, taskId);
    }
    if (adapterId === "mockPfmsPayment" && eventType === "BANK_RESPONSE_SUCCESS") {
      return this.advancePayment(caseId);
    }
    if (adapterId === "mockGrievancePacket" && eventType === "PACKET_DRAFTED") {
      return this.generatePacket(caseId);
    }
    throw new ServiceError(
      "KS_ERR_INVALID_TRANSITION",
      `Use a user-marked task or an allowed demo control for ${adapterId}:${eventType}.`,
    );
  }

  async restartConversation(sessionId: string): Promise<SmsSession> {
    const session = await this.repository.getSmsSessionById(sessionId);
    if (!session) {
      throw new ServiceError(
        "KS_ERR_CASE_NOT_FOUND",
        `Synthetic SMS session ${sessionId} was not found.`,
      );
    }
    const optedOut = session.optInStatus === "OPTED_OUT";
    session.currentSmsState = optedOut ? "KS_SMS_AWAITING_CONSENT" : "KS_SMS_AWAITING_INTENT";
    if (optedOut) {
      session.optInStatus = "PENDING";
    }
    session.unknownCommandCount = 0;
    session.pendingTaskId = undefined;
    session.expiresAt = new Date(this.now().getTime() + 30 * 60 * 1000).toISOString();
    const response = await this.sendTemplate(
      session,
      optedOut ? "KS_SMS_START_01" : "KS_SMS_MENU_01",
      {},
      session.languageCode,
    );
    session.messages.push(response);
    await this.repository.saveSmsSession(session);
    const caseState = await this.getCase(session.caseId);
    caseState.messages = session.messages;
    await this.repository.saveCase(caseState);
    return session;
  }

  async getSmsSession(sessionId: string): Promise<SmsSession> {
    const session = await this.repository.getSmsSessionById(sessionId);
    if (!session) {
      throw new ServiceError(
        "KS_ERR_CASE_NOT_FOUND",
        `Synthetic SMS session ${sessionId} was not found.`,
      );
    }
    return session;
  }

  async getSmsSessionForPhone(phoneHash: string): Promise<SmsSession | undefined> {
    return this.repository.getSmsSession(phoneHash);
  }

  async listSmsSessions(): Promise<SmsSession[]> {
    return this.repository.listSmsSessions();
  }

  async getSmsSessionForCase(caseId: string): Promise<SmsSession | undefined> {
    return (await this.repository.listSmsSessions()).find((session) => session.caseId === caseId);
  }

  async switchLanguage(sessionId: string, languageCode: LanguageCode): Promise<SmsSession> {
    const session = await this.repository.getSmsSessionById(sessionId);
    if (!session) {
      throw new ServiceError(
        "KS_ERR_CASE_NOT_FOUND",
        `Synthetic SMS session ${sessionId} was not found.`,
      );
    }
    session.languageCode = languageCode;
    const menu = await this.sendTemplate(session, "KS_SMS_MENU_01", {}, languageCode);
    session.messages.push(menu);
    await this.repository.saveSmsSession(session);
    const caseState = await this.getCase(session.caseId);
    caseState.languageCode = languageCode;
    caseState.messages = session.messages;
    await this.repository.saveCase(caseState);
    return session;
  }

  async processDeliveryCallback(
    providerMessageId: string,
    status: SmsMessage["deliveryState"],
  ): Promise<{
    providerMessageId: string;
    deliveryState: SmsMessage["deliveryState"];
    monotonicUpdateApplied: boolean;
  }> {
    const sessions = await this.repository.listSmsSessions();
    for (const session of sessions) {
      const message = session.messages.find(
        (candidate) => candidate.providerMessageId === providerMessageId,
      );
      if (!message) {
        continue;
      }
      const previous = message.deliveryState;
      message.deliveryState = applyMonotonicDeliveryState(previous, status);
      await this.repository.saveSmsSession(session);
      const caseState = await this.getCase(session.caseId);
      caseState.messages = session.messages;
      await this.repository.saveCase(caseState);
      this.metrics.increment("ks_sms_delivery_total", {
        delivery_state: message.deliveryState,
      });
      return {
        providerMessageId,
        deliveryState: message.deliveryState,
        monotonicUpdateApplied: message.deliveryState !== previous,
      };
    }
    throw new ServiceError(
      "KS_ERR_CASE_NOT_FOUND",
      `SMS message ${providerMessageId} was not found.`,
    );
  }

  async dashboardOverview() {
    const cases = await this.listCases();
    const repositoryHealth = await this.repository.health();
    const sessions = await this.repository.listSmsSessions();
    return {
      cases: {
        total: cases.length,
        active: cases.filter(
          (caseState) => caseState.currentPmkState !== "PMK_LIFECYCLE_PAYMENT_CREDITED",
        ).length,
        paymentCreditedSynthetic: cases.filter(
          (caseState) => caseState.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED",
        ).length,
        packetReady: cases.filter((caseState) => Boolean(caseState.packet)).length,
      },
      blockers: Object.entries(
        cases
          .flatMap((caseState) => caseState.activeFailureIds)
          .reduce<Record<string, number>>((counts, failureId) => {
            counts[failureId] = (counts[failureId] ?? 0) + 1;
            return counts;
          }, {}),
      ).map(([failureId, count]) => ({ failureId, count })),
      tasks: {
        open: cases.flatMap((caseState) => caseState.tasks).filter((task) => task.status === "OPEN")
          .length,
        userMarked: cases
          .flatMap((caseState) => caseState.tasks)
          .filter((task) => task.status === "MARKED_DONE_BY_USER").length,
        complete: cases
          .flatMap((caseState) => caseState.tasks)
          .filter((task) => task.status === "CLOSED").length,
      },
      sms: {
        provider: this.smsProvider.providerId,
        label: this.smsProvider.providerLabel,
        sessions: sessions.length,
        messages: sessions.reduce((total, session) => total + session.messages.length, 0),
      },
      integrations: [
        { id: "mockPmkisanStatus", label: "MOCKED", status: "HEALTHY" },
        { id: "mockEkyc", label: "MOCKED", status: "HEALTHY" },
        { id: "mockLandRecord", label: "MOCKED", status: "HEALTHY" },
        { id: "mockBankMapper", label: "MOCKED", status: "HEALTHY" },
        { id: "mockPfmsPayment", label: "MOCKED", status: "HEALTHY" },
        { id: "mockGrievancePacket", label: "MOCKED", status: "HEALTHY" },
        {
          id: "PMKisanAuthorizedAdapter",
          label: "FUTURE / AUTHORIZED PRODUCTION INTEGRATION",
          status: "DISABLED",
        },
      ],
      ai: {
        provider: "OpenAI",
        configured: Boolean(this.openAi.apiKey),
        fallbackReady: true,
        authority: "UNDERSTAND_AND_EXPLAIN_ONLY",
      },
      repository: repositoryHealth,
      metrics: this.metrics.snapshot(),
      disclosure: DISCLAIMER,
    };
  }

  async systemHealth() {
    const repository = await this.repository.health();
    return {
      status: repository.ready ? "ok" : "degraded",
      ready: repository.ready,
      mode: "prototype",
      storage: repository,
      sms: {
        provider: this.smsProvider.providerId,
        label: this.smsProvider.providerLabel,
      },
      ai: {
        configured: Boolean(this.openAi.apiKey),
        deterministicFallback: true,
      },
      governmentAdapters: {
        liveEnabled: false,
        status: "FORBIDDEN_IN_PROTOTYPE",
      },
      packetFiling: false,
      data: "SYNTHETIC_ONLY",
      disclaimer: DISCLAIMER,
    };
  }

  async executeIdempotent<T>(
    key: string,
    payload: unknown,
    operation: string,
    action: () => Promise<T>,
  ): Promise<{ value: T; replayed: boolean }> {
    if (!key || key.length > 240) {
      throw new ServiceError(
        "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
        "A bounded Idempotency-Key is required for this mutation.",
      );
    }
    const requestHash = await sha256({ operation, payload });
    const reservation = await this.repository.reserveIdempotencyResult(key, operation, requestHash);
    if (reservation.state === "MISMATCH") {
      throw new ServiceError(
        "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
        "The same Idempotency-Key was used for a different resource or request payload.",
      );
    }
    if (reservation.state === "IN_PROGRESS") {
      throw new ServiceError(
        "KS_ERR_INVALID_STATE",
        "An identical mutation is already in progress.",
        { retryAfterSeconds: 2 },
      );
    }
    if (reservation.state === "COMPLETED") {
      return { value: reservation.response as T, replayed: true };
    }

    try {
      const value = await action();
      await this.repository.completeIdempotencyResult(key, requestHash, value);
      return { value, replayed: false };
    } catch (error) {
      await this.repository.releaseIdempotencyResult(key, requestHash);
      throw error;
    }
  }

  dependencyGraph(caseState: KisanSahayakCase) {
    return buildDependencyGraph(caseState.status);
  }

  private async createBaseCase(fixture: SyntheticFixture): Promise<KisanSahayakCase> {
    const timestamp = this.timestamp();
    const base: KisanSahayakCase = {
      caseId: fixture.caseId,
      caseAlias: fixture.caseAlias,
      dataLabel: "SYNTHETIC",
      fixtureId: fixture.fixtureId,
      currentCaseState: "KS_CASE_DISCLOSURE_ACCEPTED",
      currentPmkState: fixture.currentPmkState,
      languageCode: fixture.persona.languageCode,
      disclosureVersion: DISCLOSURE_VERSION,
      disclosureAcceptedAt: timestamp,
      activeFailureIds: [...fixture.activeFailureIds],
      resolvedFailureIds: [],
      unresolvedIssueIds: [...fixture.unresolvedIssueIds],
      status: structuredClone(fixture.flags),
      diagnosis: [],
      tasks: [],
      evidence: await Promise.all(
        fixture.evidence.map(
          async (seed): Promise<EvidenceItem> => ({
            evidenceId: seed.evidenceId,
            caseId: fixture.caseId,
            dataLabel: "SYNTHETIC",
            evidenceType: seed.evidenceType,
            title: seed.title,
            fileName: `${seed.evidenceId}.synthetic.json`,
            contentHash: await sha256(seed),
            redactionStatus: "NOT_NEEDED",
            extractionMode: "BUNDLED_FIXTURE",
            extractedFields: seed.extractedFields,
            summary: seed.summary,
            usefulForFailureIds: [...fixture.activeFailureIds],
            usefulness: "RELEVANT",
            watermark: seed.watermark,
            createdAt: timestamp,
          }),
        ),
      ),
      messages: [],
      events: [],
      fixture: structuredClone(fixture),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const disclosure = await createWorkflowEvent({
      caseId: fixture.caseId,
      eventType: "CASE_DISCLOSURE_ACCEPTED",
      stateMachine: "KS_CASE",
      fromState: "KS_CASE_NEW",
      toState: "KS_CASE_DISCLOSURE_ACCEPTED",
      actorId: "ACT_FARMER_OR_HELPER",
      summary: "Independent-prototype disclosure accepted for a synthetic fixture.",
      payload: {
        disclosureVersion: DISCLOSURE_VERSION,
        fixtureId: fixture.fixtureId,
        dataLabel: "SYNTHETIC",
      },
      idempotencyKey: `${fixture.caseId}:disclosure:${DISCLOSURE_VERSION}`,
      createdAt: timestamp,
    });
    this.appendEvent(base, disclosure);
    return base;
  }

  private async reconcileAfterSyntheticUpdate(
    caseState: KisanSahayakCase,
  ): Promise<KisanSahayakCase> {
    const outputs = evaluateDependencies(caseState.status, {
      statePilot: caseState.fixture.stateScope?.statePilot,
      mockBankReturnReason: caseState.fixture.mockBankReturnReason,
    });
    const previousFailures = new Set(caseState.activeFailureIds);
    const activeFailures = outputs.map((output) => output.failureId);
    const resolved = [...previousFailures].filter(
      (failureId) => !activeFailures.includes(failureId),
    );
    caseState.resolvedFailureIds = [...new Set([...caseState.resolvedFailureIds, ...resolved])];
    caseState.activeFailureIds = activeFailures;
    caseState.diagnosis = outputs;

    const generatedTasks = createTasks(caseState.caseId, outputs);
    const existingByFailure = new Map(
      caseState.tasks.map((task) => [task.failureId, task] as const),
    );
    for (const existing of caseState.tasks) {
      if (!activeFailures.includes(existing.failureId) && existing.status !== "CLOSED") {
        existing.status = existing.userMarkedAt ? "CLOSED" : "SUPERSEDED";
      }
    }
    for (const generated of generatedTasks) {
      if (!existingByFailure.has(generated.failureId)) {
        caseState.tasks.push(generated);
      }
    }

    if (outputs.length === 0 && allPrerequisitesClear(caseState.status)) {
      caseState.currentPmkState = "PMK_LIFECYCLE_PREREQUISITES_VERIFIED";
      caseState.currentCaseState = "KS_CASE_WAITING_OFFICIAL_PROCESSING";
    } else if (
      outputs.every((output) => output.failureId === "PMK-F009" || output.failureId === "PMK-F011")
    ) {
      caseState.currentCaseState = "KS_CASE_WAITING_OFFICIAL_PROCESSING";
    } else {
      caseState.currentCaseState = "KS_CASE_WAITING_USER_OFFICIAL_ACTION";
    }

    const event = await createWorkflowEvent({
      caseId: caseState.caseId,
      eventType: "SYNTHETIC_STATUS_UPDATED",
      stateMachine: "KS_CASE",
      fromState: "KS_CASE_RECHECK_NEEDED",
      toState: caseState.currentCaseState,
      actorId: "SYSTEM",
      summary:
        outputs.length === 0
          ? "Synthetic recheck found visible prerequisites clear."
          : `Synthetic recheck found ${outputs.length} remaining blocker(s).`,
      payload: {
        activeFailureIds: activeFailures,
        resolvedFailureIds: resolved,
        ruleVersion: RULE_VERSION,
      },
      evidenceRefs: outputs.flatMap((output) => output.claimRefs),
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey: `${caseState.caseId}:recheck:${caseState.events.length}:${RULE_VERSION}`,
    });
    this.appendEvent(caseState, event);
    const ai = await explainStatus(caseState, outputs, caseState.languageCode, this.openAi);
    caseState.aiExplanation = ai.result;
    caseState.updatedAt = this.timestamp();
    return caseState;
  }

  private async notifyCaseSessions(
    caseState: KisanSahayakCase,
    templateId: SmsTemplateId,
    variables: Record<string, string>,
  ): Promise<void> {
    const sessions = (await this.repository.listSmsSessions()).filter(
      (session) => session.caseId === caseState.caseId && session.optInStatus === "OPTED_IN",
    );
    for (const session of sessions) {
      const recipient = await this.smsRecipientForPhoneHash(session.phoneHash);
      const message = await this.sendTemplate(
        session,
        templateId,
        variables,
        session.languageCode,
        recipient,
      );
      session.messages.push(message);
      session.currentSmsState = "KS_SMS_AWAITING_INTENT";
      await this.repository.saveSmsSession(session);
      caseState.messages = session.messages;
    }
    await this.repository.saveCase(caseState);
  }

  private async transitionCase(
    caseState: KisanSahayakCase,
    eventType: RegisteredEvent,
    toState: KisanSahayakCase["currentCaseState"],
    summary: string,
    idempotencyKey: string,
    payload: Record<string, unknown> = {},
    evidenceRefs: string[] = [],
  ): Promise<void> {
    const fromState = caseState.currentCaseState;
    caseState.currentCaseState = toState;
    const event = await createWorkflowEvent({
      caseId: caseState.caseId,
      eventType,
      stateMachine: "KS_CASE",
      fromState,
      toState,
      actorId: "SYSTEM",
      summary,
      payload,
      evidenceRefs,
      confidence: "PROTOTYPE_SYNTHETIC",
      idempotencyKey,
    });
    this.appendEvent(caseState, event);
  }

  private appendEvent(caseState: KisanSahayakCase, event: WorkflowEvent): void {
    if (!caseState.events.some((existing) => existing.idempotencyKey === event.idempotencyKey)) {
      caseState.events.push(event);
    }
  }

  private async adapterContext(
    caseState: KisanSahayakCase,
    adapterId: string,
    operation: string,
  ): Promise<AdapterRequestContext> {
    const requestPayloadHash = await sha256({
      caseId: caseState.caseId,
      adapterId,
      operation,
      fixtureVersion: FIXTURE_VERSION,
    });
    return {
      adapterLabel: "MOCKED",
      operation: `${adapterId}:${operation}`,
      caseId: caseState.caseId,
      idempotencyKey: `${caseState.caseId}:${adapterId}:${operation}:${FIXTURE_VERSION}`,
      requestPayloadHash,
      consentScope: "SYNTHETIC_DEMO_ONLY",
    };
  }

  private async sendTemplate(
    session: SmsSession,
    templateId: SmsTemplateId,
    variables: Record<string, string>,
    languageCode: LanguageCode,
    recipient?: string,
  ): Promise<SmsMessage> {
    const body = renderSmsTemplate(templateId, languageCode, variables);
    try {
      const message = await this.smsProvider.sendMessage(
        {
          smsSessionId: session.smsSessionId,
          provider: this.smsProvider.providerId,
          direction: "OUTBOUND",
          body,
          templateId,
          languageCode,
          deliveryState: "QUEUED",
          safetyResult: "PASS",
        },
        {
          to: recipient,
          idempotencyKey: `${session.smsSessionId}:${templateId}:${session.messages.length}`,
        },
      );
      this.metrics.increment("ks_sms_delivery_total", {
        delivery_state: message.deliveryState,
      });
      return message;
    } catch {
      return {
        smsMessageId: `SYNTH-SMS-MSG-${crypto.randomUUID()}`,
        smsSessionId: session.smsSessionId,
        provider: this.smsProvider.providerId,
        providerMessageId: `SIM-FAILED-${crypto.randomUUID()}`,
        direction: "OUTBOUND",
        body,
        templateId,
        languageCode,
        deliveryState: "FAILED",
        safetyResult: "PASS",
        createdAt: this.timestamp(),
      };
    }
  }

  private timestamp(): string {
    return this.now().toISOString();
  }
}

function allPrerequisitesClear(flags: StatusFlags): boolean {
  return (
    flags.stateVerificationStatus === "APPROVED" &&
    flags.landSeedingStatus === "SEEDED" &&
    flags.eKycStatus === "DONE" &&
    flags.aadhaarBankStatus === "MAPPER_ACTIVE" &&
    (!flags.bankAccountStatus || flags.bankAccountStatus === "VALID") &&
    (!flags.aadhaarStatus || flags.aadhaarStatus === "ACTIVE") &&
    flags.physicalVerificationStatus !== "PENDING" &&
    flags.exclusionStatus !== "CONFIRMED"
  );
}

function isPacketReady(caseState: KisanSahayakCase): boolean {
  if (
    caseState.activeFailureIds.some((failureId) =>
      ["PMK-F008", "PMK-F009", "PMK-F011", "PMK-F012", "PMK-F014", "PMK-F015"].includes(failureId),
    )
  ) {
    return true;
  }
  return (
    caseState.activeFailureIds.length > 0 &&
    caseState.tasks.length > 0 &&
    caseState.tasks.every((task) => !["OPEN", "IN_PROGRESS"].includes(task.status))
  );
}

function adapterForFailure(failureId: FailureId): string {
  const map: Partial<Record<FailureId, string>> = {
    "PMK-F001": "mockEkyc",
    "PMK-F002": "mockLandRecord",
    "PMK-F003": "mockBankMapper",
    "PMK-F004": "mockBankMapper",
    "PMK-F005": "mockBankMapper",
    "PMK-F006": "mockBankMapper",
    "PMK-F007": "mockPmkisanStatus",
    "PMK-F010": "mockPfmsPayment",
    "PMK-F012": "mockGrievancePacket",
    "PMK-F013": "mockPmkisanStatus",
    "PMK-F015": "mockGrievancePacket",
  };
  return map[failureId] ?? "mockPmkisanStatus";
}

function actorForFailure(failureId: FailureId) {
  const map: Partial<
    Record<
      FailureId,
      | "ACT_CSC_OR_ASSISTED_CHANNEL"
      | "ACT_STATE_UT_LOCAL_OFFICE"
      | "ACT_BANK_NPCI"
      | "ACT_PFMS"
      | "ACT_GRIEVANCE_CHANNEL"
    >
  > = {
    "PMK-F001": "ACT_CSC_OR_ASSISTED_CHANNEL",
    "PMK-F002": "ACT_STATE_UT_LOCAL_OFFICE",
    "PMK-F003": "ACT_BANK_NPCI",
    "PMK-F004": "ACT_STATE_UT_LOCAL_OFFICE",
    "PMK-F005": "ACT_BANK_NPCI",
    "PMK-F006": "ACT_BANK_NPCI",
    "PMK-F007": "ACT_STATE_UT_LOCAL_OFFICE",
    "PMK-F010": "ACT_PFMS",
    "PMK-F013": "ACT_STATE_UT_LOCAL_OFFICE",
    "PMK-F015": "ACT_GRIEVANCE_CHANNEL",
  };
  return map[failureId] ?? "ACT_STATE_UT_LOCAL_OFFICE";
}

function paymentEventSummary(event: RegisteredEvent): string {
  const summaries: Partial<Record<RegisteredEvent, string>> = {
    FTO_SIGNED: "Mock State FTO signed for the synthetic installment.",
    SANCTION_ORDER_ISSUED: "Mock sanction order issued.",
    PAYMENT_FILE_SENT: "Mock payment file sent into PFMS processing.",
    BANK_RESPONSE_WAITING: "Mock payment is waiting for a bank response.",
    BANK_RESPONSE_SUCCESS: "Mock bank response credited the synthetic installment.",
  };
  return summaries[event] ?? `Mock payment event ${event} applied.`;
}

function routeAiIntent(
  parsed: ParsedSmsCommand,
  intent: IntentResult["intent"],
  confidence: number,
): ParsedSmsCommand {
  if (!["UNKNOWN", "AMBIGUOUS"].includes(parsed.command) || confidence < 0.75) {
    return parsed;
  }
  const commandByIntent: Partial<Record<IntentResult["intent"], SmsCommand>> = {
    PAYMENT_NOT_RECEIVED: "INTENT_PAYMENT_STOPPED",
    EKYC_HELP: "INTENT_EKYC",
    BANK_MAPPING_HELP: "INTENT_BANK_MAPPING",
    LAND_SEEDING_HELP: "INTENT_LAND_SEEDING",
    GRIEVANCE_HELP: "INTENT_GRIEVANCE",
    STATUS: "STATUS",
    HELP: "HELP",
  };
  const command = commandByIntent[intent];
  return command
    ? {
        ...parsed,
        command,
        confidence,
        matchedIntents: [command],
      }
    : parsed;
}

function shouldPrepareCaseFor(command: SmsCommand): boolean {
  return [
    "STATUS",
    "INTENT_PAYMENT_STOPPED",
    "INTENT_EKYC",
    "INTENT_BANK_MAPPING",
    "INTENT_LAND_SEEDING",
    "INTENT_GRIEVANCE",
  ].includes(command);
}

function safeInboundSummary(
  parsed: ParsedSmsCommand,
  resolvedIntent: string,
  originalBody: string,
): string {
  if (parsed.safetyResult === "BLOCKED") {
    return "[Sensitive or live request blocked]";
  }
  const safeCommands: Partial<Record<SmsCommand, string>> = {
    STOP: "STOP",
    START: "START",
    HELP: "HELP",
    CALL: "CALL",
    MENU: "MENU",
    YES: "YES",
    NO: "NO",
    DONE: "DONE",
    DONE_EKYC: "eKYC step completed",
    DONE_BANK: "Bank step completed",
    DONE_LAND: "Land step completed",
    CHECK: "CHECK",
    STATUS: "STATUS",
    OPTION_1: "1",
    OPTION_2: "2",
    OPTION_3: "3",
    OPTION_4: "4",
  };
  const normalizedEcho = originalBody.trim().replace(/\s+/gu, " ");
  const allowedNaturalEchoes = new Set([
    "pm kisan ka paisa nahi aaya",
    "paisa abhi tak nahi mila",
    "mere ko pm kisan ka installment nahi mila",
    "pm kisan payment nahi aaya",
    "bhai paisa kab ayega",
    "payment nahi mila",
    "check my payment",
    "pm kisan payment not received",
    "पीएम किसान का पैसा नहीं आया",
    "पीएम किसान भुगतान नहीं मिला",
  ]);
  if (
    parsed.safetyResult === "PASS" &&
    normalizedEcho.length <= 160 &&
    allowedNaturalEchoes.has(normalizedEcho.toLocaleLowerCase("en-IN"))
  ) {
    return normalizedEcho;
  }
  return (
    safeCommands[parsed.command] ??
    `[Safe demo summary: ${resolvedIntent.toLowerCase().replaceAll("_", " ")}]`
  );
}

export const SERVICE_COPY = {
  disclaimer: DISCLAIMER,
  warning: SENSITIVE_DATA_WARNING,
  watermark: SYNTHETIC_WATERMARK,
} as const;
