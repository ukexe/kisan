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

function bindings(): Env {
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
    OPENAI_MODEL: "gpt-5.6",
    OPENAI_TIMEOUT_MS: "8000",
    CORS_ORIGINS: "http://localhost:5173,http://localhost:8787",
    DATABASE_URL: "",
    DATABASE_URL_DIRECT: "",
    PUBLIC_POSTGRES_CLAIM_URL: "",
    CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE: "",
    DEMO_ADMIN_SECRET: "",
  };
}

function mutation(body: unknown, idempotencyKey: string, label = "SYNTHETIC_SMS_SIMULATOR") {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
      "X-KS-Request-Label": label,
    },
    body: JSON.stringify(body),
  };
}

describe("TEST-API synthetic HTTP contract", () => {
  it("serves fixtures and processes normalized SMS end to end", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    const app = createKisanSahayakApp({ service });

    const fixtures = await app.request("/v1/demo-fixtures", undefined, bindings());
    expect(fixtures.status).toBe(200);
    expect(FixturesResponse.parse(await fixtures.json()).result.fixtures).toHaveLength(6);

    const session = await app.request(
      "/v1/sms/sessions",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          caseId: "SYNTH-CASE-001",
          phoneHash: "PHONE-HASH-DEMO-01",
          languageCode: "hi-Latn",
          optInSource: "WEB_DEMO",
        },
        "api-test:session",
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
          phoneHash: "PHONE-HASH-DEMO-01",
          body: "PM Kisan ka paisa nahi aaya",
          fixtureId: "SYNTH-PMK-001",
          languageCode: "hi-Latn",
        },
        "api-test:inbound",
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
    const empty = await app.request(
      "/v1/sms/inbound",
      mutation(
        {
          requestLabel: "SYNTHETIC_SMS_SIMULATOR",
          provider: "simulator",
          providerMessageId: "SIM-EMPTY-001",
          phoneHash: "PHONE-HASH-DEMO-01",
          body: "",
        },
        "api-test:empty",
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
          disclosureAccepted: true,
          disclosureVersion: "ks-disclosure-2026-08-18",
          clientContext: { channel: "test-harness" },
        },
        "api-test:unknown-fixture",
        "SYNTHETIC",
      ),
      bindings(),
    );
    const unknownPayload = ErrorResponse.parse(await unknown.json());
    expect(unknown.status).toBe(404);
    expect(unknownPayload.error.code).toBe("KS_ERR_FIXTURE_NOT_FOUND");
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
