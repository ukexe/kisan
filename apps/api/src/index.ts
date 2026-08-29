import type { SmsProvider } from "@ks/adapter-ports";
import {
  CitizenLanguageCodeSchema,
  CitizenRouteRequestSchema,
  CitizenServiceRequestTransitionSchema,
  CreateCaseRequestSchema,
  CreateSmsSessionRequestSchema,
  CreateSyntheticServiceRequestSchema,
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
import {
  DISCLAIMER,
  type KisanSahayakCase,
  RULE_VERSION,
  SENSITIVE_DATA_WARNING,
  type SmsDeliveryState,
  type SmsProviderId,
  type SmsSession,
} from "@ks/domain";
import { requestId as createRequestId, logStructured, sha256 } from "@ks/observability";
import { assertSafePrototypeConfig, scanUserInput } from "@ks/safety";
import { HttpsmsSmsProvider, MockSmsProvider, SinchSmsProvider } from "@ks/sms";
import { type Context, Hono } from "hono";
import { cors } from "hono/cors";
import { ZodError } from "zod";
import { type CitizenPortalConfiguration, CitizenPortalService } from "./citizen-portal-service";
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
  KS_REVIEWER_PASSWORD?: string;
  SMS_PROVIDER?: string;
  SMS_LIVE_ENABLED?: string;
  SMS_PUBLIC_NUMBER?: string;
  SMS_FROM_NUMBER?: string;
  SMS_API_BASE_URL?: string;
  SMS_ACCOUNT_ID?: string;
  SMS_API_KEY?: string;
  SMS_API_SECRET?: string;
  SMS_DEMO_PHONE_E164?: string;
  SMS_DEMO_PHONE_ALLOWLIST?: string;
  SMS_PHONE_HASH_SECRET?: string;
  SMS_LIVE_AI_ENABLED?: string;
  SMS_DLT_ENTITY_ID?: string;
  SMS_DLT_TEMPLATE_ID?: string;
};
type AppBindings = Omit<Env, keyof SecretBindings> & SecretBindings;
type AppVariables = {
  requestId: string;
  startedAt: number;
};
type AppContext = Context<{ Bindings: AppBindings; Variables: AppVariables }>;

export interface AppFactoryOptions {
  repository?: KisanSahayakRepository;
  service?: KisanSahayakService;
  citizenService?: CitizenPortalService;
  serviceConfiguration?: ServiceConfiguration;
  citizenServiceConfiguration?: CitizenPortalConfiguration;
}

export function createKisanSahayakApp(options: AppFactoryOptions = {}) {
  const app = new Hono<{ Bindings: AppBindings; Variables: AppVariables }>();
  const injectedService = options.service;
  const injectedCitizenService = options.citizenService;

  const serviceFor = (
    bindings: AppBindings,
    smsProvider?: SmsProvider,
    allowOpenAi = true,
  ): KisanSahayakService => {
    if (injectedService) {
      return injectedService;
    }
    const selectedSmsProvider = smsProvider ?? configuredSmsProvider(bindings);
    const smsRecipientForPhoneHash = configuredSmsRecipientResolver(bindings);
    if (options.repository) {
      return new KisanSahayakService(options.repository, {
        ...options.serviceConfiguration,
        ...(!allowOpenAi ? { openAi: {} } : {}),
        smsProvider: selectedSmsProvider,
        smsRecipientForPhoneHash,
      });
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
      openAi: allowOpenAi
        ? {
            apiKey: bindings.OPENAI_API_KEY,
            model: bindings.OPENAI_MODEL,
            timeoutMs: Number(bindings.OPENAI_TIMEOUT_MS),
          }
        : {},
      smsProvider: selectedSmsProvider,
      smsRecipientForPhoneHash,
    });
  };

  const citizenServiceFor = (bindings: AppBindings): CitizenPortalService => {
    if (injectedCitizenService) {
      return injectedCitizenService;
    }
    if (options.repository) {
      return new CitizenPortalService(options.repository, options.citizenServiceConfiguration);
    }
    assertSafePrototypeConfig({
      mode: bindings.KS_MODE,
      allowLiveGovernmentAdapters: bindings.KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS,
      allowRealPii: bindings.KS_ALLOW_REAL_PII,
      smsMode: bindings.KS_SMS_MODE,
      packetFilingEnabled: bindings.KS_PACKET_FILING_ENABLED,
    });
    return new CitizenPortalService(
      new PostgresKisanSahayakRepository(bindings.HYPERDRIVE.connectionString),
      {
        ...options.citizenServiceConfiguration,
        openAi: {
          apiKey: bindings.OPENAI_API_KEY,
          model: bindings.OPENAI_MODEL,
          timeoutMs: Number(bindings.OPENAI_TIMEOUT_MS),
        },
      },
    );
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
      expectedPassword: reviewerPassword(context.env),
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

  app.get("/v1/citizen/bootstrap", async (context) => {
    const reviewer = await requireReviewer(context);
    const languageCode = CitizenLanguageCodeSchema.optional().parse(
      context.req.query("languageCode"),
    );
    const citizenService = citizenServiceFor(context.env);
    const account = await citizenService.bootstrap(reviewer.runId, languageCode);
    return context.json(
      successEnvelope(context.get("requestId"), {
        account,
        services: citizenService.listServices(),
      }),
    );
  });

  app.get("/v1/citizen/services", async (context) => {
    await requireReviewer(context);
    const query = context.req.query("q");
    if (query && query.length > 240) {
      throw new ServiceError(
        "KS_ERR_REQUEST_TOO_LARGE",
        "Citizen service search is limited to 240 characters.",
      );
    }
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        services: citizenService.listServices(query),
        query: query ?? null,
      }),
    );
  });

  app.post("/v1/citizen/route", async (context) => {
    await requireReviewer(context);
    requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const payload = CitizenRouteRequestSchema.parse(await parseJsonBody(context.req.raw));
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(
        context.get("requestId"),
        await citizenService.route(payload.query, payload.languageCode),
      ),
    );
  });

  app.get("/v1/citizen/knowledge", async (context) => {
    await requireReviewer(context);
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        articles: citizenService.getKnowledge(),
      }),
    );
  });

  app.get("/v1/citizen/geography", async (context) => {
    await requireReviewer(context);
    const citizenService = citizenServiceFor(context.env);
    return context.json(successEnvelope(context.get("requestId"), citizenService.getGeography()));
  });

  app.get("/v1/citizen/contacts", async (context) => {
    await requireReviewer(context);
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        contacts: citizenService.getContacts(),
      }),
    );
  });

  app.get("/v1/citizen/resources", async (context) => {
    await requireReviewer(context);
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        resources: citizenService.getResources(),
      }),
    );
  });

  app.get("/v1/citizen/service-requests", async (context) => {
    const reviewer = await requireReviewer(context);
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        serviceRequests: await citizenService.listServiceRequests(reviewer.runId),
      }),
    );
  });

  app.post("/v1/citizen/service-requests", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = CreateSyntheticServiceRequestSchema.parse(await parseJsonBody(context.req.raw));
    assertRunResource(payload.accountId, reviewer);
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const citizenService = citizenServiceFor(context.env);
    const execution = await citizenService.createServiceRequest(reviewer.runId, payload, key);
    return context.json(
      successEnvelope(context.get("requestId"), {
        serviceRequest: execution.request,
        replayed: execution.replayed,
      }),
      201,
    );
  });

  app.get("/v1/citizen/service-requests/:serviceRequestId", async (context) => {
    const reviewer = await requireReviewer(context);
    const serviceRequestId = context.req.param("serviceRequestId");
    assertRunResource(serviceRequestId, reviewer);
    const citizenService = citizenServiceFor(context.env);
    return context.json(
      successEnvelope(context.get("requestId"), {
        serviceRequest: await citizenService.getServiceRequest(reviewer.runId, serviceRequestId),
      }),
    );
  });

  app.post("/v1/citizen/service-requests/:serviceRequestId/transition", async (context) => {
    const reviewer = await requireReviewer(context);
    const serviceRequestId = context.req.param("serviceRequestId");
    assertRunResource(serviceRequestId, reviewer);
    const payload = CitizenServiceRequestTransitionSchema.parse(
      await parseJsonBody(context.req.raw),
    );
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const citizenService = citizenServiceFor(context.env);
    const execution = await citizenService.transitionServiceRequest(
      reviewer.runId,
      serviceRequestId,
      payload.transition,
      key,
      payload.note,
    );
    return context.json(
      successEnvelope(
        context.get("requestId"),
        {
          serviceRequest: execution.request,
          replayed: execution.replayed,
        },
        { adapterLabel: "MOCKED" },
      ),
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
    const taskId = context.req.param("taskId");
    const caseId = caseIdForTaskResource(taskId);
    assertRunResource(caseId, reviewer);
    const payload = MarkTaskDoneRequestSchema.parse(await parseJsonBody(context.req.raw));
    const service = serviceFor(context.env);
    const caseState = await service.getCase(caseId);
    if (!caseState.tasks.some((task) => task.taskId === taskId)) {
      throw new ServiceError("KS_ERR_TASK_NOT_FOUND", `Task ${taskId} was not found.`);
    }
    const key = requireIdempotencyKey(context.req.header("Idempotency-Key"));
    const execution = await service.executeIdempotent(
      key,
      payload,
      `tasks.mark-done:${taskId}`,
      () => service.markTaskDone(taskId, payload.sourceChannel, key, caseState),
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

  app.post("/v1/cases/:caseId/advance-payment-step", async (context) => {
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
      `cases.advance-payment-step:${caseId}`,
      () => service.advancePaymentStep(caseId),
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

  app.get("/v1/sms/live-feed", async (context) => {
    const providerId = liveProviderId(context.env);
    const demoPhones = configuredDemoPhones(context.env);
    const configured = liveSmsConfigurationReady(context.env, providerId, demoPhones);
    if (!configured || !providerId || !context.env.SMS_PHONE_HASH_SECRET) {
      return context.json(
        successEnvelope(context.get("requestId"), {
          mode: "SYNTHETIC_DEMO",
          configured: false,
          provider: "simulator",
          publicNumber: null,
          messages: [],
          stages: [],
          actions: [],
          serviceRoute: null,
          updatedAt: null,
        }),
      );
    }

    const phoneHashes = new Set(
      await Promise.all(
        demoPhones.map((phone) =>
          livePhoneHash(phone, context.env.SMS_PHONE_HASH_SECRET as string),
        ),
      ),
    );
    const service = serviceFor(context.env);
    const session = (await service.listSmsSessions())
      .filter((candidate) => phoneHashes.has(candidate.phoneHash))
      .sort((left, right) =>
        (right.messages.at(-1)?.createdAt ?? "").localeCompare(
          left.messages.at(-1)?.createdAt ?? "",
        ),
      )[0];
    if (!session) {
      return context.json(
        successEnvelope(context.get("requestId"), {
          mode: "LIVE_SMS",
          configured: true,
          provider: providerId,
          publicNumber: context.env.SMS_PUBLIC_NUMBER || null,
          messages: [],
          stages: [],
          actions: [],
          serviceRoute: null,
          updatedAt: null,
        }),
      );
    }
    const caseState = await service.getCase(session.caseId);
    const messages = session.messages.map((message) => ({
      direction: message.direction,
      body: message.body,
      parsedIntent: message.parsedIntent,
      languageCode: message.languageCode,
      deliveryState: message.deliveryState,
      createdAt: message.createdAt,
    }));
    return context.json(
      successEnvelope(context.get("requestId"), {
        mode: "LIVE_SMS",
        configured: true,
        provider: providerId,
        publicNumber: context.env.SMS_PUBLIC_NUMBER || null,
        messages,
        stages: liveStages(caseState, session),
        actions: caseState.diagnosis.map((action) => ({
          title: action.blockerLabel,
          who: action.actorLabel,
          ask: action.whatToAsk,
          next: action.nextAction,
          status: "ACTION_NEEDED",
        })),
        serviceRoute: liveServiceRoute(
          [...session.messages].reverse().find((message) => message.direction === "INBOUND")
            ?.parsedIntent,
        ),
        updatedAt: messages.at(-1)?.createdAt ?? caseState.updatedAt,
      }),
    );
  });

  app.post("/v1/sms/sessions", async (context) => {
    const reviewer = await requireReviewer(context);
    const payload = CreateSmsSessionRequestSchema.parse(await parseJsonBody(context.req.raw));
    assertRunResource(payload.caseId, reviewer);
    if (!phoneHashBelongsToRun(payload.phoneHash, reviewer.runId)) {
      throw new ServiceError("KS_ERR_AUTH_REQUIRED", "SMS contact does not match reviewer run.");
    }
    const service = serviceFor(context.env, new MockSmsProvider());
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
    const service = serviceFor(context.env, new MockSmsProvider());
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
    const service = serviceFor(context.env, new MockSmsProvider());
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
      isRecord(payload) &&
      (payload.languageCode === "en" ||
        payload.languageCode === "hi" ||
        payload.languageCode === "hi-Latn")
        ? payload.languageCode
        : "en";
    const service = serviceFor(context.env, new MockSmsProvider());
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
    const service = serviceFor(context.env, new MockSmsProvider());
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
    const service = serviceFor(context.env, new MockSmsProvider());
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

  app.post("/webhooks/sms/:provider/delivery", async (context) => {
    if (context.env.SMS_LIVE_ENABLED !== "true") {
      throw new ServiceError(
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "Live SMS transport is disabled on this deployment.",
      );
    }
    const provider = createLiveSmsProvider(context.env, context.req.param("provider"));
    const rawBody = await readBoundedText(context.req.raw);
    const headers = Object.fromEntries(
      [...context.req.raw.headers.entries()].map(([name, value]) => [name.toLowerCase(), value]),
    );
    if (
      !(await provider.validateWebhookSignature({
        rawBody,
        headers,
        url: context.req.url,
        secret: context.env.SMS_WEBHOOK_SECRET,
      }))
    ) {
      throw new ServiceError(
        "KS_ERR_AUTH_REQUIRED",
        "SMS delivery webhook authenticity could not be verified.",
      );
    }
    const delivery = normalizeLiveDelivery(
      provider.providerId,
      parseProviderWebhookBody(rawBody, context.req.header("Content-Type")),
    );
    const service = serviceFor(context.env);
    const execution = await service.executeIdempotent(
      `sms-delivery:${provider.providerId}:${delivery.providerEventId}`,
      delivery,
      `sms.live.delivery:${provider.providerId}:${delivery.providerMessageId}`,
      () => service.processDeliveryCallback(delivery.providerMessageId, delivery.status),
    );
    return context.json({
      accepted: true,
      replayed: execution.replayed,
      provider: provider.providerId,
      deliveryState: execution.value.deliveryState,
    });
  });

  app.post("/webhooks/sms/:provider", async (context) => {
    if (context.env.SMS_LIVE_ENABLED !== "true") {
      throw new ServiceError(
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "Live SMS transport is disabled on this deployment.",
      );
    }
    const requestedProvider = context.req.param("provider");
    const provider = createLiveSmsProvider(context.env, requestedProvider);
    const rawBody = await readBoundedText(context.req.raw);
    const headers = Object.fromEntries(
      [...context.req.raw.headers.entries()].map(([name, value]) => [name.toLowerCase(), value]),
    );
    const verified = await provider.validateWebhookSignature({
      rawBody,
      headers,
      url: context.req.url,
      secret: context.env.SMS_WEBHOOK_SECRET,
    });
    if (!verified) {
      throw new ServiceError(
        "KS_ERR_AUTH_REQUIRED",
        "SMS webhook authenticity could not be verified.",
      );
    }

    const normalized = provider.normalizeMessage(
      parseProviderWebhookBody(rawBody, context.req.header("Content-Type")),
    );
    if (!normalized.senderAddress) {
      throw new ServiceError("KS_ERR_INVALID_REQUEST", "SMS webhook sender is missing.");
    }
    if (!(await isConfiguredDemoPhone(normalized.senderAddress, context.env))) {
      throw new ServiceError(
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "SMS sender is not allowlisted for the live synthetic demo.",
      );
    }
    if (
      !normalized.recipientAddress ||
      !context.env.SMS_FROM_NUMBER ||
      !(await secretsMatch(
        normalizeE164(context.env.SMS_FROM_NUMBER),
        normalizeE164(normalized.recipientAddress),
      ))
    ) {
      throw new ServiceError(
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "SMS webhook was not addressed to the configured demo gateway.",
      );
    }
    if (!context.env.SMS_PHONE_HASH_SECRET) {
      throw new ServiceError(
        "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
        "Live SMS phone hashing is not configured.",
      );
    }

    const phoneHash = await livePhoneHash(
      normalized.senderAddress,
      context.env.SMS_PHONE_HASH_SECRET,
    );
    const service = serviceFor(context.env, provider, context.env.SMS_LIVE_AI_ENABLED === "true");
    const idempotencyKey = `sms-webhook:${provider.providerId}:${normalized.providerMessageId}`;
    const execution = await service.executeIdempotent(
      idempotencyKey,
      {
        provider: provider.providerId,
        providerMessageId: normalized.providerMessageId,
        phoneHash,
        bodyHash: await sha256(normalized.body),
      },
      `sms.live.inbound:${provider.providerId}:${normalized.providerMessageId}`,
      () =>
        service.processInboundSms({
          provider: provider.providerId,
          providerMessageId: normalized.providerMessageId,
          phoneHash,
          body: normalized.body,
          receivedAt: normalized.receivedAt,
          fixtureId: "SYNTH-PMK-001",
          replyTo: normalized.senderAddress,
          preconsented: true,
        }),
    );
    return context.json({
      accepted: true,
      replayed: execution.replayed,
      provider: provider.providerId,
      deliveryState: execution.value.outbound.deliveryState,
    });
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

    const asset = await bindings.ASSETS.fetch(request);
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

type LiveSmsProviderId = Extract<SmsProviderId, "sinch" | "httpsms">;

function liveProviderId(bindings: AppBindings): LiveSmsProviderId | undefined {
  return bindings.SMS_PROVIDER === "sinch" || bindings.SMS_PROVIDER === "httpsms"
    ? bindings.SMS_PROVIDER
    : undefined;
}

function liveSmsConfigurationReady(
  bindings: AppBindings,
  provider: LiveSmsProviderId | undefined,
  demoPhones = configuredDemoPhones(bindings),
): boolean {
  const commonReady = Boolean(
    bindings.SMS_LIVE_ENABLED === "true" &&
      provider &&
      bindings.SMS_WEBHOOK_SECRET &&
      bindings.SMS_FROM_NUMBER &&
      bindings.SMS_PUBLIC_NUMBER &&
      bindings.SMS_PHONE_HASH_SECRET &&
      demoPhones.length > 0,
  );
  if (!commonReady) {
    return false;
  }
  return provider === "httpsms"
    ? Boolean(bindings.SMS_API_KEY ?? bindings.SMS_API_SECRET)
    : Boolean(bindings.SMS_ACCOUNT_ID && (bindings.SMS_API_SECRET ?? bindings.SMS_API_KEY));
}

function configuredSmsProvider(bindings: AppBindings): SmsProvider {
  const provider = liveProviderId(bindings);
  if (!provider || !liveSmsConfigurationReady(bindings, provider)) {
    return new MockSmsProvider();
  }
  return createLiveSmsProvider(bindings, provider);
}

function configuredSmsRecipientResolver(
  bindings: AppBindings,
): ((phoneHash: string) => Promise<string | undefined>) | undefined {
  const provider = liveProviderId(bindings);
  const phones = configuredDemoPhones(bindings);
  const secret = bindings.SMS_PHONE_HASH_SECRET;
  if (!secret || !liveSmsConfigurationReady(bindings, provider, phones)) {
    return undefined;
  }
  return async (phoneHash) => {
    for (const phone of phones) {
      const configuredHash = await livePhoneHash(phone, secret);
      if (await secretsMatch(configuredHash, phoneHash)) {
        return phone;
      }
    }
    return undefined;
  };
}

function createLiveSmsProvider(
  bindings: AppBindings,
  requestedProvider: string,
): SinchSmsProvider | HttpsmsSmsProvider {
  const configured = liveProviderId(bindings);
  if (!configured || configured !== requestedProvider) {
    throw new ServiceError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      "Requested SMS provider is not enabled on this deployment.",
    );
  }
  if (configured === "httpsms") {
    return new HttpsmsSmsProvider({
      apiKey: requiredSmsSetting(bindings.SMS_API_KEY ?? bindings.SMS_API_SECRET, "SMS_API_KEY"),
      fromNumber: requiredSmsSetting(bindings.SMS_FROM_NUMBER, "SMS_FROM_NUMBER"),
      apiBaseUrl: bindings.SMS_API_BASE_URL || undefined,
      timeoutMs: 3_000,
    });
  }
  return new SinchSmsProvider({
    servicePlanId: requiredSmsSetting(bindings.SMS_ACCOUNT_ID, "SMS_ACCOUNT_ID"),
    apiToken: requiredSmsSetting(bindings.SMS_API_SECRET ?? bindings.SMS_API_KEY, "SMS_API_SECRET"),
    fromNumber: requiredSmsSetting(bindings.SMS_FROM_NUMBER, "SMS_FROM_NUMBER"),
    apiBaseUrl: bindings.SMS_API_BASE_URL || undefined,
  });
}

function requiredSmsSetting(value: string | undefined, name: string): string {
  if (!value) {
    throw new ServiceError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      `Live SMS setting ${name} is not configured.`,
    );
  }
  return value;
}

function parseProviderWebhookBody(
  rawBody: string,
  contentType: string | undefined,
): Record<string, unknown> {
  if (!rawBody) {
    throw new ServiceError("KS_ERR_INVALID_REQUEST", "SMS webhook body is empty.");
  }
  if (contentType?.toLowerCase().includes("application/json")) {
    try {
      const parsed: unknown = JSON.parse(rawBody);
      if (!isRecord(parsed)) {
        throw new Error("not an object");
      }
      return parsed;
    } catch {
      throw new ServiceError("KS_ERR_INVALID_REQUEST", "SMS webhook JSON is invalid.");
    }
  }
  return Object.fromEntries(new URLSearchParams(rawBody).entries());
}

function normalizeLiveDelivery(
  provider: LiveSmsProviderId,
  payload: Record<string, unknown>,
): {
  providerEventId: string;
  providerMessageId: string;
  status: SmsDeliveryState;
} {
  if (provider === "httpsms") {
    const eventId = stringValue(payload.id);
    const eventType = stringValue(payload.type);
    const data = isRecord(payload.data) ? payload.data : undefined;
    const providerMessageId = data
      ? (stringValue(data.id) ?? stringValue(data.message_id))
      : undefined;
    if (!eventId || !eventType || !data || !providerMessageId) {
      throw new ServiceError("KS_ERR_INVALID_REQUEST", "httpSMS delivery event is incomplete.");
    }
    const status = mapHttpsmsDeliveryState(eventType, data);
    return {
      providerMessageId,
      providerEventId: eventId,
      status,
    };
  }

  if (provider === "sinch") {
    const firstStatus =
      Array.isArray(payload.statuses) && isRecord(payload.statuses[0])
        ? payload.statuses[0]
        : payload;
    const providerMessageId =
      stringValue(payload.batch_id) ?? stringValue(payload.id) ?? stringValue(firstStatus.id);
    const rawStatus = stringValue(firstStatus.status) ?? stringValue(payload.status);
    if (!providerMessageId || !rawStatus) {
      throw new ServiceError("KS_ERR_INVALID_REQUEST", "Sinch delivery payload is incomplete.");
    }
    const status = mapDeliveryState(rawStatus);
    return {
      providerMessageId,
      providerEventId:
        stringValue(payload.event_id) ??
        `${providerMessageId}:${status}:${stringValue(firstStatus.at) ?? "event"}`,
      status,
    };
  }

  throw new ServiceError("KS_ERR_INVALID_REQUEST", "Unsupported SMS delivery provider.");
}

function mapHttpsmsDeliveryState(
  eventType: string,
  data: Record<string, unknown>,
): SmsDeliveryState {
  switch (eventType) {
    case "message.phone.sent":
      return "SENT_TO_CARRIER";
    case "message.phone.delivered":
      return "DELIVERED";
    case "message.send.failed":
      return "FAILED";
    case "message.send.expired":
      return data.is_final === false ? "QUEUED" : "EXPIRED";
    default:
      throw new ServiceError(
        "KS_ERR_INVALID_REQUEST",
        "httpSMS event is not a supported delivery update.",
      );
  }
}

function mapDeliveryState(value: string): SmsDeliveryState {
  const normalized = value.trim().toUpperCase().replaceAll("-", "_").replaceAll(" ", "_");
  if (normalized.includes("DELIVER")) {
    return "DELIVERED";
  }
  if (normalized.includes("CARRIER") || normalized.includes("SENT")) {
    return "SENT_TO_CARRIER";
  }
  if (normalized.includes("SUBMIT") || normalized.includes("ACCEPT")) {
    return "SUBMITTED";
  }
  if (normalized.includes("DLT")) {
    return "BLOCKED_DLT";
  }
  if (normalized.includes("DND")) {
    return "BLOCKED_DND";
  }
  if (normalized.includes("EXPIRE")) {
    return "EXPIRED";
  }
  if (normalized.includes("UNDELIVER")) {
    return "UNDELIVERED";
  }
  if (normalized.includes("FAIL") || normalized.includes("REJECT")) {
    return "FAILED";
  }
  return "QUEUED";
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function normalizeE164(value: string): string {
  const normalized = value.trim().replace(/[\s()-]/gu, "");
  if (!/^\+[1-9]\d{7,14}$/u.test(normalized)) {
    throw new ServiceError("KS_ERR_INVALID_REQUEST", "SMS sender number is invalid.");
  }
  return normalized;
}

function configuredDemoPhones(bindings: AppBindings): string[] {
  const configured =
    bindings.SMS_DEMO_PHONE_ALLOWLIST?.trim() || bindings.SMS_DEMO_PHONE_E164?.trim() || "";
  const phones = [
    ...new Set(
      configured
        .split(/[,\n;]/u)
        .map((phone) => phone.trim())
        .filter(Boolean)
        .map(normalizeE164),
    ),
  ];
  if (phones.length > 2) {
    throw new ServiceError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      "The hackathon SMS demo supports at most two allowlisted phones.",
    );
  }
  return phones;
}

async function isConfiguredDemoPhone(phone: string, bindings: AppBindings): Promise<boolean> {
  const candidate = normalizeE164(phone);
  for (const configured of configuredDemoPhones(bindings)) {
    if (await secretsMatch(configured, candidate)) {
      return true;
    }
  }
  return false;
}

async function livePhoneHash(phone: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(normalizeE164(phone))),
  );
  const token = [...signature]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 24)
    .toUpperCase();
  return `PHONE-HASH-DEMO-LIVE-${token}`;
}

function liveServiceRoute(
  parsedIntent: string | undefined,
): { serviceId: string; label: string; path: string } | null {
  if (!parsedIntent) {
    return null;
  }
  const routes: Record<string, { serviceId: string; label: string; path: string }> = {
    PAYMENT_NOT_RECEIVED: {
      serviceId: "PAYMENT_RECOVERY",
      label: "Payment recovery",
      path: "/payments",
    },
    INTENT_PAYMENT_STOPPED: {
      serviceId: "PAYMENT_RECOVERY",
      label: "Payment recovery",
      path: "/payments",
    },
    INTENT_REGISTRATION: {
      serviceId: "REGISTRATION",
      label: "New farmer registration",
      path: "/registration",
    },
    INTENT_MOBILE_UPDATE: {
      serviceId: "MOBILE_CORRECTION",
      label: "Mobile number update",
      path: "/profile/mobile",
    },
    INTENT_NAME_CORRECTION: {
      serviceId: "NAME_CORRECTION",
      label: "Name correction",
      path: "/profile/name",
    },
    INTENT_BENEFICIARY_LIST: {
      serviceId: "BENEFICIARY_DISCOVERY",
      label: "Beneficiary discovery",
      path: "/beneficiaries",
    },
    INTENT_EKYC: { serviceId: "EKYC", label: "eKYC Centre", path: "/ekyc" },
    INTENT_GRIEVANCE: {
      serviceId: "GRIEVANCE",
      label: "Grievance Centre",
      path: "/grievances",
    },
    INTENT_REFUND: { serviceId: "REFUND", label: "Benefit refund", path: "/manage/refund" },
    INTENT_SURRENDER: {
      serviceId: "SURRENDER",
      label: "Benefit surrender",
      path: "/manage/surrender",
    },
    INTENT_STATE_TRANSFER: {
      serviceId: "STATE_TRANSFER_ADDRESS_CORRECTION",
      label: "Land-location correction",
      path: "/manage/state-transfer",
    },
    INTENT_POINT_OF_CONTACT: {
      serviceId: "POC",
      label: "Point of contact",
      path: "/help/contacts",
    },
    INTENT_PMKMY: {
      serviceId: "PM_KMY",
      label: "PM-KMY information",
      path: "/resources/pm-kmy",
    },
    INTENT_RESOURCES: {
      serviceId: "RESOURCES",
      label: "Guidelines and resources",
      path: "/resources",
    },
  };
  return routes[parsedIntent] ?? null;
}

function liveStages(caseState: KisanSahayakCase, session: SmsSession) {
  const latestInbound = [...session.messages]
    .reverse()
    .find((message) => message.direction === "INBOUND");
  const latestOutbound = [...session.messages]
    .reverse()
    .find((message) => message.direction === "OUTBOUND");
  const eventTime = (eventType: string) =>
    [...caseState.events].reverse().find((event) => event.eventType === eventType)?.createdAt;
  return [
    ...(latestInbound
      ? [
          {
            key: "received",
            label: "Citizen SMS received",
            status: "COMPLETED",
            at: latestInbound.createdAt,
          },
          {
            key: "understood",
            label: latestInbound.parsedIntent
              ? `Understood as ${latestInbound.parsedIntent.toLowerCase().replaceAll("_", " ")}`
              : "Message safely understood",
            status: "COMPLETED",
            at: latestInbound.createdAt,
          },
        ]
      : []),
    ...(eventTime("DIAGNOSIS_REQUESTED")
      ? [
          {
            key: "checked",
            label: "Synthetic case checked",
            status: "COMPLETED",
            at: eventTime("DIAGNOSIS_REQUESTED"),
          },
        ]
      : []),
    ...(eventTime("TASKS_GENERATED")
      ? [
          {
            key: "plan",
            label: `${caseState.activeFailureIds.length} recovery action${caseState.activeFailureIds.length === 1 ? "" : "s"} ready`,
            status: "COMPLETED",
            at: eventTime("TASKS_GENERATED"),
          },
        ]
      : []),
    ...(latestOutbound
      ? [
          {
            key: "reply",
            label: `SMS reply ${latestOutbound.deliveryState.toLowerCase().replaceAll("_", " ")}`,
            status: "COMPLETED",
            at: latestOutbound.createdAt,
          },
        ]
      : []),
  ];
}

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

function reviewerPassword(bindings: AppBindings): string {
  if (!bindings.KS_REVIEWER_PASSWORD) {
    throw new ServiceError(
      "KS_ERR_AUTH_REQUIRED",
      "Reviewer credentials are not configured on this deployment.",
    );
  }
  return bindings.KS_REVIEWER_PASSWORD;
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

function caseIdForTaskResource(taskId: string): string {
  const match =
    /^SYNTH-TASK-(\d{3}(?:-RUN-[A-Z0-9]{12,16})?)-[A-Z0-9]{3}$/i.exec(taskId);
  if (!match?.[1]) {
    throw new ServiceError("KS_ERR_TASK_NOT_FOUND", `Task ${taskId} was not found.`);
  }
  return `SYNTH-CASE-${match[1].toUpperCase()}`;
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
    "/v1/citizen/bootstrap": {
      get: {
        summary: "Bootstrap the reviewer-run synthetic citizen account",
        description:
          "Creates or returns one deterministic, versioned citizen projection owned by the authenticated reviewer run.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/services": {
      get: {
        summary: "List or search the versioned citizen service catalog",
        description:
          "Uses bounded deterministic English, Hindi, and Hinglish phrase matching over the static catalog.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/route": {
      post: {
        summary: "Route a safe natural-language phrase to a citizen service",
        description:
          "Returns a deterministic service match without calling a live government or AI integration.",
        security: [{ CitizenReviewer: [] }, { PrototypeBoundary: [] }],
      },
    },
    "/v1/citizen/knowledge": {
      get: {
        summary: "Read curated source-dated citizen knowledge articles",
        description: "Returns versioned guides and FAQs from static synthetic fixtures.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/geography": {
      get: {
        summary: "Read the fictional citizen geography hierarchy",
        description: "Returns State-to-Village synthetic aliases and aggregate demo counts only.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/contacts": {
      get: {
        summary: "List synthetic points of contact",
        description: "Returns fictional office, role, and contact tokens without real PII.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/resources": {
      get: {
        summary: "List source-dated citizen resources",
        description: "Returns curated official links and a clearly marked synthetic demo guide.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/service-requests": {
      get: {
        summary: "List service requests owned by the reviewer run",
        description: "Returns only synthetic service-request projections for the current run.",
        security: [{ CitizenReviewer: [] }],
      },
      post: {
        summary: "Create an idempotent demo-only citizen service request",
        description:
          "Safety-scans bounded input and records NOT_FILED_IN_PROTOTYPE / SUBMITTED_TO_DEMO only.",
        security: [{ CitizenReviewer: [] }, { PrototypeBoundary: [] }],
      },
    },
    "/v1/citizen/service-requests/{service_request_id}": {
      get: {
        summary: "Read one reviewer-owned citizen service request",
        description: "Enforces reviewer-run ownership before loading the synthetic projection.",
        security: [{ CitizenReviewer: [] }],
      },
    },
    "/v1/citizen/service-requests/{service_request_id}/transition": {
      post: {
        summary: "Apply an allowed idempotent mock request transition",
        description:
          "Appends synthetic timeline and audit entries without changing the never-filed boundary.",
        security: [{ CitizenReviewer: [] }, { PrototypeBoundary: [] }],
      },
    },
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
    "/v1/cases/{case_id}/advance-payment-step": {
      post: {
        summary: "Advance exactly one persisted MOCKED payment stage",
        description:
          "Supports visible FTO, sanction, PFMS, bank-response, and credit transitions without using elapsed fake animation.",
      },
    },
    "/v1/sms/sessions": { post: { summary: "Create a synthetic SMS simulator session" } },
    "/v1/sms/inbound": { post: { summary: "Process normalized, idempotent simulator SMS" } },
    "/v1/sms/delivery-callback": {
      post: { summary: "Apply a monotonic simulator delivery update" },
    },
    "/v1/sms/live-feed": {
      get: { summary: "Read the redacted live-SMS browser projection" },
    },
    "/webhooks/sms/sinch": {
      post: { summary: "Receive an authenticated, allowlisted Sinch inbound SMS" },
    },
    "/webhooks/sms/sinch/delivery": {
      post: { summary: "Receive an authenticated Sinch delivery callback" },
    },
    "/webhooks/sms/httpsms": {
      post: { summary: "Receive an authenticated, allowlisted httpSMS CloudEvent" },
    },
    "/webhooks/sms/httpsms/delivery": {
      post: { summary: "Receive an authenticated httpSMS delivery CloudEvent" },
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
      CitizenReviewer: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "Signed synthetic reviewer session",
        description: "Run-scoped reviewer authentication for citizen resources.",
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
