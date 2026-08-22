import {
  applyMonotonicDeliveryState,
  estimateSmsSegments,
  parseSmsCommand,
  renderSmsTemplate,
  SMS_TEMPLATE_CATALOG,
} from "../src";

describe("TEST-SMS deterministic parser", () => {
  it.each([
    [" stop ", "STOP"],
    ["BAND", "STOP"],
    ["shuru", "START"],
    ["madad", "HELP"],
    ["CALL", "CALL"],
    ["haan", "YES"],
    ["nahi", "NO"],
    ["done", "DONE"],
    ["check", "CHECK"],
    ["recheck", "CHECK"],
    ["status", "STATUS"],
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

  it("keeps all catalog templates available in both languages", () => {
    for (const template of Object.values(SMS_TEMPLATE_CATALOG)) {
      expect(template.en.length).toBeGreaterThan(10);
      expect(template["hi-Latn"].length).toBeGreaterThan(10);
      expect(estimateSmsSegments(template.en)).toBeLessThanOrEqual(2);
    }
  });

  it("does not downgrade a delivered callback", () => {
    expect(applyMonotonicDeliveryState("DELIVERED", "SENT_TO_CARRIER")).toBe("DELIVERED");
    expect(applyMonotonicDeliveryState("SUBMITTED", "DELIVERED")).toBe("DELIVERED");
  });
});
