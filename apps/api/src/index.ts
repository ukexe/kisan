import {
  CreateCaseRequestSchema,
  CreateSmsSessionRequestSchema,
  DeliveryCallbackRequestSchema,
  DemoResetRequestSchema,
  EvidenceUploadRequestSchema,
  errorEnvelope,
  InboundSmsRequestSchema,
  MarkTaskDoneRequestSchema,
  MockTransitionRequestSchema,
  PacketRequestSchema,
  ReviewerLoginRequestSchema,
  SafetyScanRequestSchema,
  successEnvelope,
} from "@ks/api-contract";
import { DISCLAIMER, RULE_VERSION, SENSITIVE_DATA_WARNING } from "@ks/domain";
import { requestId as createRequestId, logStructured, sha256 } from "@ks/observability";
import { assertSafePrototypeConfig, scanUserInput } from "@ks/safety";
import { type Context, Hono } from "hono";
import { cors } from "hono/cors";
import { ZodError } from "zod";
import { PostgresKisanSahayakRepository } from "./postgres-repository";
import type { KisanSahayakRepository } from "./repository";
import {
  bearerToken,
  createReviewerLogin,
  createReviewerSession,
  phoneHashBelongsToRun,
  type ReviewerSession,
  resourceBelongsToRun,
  verifyReviewerSession,
} from "./reviewer-auth";
import { KisanSahayakService, type ServiceConfiguration, ServiceError } from "./service";

type SecretBindings = {
  OPENAI_API_KEY?: string;
  SMS_WEBHOOK_SECRET?: string;
  DEMO_ADMIN_SECRET?: string;
  DEMO_SESSION_SECRET?: string;
};
type AppBindings = Env & SecretBindings;
type AppVariables = {
  requestId: string;
  startedAt: number;
};
type AppContext = Context<{ Bindings: AppBindings; Variables: AppVariables }>;

export interface AppFactoryOptions {
  repository?: KisanSahayakRepository;
  service?: KisanSahayakService;
  serviceConfiguration?: ServiceConfiguration;
}

export function createKisanSahayakApp(options: AppFactoryOptions = {}) {
  const app = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
  const injectedService =
    options.service ??
    (options.repository
      ? new KisanSahayakService(options.repository, options.serviceConfiguration)
      : undefined);

  const serviceFor = (bindings: AppBindings): KisanSahayakService => {
    if (injectedService) {
      return injectedService;
    }
    assertSafePrototypeConfig({
      mode: bindings.KS_MODE,
      allowLiveGovernmentAdapters: bindings.KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS,
      allowRealPii: bindings.KS_ALLOW_REAL_PII,
      smsMode: bindings.KS_SMS_MODE,
      packetFilingEnabled: bindings.KS_PACKET_FILING_ENABLED,
    });
    const repository = new PostgresKisanSahayakRepository(bindings.HYPERDRIVE.connectionString);
    return new KisanSahayakService(repository, {
      openAi: {
        apiKey: bindings.OPENAI_API_KEY,
        model: bindings.OPENAI_MODEL,
        timeoutMs: Number(bindings.OPENAI_TIMEOUT_MS),
      },
    });
  };

  app.use("*", async (context, next) => {
    context.set("requestId", createRequestId());
    context.set("startedAt", performance.now());
    await next();
    context.header("X-Content-Type-Options", "nosniff");
    context.header("Referrer-Policy", "strict-origin-when-cross-origin");
    context.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    context.header("X-Frame-Options", "DENY");
    context.header("Cache-Control", context.req.method === "GET" ? "no-store" : "no-store");
    context.header("X-KS-Data-Label", "SYNTHETIC");
    context.header("X-KS-Government-Adapters", "DISABLED");
    const elapsed = Math.round(performance.now() - context.get("startedAt"));
    logStructured("info", "api.request", {
      requestId: context.get("requestId"),
      endpoint: context.req.path,
      latencyMs: elapsed,
      fields: { method: context.req.method, status: context.res.status },
    });
  });

  app.use(
    "/v1/*",
    cors({
      origin: (origin, context) => {
        const allowed = context.env.CORS_ORIGINS.split(",").map((item: string) => item.trim());
        if (!origin || allowed.includes(origin) || origin === new URL(context.req.url).origin) {
          return origin;
        }
        return null;
      },
      allowHeaders: [
        "Authorization",
        "Content-Type",
        "Idempotency-Key",
        "X-KS-Admin-Secret",
        "X-KS-Request-Label",
        "X-KS-Disclosure-Version",
        "X-KS-Client",
      ],
      allowMethods: ["GET", "POST", "OPTIONS"],
      exposeHeaders: ["X-KS-Data-Label", "X-KS-Government-Adapters"],
      maxAge: 600,
    }),
  );

  app.use("/v1/*", async (context, next) => {
    if (
      context.req.method !== "POST" ||
      context.req.path.startsWith("/v1/future/") ||
      context.req.path === "/v1/auth/login"
    ) {
      await next();
      return;
    }
    const headerLabel = context.req.header("X-KS-Request-Label");
    if (!headerLabel) {
      return context.json(
        errorEnvelope(
          context.get("requestId"),
          "KS_ERR_SYNTHETIC_ONLY",
          "X-KS-Request-Label is required for mutation endpoints.",
          "Use only a documented synthetic or mocked demo request.",
        ),
        400,
      );
    }
    const bodyText = await readBoundedText(context.req.raw.clone());
    if (bodyText) {
      try {
        const body: unknown = JSON.parse(bodyText);
        if (isRecord(body)) {
          const bodyLabel = body.requestLabel ?? body.request_label;
          if (typeof bodyLabel === "string" && bodyLabel !== headerLabel) {
            return context.json(
              errorEnvelope(
                context.get("requestId"),
                "KS_ERR_SYNTHETIC_ONLY",
                "Request body and header labels do not match.",
                "Use the same synthetic or mocked label in the request header and body.",
              ),
              400,
            );
          }
        }
      } catch {
        // Route-level JSON validation returns the structured request error.
      }
    }
    await next();
  });

  app.use("/v1/demo/*", async (context, next) => {
    if (context.req.method !== "POST") {
      await next();
      return;
    }
    const supplied = context.req.header("X-KS-Admin-Secret");
    const configured = context.env.DEMO_ADMIN_SECRET;
    if (!configured || !supplied || !(await secretsMatch(configured, supplied))) {
      return context.json(
        errorEnvelope(
          context.get("requestId"),
          "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
          "Global demo administration requires a server-side secret.",
          "Start a fresh isolated browser run instead.",
        ),
        403,
      );
    }
    await next();
  });

  app.get("/health", async (context) => {
    const service = serviceFor(context.env);
    const result = await service.systemHealth();
    return context.json(result, result.status === "ok" ? 200 : 503);
  });

  app.get("/ready", async (context) => {
    const service = serviceFor(context.env);
    const result = await service.systemHealth();
    return context.json(
      {
        ready: result.ready,
        mode: result.mode,
        liveGovernmentAdapters: false,
        packetFiling: false,
      },
      result.ready ? 200 : 503,
    );
  });

  app.get("/openapi.json", (context) => context.json(openApiDocument));

  app.post("/v1/auth/login", async (context) => {
    const payload = ReviewerLoginRequestSchema.parse(await parseJsonBody(context.req.raw));
    const secret = sessionSecret(context.env);
    const result = await createReviewerLogin({
      username: payload.username,
      password: payload.password,
      expectedUsername: context.env.KS_REVIEWER_USERNAME,
      expectedPassword: context.env.KS_REVIEWER_PASSWORD,
      secret,
    });
    if (!result) {
      throw new ServiceError("KS_ERR_AUTH_REQUIRED", "Reviewer credentials were not accepted.");
    }
    return context.json(
      successEnvelope(context.get("requestId"), {
        ...result,
        username: context.env.KS_REVIEWER_USERNAME,
        role: "SYNTHETIC_REVIEWER",
      }),
    );
  });

  app.get("/v1/auth/session", async (context) => {
    const reviewer = await requireReviewer(context);
    return context.json(
      successEnvelope(context.get("requestId"), {
        authenticated: true,
        runId: reviewer.runId,
        expiresAt: new Date(reviewer.expiresAt).toISOString(),
        role: reviewer.subject,
      }),
    );
  });

  app.post("/v1/auth/reset-run", async (context) => {
    await requireReviewer(context);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload);
    const result = await createReviewerSession(sessionSecret(context.env));
    return context.json(
      successEnvelope(context.get("requestId"), {
        ...result,
        username: context.env.KS_REVIEWER_USERNAME,
        role: "SYNTHETIC_REVIEWER",
      }),
    );
  });

  app.get("/v1/demo-fixtures", async (context) => {
    const service = serviceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), { fixtures: service.getFixtures() }),
    );
  });

  app.post("/v1/demo/seed", async (context) => {
    assertPrototypeRequest(context.req.header("X-KS-Request-Label"));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(key, { action: "seed" }, "demo.seed", () =>
      service.seedDemo(),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          cases: execution.value,
          replayed: execution.replayed,
        },
        { adapterLabel: "MOCKED" },
      ),
    );
  });

  app.post("/v1/demo/reset", async (context) => {
    const payload = DemoResetRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(key, payload, "demo.reset", () =>
      service.resetDemo(),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          cases: execution.value,
          replayed: execution.replayed,
          message: "Deterministic synthetic demo state reset.",
        },
        { adapterLabel: "MOCKED" },
      ),
    );
  });

  app.get("/v1/dashboard", async (context) => {
    await requireAdmin(context);
    const service = serviceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), await service.dashboardOverview(), {
        adapterLabel: "MOCKED",
        trace: { ruleVersion: RULE_VERSION },
      }),
    );
  });

  app.get("/v1/cases", async (context) => {
    const reviewer = await requireReviewer(context);
    const service = serviceFor(context.env);
    const cases = await service.listCases();
    return context.json(
      successEnvelope(context.get("requestId"), {
        cases: cases
          .filter((caseState) => resourceBelongsToRun(caseState.caseId, reviewer.runId))
          .map((caseState) => ({
            caseId: caseState.caseId,
            caseAlias: caseState.caseAlias,
            fixtureId: caseState.fixtureId,
            title: caseState.fixture.title,
            currentCaseState: caseState.currentCaseState,
            currentPmkState: caseState.currentPmkState,
            activeFailureIds: caseState.activeFailureIds,
            openTasks: caseState.tasks.filter((task) => task.status === "OPEN").length,
            updatedAt: caseState.updatedAt,
            dataLabel: caseState.dataLabel,
          })),
      }),
    );
  });

  app.post("/v1/cases", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = CreateCaseRequestSchema.parse(await parseJsonBody(context.req.raw));
    if (payload.demoRunId !== reviewer.runId) {
      throw new ServiceError("KS_ERR_AUTH_REQUIRED", "Case run does not match reviewer session.");
    }
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.create:${payload.fixtureId}:${payload.demoRunId ?? "canonical"}`,
      () => service.createCase(payload.fixtureId, payload.languageCode, payload.demoRunId),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { ...execution.value, replayed: execution.replayed },
        { trace: { caseId: execution.value.caseId } },
      ),
      201,
    );
  });

  app.get("/v1/cases/:caseId", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const service = serviceFor(context.env);
    const caseState = await service.getCase(context.req.param("caseId"));
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          ...caseState,
          dependencyGraph: service.dependencyGraph(caseState),
        },
        {
          adapterLabel: "MOCKED",
          trace: {
            caseId: caseState.caseId,
            ruleVersion: RULE_VERSION,
            eventIds: caseState.events.map((event) => event.eventId),
            claimRefs: caseState.diagnosis.flatMap((output) => output.claimRefs),
          },
        },
      ),
    );
  });

  app.get("/v1/cases/:caseId/audit", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const service = serviceFor(context.env);
    const caseState = await service.getCase(context.req.param("caseId"));
    return context.json(
      successEnvelope(context.get("requestId"), {
        caseId: caseState.caseId,
        events: caseState.events,
      }),
    );
  });

  app.get("/v1/cases/:caseId/sms-session", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const service = serviceFor(context.env);
    const caseId = context.req.param("caseId");
    return context.json(
      successEnvelope(context.get("requestId"), {
        session: (await service.getSmsSessionForCase(caseId)) ?? null,
      }),
    );
  });

  app.post("/v1/cases/:caseId/status/import", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload);
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.status.import:${caseId}`,
      () => service.prepareCase(caseId),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          caseState: execution.value,
          replayed: execution.replayed,
        },
        {
          adapterLabel: "MOCKED",
          trace: { caseId, ruleVersion: RULE_VERSION },
        },
      ),
    );
  });

  app.post("/v1/cases/:caseId/diagnosis", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload);
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.diagnosis:${caseId}`,
      () => service.prepareCase(caseId),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          diagnosis: execution.value.diagnosis,
          explanation: execution.value.aiExplanation,
          replayed: execution.replayed,
        },
        {
          trace: {
            caseId,
            ruleVersion: RULE_VERSION,
            claimRefs: execution.value.diagnosis.flatMap((output) => output.claimRefs),
          },
        },
      ),
    );
  });

  app.post("/v1/cases/:caseId/tasks/generate", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload);
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.tasks.generate:${caseId}`,
      () => service.prepareCase(caseId),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        tasks: execution.value.tasks,
        replayed: execution.replayed,
      }),
    );
  });

  app.post("/v1/tasks/:taskId/mark-done", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("taskId"), reviewer);
    const payload = MarkTaskDoneRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const taskId = context.req.param("taskId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `tasks.mark-done:${taskId}`,
      () => service.markTaskDone(taskId, payload.sourceChannel, key),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        caseState: execution.value,
        replayed: execution.replayed,
        officialStatusChanged: false,
        warning: "User-marked only. A separate MOCKED adapter event is required.",
      }),
    );
  });

  app.post("/v1/cases/:caseId/mock-transition", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const raw = await parseJsonBody(context.req.raw);
    const payload = MockTransitionRequestSchema.parse(raw);
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const taskId = typeof payload.payload.taskId === "string" ? payload.payload.taskId : undefined;
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.mock-transition:${caseId}`,
      () =>
        service.applyRegisteredMockTransition(
          caseId,
          payload.adapterId,
          payload.eventType as Parameters<KisanSahayakService["applyRegisteredMockTransition"]>[2],
          taskId,
        ),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { caseState: execution.value, replayed: execution.replayed },
        { adapterLabel: "MOCKED", trace: { caseId } },
      ),
    );
  });

  app.post("/v1/cases/:caseId/advance-payment", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload, "MOCKED");
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.advance-payment:${caseId}`,
      () => service.advancePayment(caseId),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { caseState: execution.value, replayed: execution.replayed },
        { adapterLabel: "MOCKED", trace: { caseId } },
      ),
    );
  });

  app.post("/v1/cases/:caseId/packets", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = PacketRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const execution = await service.executeIdempotent(
      key,
      payload,
      `cases.packets.create:${caseId}`,
      () => service.generatePacket(caseId),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { packet: execution.value.packet, replayed: execution.replayed },
        {
          adapterLabel: "MOCKED",
          trace: {
            caseId,
            eventIds: execution.value.events
              .filter((event) => event.eventType === "PACKET_DRAFTED")
              .map((event) => event.eventId),
          },
        },
      ),
    );
  });

  app.post("/v1/cases/:caseId/evidence", async (context) => {
    const reviewer = await requireReviewer(context);
    assertRunResource(context.req.param("caseId"), reviewer);
    const payload = EvidenceUploadRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const caseId = context.req.param("caseId");
    const contentHash = await sha256(payload.content);
    const execution = await service.executeIdempotent(
      key,
      { ...payload, content: "[HASHED_BY_SERVICE]", contentHash },
      `cases.evidence.upload:${caseId}`,
      () => service.uploadSyntheticEvidence(caseId, payload.fileName, payload.content),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        evidence: execution.value.evidence,
        replayed: execution.replayed,
      }),
    );
  });

  app.post("/v1/safety/scan", async (context) => {
    await requireReviewer(context);
    const payload = SafetyScanRequestSchema.parse(await parseJsonBody(context.req.raw));
    const result = scanUserInput(payload.text);
    if (result.safetyResult === "BLOCKED") {
      return context.json(
        errorEnvelope(
          context.get("requestId"),
          result.blockedCategories.includes("LIVE_INTEGRATION_REQUEST")
            ? "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
            : "KS_ERR_REAL_IDENTIFIER_BLOCKED",
          "Input was blocked by the prototype safety gate.",
          result.userMessage,
          false,
          {
            blockedCategories: result.blockedCategories,
            redactionStatus: result.redactionStatus,
          },
        ),
        400,
      );
    }
    return context.json(successEnvelope(context.get("requestId"), result));
  });

  app.post("/v1/sms/sessions", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = CreateSmsSessionRequestSchema.parse(await parseJsonBody(context.req.raw));
    assertRunResource(payload.caseId, reviewer);
    if (!phoneHashBelongsToRun(payload.phoneHash, reviewer.runId)) {
      throw new ServiceError("KS_ERR_AUTH_REQUIRED", "SMS contact does not match reviewer run.");
    }
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(
      key,
      payload,
      `sms.sessions.create:${payload.caseId}:${payload.phoneHash}`,
      () => service.createSmsSession(payload.caseId, payload.phoneHash, payload.languageCode),
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { session: execution.value, replayed: execution.replayed },
        { adapterLabel: "MOCKED", trace: { caseId: payload.caseId } },
      ),
      201,
    );
  });

  app.get("/v1/sms/sessions/:sessionId", async (context) => {
    const reviewer = await requireReviewer(context);
    const service = serviceFor(context.env);
    const session = await service.getSmsSession(context.req.param("sessionId"));
    assertRunResource(session.caseId, reviewer);
    return context.json(
      successEnvelope(context.get("requestId"), {
        session,
      }),
    );
  });

  app.post("/v1/sms/sessions/:sessionId/restart", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload, "SYNTHETIC_SMS_SIMULATOR");
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const sessionId = context.req.param("sessionId");
    const currentSession = await service.getSmsSession(sessionId);
    assertRunResource(currentSession.caseId, reviewer);
    const execution = await service.executeIdempotent(
      key,
      payload,
      `sms.sessions.restart:${sessionId}`,
      () => service.restartConversation(sessionId),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        session: execution.value,
        replayed: execution.replayed,
      }),
    );
  });

  app.post("/v1/sms/sessions/:sessionId/language", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = await parseJsonBody(context.req.raw);
    assertSyntheticPayload(payload, "SYNTHETIC_SMS_SIMULATOR");
    const languageCode =
      isRecord(payload) && (payload.languageCode === "en" || payload.languageCode === "hi-Latn")
        ? payload.languageCode
        : "en";
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const sessionId = context.req.param("sessionId");
    const currentSession = await service.getSmsSession(sessionId);
    assertRunResource(currentSession.caseId, reviewer);
    const execution = await service.executeIdempotent(
      key,
      payload,
      `sms.sessions.language:${sessionId}`,
      () => service.switchLanguage(sessionId, languageCode),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        session: execution.value,
        replayed: execution.replayed,
      }),
    );
  });

  app.post("/v1/sms/inbound", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = InboundSmsRequestSchema.parse(await parseJsonBody(context.req.raw));
    if (!phoneHashBelongsToRun(payload.phoneHash, reviewer.runId)) {
      throw new ServiceError("KS_ERR_AUTH_REQUIRED", "SMS contact does not match reviewer run.");
    }
    const service = serviceFor(context.env);
    const existingSession = await service.getSmsSessionForPhone(payload.phoneHash);
    if (!existingSession) {
      throw new ServiceError(
        "KS_ERR_AUTH_REQUIRED",
        "Start the synthetic SMS session before sending a message.",
      );
    }
    assertRunResource(existingSession.caseId, reviewer);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(
      key,
      payload,
      `sms.inbound:${payload.provider}:${payload.providerMessageId}`,
      () =>
        service.processInboundSms({
          provider: payload.provider,
          providerMessageId: payload.providerMessageId,
          phoneHash: payload.phoneHash,
          body: payload.body,
          receivedAt: payload.receivedAt,
          fixtureId: payload.fixtureId,
          languageCode: payload.languageCode,
        }),
    );
    assertRunResource(execution.value.caseState.caseId, reviewer);
    return context.json(
      successEnvelope(
        context.get("requestId"),
        { ...execution.value, replayed: execution.replayed },
        {
          adapterLabel: "MOCKED",
          trace: { caseId: execution.value.caseState.caseId, ruleVersion: RULE_VERSION },
        },
      ),
    );
  });

  app.post("/v1/sms/delivery-callback", async (context) => {
    await requireReviewer(context);
    const payload = DeliveryCallbackRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(
      key,
      payload,
      `sms.delivery-callback:${payload.provider}:${payload.providerEventId}`,
      () => service.processDeliveryCallback(payload.providerMessageId, payload.status),
    );
    return context.json(
      successEnvelope(context.get("requestId"), {
        ...execution.value,
        replayed: execution.replayed,
      }),
    );
  });

  app.post("/webhooks/sms/inbound", async (context) => {
    return context.json(
      errorEnvelope(
        context.get("requestId"),
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "No production SMS provider is authorized in prototype mode.",
        "Use the synthetic SMS simulator. Provider onboarding, DLT review, an allowlist and a signed webhook adapter are required for real SMS.",
        false,
        { signaturePresent: Boolean(context.req.header("X-KS-Signature")) },
      ),
      403,
    );
  });

  app.all("/v1/future/*", (context) =>
    context.json(
      errorEnvelope(
        context.get("requestId"),
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "Future authorized adapter endpoints are disabled in prototype mode.",
        `No live government system can be called. ${DISCLAIMER}`,
        false,
        {
          requestedPath: context.req.path,
          requiredAuthorization: true,
          label: "FUTURE / AUTHORIZED PRODUCTION INTEGRATION",
        },
      ),
      403,
    ),
  );

  app.notFound((context) =>
    context.json(
      errorEnvelope(
        context.get("requestId"),
        "KS_ERR_CASE_NOT_FOUND",
        "API route not found.",
        "This prototype route does not exist.",
        false,
        { path: context.req.path },
      ),
      404,
    ),
  );

  app.onError((error, context) => {
    const requestId = context.get("requestId") || createRequestId();
    if (error instanceof ZodError) {
      return context.json(
        errorEnvelope(
          requestId,
          "KS_ERR_SYNTHETIC_ONLY",
          "Request validation failed.",
          `Use only the documented synthetic demo fields. ${SENSITIVE_DATA_WARNING}`,
          false,
          {
            issues: error.issues.map((issue) => ({
              path: issue.path.join("."),
              message: issue.message,
            })),
          },
        ),
        400,
      );
    }
    if (error instanceof ServiceError) {
      return context.json(
        errorEnvelope(
          requestId,
          error.code,
          error.message,
          safeMessageFor(error.code),
          ["KS_ERR_INVALID_STATE", "KS_ERR_INVALID_TRANSITION"].includes(error.code),
          error.details,
        ),
        statusFor(error.code),
      );
    }
    logStructured("error", "api.unhandled_error", {
      requestId,
      endpoint: context.req.path,
      errorCode: "KS_ERR_INTERNAL_SYNTHETIC_FAILURE",
      fields: {
        errorName: error.name,
        errorMessage: error.message.replace(
          /postgres(?:ql)?:\/\/[^\s]+/gi,
          "[REDACTED_DATABASE_URL]",
        ),
      },
    });
    return context.json(
      errorEnvelope(
        requestId,
        "KS_ERR_INTERNAL_SYNTHETIC_FAILURE",
        "Synthetic backend request failed.",
        "The demo could not complete that step. Reset the synthetic case and try again.",
        true,
      ),
      500,
    );
  });

  return app;
}

const app = createKisanSahayakApp();
export default {
  async fetch(request, bindings, executionContext) {
    const path = new URL(request.url).pathname;
    const apiRequest =
      path.startsWith("/v1/") ||
      path.startsWith("/webhooks/") ||
      ["/health", "/ready", "/openapi.json"].includes(path);
    if (apiRequest) {
      return app.fetch(request, bindings, executionContext);
    }

    let assetRequest: Request = request;
    if (path === "/" && (request.method === "GET" || request.method === "HEAD")) {
      const landingUrl = new URL(request.url);
      landingUrl.pathname = "/landing.html";
      assetRequest = new Request(landingUrl, request);
    }
    const asset = await bindings.ASSETS.fetch(assetRequest);
    const headers = new Headers(asset.headers);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Cross-Origin-Opener-Policy", "same-origin");
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    if (headers.get("content-type")?.includes("text/html")) {
      headers.set(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
      );
      headers.set(
        "Cache-Control",
        path === "/"
          ? "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400"
          : "no-cache",
      );
    } else if (path.startsWith("/assets/")) {
      headers.set("Cache-Control", "public, max-age=31536000, immutable");
    }
    return new Response(asset.body, {
      status: asset.status,
      statusText: asset.statusText,
      headers,
    });
  },
} satisfies ExportedHandler<AppBindings>;

function sessionSecret(bindings: AppBindings): string {
  const secret = bindings.DEMO_SESSION_SECRET ?? bindings.DEMO_ADMIN_SECRET;
  if (!secret) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "Reviewer sessions are not configured on this deployment.",
    );
  }
  return secret;
}

async function requireReviewer(context: AppContext): Promise<ReviewerSession> {
  const token = bearerToken(context.req.header("Authorization"));
  const reviewer = token
    ? await verifyReviewerSession(token, sessionSecret(context.env))
    : undefined;
  if (!reviewer) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "A valid synthetic reviewer session is required.",
    );
  }
  return reviewer;
}

async function requireAdmin(context: AppContext): Promise<void> {
  const supplied = context.req.header("X-KS-Admin-Secret");
  const configured = context.env.DEMO_ADMIN_SECRET;
  if (!configured || !supplied || !(await secretsMatch(configured, supplied))) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "Internal synthetic dashboard access requires the server-side admin secret.",
    );
  }
}

function assertRunResource(resourceId: string, reviewer: ReviewerSession): void {
  if (!resourceBelongsToRun(resourceId, reviewer.runId)) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "That synthetic resource belongs to a different reviewer run.",
    );
  }
}

function requireIdempotencyKey(value: string | undefined): string {
  if (!value) {
    throw new ServiceError(
      "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY",
      "Idempotency-Key is required for mutation endpoints.",
    );
  }
  return value;
}

function assertPrototypeRequest(label: string | undefined): void {
  if (!label || !["SYNTHETIC", "MOCKED", "SYNTHETIC_SMS_SIMULATOR"].includes(label)) {
    throw new ServiceError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      "The request must explicitly use a synthetic or mocked label.",
    );
  }
}

function assertSyntheticPayload(
  payload: unknown,
  expected: "SYNTHETIC" | "MOCKED" | "SYNTHETIC_SMS_SIMULATOR" = "SYNTHETIC",
): void {
  if (!isRecord(payload) || ![payload.requestLabel, payload.request_label].includes(expected)) {
    throw new ServiceError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      `requestLabel must be ${expected}.`,
    );
  }
}

async function parseJsonBody(request: {
  headers: Headers;
  body: ReadableStream<Uint8Array> | null;
}): Promise<unknown> {
  const text = await readBoundedText(request);
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ServiceError("KS_ERR_INVALID_REQUEST", "Request body must be valid JSON.");
  }
}

async function readBoundedText(request: {
  headers: Headers;
  body: ReadableStream<Uint8Array> | null;
}): Promise<string> {
  const maxBytes = 64 * 1024;
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > maxBytes) {
    throw new ServiceError(
      "KS_ERR_REQUEST_TOO_LARGE",
      "Request body exceeds the 64 KiB prototype limit.",
    );
  }
  if (!request.body) {
    return "";
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    received += value.byteLength;
    if (received > maxBytes) {
      void reader.cancel();
      throw new ServiceError(
        "KS_ERR_REQUEST_TOO_LARGE",
        "Request body exceeds the 64 KiB prototype limit.",
      );
    }
    chunks.push(value);
  }
  const body = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function secretsMatch(expected: string, supplied: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [expectedHash, suppliedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
    crypto.subtle.digest("SHA-256", encoder.encode(supplied)),
  ]);
  const left = new Uint8Array(expectedHash);
  const right = new Uint8Array(suppliedHash);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

function statusFor(
  code: ServiceError["code"],
): 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500 {
  if (code === "KS_ERR_AUTH_REQUIRED") {
    return 401;
  }
  if (
    code === "KS_ERR_FIXTURE_NOT_FOUND" ||
    code === "KS_ERR_CASE_NOT_FOUND" ||
    code === "KS_ERR_TASK_NOT_FOUND"
  ) {
    return 404;
  }
  if (code === "KS_ERR_LIVE_INTEGRATION_FORBIDDEN") {
    return 403;
  }
  if (
    code === "KS_ERR_INVALID_STATE" ||
    code === "KS_ERR_INVALID_TRANSITION" ||
    code === "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY" ||
    code === "KS_ERR_SMS_STOPPED"
  ) {
    return 409;
  }
  if (code === "KS_ERR_PACKET_NOT_SAFE") {
    return 422;
  }
  if (code === "KS_ERR_RATE_LIMITED") {
    return 429;
  }
  if (code === "KS_ERR_REQUEST_TOO_LARGE") {
    return 413;
  }
  if (code === "KS_ERR_INTERNAL_SYNTHETIC_FAILURE") {
    return 500;
  }
  return 400;
}

function safeMessageFor(code: ServiceError["code"]): string {
  if (code === "KS_ERR_AUTH_REQUIRED") {
    return "Sign in with the synthetic reviewer account or start a fresh demo run.";
  }
  if (code === "KS_ERR_INVALID_REQUEST") {
    return "Review the synthetic request fields and try again.";
  }
  if (code === "KS_ERR_REAL_IDENTIFIER_BLOCKED") {
    return SENSITIVE_DATA_WARNING;
  }
  if (code === "KS_ERR_LIVE_INTEGRATION_FORBIDDEN") {
    return `Use the synthetic demo only. ${DISCLAIMER}`;
  }
  if (code === "KS_ERR_PACKET_NOT_SAFE") {
    return "The draft must contain synthetic or redacted facts only and can never be filed by this prototype.";
  }
  if (code === "KS_ERR_RATE_LIMITED") {
    return "SMS is paused briefly to avoid confusion. Try again later or use the web case view.";
  }
  if (code === "KS_ERR_REQUEST_TOO_LARGE") {
    return "That request is larger than this synthetic demo accepts.";
  }
  return "The synthetic demo could not apply that step. Review the current state or reset the demo.";
}

const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Kisan Sahayak Synthetic Prototype API",
    version: "0.1.0",
    description:
      "Independent hackathon prototype. All PM-KISAN-like records and workflows are synthetic or mocked.",
  },
  servers: [{ url: "/", description: "Same-origin prototype API" }],
  paths: {
    "/v1/demo-fixtures": { get: { summary: "List deterministic synthetic fixtures" } },
    "/v1/demo/reset": {
      post: { summary: "Reset all synthetic fixtures after explicit confirmation" },
    },
    "/v1/dashboard": { get: { summary: "Read synthetic operator metrics and health" } },
    "/v1/cases": {
      get: { summary: "List synthetic cases" },
      post: { summary: "Create a case from a known synthetic fixture" },
    },
    "/v1/cases/{case_id}": { get: { summary: "Load case, timeline and dependency graph" } },
    "/v1/cases/{case_id}/diagnosis": {
      post: { summary: "Run deterministic dependency diagnosis" },
    },
    "/v1/tasks/{task_id}/mark-done": {
      post: { summary: "Record user self-report; never official confirmation" },
    },
    "/v1/cases/{case_id}/mock-transition": {
      post: { summary: "Apply an audited MOCKED adapter event" },
    },
    "/v1/cases/{case_id}/packets": {
      post: { summary: "Generate a synthetic draft packet; never submit" },
    },
    "/v1/cases/{case_id}/evidence": {
      post: { summary: "Parse a visibly watermarked synthetic document" },
    },
    "/v1/cases/{case_id}/advance-payment": {
      post: { summary: "Run the explicit MOCKED payment timeline" },
    },
    "/v1/sms/sessions": { post: { summary: "Create a synthetic SMS simulator session" } },
    "/v1/sms/inbound": { post: { summary: "Process normalized, idempotent simulator SMS" } },
    "/v1/sms/delivery-callback": {
      post: { summary: "Apply a monotonic simulator delivery update" },
    },
  },
  components: {
    securitySchemes: {
      PrototypeBoundary: {
        type: "apiKey",
        in: "header",
        name: "X-KS-Request-Label",
        description: "Only SYNTHETIC, MOCKED or SYNTHETIC_SMS_SIMULATOR are accepted.",
      },
    },
  },
  security: [{ PrototypeBoundary: [] }],
  "x-kisan-sahayak-boundary": {
    liveGovernmentSystems: false,
    realPii: false,
    packetFiling: false,
    disclaimer: DISCLAIMER,
  },
} as const;
