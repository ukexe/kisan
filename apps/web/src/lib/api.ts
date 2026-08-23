import type {
  KisanSahayakCase,
  LanguageCode,
  SmsMessage,
  SmsSession,
  WorkflowEvent,
} from "@ks/domain";
import type { DependencyNode } from "@ks/rules-engine";

export interface ApiEnvelope<T> {
  requestId: string;
  dataLabel: "SYNTHETIC";
  adapterLabel?: "MOCKED";
  disclaimer: string;
  result: T;
  warnings: string[];
  trace: {
    caseId?: string;
    ruleVersion?: string;
    eventIds: string[];
    claimRefs: string[];
  };
}

export interface ReviewerAccess {
  token: string;
  runId: string;
  expiresAt: string;
  username: string;
  role: "SYNTHETIC_REVIEWER";
}

let activeReviewerAccess: ReviewerAccess | undefined;

export function loadReviewerAccess(): ReviewerAccess | undefined {
  return activeReviewerAccess;
}

export function storeReviewerAccess(access: ReviewerAccess | undefined): void {
  activeReviewerAccess = access;
}

export interface FixtureSummary {
  fixtureId: string;
  caseSeed: string;
  caseAlias: string;
  title: string;
  summary: string;
  failureIds: string[];
  startingPmkState: string;
  languageCode: LanguageCode;
  warning?: string;
}

export interface CaseSummary {
  caseId: string;
  caseAlias: string;
  fixtureId: string;
  title: string;
  currentCaseState: string;
  currentPmkState: string;
  activeFailureIds: string[];
  openTasks: number;
  updatedAt: string;
  dataLabel: "SYNTHETIC";
}

export type CaseDetail = KisanSahayakCase & {
  dependencyGraph: DependencyNode[];
};

export interface DashboardData {
  cases: {
    total: number;
    active: number;
    paymentCreditedSynthetic: number;
    packetReady: number;
  };
  blockers: Array<{ failureId: string; count: number }>;
  tasks: { open: number; userMarked: number; complete: number };
  sms: { provider: string; label: string; sessions: number; messages: number };
  integrations: Array<{ id: string; label: string; status: string }>;
  ai: {
    provider: string;
    configured: boolean;
    fallbackReady: boolean;
    authority: string;
  };
  repository: {
    storage: string;
    ready: boolean;
    caseCount: number;
    sessionCount: number;
    detail: string;
  };
  metrics: Array<{ metric: string; value: number }>;
  disclosure: string;
}

export interface LiveSmsFeed {
  mode: "SYNTHETIC_DEMO" | "LIVE_SMS";
  configured: boolean;
  provider: string;
  publicNumber: string | null;
  messages: Array<{
    direction: "INBOUND" | "OUTBOUND";
    body: string;
    parsedIntent?: string;
    languageCode: LanguageCode;
    deliveryState: string;
    createdAt: string;
  }>;
  stages: Array<{
    key: string;
    label: string;
    status: string;
    at: string;
  }>;
  actions: Array<{
    title: string;
    who: string;
    ask: string;
    next: string;
    status: string;
  }>;
  serviceRoute: {
    serviceId: string;
    label: string;
    path: string;
  } | null;
  updatedAt: string | null;
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly safeUserMessage: string;

  constructor(code: string, message: string, safeUserMessage: string) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.safeUserMessage = safeUserMessage;
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response | undefined;
  let networkError: Error | undefined;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const headers = new Headers(init?.headers);
      const reviewer = loadReviewerAccess();
      if (reviewer?.token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${reviewer.token}`);
      }
      response = await fetch(path, { ...init, headers });
      if (response.ok || response.status < 500 || attempt === 1) {
        break;
      }
    } catch (caught) {
      networkError = caught instanceof Error ? caught : new Error("Network request failed.");
      if (attempt === 1) {
        break;
      }
    }
    await new Promise((resolve) => window.setTimeout(resolve, 350));
  }
  if (!response) {
    throw new ApiClientError(
      "KS_ERR_NETWORK",
      networkError?.message ?? "Network request failed.",
      "The demo service is temporarily unavailable. Please retry the synthetic step.",
    );
  }
  const payload: unknown = await response.json();
  if (!response.ok) {
    if (
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      payload.error &&
      typeof payload.error === "object"
    ) {
      const error = payload.error as Record<string, unknown>;
      throw new ApiClientError(
        typeof error.code === "string" ? error.code : "KS_ERR_UNKNOWN",
        typeof error.message === "string" ? error.message : "Request failed.",
        typeof error.safeUserMessage === "string"
          ? error.safeUserMessage
          : "The synthetic demo could not complete that step.",
      );
    }
    throw new ApiClientError(
      "KS_ERR_NETWORK",
      `Request failed with HTTP ${response.status}.`,
      "The demo service is temporarily unavailable.",
    );
  }
  return (payload as ApiEnvelope<T>).result;
}

function mutation(
  body: unknown,
  label: "SYNTHETIC" | "MOCKED" | "SYNTHETIC_SMS_SIMULATOR",
  key: string = crypto.randomUUID(),
): RequestInit {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": `web-demo:${key}`,
      "X-KS-Request-Label": label,
      "X-KS-Disclosure-Version": "ks-disclosure-2026-08-18",
      "X-KS-Client": "web-demo",
    },
    body: JSON.stringify(body),
  };
}

export const ksApi = {
  async login(username: string, password: string): Promise<ReviewerAccess> {
    return api<ReviewerAccess>("/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  },

  async reviewerSession(): Promise<{
    authenticated: true;
    runId: string;
    expiresAt: string;
    role: "KS_REVIEWER";
  }> {
    return api("/v1/auth/session");
  },

  async resetReviewerRun(): Promise<ReviewerAccess> {
    return api("/v1/auth/reset-run", mutation({ requestLabel: "SYNTHETIC" }, "SYNTHETIC"));
  },

  async fixtures(): Promise<FixtureSummary[]> {
    return (await api<{ fixtures: FixtureSummary[] }>("/v1/demo-fixtures")).fixtures;
  },

  async cases(): Promise<CaseSummary[]> {
    return (await api<{ cases: CaseSummary[] }>("/v1/cases")).cases;
  },

  async case(caseIdOrAlias: string): Promise<CaseDetail> {
    return api<CaseDetail>(`/v1/cases/${encodeURIComponent(caseIdOrAlias)}`);
  },

  async prepareCase(caseId: string): Promise<void> {
    await api(
      `/v1/cases/${encodeURIComponent(caseId)}/diagnosis`,
      mutation(
        {
          requestLabel: "SYNTHETIC",
          statusSnapshotId: `SYNTH-SNAPSHOT-${caseId.slice(-3)}`,
          ruleVersion: "ks-rules-2026-08-18.v1",
        },
        "SYNTHETIC",
      ),
    );
  },

  async dashboard(): Promise<DashboardData> {
    return api<DashboardData>("/v1/dashboard");
  },

  async createCase(
    fixtureId: string,
    languageCode: LanguageCode,
    demoRunId: string,
  ): Promise<KisanSahayakCase> {
    return api<KisanSahayakCase>(
      "/v1/cases",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          fixtureId,
          languageCode,
          demoRunId,
          disclosureAccepted: true,
          disclosureVersion: "ks-disclosure-2026-08-18",
          clientContext: { channel: "web-demo" },
        },
        "SYNTHETIC",
        `create:${fixtureId}:${demoRunId}`,
      ),
    );
  },

  async createSmsSession(
    caseId: string,
    phoneHash: string,
    languageCode: LanguageCode,
  ): Promise<SmsSession> {
    return (
      await api<{ session: SmsSession }>(
        "/v1/sms/sessions",
        mutation(
          {
            requestLabel: "SYNTHETIC_SMS_SIMULATOR",
            caseId,
            phoneHash,
            languageCode,
            optInSource: "WEB_DEMO",
          },
          "SYNTHETIC_SMS_SIMULATOR",
        ),
      )
    ).session;
  },

  async smsSessionForCase(caseId: string): Promise<SmsSession | undefined> {
    return (
      (
        await api<{ session: SmsSession | null }>(
          `/v1/cases/${encodeURIComponent(caseId)}/sms-session`,
        )
      ).session ?? undefined
    );
  },

  async sendSms(
    body: string,
    fixtureId: string,
    phoneHash: string,
    languageCode: LanguageCode,
  ): Promise<{
    duplicate: boolean;
    parsedIntent: string;
    caseState: KisanSahayakCase;
    session: SmsSession;
    inbound: SmsMessage;
    outbound: SmsMessage;
    aiIntentSource: string;
    intentConfidence: number;
    languageCode: LanguageCode;
  }> {
    return api(
      "/v1/sms/inbound",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          provider: "simulator",
          providerMessageId: `SIM-IN-${crypto.randomUUID()}`,
          phoneHash,
          body,
          receivedAt: new Date().toISOString(),
          fixtureId,
          languageCode,
        },
        "SYNTHETIC_SMS_SIMULATOR",
      ),
    );
  },

  async markTaskDone(taskId: string): Promise<KisanSahayakCase> {
    return (
      await api<{ caseState: KisanSahayakCase }>(
        `/v1/tasks/${encodeURIComponent(taskId)}/mark-done`,
        mutation(
          {
            requestLabel: "SYNTHETIC",
            confirmation: "YES",
            sourceChannel: "web-demo",
            userAttestation: "I marked this synthetic task done for the demo.",
          },
          "SYNTHETIC",
        ),
      )
    ).caseState;
  },

  async applyMockTask(
    caseId: string,
    taskId: string,
    adapterId: string,
  ): Promise<KisanSahayakCase> {
    return (
      await api<{ caseState: KisanSahayakCase }>(
        `/v1/cases/${encodeURIComponent(caseId)}/mock-transition`,
        mutation(
          {
            requestLabel: "MOCKED",
            adapterId,
            eventType: eventForAdapter(adapterId),
            fixtureVersion: "2026-08-18.v1",
            payload: { taskId },
          },
          "MOCKED",
        ),
      )
    ).caseState;
  },

  async advancePayment(caseId: string): Promise<KisanSahayakCase> {
    return (
      await api<{ caseState: KisanSahayakCase }>(
        `/v1/cases/${encodeURIComponent(caseId)}/advance-payment`,
        mutation({ requestLabel: "MOCKED" }, "MOCKED"),
      )
    ).caseState;
  },

  async advancePaymentStep(caseId: string): Promise<KisanSahayakCase> {
    return (
      await api<{ caseState: KisanSahayakCase }>(
        `/v1/cases/${encodeURIComponent(caseId)}/advance-payment-step`,
        mutation({ requestLabel: "MOCKED" }, "MOCKED"),
      )
    ).caseState;
  },

  async generatePacket(caseId: string): Promise<KisanSahayakCase["packet"]> {
    return (
      await api<{ packet: KisanSahayakCase["packet"] }>(
        `/v1/cases/${encodeURIComponent(caseId)}/packets`,
        mutation(
          {
            requestLabel: "SYNTHETIC",
            packetType: "PMKISAN_QUERY_DRAFT",
            includeTaskHistory: true,
            includeSourceRefs: true,
          },
          "SYNTHETIC",
        ),
      )
    ).packet;
  },

  async uploadEvidence(
    caseId: string,
    fileName: string,
    mediaType: "text/plain" | "application/json" | "text/markdown",
    content: string,
  ): Promise<KisanSahayakCase["evidence"]> {
    return (
      await api<{ evidence: KisanSahayakCase["evidence"] }>(
        `/v1/cases/${encodeURIComponent(caseId)}/evidence`,
        mutation(
          {
            requestLabel: "SYNTHETIC",
            fileName,
            mediaType,
            content,
            declaredSynthetic: true,
          },
          "SYNTHETIC",
        ),
      )
    ).evidence;
  },

  async restartSession(sessionId: string): Promise<SmsSession> {
    return (
      await api<{ session: SmsSession }>(
        `/v1/sms/sessions/${encodeURIComponent(sessionId)}/restart`,
        mutation({ requestLabel: "SYNTHETIC_SMS_SIMULATOR" }, "SYNTHETIC_SMS_SIMULATOR"),
      )
    ).session;
  },

  async switchLanguage(sessionId: string, languageCode: LanguageCode): Promise<SmsSession> {
    return (
      await api<{ session: SmsSession }>(
        `/v1/sms/sessions/${encodeURIComponent(sessionId)}/language`,
        mutation(
          { requestLabel: "SYNTHETIC_SMS_SIMULATOR", languageCode },
          "SYNTHETIC_SMS_SIMULATOR",
        ),
      )
    ).session;
  },

  async audit(caseId: string): Promise<WorkflowEvent[]> {
    return (await api<{ events: WorkflowEvent[] }>(`/v1/cases/${encodeURIComponent(caseId)}/audit`))
      .events;
  },

  async health(): Promise<Record<string, unknown>> {
    return api("/health");
  },

  async liveSmsFeed(): Promise<LiveSmsFeed> {
    return api<LiveSmsFeed>("/v1/sms/live-feed");
  },
};

function eventForAdapter(adapterId: string): string {
  const events: Record<string, string> = {
    mockEkyc: "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
    mockLandRecord: "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC",
    mockBankMapper: "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
    mockPfmsPayment: "FAILED_TXN_SENT_TO_STATE",
    mockGrievancePacket: "PACKET_DRAFTED",
    mockPmkisanStatus: "STATE_VERIFICATION_APPROVED",
  };
  return events[adapterId] ?? "SYNTHETIC_STATUS_UPDATED";
}
