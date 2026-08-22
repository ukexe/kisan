import {
  assertSafePrototypeConfig,
  assertSyntheticDocument,
  scanUserInput,
  validateGeneratedCopy,
} from "../src";

describe("TEST-SAFETY input firewall", () => {
  it("allows ordinary English and Hinglish problem statements", () => {
    expect(scanUserInput("PM Kisan ka paisa nahi aaya").safetyResult).toBe("PASS");
    expect(scanUserInput("My installment did not come").safetyResult).toBe("PASS");
  });

  it("blocks sensitive identifier categories before processing", () => {
    const aadhaarLike = ["1234", "5678", "9012"].join(" ");
    const phoneLike = ["98", "765", "43210"].join("");
    const panLike = ["ABCDE", "1234", "F"].join("");
    const otpLike = `OTP ${["12", "34", "56"].join("")}`;
    const emailLike = ["demo.person", "example.test"].join("@");
    const upiLike = ["demo-user", "bank"].join("@");

    expect(scanUserInput(aadhaarLike).blockedCategories).toContain("AADHAAR_LIKE");
    expect(scanUserInput(phoneLike).blockedCategories).toContain("PHONE_LIKE");
    expect(scanUserInput(panLike).blockedCategories).toContain("PAN_LIKE");
    expect(scanUserInput(otpLike).blockedCategories).toContain("OTP_OR_PASSWORD");
    expect(scanUserInput(emailLike).blockedCategories).toContain("EMAIL_LIKE");
    expect(scanUserInput(upiLike).blockedCategories).toContain("UPI_LIKE");
    expect(scanUserInput(aadhaarLike).safeText).toBeUndefined();
  });

  it("blocks live status and submission requests", () => {
    const live = scanUserInput("check my real PM Kisan status");
    expect(live.safetyResult).toBe("BLOCKED");
    expect(live.blockedCategories).toContain("LIVE_INTEGRATION_REQUEST");
  });

  it("blocks authoritative generated claims", () => {
    expect(validateGeneratedCopy("We checked PM Kisan and it is approved.").safetyResult).toBe(
      "BLOCKED",
    );
    expect(
      validateGeneratedCopy("Your payment will definitely arrive tomorrow.").safetyResult,
    ).toBe("BLOCKED");
    expect(validateGeneratedCopy("You are eligible and we completed your eKYC.").safetyResult).toBe(
      "BLOCKED",
    );
    expect(validateGeneratedCopy("Your grievance was filed.").safetyResult).toBe("BLOCKED");
  });

  it("requires a visible synthetic document declaration", () => {
    expect(() =>
      assertSyntheticDocument(
        "bank-note.txt",
        "SYNTHETIC DEMO DOCUMENT\nBank DBT mapper: REQUESTED",
      ),
    ).not.toThrow();
    expect(() => assertSyntheticDocument("bank-note.txt", "Bank DBT mapper: REQUESTED")).toThrow(
      /synthetic/i,
    );
  });

  it("refuses unsafe prototype configuration", () => {
    expect(() =>
      assertSafePrototypeConfig({
        mode: "prototype",
        allowLiveGovernmentAdapters: "false",
        allowRealPii: "false",
        smsMode: "simulator",
        packetFilingEnabled: "false",
      }),
    ).not.toThrow();
    expect(() =>
      assertSafePrototypeConfig({
        mode: "prototype",
        allowLiveGovernmentAdapters: "true",
        allowRealPii: "false",
        smsMode: "simulator",
        packetFilingEnabled: "false",
      }),
    ).toThrow(/Unsafe prototype configuration/);
  });
});
