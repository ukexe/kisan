import { type OpenAiConfiguration, resolveCitizenServiceIntent } from "@ks/ai-orchestration";
import {
  type CreateSyntheticServiceRequestInput,
  CreateSyntheticServiceRequestSchema,
  SyntheticServiceRequestSchema,
} from "@ks/api-contract";
import {
  CITIZEN_FIXTURE_VERSION,
  CITIZEN_PORTAL_SCHEMA_VERSION,
  type CitizenRouteResult,
  type CitizenServiceDefinition,
  type LanguageCode,
  type ServiceId,
  type SyntheticCitizenAccount,
  type SyntheticServiceRequest,
  type SyntheticServiceRequestStatus,
  type SyntheticServiceRequestTransition,
} from "@ks/domain";
import { sha256 } from "@ks/observability";
import { scanUserInput } from "@ks/safety";
import {
  createSyntheticCitizenAccount,
  getSyntheticGeography,
  listCitizenKnowledge,
  listCitizenResources,
  listCitizenServices,
  listSyntheticContacts,
} from "@ks/synthetic-fixtures";
import type { KisanSahayakRepository } from "./repository";
import { ServiceError } from "./service";

export interface CitizenPortalConfiguration {
  now?: () => Date;
  openAi?: OpenAiConfiguration;
}

const ROUTING_RULES: ReadonlyArray<{ serviceId: ServiceId; phrases: readonly string[] }> = [
  {
    serviceId: "PAYMENT_RECOVERY",
    phrases: [
      "pm kisan ka paisa nahi aaya",
      "paisa nahi aaya",
      "payment not received",
      "installment did not come",
      "पीएम किसान का पैसा नहीं आया",
      "पैसा नहीं आया",
    ],
  },
  {
    serviceId: "MOBILE_CORRECTION",
    phrases: [
      "mobile number change karna hai",
      "change mobile number",
      "mobile correction",
      "मोबाइल नंबर बदलना है",
    ],
  },
  {
    serviceId: "NAME_CORRECTION",
    phrases: ["naam galat hai", "name is wrong", "name correction", "नाम गलत है"],
  },
  {
    serviceId: "REGISTRATION",
    phrases: [
      "naya farmer register karna hai",
      "new farmer registration",
      "register new farmer",
      "नया किसान पंजीकरण",
    ],
  },
  {
    serviceId: "BENEFICIARY_DISCOVERY",
    phrases: [
      "mere gaon ki beneficiary list dekhni hai",
      "village beneficiary list",
      "beneficiary list",
      "लाभार्थी सूची",
    ],
  },
  {
    serviceId: "EKYC",
    phrases: ["ekyc karna hai", "ekyc help", "ekyc pending", "ई केवाईसी सहायता"],
  },
  {
    serviceId: "GRIEVANCE",
    phrases: ["grievance help", "complaint draft", "shikayat karni hai", "शिकायत सहायता"],
  },
] as const;

const ALLOWED_TRANSITIONS: Readonly<
  Record<
    SyntheticServiceRequestStatus,
    Partial<Record<SyntheticServiceRequestTransition, SyntheticServiceRequestStatus>>
  >
> = {
  SUBMITTED_TO_DEMO: {
    START_DEMO_REVIEW: "IN_REVIEW_DEMO",
    CANCEL_DEMO: "CANCELLED_DEMO",
  },
  IN_REVIEW_DEMO: {
    REQUEST_DEMO_ACTION: "ACTION_REQUIRED_DEMO",
    COMPLETE_DEMO: "COMPLETED_DEMO",
    CANCEL_DEMO: "CANCELLED_DEMO",
  },
  ACTION_REQUIRED_DEMO: {
    RESUME_DEMO_REVIEW: "IN_REVIEW_DEMO",
    COMPLETE_DEMO: "COMPLETED_DEMO",
    CANCEL_DEMO: "CANCELLED_DEMO",
  },
  COMPLETED_DEMO: {},
  CANCELLED_DEMO: {},
};

export class CitizenPortalService {
  private readonly now: () => Date;
  private readonly openAi: OpenAiConfiguration;

  constructor(
    private readonly repository: KisanSahayakRepository,
    configuration: CitizenPortalConfiguration = {},
  ) {
    this.now = configuration.now ?? (() => new Date());
    this.openAi = configuration.openAi ?? {};
  }

  async bootstrap(
    reviewerRunId: string,
    languageCode: LanguageCode = "hi-Latn",
  ): Promise<SyntheticCitizenAccount> {
    const runId = normalizeRunId(reviewerRunId);
    const existing = await this.repository.getCitizenAccount(runId);
    if (existing) {
      return existing;
    }
    const account = createSyntheticCitizenAccount(runId, languageCode);
    await this.repository.saveCitizenAccount(account);
    return account;
  }

  listServices(query?: string): CitizenServiceDefinition[] {
    const services = listCitizenServices();
    if (!query?.trim()) {
      return services;
    }
    if (query.length > 240) {
      throw new ServiceError(
        "KS_ERR_REQUEST_TOO_LARGE",
        "Citizen service search is limited to 240 characters.",
      );
    }
    assertSafeText(query, "");
    return rankServices(services, query)
      .filter((candidate) => candidate.score > 0)
      .map((candidate) => candidate.service);
  }

  async route(query: string, requestedLanguage?: LanguageCode): Promise<CitizenRouteResult> {
    if (!query.trim()) {
      throw new ServiceError("KS_ERR_INVALID_REQUEST", "Citizen routing query is required.");
    }
    if (query.length > 240) {
      throw new ServiceError(
        "KS_ERR_REQUEST_TOO_LARGE",
        "Citizen routing query is limited to 240 characters.",
      );
    }
    assertSafeText(query, "");
    const normalizedQuery = normalizePhrase(query);
    const languageCode = requestedLanguage ?? detectLanguage(query);
    for (const rule of ROUTING_RULES) {
      if (
        rule.phrases.some((phrase) => {
          const normalizedPhrase = normalizePhrase(phrase);
          return (
            normalizedQuery === normalizedPhrase ||
            normalizedQuery.includes(normalizedPhrase) ||
            normalizedPhrase.includes(normalizedQuery)
          );
        })
      ) {
        const alternatives = this.listServices(query)
          .map((service) => service.serviceId)
          .filter((serviceId) => serviceId !== rule.serviceId)
          .slice(0, 3);
        return {
          query: query.trim(),
          languageCode,
          serviceId: rule.serviceId,
          confidence: 0.99,
          source: "DETERMINISTIC_PHRASE",
          alternatives,
        };
      }
    }

    const ranked = rankServices(listCitizenServices(), query);
    const best = ranked[0];
    if (best && best.score >= 0.3) {
      return {
        query: query.trim(),
        languageCode,
        serviceId: best.service.serviceId,
        confidence: Math.min(0.9, Number(best.score.toFixed(2))),
        source: "CATALOG_SEARCH",
        alternatives: ranked.slice(1, 4).map((candidate) => candidate.service.serviceId),
      };
    }
    const ai = await resolveCitizenServiceIntent(query, this.openAi);
    if (ai.result.serviceId && ai.result.confidence >= 0.7) {
      return {
        query: query.trim(),
        languageCode: requestedLanguage ?? ai.result.language,
        serviceId: ai.result.serviceId,
        confidence: ai.result.confidence,
        source: "OPENAI_STRUCTURED",
        alternatives: (["FAQ", "POC"] as ServiceId[]).filter(
          (serviceId) => serviceId !== ai.result.serviceId,
        ),
      };
    }
    return {
      query: query.trim(),
      languageCode,
      serviceId: null,
      confidence: 0,
      source: "NO_MATCH",
      alternatives: ["FAQ", "POC"],
    };
  }

  getKnowledge() {
    return listCitizenKnowledge();
  }

  getGeography() {
    return getSyntheticGeography();
  }

  getContacts() {
    return listSyntheticContacts();
  }

  getResources() {
    return listCitizenResources();
  }

  async listServiceRequests(reviewerRunId: string): Promise<SyntheticServiceRequest[]> {
    return this.repository.listServiceRequests(normalizeRunId(reviewerRunId));
  }

  async getServiceRequest(
    reviewerRunId: string,
    serviceRequestId: string,
  ): Promise<SyntheticServiceRequest> {
    const runId = normalizeRunId(reviewerRunId);
    assertOwnedResource(serviceRequestId, runId);
    const request = await this.repository.getServiceRequest(runId, serviceRequestId);
    if (!request) {
      throw new ServiceError(
        "KS_ERR_CASE_NOT_FOUND",
        `Synthetic service request ${serviceRequestId} was not found.`,
      );
    }
    return request;
  }

  async createServiceRequest(
    reviewerRunId: string,
    input: CreateSyntheticServiceRequestInput,
    idempotencyKey: string,
  ): Promise<{ request: SyntheticServiceRequest; replayed: boolean }> {
    const runId = normalizeRunId(reviewerRunId);
    const key = normalizeIdempotencyKey(idempotencyKey);
    const parsed = CreateSyntheticServiceRequestSchema.parse(input);
    assertOwnedResource(parsed.accountId, runId);
    assertSafeStoredValue(parsed.safePayload, runId);

    const account = await this.bootstrap(runId);
    if (account.accountId !== parsed.accountId) {
      throw new ServiceError(
        "KS_ERR_AUTH_REQUIRED",
        "Synthetic account does not belong to this reviewer run.",
      );
    }
    assertPayloadOwnership(parsed, account);

    const existingRequests = await this.repository.listServiceRequests(runId);
    const requestHash = await sha256({
      accountId: parsed.accountId,
      type: parsed.type,
      serviceId: parsed.serviceId,
      safePayload: parsed.safePayload,
    });
    const replay = existingRequests.find((request) => request.idempotencyKey === key);
    if (replay) {
      if (replay.requestHash !== requestHash) {
        throw new ServiceError(
          "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
          "The same Idempotency-Key was used for a different citizen request.",
        );
      }
      return { request: replay, replayed: true };
    }
    if (existingRequests.length >= 50) {
      throw new ServiceError(
        "KS_ERR_RATE_LIMITED",
        "This synthetic reviewer run already has the maximum number of service requests.",
      );
    }
    if (parsed.type === "GRIEVANCE") {
      const duplicate = existingRequests.find(
        (request) =>
          request.type === "GRIEVANCE" &&
          !["COMPLETED_DEMO", "CANCELLED_DEMO"].includes(request.status) &&
          request.safePayload.category === parsed.safePayload.category &&
          normalizePhrase(request.safePayload.subject) ===
            normalizePhrase(parsed.safePayload.subject),
      );
      if (duplicate) {
        throw new ServiceError(
          "KS_ERR_INVALID_STATE",
          "A matching active synthetic grievance already exists.",
          { existingReference: duplicate.reference },
        );
      }
    }

    const timestamp = this.timestamp();
    const identityHash = await sha256({ runId, key, requestHash });
    const token = identityHash.slice(-12).toUpperCase();
    const common = {
      serviceRequestId: `SYNTH-SERVICE-REQUEST-RUN-${runId}-${token}`,
      reference: `DEMO-REFERENCE-RUN-${runId}-${token}`,
      reviewerRunId: runId,
      accountId: account.accountId,
      dataLabel: "SYNTHETIC" as const,
      schemaVersion: CITIZEN_PORTAL_SCHEMA_VERSION,
      fixtureVersion: CITIZEN_FIXTURE_VERSION,
      version: 1,
      status: "SUBMITTED_TO_DEMO" as const,
      step: 1,
      currentStep: {
        code: "DEMO_SUBMISSION_RECORDED",
        label: "Submitted to the synthetic demo only",
      },
      receipt: {
        receiptId: `DEMO-RECEIPT-RUN-${runId}-${token}`,
        submissionStatus: "SUBMITTED_TO_DEMO" as const,
        issuedAt: timestamp,
      },
      filedStatus: "NOT_FILED_IN_PROTOTYPE" as const,
      submissionChannel: "SUBMITTED_TO_DEMO" as const,
      timeline: [
        {
          timelineId: `SYNTH-TIMELINE-RUN-${runId}-${token}-CREATED`,
          status: "SUBMITTED_TO_DEMO" as const,
          step: 1,
          label: "Demo request recorded; no official filing occurred",
          at: timestamp,
        },
      ],
      audit: [
        {
          auditId: `SYNTH-AUDIT-RUN-${runId}-${token}-CREATED`,
          actor: "SYNTHETIC_REVIEWER" as const,
          action: "CREATED" as const,
          toStatus: "SUBMITTED_TO_DEMO" as const,
          idempotencyKey: key,
          at: timestamp,
        },
      ],
      idempotencyKey: key,
      requestHash,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const request = buildRequest(parsed, common);
    SyntheticServiceRequestSchema.parse(request);
    await this.repository.saveServiceRequest(request);

    if (!account.serviceRequestRefs.includes(request.serviceRequestId)) {
      account.serviceRequestRefs.push(request.serviceRequestId);
      account.notifications.unshift({
        notificationId: `SYNTH-NOTICE-RUN-${runId}-${token}`,
        kind: "SERVICE_REQUEST",
        title: "Demo service request recorded",
        message: `${request.reference} is submitted to the demo and not filed officially.`,
        createdAt: timestamp,
        read: false,
      });
      account.version += 1;
      account.updatedAt = timestamp;
      await this.repository.saveCitizenAccount(account);
    }
    return { request, replayed: false };
  }

  async transitionServiceRequest(
    reviewerRunId: string,
    serviceRequestId: string,
    transition: SyntheticServiceRequestTransition,
    idempotencyKey: string,
    note?: string,
  ): Promise<{ request: SyntheticServiceRequest; replayed: boolean }> {
    const runId = normalizeRunId(reviewerRunId);
    const key = normalizeIdempotencyKey(idempotencyKey);
    assertOwnedResource(serviceRequestId, runId);
    if (note) {
      assertSafeStoredValue(note, runId);
    }
    const request = await this.getServiceRequest(runId, serviceRequestId);
    const replay = request.audit.find((entry) => entry.idempotencyKey === key);
    if (replay) {
      if (replay.action !== transition) {
        throw new ServiceError(
          "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
          "The same Idempotency-Key was used for a different service-request transition.",
        );
      }
      return { request, replayed: true };
    }

    const nextStatus = ALLOWED_TRANSITIONS[request.status][transition];
    if (!nextStatus) {
      throw new ServiceError(
        "KS_ERR_INVALID_TRANSITION",
        `Transition ${transition} is not allowed from ${request.status}.`,
      );
    }
    const timestamp = this.timestamp();
    const transitionHash = await sha256({ serviceRequestId, transition, key });
    const token = transitionHash.slice(-12).toUpperCase();
    const previousStatus = request.status;
    request.status = nextStatus;
    request.step += 1;
    request.currentStep = stepFor(nextStatus);
    request.version += 1;
    request.updatedAt = timestamp;
    request.timeline.push({
      timelineId: `SYNTH-TIMELINE-RUN-${runId}-${token}`,
      status: nextStatus,
      step: request.step,
      label: note ? `Mock transition recorded: ${note}` : request.currentStep.label,
      at: timestamp,
    });
    request.audit.push({
      auditId: `SYNTH-AUDIT-RUN-${runId}-${token}`,
      actor: "SYNTHETIC_REVIEWER",
      action: transition,
      fromStatus: previousStatus,
      toStatus: nextStatus,
      idempotencyKey: key,
      at: timestamp,
    });
    SyntheticServiceRequestSchema.parse(request);
    await this.repository.saveServiceRequest(request);
    return { request, replayed: false };
  }

  private timestamp(): string {
    return this.now().toISOString();
  }
}

function buildRequest(
  input: CreateSyntheticServiceRequestInput,
  common: Omit<SyntheticServiceRequest, "type" | "serviceId" | "safePayload">,
): SyntheticServiceRequest {
  switch (input.type) {
    case "REGISTRATION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "MOBILE_CORRECTION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "NAME_CORRECTION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "MISSING_INFORMATION_CORRECTION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "GRIEVANCE":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "EKYC":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "REFUND":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "SURRENDER":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "REVOCATION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "STATE_TRANSFER":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
    case "P2_ACTION":
      return {
        ...common,
        type: input.type,
        serviceId: input.serviceId,
        safePayload: input.safePayload,
      };
  }
}

function assertPayloadOwnership(
  input: CreateSyntheticServiceRequestInput,
  account: SyntheticCitizenAccount,
): void {
  const runMarker = `RUN-${account.reviewerRunId}`;
  switch (input.type) {
    case "REGISTRATION":
      if (!input.safePayload.farmerAlias.includes(runMarker)) {
        throw ownershipError();
      }
      break;
    case "MOBILE_CORRECTION":
      if (
        input.safePayload.currentMobileToken !== account.profile.mobileToken ||
        !input.safePayload.requestedMobileToken.includes(runMarker)
      ) {
        throw ownershipError();
      }
      break;
    case "NAME_CORRECTION":
      if (
        input.safePayload.currentNameAlias !== account.profile.farmerAlias ||
        !input.safePayload.requestedNameAlias.includes(runMarker)
      ) {
        throw ownershipError();
      }
      break;
    case "EKYC":
      if (input.safePayload.identityToken !== account.profile.identityToken) {
        throw ownershipError();
      }
      break;
    case "REFUND":
      if (
        !account.installments.some(
          (installment) => installment.installmentId === input.safePayload.installmentId,
        )
      ) {
        throw ownershipError();
      }
      break;
    case "REVOCATION":
      if (!input.safePayload.surrenderRequestRef.includes(runMarker)) {
        throw ownershipError();
      }
      break;
    case "MISSING_INFORMATION_CORRECTION":
    case "GRIEVANCE":
    case "SURRENDER":
    case "STATE_TRANSFER":
    case "P2_ACTION":
      break;
  }
}

function ownershipError(): ServiceError {
  return new ServiceError(
    "KS_ERR_AUTH_REQUIRED",
    "Citizen request tokens do not belong to this synthetic reviewer account.",
  );
}

function assertSafeStoredValue(value: unknown, reviewerRunId: string): void {
  if (typeof value === "string") {
    assertSafeText(value, reviewerRunId);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      assertSafeStoredValue(item, reviewerRunId);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) {
      assertSafeStoredValue(item, reviewerRunId);
    }
  }
}

function assertSafeText(value: string, reviewerRunId: string): void {
  const trimmed = value.trim();
  const conspicuousToken = /^(?:SYNTH|DEMO)-[A-Z0-9-]+$/u.test(trimmed);
  const scanTarget =
    conspicuousToken && reviewerRunId ? trimmed.replaceAll(reviewerRunId, "SYNTHRUN") : trimmed;
  const scan = scanUserInput(scanTarget);
  if (scan.safetyResult === "BLOCKED") {
    throw new ServiceError(
      scan.blockedCategories.includes("LIVE_INTEGRATION_REQUEST")
        ? "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
        : "KS_ERR_REAL_IDENTIFIER_BLOCKED",
      scan.userMessage,
      { categories: scan.blockedCategories },
    );
  }
  if (!conspicuousToken && /(?:\d[\s-]?){8,}/u.test(trimmed)) {
    throw new ServiceError(
      "KS_ERR_REAL_IDENTIFIER_BLOCKED",
      "Numeric identity, phone, bank, or registration-like values are not accepted.",
    );
  }
}

function normalizeRunId(value: string): string {
  const runId = value.toUpperCase();
  if (!/^[A-Z0-9]{12,16}$/u.test(runId)) {
    throw new ServiceError("KS_ERR_INVALID_REQUEST", "Invalid synthetic reviewer run ID.");
  }
  return runId;
}

function assertOwnedResource(resourceId: string, reviewerRunId: string): void {
  if (!resourceId.toUpperCase().includes(`RUN-${reviewerRunId}`)) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "That synthetic citizen resource belongs to a different reviewer run.",
    );
  }
}

function normalizeIdempotencyKey(value: string): string {
  const key = value.trim();
  if (!/^[A-Za-z0-9:_-]{1,240}$/u.test(key)) {
    throw new ServiceError(
      "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
      "A bounded Idempotency-Key is required for this citizen mutation.",
    );
  }
  return key;
}

function stepFor(status: SyntheticServiceRequestStatus): {
  code: string;
  label: string;
} {
  const steps: Record<SyntheticServiceRequestStatus, { code: string; label: string }> = {
    SUBMITTED_TO_DEMO: {
      code: "DEMO_SUBMISSION_RECORDED",
      label: "Submitted to the synthetic demo only",
    },
    IN_REVIEW_DEMO: {
      code: "DEMO_REVIEW",
      label: "Synthetic review in progress",
    },
    ACTION_REQUIRED_DEMO: {
      code: "DEMO_ACTION_REQUIRED",
      label: "Synthetic reviewer action required",
    },
    COMPLETED_DEMO: {
      code: "DEMO_COMPLETED",
      label: "Synthetic request completed inside the demo",
    },
    CANCELLED_DEMO: {
      code: "DEMO_CANCELLED",
      label: "Synthetic request cancelled",
    },
  };
  return steps[status];
}

function normalizePhrase(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-IN")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

function detectLanguage(value: string): LanguageCode {
  if (/[\u0900-\u097F]/u.test(value)) {
    return "hi";
  }
  return /\b(?:hai|karna|nahi|naam|gaon|paisa|dekhni|naya|kist)\b/iu.test(value) ? "hi-Latn" : "en";
}

function rankServices(
  services: CitizenServiceDefinition[],
  query: string,
): Array<{ service: CitizenServiceDefinition; score: number }> {
  const normalizedQuery = normalizePhrase(query);
  const queryTokens = new Set(normalizedQuery.split(" ").filter(Boolean));
  return services
    .map((service) => {
      const candidates = [
        service.title,
        service.titleHi,
        service.summary,
        ...service.searchPhrases,
      ].map(normalizePhrase);
      let score = 0;
      for (const candidate of candidates) {
        if (candidate === normalizedQuery) {
          score = Math.max(score, 1);
          continue;
        }
        if (candidate.includes(normalizedQuery) || normalizedQuery.includes(candidate)) {
          score = Math.max(score, 0.85);
        }
        const candidateTokens = new Set(candidate.split(" ").filter(Boolean));
        const overlap = [...queryTokens].filter((token) => candidateTokens.has(token)).length;
        if (queryTokens.size > 0) {
          score = Math.max(score, overlap / queryTokens.size);
        }
      }
      return { service, score };
    })
    .sort(
      (left, right) =>
        right.score - left.score || left.service.serviceId.localeCompare(right.service.serviceId),
    );
}
