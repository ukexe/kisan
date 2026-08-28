import {
  applyMonotonicDeliveryState,
  ExotelSmsProvider,
  estimateSmsSegments,
  HttpsmsSmsProvider,
  parseSmsCommand,
  renderSmsTemplate,
  SinchSmsProvider,
  SMS_TEMPLATE_CATALOG,
} from "../src";

describe("TEST-SMS deterministic parser", () => {
  it.each([
    [" stop ", "STOP"],
    ["BAND", "STOP"],
    ["बंद", "STOP"],
    ["shuru", "START"],
    ["शुरू", "START"],
    ["madad", "HELP"],
    ["मदद", "HELP"],
    ["CALL", "CALL"],
    ["haan", "YES"],
    ["हाँ", "YES"],
    ["nahi", "NO"],
    ["done", "DONE"],
    ["check", "CHECK"],
    ["recheck", "CHECK"],
    ["check karo", "CHECK"],
    ["ab dekh", "CHECK"],
    ["kar diya", "DONE"],
    ["status", "STATUS"],
    ["स्थिति", "STATUS"],
    ["1", "OPTION_1"],
  ])("normalizes %s to %s", (input, expected) => {
    expect(parseSmsCommand(input).command).toBe(expected);
  });

  it.each([
    ["PM Kisan ka paisa nahi aaya", "INTENT_PAYMENT_STOPPED"],
    ["My installment didn't come", "INTENT_PAYMENT_STOPPED"],
    ["e kyc pending", "INTENT_EKYC"],
    ["bank dbt mapper", "INTENT_BANK_MAPPING"],
    ["zameen seeding", "INTENT_LAND_SEEDING"],
    ["shikayat help", "INTENT_GRIEVANCE"],
    ["mobile number change karna hai", "INTENT_MOBILE_UPDATE"],
    ["naam galat hai", "INTENT_NAME_CORRECTION"],
    ["naya farmer register karna hai", "INTENT_REGISTRATION"],
    ["mere gaon ki beneficiary list dekhni hai", "INTENT_BENEFICIARY_LIST"],
    ["benefit refund karna hai", "INTENT_REFUND"],
    ["PM KMY pension", "INTENT_PMKMY"],
    ["पीएम किसान का पैसा नहीं आया", "INTENT_PAYMENT_STOPPED"],
    ["bank wala kar diya", "DONE_BANK"],
    ["eKYC ho gaya", "DONE_EKYC"],
  ])("understands %s", (input, expected) => {
    expect(parseSmsCommand(input).command).toBe(expected);
  });

  it("prioritizes STOP and sensitive-input blocking", () => {
    const unsafe = ["1234", "5678", "9012"].join("");
    expect(parseSmsCommand("STOP").command).toBe("STOP");
    const result = parseSmsCommand(unsafe);
    expect(result.command).toBe("SENSITIVE_INPUT");
    expect(result.normalizedBody).toBe("[BLOCKED]");
  });

  it("marks multi-intent freeform messages ambiguous", () => {
    expect(parseSmsCommand("bank and land both pending").command).toBe("AMBIGUOUS");
  });
});

describe("TEST-SMS templates and delivery", () => {
  it("renders bounded English and Roman Hindi templates", () => {
    const english = renderSmsTemplate("KS_SMS_CONFIRM_01", "en", {
      task: "eKYC task",
      case: "KS-42",
    });
    const hindi = renderSmsTemplate("KS_SMS_CONFIRM_01", "hi-Latn", {
      task: "eKYC task",
      case: "KS-42",
    });
    expect(english).toContain("self-reported");
    expect(hindi).toContain("self-report");
    expect(english).not.toMatch(/\{[a-z]+\}/);
  });

  it("keeps every localized template within two SMS segments", () => {
    const variables = {
      task: "bank step",
      case: "KS-42",
      next: "eKYC action",
      count: "2",
      current: "bank DBT mapping",
      first: "eKYC action",
      second: "bank DBT mapping",
      service: "mobile number update",
      path: "/profile/mobile",
    };
    for (const [templateId, template] of Object.entries(SMS_TEMPLATE_CATALOG)) {
      expect(template.en.length).toBeGreaterThan(10);
      expect(template["hi-Latn"].length).toBeGreaterThan(10);
      for (const language of ["en", "hi", "hi-Latn"] as const) {
        const rendered = renderSmsTemplate(
          templateId as keyof typeof SMS_TEMPLATE_CATALOG,
          language,
          variables,
        );
        expect(estimateSmsSegments(rendered)).toBeLessThanOrEqual(2);
      }
    }
    expect(renderSmsTemplate("KS_SMS_PLAN_01", "hi", variables)).toContain("सिंथेटिक");
  });

  it("does not downgrade a delivered callback", () => {
    expect(applyMonotonicDeliveryState("DELIVERED", "SENT_TO_CARRIER")).toBe("DELIVERED");
    expect(applyMonotonicDeliveryState("SUBMITTED", "DELIVERED")).toBe("DELIVERED");
  });
});

describe("TEST-SMS live provider adapters", () => {
  it("sends an httpSMS reply with API authentication and stable request correlation", async () => {
    const provider = new HttpsmsSmsProvider({
      apiKey: "httpsms-api-test",
      fromNumber: "+919999999999",
      fetchImpl: async (input, init) => {
        expect(String(input)).toBe("https://api.httpsms.com/v1/messages/send");
        expect(init?.method).toBe("POST");
        expect(new Headers(init?.headers).get("x-api-key")).toBe("httpsms-api-test");
        const body = JSON.parse(String(init?.body)) as Record<string, string>;
        expect(body).toEqual({
          from: "+919999999999",
          to: "+919876543210",
          content: "Synthetic recovery plan ready.",
          request_id: "session-test:reply:1",
        });
        return new Response(
          JSON.stringify({
            status: "success",
            data: { id: "httpsms-out-001", status: "pending" },
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      },
    });
    const message = await provider.sendMessage(
      {
        smsSessionId: "session-test",
        provider: "httpsms",
        direction: "OUTBOUND",
        body: "Synthetic recovery plan ready.",
        languageCode: "en",
        deliveryState: "QUEUED",
        safetyResult: "PASS",
      },
      { to: "+919876543210", idempotencyKey: "session-test:reply:1" },
    );
    expect(message.providerMessageId).toBe("httpsms-out-001");
    expect(message.deliveryState).toBe("SUBMITTED");
    expect(JSON.stringify(message)).not.toContain("+919876543210");
  });

  it("verifies and normalizes an httpSMS CloudEvent webhook", async () => {
    const provider = new HttpsmsSmsProvider({
      apiKey: "httpsms-api-test",
      fromNumber: "+919999999999",
    });
    const callbackUrl = "https://example.test/webhooks/sms/httpsms";
    const event = {
      data: {
        contact: "+919876543210",
        content: "PM Kisan ka paisa nahi aaya",
        message_id: "httpsms-in-001",
        owner: "+919999999999",
        sim: "SIM1",
        timestamp: new Date().toISOString(),
        user_id: "user-test",
      },
      datacontenttype: "application/json",
      id: "httpsms-event-001",
      source: "/v1/messages/receive",
      specversion: "1.0",
      time: new Date().toISOString(),
      type: "message.phone.received",
    };
    const rawBody = JSON.stringify(event);
    const token = await httpsmsJwt("httpsms-webhook-test", callbackUrl);
    await expect(
      provider.validateWebhookSignature({
        rawBody,
        url: callbackUrl,
        secret: "httpsms-webhook-test",
        headers: {
          authorization: `Bearer ${token}`,
          "x-event-type": "message.phone.received",
        },
      }),
    ).resolves.toBe(true);
    await expect(
      provider.validateWebhookSignature({
        rawBody,
        url: `${callbackUrl}/wrong`,
        secret: "httpsms-webhook-test",
        headers: {
          authorization: `Bearer ${token}`,
          "x-event-type": "message.phone.received",
        },
      }),
    ).resolves.toBe(false);
    await expect(
      provider.validateWebhookSignature({
        rawBody: JSON.stringify({
          ...event,
          data: { ...event.data, owner: "+918888888888" },
        }),
        url: callbackUrl,
        secret: "httpsms-webhook-test",
        headers: {
          authorization: `Bearer ${token}`,
          "x-event-type": "message.phone.received",
        },
      }),
    ).resolves.toBe(false);

    const inbound = provider.normalizeMessage(event);
    expect(inbound.provider).toBe("httpsms");
    expect(inbound.providerMessageId).toBe("httpsms-in-001");
    expect(inbound.metadata.providerEventId).toBe("httpsms-event-001");
    expect(inbound.senderAddress).toBe("+919876543210");
    expect(inbound.recipientAddress).toBe("+919999999999");
  });

  it("verifies and normalizes a signed Sinch inbound webhook", async () => {
    const provider = new SinchSmsProvider({
      servicePlanId: "plan-test",
      apiToken: "token-test",
      fromNumber: "+919999999999",
    });
    const rawBody = JSON.stringify({
      id: "sinch-in-001",
      from: "+919876543210",
      to: "+919999999999",
      body: "PM Kisan ka paisa nahi aaya",
      received_at: new Date().toISOString(),
    });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonce = "nonce-001";
    const signature = await hmac(`${rawBody}.${nonce}.${timestamp}`, "webhook-test", "base64");
    await expect(
      provider.validateWebhookSignature({
        rawBody,
        url: "https://example.test/webhooks/sms/sinch",
        secret: "webhook-test",
        headers: {
          "x-sinch-webhook-signature": signature,
          "x-sinch-webhook-signature-nonce": nonce,
          "x-sinch-webhook-signature-timestamp": timestamp,
        },
      }),
    ).resolves.toBe(true);
    const inbound = provider.normalizeMessage(JSON.parse(rawBody));
    expect(inbound.providerMessageId).toBe("sinch-in-001");
    expect(inbound.senderAddress).toBe("+919876543210");
    expect(inbound.body).toBe("PM Kisan ka paisa nahi aaya");
  });

  it("rejects a stale or invalid Sinch signature", async () => {
    const provider = new SinchSmsProvider({
      servicePlanId: "plan-test",
      apiToken: "token-test",
      fromNumber: "+919999999999",
    });
    await expect(
      provider.validateWebhookSignature({
        rawBody: "{}",
        url: "https://example.test/webhooks/sms/sinch",
        secret: "webhook-test",
        headers: {
          "x-sinch-webhook-signature": "invalid",
          "x-sinch-webhook-signature-nonce": "nonce",
          "x-sinch-webhook-signature-timestamp": "1",
        },
      }),
    ).resolves.toBe(false);
  });

  it("normalizes an Exotel form webhook and accepts a configured shared secret", async () => {
    const provider = new ExotelSmsProvider({
      accountSid: "account-test",
      apiKey: "key-test",
      apiToken: "token-test",
      fromNumber: "+919999999999",
    });
    await expect(
      provider.validateWebhookSignature({
        rawBody: "SmsSid=exo-001",
        url: "https://example.test/webhooks/sms/exotel",
        secret: "shared-test",
        headers: { "x-ks-webhook-secret": "shared-test" },
      }),
    ).resolves.toBe(true);
    const inbound = provider.normalizeMessage({
      SmsSid: "exo-001",
      From: "+919876543210",
      To: "+919999999999",
      Body: "Payment nahi mila",
      DateCreated: new Date().toISOString(),
      AccountSid: "account-test",
    });
    expect(inbound.provider).toBe("exotel");
    expect(inbound.senderAddress).toBe("+919876543210");
  });

  it("sends a Sinch reply without returning the raw recipient", async () => {
    const provider = new SinchSmsProvider({
      servicePlanId: "plan-test",
      apiToken: "token-test",
      fromNumber: "+919999999999",
      fetchImpl: async (_input, init) => {
        const body = JSON.parse(String(init?.body)) as { to: string[]; body: string };
        expect(body.to).toEqual(["+919876543210"]);
        expect(body.body).toContain("Synthetic");
        return new Response(JSON.stringify({ id: "sinch-out-001" }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      },
    });
    const message = await provider.sendMessage(
      {
        smsSessionId: "session-test",
        provider: "sinch",
        direction: "OUTBOUND",
        body: "Synthetic recovery plan ready.",
        languageCode: "en",
        deliveryState: "QUEUED",
        safetyResult: "PASS",
      },
      { to: "+919876543210" },
    );
    expect(message.providerMessageId).toBe("sinch-out-001");
    expect(JSON.stringify(message)).not.toContain("+919876543210");
  });
});

async function hmac(value: string, secret: string, encoding: "base64" | "hex"): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
  if (encoding === "hex") {
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  return btoa(String.fromCharCode(...bytes));
}

async function httpsmsJwt(secret: string, audience: string): Promise<string> {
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
  const signature = await hmac(`${header}.${claims}`, secret, "base64");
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
