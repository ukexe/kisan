import { z } from "zod";
import { createKisanSahayakApp } from "../src";
import { InMemoryKisanSahayakRepository } from "../src/repository";

function bindings(): Env & { DEMO_SESSION_SECRET: string; KS_REVIEWER_PASSWORD: string } {
  return {
    HYPERDRIVE: null as never,
    ASSETS: null as never,
    KS_MODE: "prototype",
    KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS: "false",
    KS_ALLOW_REAL_PII: "false",
    KS_SMS_MODE: "simulator",
    KS_FIXTURE_SET: "2026-08-18.v1",
    KS_REQUIRE_DISCLOSURE: "true",
    KS_PACKET_FILING_ENABLED: "false",
    KS_REVIEWER_USERNAME: "reviewer@kisansahayak.demo",
    KS_REVIEWER_PASSWORD: "KISAN-DEMO-2026",
    OPENAI_MODEL: "gpt-5.6",
    OPENAI_TIMEOUT_MS: "8000",
    SMS_PROVIDER: "mock",
    SMS_LIVE_ENABLED: "false",
    SMS_LIVE_AI_ENABLED: "false",
    SMS_PUBLIC_NUMBER: "",
    SMS_FROM_NUMBER: "",
    CORS_ORIGINS: "http://localhost:5173,http://localhost:8787",
    DATABASE_URL: "",
    DATABASE_URL_DIRECT: "",
    PUBLIC_POSTGRES_CLAIM_URL: "",
    CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: "",
    DEMO_ADMIN_SECRET: "",
    DEMO_SESSION_SECRET: "citizen-api-session-secret",
  };
}

async function reviewerSession(app: ReturnType<typeof createKisanSahayakApp>) {
  const response = await app.request(
    "/v1/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "reviewer@kisansahayak.demo",
        password: "KISAN-DEMO-2026",
      }),
    },
    bindings(),
  );
  expect(response.status).toBe(200);
  return z
    .object({
      result: z.object({
        token: z.string(),
        runId: z.string(),
      }),
    })
    .parse(await response.json()).result;
}

function mutation(
  token: string,
  body: unknown,
  idempotencyKey: string,
  label: "SYNTHETIC" | "MOCKED" = "SYNTHETIC",
) {
  return {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
      "X-KS-Request-Label": label,
    },
    body: JSON.stringify(body),
  };
}

describe("TEST-CITIZEN-API reviewer-authenticated citizen routes", () => {
  it("bootstraps, routes, and serves all static citizen resources", async () => {
    const app = createKisanSahayakApp({
      repository: new InMemoryKisanSahayakRepository(),
    });
    const unauthorized = await app.request("/v1/citizen/bootstrap", undefined, bindings());
    expect(unauthorized.status).toBe(401);

    const reviewer = await reviewerSession(app);
    const auth = { headers: { Authorization: `Bearer ${reviewer.token}` } };
    const bootstrap = await app.request("/v1/citizen/bootstrap", auth, bindings());
    expect(bootstrap.status).toBe(200);
    const account = z
      .object({
        result: z.object({
          account: z.object({
            accountId: z.string(),
            installments: z.array(z.object({ amountInr: z.literal(2000) })),
          }),
          services: z.array(z.object({ serviceId: z.string() })),
        }),
      })
      .parse(await bootstrap.json()).result;
    expect(account.account.accountId).toContain(`RUN-${reviewer.runId}`);
    expect(account.account.installments).toHaveLength(6);
    expect(account.services.length).toBeGreaterThanOrEqual(19);

    const routed = await app.request(
      "/v1/citizen/route",
      mutation(
        reviewer.token,
        {
          requestLabel: "SYNTHETIC",
          query: "mere gaon ki beneficiary list dekhni hai",
          languageCode: "hi-Latn",
        },
        "citizen-api:route",
      ),
      bindings(),
    );
    expect(routed.status).toBe(200);
    expect(
      z.object({ result: z.object({ serviceId: z.string() }) }).parse(await routed.json()).result
        .serviceId,
    ).toBe("BENEFICIARY_DISCOVERY");

    for (const path of [
      "/v1/citizen/services?q=mobile%20number%20change%20karna%20hai",
      "/v1/citizen/knowledge",
      "/v1/citizen/geography",
      "/v1/citizen/contacts",
      "/v1/citizen/resources",
    ]) {
      const response = await app.request(path, auth, bindings());
      expect(response.status, path).toBe(200);
      expect(
        z.object({ dataLabel: z.literal("SYNTHETIC") }).parse(await response.json()).dataLabel,
      ).toBe("SYNTHETIC");
    }

    const openApi = await app.request("/openapi.json", undefined, bindings());
    const document = z
      .object({
        paths: z.record(
          z.string(),
          z.record(z.string(), z.object({ summary: z.string() }).passthrough()),
        ),
      })
      .parse(await openApi.json());
    expect(document.paths["/v1/citizen/bootstrap"]?.get?.summary).toContain("Bootstrap");
    expect(
      document.paths["/v1/citizen/service-requests/{service_request_id}/transition"]?.post?.summary,
    ).toContain("mock request transition");
  });

  it("creates, lists, transitions, and run-scopes service requests", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const app = createKisanSahayakApp({ repository });
    const firstReviewer = await reviewerSession(app);
    const secondReviewer = await reviewerSession(app);
    const bootstrap = await app.request(
      "/v1/citizen/bootstrap",
      { headers: { Authorization: `Bearer ${firstReviewer.token}` } },
      bindings(),
    );
    const accountId = z
      .object({ result: z.object({ account: z.object({ accountId: z.string() }) }) })
      .parse(await bootstrap.json()).result.account.accountId;

    const createBody = {
      requestLabel: "SYNTHETIC",
      accountId,
      type: "GRIEVANCE",
      serviceId: "GRIEVANCE",
      safePayload: {
        category: "PAYMENT_DELAY",
        subject: "Synthetic API payment delay",
        description: "The mock payment remains in a synthetic pending stage.",
      },
    };
    const created = await app.request(
      "/v1/citizen/service-requests",
      mutation(firstReviewer.token, createBody, "citizen-api:create"),
      bindings(),
    );
    expect(created.status).toBe(201);
    const serviceRequest = z
      .object({
        result: z.object({
          serviceRequest: z.object({
            serviceRequestId: z.string(),
            status: z.literal("SUBMITTED_TO_DEMO"),
            filedStatus: z.literal("NOT_FILED_IN_PROTOTYPE"),
          }),
          replayed: z.boolean(),
        }),
      })
      .parse(await created.json()).result;

    const replayed = await app.request(
      "/v1/citizen/service-requests",
      mutation(firstReviewer.token, createBody, "citizen-api:create"),
      bindings(),
    );
    expect(replayed.status).toBe(201);
    expect(
      z.object({ result: z.object({ replayed: z.literal(true) }) }).parse(await replayed.json())
        .result.replayed,
    ).toBe(true);

    const transitioned = await app.request(
      `/v1/citizen/service-requests/${serviceRequest.serviceRequest.serviceRequestId}/transition`,
      mutation(
        firstReviewer.token,
        {
          requestLabel: "MOCKED",
          transition: "START_DEMO_REVIEW",
          note: "Synthetic API review started",
        },
        "citizen-api:transition",
        "MOCKED",
      ),
      bindings(),
    );
    expect(transitioned.status).toBe(200);
    expect(
      z
        .object({
          result: z.object({
            serviceRequest: z.object({
              status: z.literal("IN_REVIEW_DEMO"),
              filedStatus: z.literal("NOT_FILED_IN_PROTOTYPE"),
            }),
          }),
        })
        .parse(await transitioned.json()).result.serviceRequest.status,
    ).toBe("IN_REVIEW_DEMO");

    const listed = await app.request(
      "/v1/citizen/service-requests",
      { headers: { Authorization: `Bearer ${firstReviewer.token}` } },
      bindings(),
    );
    expect(
      z
        .object({
          result: z.object({
            serviceRequests: z.array(z.object({ serviceRequestId: z.string() })),
          }),
        })
        .parse(await listed.json()).result.serviceRequests,
    ).toHaveLength(1);

    const denied = await app.request(
      `/v1/citizen/service-requests/${serviceRequest.serviceRequest.serviceRequestId}`,
      { headers: { Authorization: `Bearer ${secondReviewer.token}` } },
      bindings(),
    );
    expect(denied.status).toBe(401);
    expect(
      z.object({ error: z.object({ code: z.string() }) }).parse(await denied.json()).error.code,
    ).toBe("KS_ERR_AUTH_REQUIRED");
  });
});
