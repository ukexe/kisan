import {
  P2_ACTION_SERVICE_IDS,
  SERVICE_IDS,
  SYNTHETIC_SERVICE_REQUEST_STATUSES,
  SYNTHETIC_SERVICE_REQUEST_TRANSITIONS,
  SYNTHETIC_SERVICE_REQUEST_TYPES,
} from "../src";

describe("TEST-CITIZEN-DOMAIN canonical citizen vocabulary", () => {
  it("covers the accepted citizen service catalog", () => {
    expect(SERVICE_IDS).toEqual([
      "PAYMENT_STATUS",
      "PAYMENT_RECOVERY",
      "REGISTRATION",
      "SELF_CSC_STATUS",
      "MOBILE_CORRECTION",
      "NAME_CORRECTION",
      "MISSING_INFORMATION",
      "EKYC",
      "GRIEVANCE",
      "BENEFICIARY_DISCOVERY",
      "REFUND",
      "SURRENDER",
      "REVOCATION",
      "REVOCATION_STATUS",
      "STATE_TRANSFER_ADDRESS_CORRECTION",
      "POC",
      "FAQ",
      "RESOURCES",
      "PM_KMY",
    ]);
    expect(new Set(SERVICE_IDS).size).toBe(SERVICE_IDS.length);
    expect(P2_ACTION_SERVICE_IDS).toEqual(
      expect.arrayContaining(["PAYMENT_STATUS", "BENEFICIARY_DISCOVERY", "PM_KMY"]),
    );
  });

  it("uses one bounded request and transition vocabulary", () => {
    expect(SYNTHETIC_SERVICE_REQUEST_TYPES).toContain("GRIEVANCE");
    expect(SYNTHETIC_SERVICE_REQUEST_TYPES).toContain("STATE_TRANSFER");
    expect(SYNTHETIC_SERVICE_REQUEST_TYPES).toContain("P2_ACTION");
    expect(SYNTHETIC_SERVICE_REQUEST_STATUSES[0]).toBe("SUBMITTED_TO_DEMO");
    expect(SYNTHETIC_SERVICE_REQUEST_TRANSITIONS).toEqual(
      expect.arrayContaining(["START_DEMO_REVIEW", "COMPLETE_DEMO", "CANCEL_DEMO"]),
    );
  });
});
