import {
  interpretSyntheticEvidence,
  resolveCitizenServiceIntent,
  resolveServiceIntent,
} from "../src";

function jsonResponse(value: unknown): Response {
  return new Response(
    JSON.stringify({
      output: [
        {
          type: "message",
          content: [{ type: "output_text", text: JSON.stringify(value) }],
        },
      ],
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
}

describe("TEST-AI bounded intent orchestration", () => {
  it("keeps reviewed high-confidence phrases deterministic even when AI is configured", async () => {
    let calls = 0;
    const result = await resolveServiceIntent("PM Kisan ka paisa nahi aaya", {
      apiKey: "test-only",
      fetchImpl: async () => {
        calls += 1;
        return jsonResponse({
          service: "PM_KISAN",
          intent: "PAYMENT_NOT_RECEIVED",
          language: "hi-Latn",
          confidence: 0.97,
          entities: { caseAlias: null, fixtureId: null },
          needsIdentity: true,
        });
      },
    });
    expect(result.result.intent).toBe("PAYMENT_NOT_RECEIVED");
    expect(result.result.source).toBe("DETERMINISTIC");
    expect(result.metadata.modelLabel).toBe("deterministic-high-confidence");
    expect(calls).toBe(0);
  });

  it("uses the deterministic natural-language fallback when no key is configured", async () => {
    const result = await resolveServiceIntent("PM Kisan ka paisa nahi aaya");
    expect(result.result.intent).toBe("PAYMENT_NOT_RECEIVED");
    expect(result.result.source).toBe("DETERMINISTIC");
    expect(result.metadata.usedModel).toBe(false);
  });

  it("never calls OpenAI for deterministic control commands", async () => {
    let calls = 0;
    const result = await resolveServiceIntent("CHECK", {
      apiKey: "test-only",
      fetchImpl: async () => {
        calls += 1;
        throw new Error("should not be called");
      },
    });
    expect(result.result.intent).toBe("UNKNOWN");
    expect(result.result.source).toBe("DETERMINISTIC");
    expect(calls).toBe(0);
  });

  it("accepts a schema-valid OpenAI result after deterministic ambiguity", async () => {
    const result = await resolveServiceIntent("Please guide this benefit remittance issue", {
      apiKey: "test-only",
      model: "test-model",
      fetchImpl: async (_input, init) => {
        const request = JSON.parse(String(init?.body)) as { store?: boolean };
        expect(request.store).toBe(false);
        return jsonResponse({
          service: "PM_KISAN",
          intent: "PAYMENT_NOT_RECEIVED",
          language: "en",
          confidence: 0.82,
          entities: { caseAlias: null, fixtureId: null },
          needsIdentity: true,
        });
      },
    });
    expect(result.result.intent).toBe("PAYMENT_NOT_RECEIVED");
    expect(result.result.source).toBe("OPENAI_STRUCTURED");
    expect(result.metadata.usedModel).toBe(true);
  });

  it("retries invalid output once and falls back safely", async () => {
    let calls = 0;
    const result = await resolveServiceIntent("Please guide this benefit remittance issue", {
      apiKey: "test-only",
      fetchImpl: async () => {
        calls += 1;
        return jsonResponse({ invented: "workflow mutation" });
      },
    });
    expect(calls).toBe(2);
    expect(result.result.intent).toBe("UNKNOWN");
    expect(result.result.source).toBe("FALLBACK_MENU");
    expect(result.metadata.fallbackReason).toBeTruthy();
  });
});

describe("TEST-AI citizen service routing", () => {
  it("routes an indirect request only to an allowlisted citizen service", async () => {
    const result = await resolveCitizenServiceIntent("I need to change how the demo contacts me", {
      apiKey: "test-only",
      fetchImpl: async () =>
        jsonResponse({
          serviceId: "MOBILE_CORRECTION",
          language: "en",
          confidence: 0.88,
          explanation: "The citizen is asking to change a contact channel.",
        }),
    });
    expect(result.result).toMatchObject({
      serviceId: "MOBILE_CORRECTION",
      source: "OPENAI_STRUCTURED",
    });
    expect(result.metadata.usedModel).toBe(true);
  });

  it("returns no match without credentials instead of inventing a route", async () => {
    const result = await resolveCitizenServiceIntent("Please help with an unclear matter");
    expect(result.result.serviceId).toBeNull();
    expect(result.result.source).toBe("NO_MATCH");
    expect(result.metadata.usedModel).toBe(false);
  });
});

describe("TEST-AI synthetic document interpretation", () => {
  it("uses deterministic extraction without credentials", async () => {
    const content = [
      "SYNTHETIC DEMO DOCUMENT",
      "Document: BANK DBT CONFIRMATION",
      "Mapper status: REQUESTED",
    ].join("\n");
    const result = await interpretSyntheticEvidence(content, ["PMK-F003"]);
    expect(result.result.documentType).toBe("SYNTHETIC_BANK_CONFIRMATION");
    expect(result.result.legalValidityDetermined).toBe(false);
    expect(result.result.relevantFailureIds).toEqual(["PMK-F003"]);
    expect(result.result.source).toBe("DETERMINISTIC_FALLBACK");
  });
});
