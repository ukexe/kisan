import { vi } from "vitest";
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
    DEMO_SESSION_SECRET: "api-test-session-secret",
  };
}

function liveBindings() {
  return {
    ...bindings(),
    SMS_PROVIDER: "sinch",
    SMS_LIVE_ENABLED: "true",
    SMS_PUBLIC_NUMBER: "+919999999999",
    SMS_FROM_NUMBER: "+919999999999",
    SMS_ACCOUNT_ID: "sinch-plan-test",
    SMS_API_SECRET: "sinch-api-test",
    SMS_WEBHOOK_SECRET: "sinch-webhook-test",
    SMS_DEMO_PHONE_E164: "+919876543210",
    SMS_PHONE_HASH_SECRET: "phone-hash-test",
  };
}

function httpsmsBindings() {
  return {
    ...bindings(),
    SMS_PROVIDER: "httpsms",
    SMS_LIVE_ENABLED: "true",
    SMS_LIVE_AI_ENABLED: "false",
    SMS_PUBLIC_NUMBER: "+919999999999",
    SMS_FROM_NUMBER: "+919999999999",
    SMS_API_KEY: "httpsms-api-test",
    SMS_WEBHOOK_SECRET: "httpsms-webhook-test",
    SMS_DEMO_PHONE_ALLOWLIST: "+919876543210,+919123456789",
    SMS_PHONE_HASH_SECRET: "phone-hash-test",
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

  it("verifies, deduplicates and processes a live Sinch webhook", async () => {
    const app = createKisanSahayakApp({
      repository: new InMemoryKisanSahayakRepository(),
    });
    let sends = 0;
    vi.stubGlobal("fetch", async () => {
      sends += 1;
      return new Response(JSON.stringify({ id: "SINCH-OUT-API-001" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    });
    const rawBody = JSON.stringify({
      id: "SINCH-IN-API-001",
      from: "+919876543210",
      to: "+919999999999",
      body: "PM Kisan ka paisa nahi aaya",
      received_at: new Date().toISOString(),
    });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonce = "api-nonce-001";
    const signature = await webhookHmac(`${rawBody}.${nonce}.${timestamp}`, "sinch-webhook-test");
    const request = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sinch-Webhook-Signature": signature,
        "X-Sinch-Webhook-Signature-Nonce": nonce,
        "X-Sinch-Webhook-Signature-Timestamp": timestamp,
      },
      body: rawBody,
    };
    try {
      const first = await app.request("/webhooks/sms/sinch", request, liveBindings());
      expect(first.status).toBe(200);
      expect(
        z.object({ accepted: z.literal(true), replayed: z.boolean() }).parse(await first.json())
          .replayed,
      ).toBe(false);

      const replay = await app.request("/webhooks/sms/sinch", request, liveBindings());
      expect(replay.status).toBe(200);
      expect(
        z.object({ accepted: z.literal(true), replayed: z.boolean() }).parse(await replay.json())
          .replayed,
      ).toBe(true);
      expect(sends).toBe(1);

      const deliveryBody = JSON.stringify({
        event_id: "SINCH-DELIVERY-API-001",
        batch_id: "SINCH-OUT-API-001",
        status: "Delivered",
      });
      const deliveryTimestamp = String(Math.floor(Date.now() / 1000));
      const deliveryNonce = "api-delivery-nonce-001";
      const deliverySignature = await webhookHmac(
        `${deliveryBody}.${deliveryNonce}.${deliveryTimestamp}`,
        "sinch-webhook-test",
      );
      const delivery = await app.request(
        "/webhooks/sms/sinch/delivery",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Sinch-Webhook-Signature": deliverySignature,
            "X-Sinch-Webhook-Signature-Nonce": deliveryNonce,
            "X-Sinch-Webhook-Signature-Timestamp": deliveryTimestamp,
          },
          body: deliveryBody,
        },
        liveBindings(),
      );
      expect(delivery.status).toBe(200);
      expect(
        z
          .object({ accepted: z.literal(true), deliveryState: z.literal("DELIVERED") })
          .parse(await delivery.json()).deliveryState,
      ).toBe("DELIVERED");

      const feed = await app.request("/v1/sms/live-feed", undefined, liveBindings());
      expect(feed.status).toBe(200);
      const feedPayload = z
        .object({
          result: z.object({
            mode: z.literal("LIVE_SMS"),
            configured: z.literal(true),
            messages: z.array(
              z.object({
                body: z.string(),
                deliveryState: z.string(),
              }),
            ),
            stages: z.array(z.object({ key: z.string(), label: z.string() })),
            actions: z.array(z.object({ title: z.string(), who: z.string() })),
            serviceRoute: z.object({
              serviceId: z.string(),
              label: z.string(),
              path: z.string(),
            }),
          }),
        })
        .parse(await feed.json()).result;
      expect(feedPayload.messages[0]?.body).toBe("PM Kisan ka paisa nahi aaya");
      expect(feedPayload.messages.at(-1)?.body).toContain("Synthetic check");
      expect(feedPayload.messages.at(-1)?.deliveryState).toBe("DELIVERED");
      expect(feedPayload.actions).toHaveLength(2);
      expect(feedPayload.serviceRoute).toEqual({
        serviceId: "PAYMENT_RECOVERY",
        label: "Payment recovery",
        path: "/payments",
      });
      expect(feedPayload.stages.map((stage) => stage.key)).toEqual(
        expect.arrayContaining(["received", "understood", "checked", "plan", "reply"]),
      );
      expect(JSON.stringify(feedPayload)).not.toContain("+919876543210");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("runs a two-phone httpSMS CloudEvent conversation and delivery update", async () => {
    const app = createKisanSahayakApp({
      repository: new InMemoryKisanSahayakRepository(),
    });
    let sends = 0;
    vi.stubGlobal(
      "fetch",
      async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
        sends += 1;
        expect(String(input)).toBe("https://api.httpsms.com/v1/messages/send");
        expect(new Headers(init?.headers).get("x-api-key")).toBe("httpsms-api-test");
        const body = JSON.parse(String(init?.body)) as Record<string, string>;
        expect(body.from).toBe("+919999999999");
        expect(body.to).toBe("+919123456789");
        expect(body.request_id).toBeTruthy();
        return new Response(
          JSON.stringify({
            status: "success",
            data: { id: "HTTPSMS-OUT-API-001", status: "pending" },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      },
    );

    const callbackUrl = "http://localhost/webhooks/sms/httpsms";
    const event = {
      data: {
        contact: "+919123456789",
        content: "PM Kisan ka paisa nahi aaya",
        message_id: "HTTPSMS-IN-API-001",
        owner: "+919999999999",
        sim: "SIM1",
        timestamp: new Date().toISOString(),
        user_id: "user-test",
      },
      datacontenttype: "application/json",
      id: "HTTPSMS-EVENT-API-001",
      source: "/v1/messages/receive",
      specversion: "1.0",
      time: new Date().toISOString(),
      type: "message.phone.received",
    };
    const rawBody = JSON.stringify(event);
    const token = await httpsmsWebhookJwt("httpsms-webhook-test", callbackUrl);
    const request = {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Event-Type": "message.phone.received",
      },
      body: rawBody,
    };

    try {
      const first = await app.request("/webhooks/sms/httpsms", request, httpsmsBindings());
      expect(first.status).toBe(200);
      expect(
        z.object({ accepted: z.literal(true), replayed: z.boolean() }).parse(await first.json())
          .replayed,
      ).toBe(false);

      const replay = await app.request("/webhooks/sms/httpsms", request, httpsmsBindings());
      expect(replay.status).toBe(200);
      expect(
        z.object({ accepted: z.literal(true), replayed: z.boolean() }).parse(await replay.json())
          .replayed,
      ).toBe(true);
      expect(sends).toBe(1);

      const deliveryUrl = "http://localhost/webhooks/sms/httpsms/delivery";
      const deliveryEvent = {
        data: {
          contact: "+919123456789",
          content: "Synthetic reply",
          id: "HTTPSMS-OUT-API-001",
          owner: "+919999999999",
          request_id: "session-test",
          sim: "SIM1",
          timestamp: new Date().toISOString(),
          user_id: "user-test",
        },
        datacontenttype: "application/json",
        id: "HTTPSMS-DELIVERY-EVENT-API-001",
        source: "/v1/messages/HTTPSMS-OUT-API-001/events",
        specversion: "1.0",
        time: new Date().toISOString(),
        type: "message.phone.delivered",
      };
      const deliveryBody = JSON.stringify(deliveryEvent);
      const deliveryToken = await httpsmsWebhookJwt("httpsms-webhook-test", deliveryUrl);
      const delivery = await app.request(
        "/webhooks/sms/httpsms/delivery",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${deliveryToken}`,
            "Content-Type": "application/json",
            "X-Event-Type": "message.phone.delivered",
          },
          body: deliveryBody,
        },
        httpsmsBindings(),
      );
      expect(delivery.status).toBe(200);
      expect(
        z
          .object({ accepted: z.literal(true), deliveryState: z.literal("DELIVERED") })
          .parse(await delivery.json()).deliveryState,
      ).toBe("DELIVERED");

      const feed = await app.request("/v1/sms/live-feed", undefined, httpsmsBindings());
      expect(feed.status).toBe(200);
      const feedPayload = z
        .object({
          result: z.object({
            configured: z.literal(true),
            provider: z.literal("httpsms"),
            messages: z.array(
              z.object({
                direction: z.string(),
                deliveryState: z.string(),
              }),
            ),
          }),
        })
        .parse(await feed.json()).result;
      expect(feedPayload.messages.at(-1)?.deliveryState).toBe("DELIVERED");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("rejects unsigned and non-allowlisted live SMS webhooks", async () => {
    const app = createKisanSahayakApp({
      repository: new InMemoryKisanSahayakRepository(),
    });
    const unsignedBody = JSON.stringify({
      id: "SINCH-IN-UNSIGNED",
      from: "+919876543210",
      to: "+919999999999",
      body: "Payment nahi mila",
      received_at: new Date().toISOString(),
    });
    const unsigned = await app.request(
      "/webhooks/sms/sinch",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: unsignedBody,
      },
      liveBindings(),
    );
    expect(unsigned.status).toBe(401);

    const rawBody = JSON.stringify({
      id: "SINCH-IN-UNKNOWN",
      from: "+919111111111",
      to: "+919999999999",
      body: "Payment nahi mila",
      received_at: new Date().toISOString(),
    });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonce = "api-nonce-unknown";
    const signature = await webhookHmac(`${rawBody}.${nonce}.${timestamp}`, "sinch-webhook-test");
    const unknown = await app.request(
      "/webhooks/sms/sinch",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Sinch-Webhook-Signature": signature,
          "X-Sinch-Webhook-Signature-Nonce": nonce,
          "X-Sinch-Webhook-Signature-Timestamp": timestamp,
        },
        body: rawBody,
      },
      liveBindings(),
    );
    expect(unknown.status).toBe(403);
  });
});

async function webhookHmac(value: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
  return btoa(String.fromCharCode(...bytes));
}

async function httpsmsWebhookJwt(secret: string, audience: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const claims = base64Url(
    JSON.stringify({
      iss: "api.httpsms.com",
      sub: "httpsms-user-test",
      aud: audience,
      iat: now,
      nbf: now - 1,
      exp: now + 10 * 60,
    }),
  );
  const signature = await webhookHmac(`${header}.${claims}`, secret);
  return `${header}.${claims}.${signature
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/u, "")}`;
}

function base64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/u, "");
}
