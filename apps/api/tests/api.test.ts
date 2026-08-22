import { z } from "zod";
import { createKisanSahayakApp } from "../src";
import { InMemoryKisanSahayakRepository } from "../src/repository";
import { KisanSahayakService } from "../src/service";

const FixturesResponse = z.object({
  result: z.object({ fixtures: z.array(z.unknown()) }),
});
const InboundResponse = z.object({
  result: z.object({
    parsedIntent: z.string(),
    caseState: z.object({ activeFailureIds: z.array(z.string()) }),
  }),
});
const ErrorResponse = z.object({
  error: z.object({ code: z.string() }),
});

function bindings(): Env & { DEMO_SESSION_SECRET: string } {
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
    CORS_ORIGINS: "http://localhost:5173,http://localhost:8787",
    DATABASE_URL: "",
    DATABASE_URL_DIRECT: "",
    PUBLIC_POSTGRES_CLAIM_URL: "",
    CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: "",
    DEMO_ADMIN_SECRET: "",
    DEMO_SESSION_SECRET: "api-test-session-secret",
  };
}

function mutation(
  body: unknown,
  idempotencyKey: string,
  label = "SYNTHETIC_SMS_SIMULATOR",
  token?: string,
) {
  return {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
      "X-KS-Request-Label": label,
    },
    body: JSON.stringify(body),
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

describe("TEST-API synthetic HTTP contract", () => {
  it("serves fixtures and processes normalized SMS end to end", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    const app = createKisanSahayakApp({ service });

    const fixtures = await app.request("/v1/demo-fixtures", undefined, bindings());
    expect(fixtures.status).toBe(200);
    expect(FixturesResponse.parse(await fixtures.json()).result.fixtures).toHaveLength(6);

    const reviewer = await reviewerSession(app);
    const created = await app.request(
      "/v1/cases",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          fixtureId: "SYNTH-PMK-001",
          languageCode: "hi-Latn",
          demoRunId: reviewer.runId,
          disclosureAccepted: true,
          disclosureVersion: "ks-disclosure-2026-08-18",
          clientContext: { channel: "web-demo" },
        },
        "api-test:case",
        "SYNTHETIC",
        reviewer.token,
      ),
      bindings(),
    );
    expect(created.status).toBe(201);
    const caseId = z
      .object({ result: z.object({ caseId: z.string() }) })
      .parse(await created.json()).result.caseId;
    const phoneHash = `PHONE-HASH-DEMO-${reviewer.runId}-001`;
    const session = await app.request(
      "/v1/sms/sessions",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          caseId,
          phoneHash,
          languageCode: "hi-Latn",
          optInSource: "WEB_DEMO",
        },
        "api-test:session",
        "SYNTHETIC_SMS_SIMULATOR",
        reviewer.token,
      ),
      bindings(),
    );
    expect(session.status).toBe(201);

    const inbound = await app.request(
      "/v1/sms/inbound",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          provider: "simulator",
          providerMessageId: "SIM-API-001",
          phoneHash,
          body: "PM Kisan ka paisa nahi aaya",
          fixtureId: "SYNTH-PMK-001",
          languageCode: "hi-Latn",
        },
        "api-test:inbound",
        "SYNTHETIC_SMS_SIMULATOR",
        reviewer.token,
      ),
      bindings(),
    );
    const payload = InboundResponse.parse(await inbound.json());
    expect(inbound.status).toBe(200);
    expect(payload.result.parsedIntent).toBe("PAYMENT_NOT_RECEIVED");
    expect(payload.result.caseState.activeFailureIds).toEqual(["PMK-F001", "PMK-F003"]);
  });

  it("blocks every future authorized placeholder endpoint", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const response = await app.request("/v1/future/pmkisan/status", { method: "POST" }, bindings());
    expect(response.status).toBe(403);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
    );
  });

  it("rejects sensitive text before normal processing", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const reviewer = await reviewerSession(app);
    const sensitive = ["1234", "5678", "9012"].join("");
    const response = await app.request(
      "/v1/safety/scan",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          inputType: "USER_TEXT",
          text: sensitive,
        },
        "api-test:safety",
        "SYNTHETIC",
        reviewer.token,
      ),
      bindings(),
    );
    expect(response.status).toBe(400);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe(
      "KS_ERR_REAL_IDENTIFIER_BLOCKED",
    );
  });

  it("rejects a body/header request-label mismatch", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const response = await app.request(
      "/v1/safety/scan",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          inputType: "USER_TEXT",
          text: "synthetic payment help",
        },
        "api-test:label-mismatch",
        "MOCKED",
      ),
      bindings(),
    );
    expect(response.status).toBe(400);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe("KS_ERR_SYNTHETIC_ONLY");
  });

  it("rejects an empty SMS and an unknown fixture deterministically", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const reviewer = await reviewerSession(app);
    const phoneHash = `PHONE-HASH-DEMO-${reviewer.runId}-001`;
    const empty = await app.request(
      "/v1/sms/inbound",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          provider: "simulator",
          providerMessageId: "SIM-EMPTY-001",
          phoneHash,
          body: "",
        },
        "api-test:empty",
        "SYNTHETIC_SMS_SIMULATOR",
        reviewer.token,
      ),
      bindings(),
    );
    expect(empty.status).toBe(400);

    const unknown = await app.request(
      "/v1/cases",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          fixtureId: "SYNTH-PMK-999",
          languageCode: "en",
          demoRunId: reviewer.runId,
          disclosureAccepted: true,
          disclosureVersion: "ks-disclosure-2026-08-18",
          clientContext: { channel: "test-harness" },
        },
        "api-test:unknown-fixture",
        "SYNTHETIC",
        reviewer.token,
      ),
      bindings(),
    );
    const unknownPayload = ErrorResponse.parse(await unknown.json());
    expect(unknown.status).toBe(404);
    expect(unknownPayload.error.code).toBe("KS_ERR_FIXTURE_NOT_FOUND");
  });

  it("enforces synthetic reviewer run scope on case access", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const first = await reviewerSession(app);
    const second = await reviewerSession(app);
    const created = await app.request(
      "/v1/cases",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          fixtureId: "SYNTH-PMK-001",
          languageCode: "en",
          demoRunId: first.runId,
          disclosureAccepted: true,
          disclosureVersion: "ks-disclosure-2026-08-18",
          clientContext: { channel: "web-demo" },
        },
        "api-test:scoped-case",
        "SYNTHETIC",
        first.token,
      ),
      bindings(),
    );
    const caseId = z
      .object({ result: z.object({ caseId: z.string() }) })
      .parse(await created.json()).result.caseId;
    const denied = await app.request(
      `/v1/cases/${encodeURIComponent(caseId)}`,
      { headers: { Authorization: `Bearer ${second.token}` } },
      bindings(),
    );
    expect(denied.status).toBe(401);
    expect(ErrorResponse.parse(await denied.json()).error.code).toBe("KS_ERR_AUTH_REQUIRED");
  });

  it("refuses inbound SMS until a run-scoped session exists", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const reviewer = await reviewerSession(app);
    const response = await app.request(
      "/v1/sms/inbound",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          provider: "simulator",
          providerMessageId: "SIM-NO-SESSION-001",
          phoneHash: `PHONE-HASH-DEMO-${reviewer.runId}-001`,
          body: "PM Kisan ka paisa nahi aaya",
          fixtureId: "SYNTH-PMK-001",
          languageCode: "hi-Latn",
        },
        "api-test:no-session",
        "SYNTHETIC_SMS_SIMULATOR",
        reviewer.token,
      ),
      bindings(),
    );
    expect(response.status).toBe(401);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe("KS_ERR_AUTH_REQUIRED");
  });

  it("protects global demo reset behind a server-side admin secret", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const response = await app.request(
      "/v1/demo/reset",
      mutation(
        {
          requestLabel: "MOCKED",
          confirmation: "RESET_SYNTHETIC_DEMO",
        },
        "api-test:admin-reset",
        "MOCKED",
      ),
      bindings(),
    );
    expect(response.status).toBe(403);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
    );
  });

  it("rejects oversized request streams before route processing", async () => {
    const app = createKisanSahayakApp({
      service: new KisanSahayakService(new InMemoryKisanSahayakRepository()),
    });
    const response = await app.request(
      "/v1/safety/scan",
      mutation(
        {
          requestLabel: "SYNTHETIC",
          inputType: "USER_TEXT",
          text: "x".repeat(70 * 1024),
        },
        "api-test:oversized",
        "SYNTHETIC",
      ),
      bindings(),
    );
    expect(response.status).toBe(413);
    expect(ErrorResponse.parse(await response.json()).error.code).toBe("KS_ERR_REQUEST_TOO_LARGE");
  });
});
