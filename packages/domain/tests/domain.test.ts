import {
  ACTOR_IDS,
  DISCLAIMER,
  FAILURE_CATALOG,
  FAILURE_IDS,
  isFailureId,
  isRegisteredEvent,
  KS_CASE_STATES,
  KS_SMS_STATES,
  PMK_LIFECYCLE_STATES,
  REGISTERED_EVENTS,
} from "../src";

describe("TEST-DOMAIN canonical vocabulary", () => {
  it("freezes all 15 canonical failure IDs", () => {
    expect(FAILURE_IDS).toHaveLength(15);
    expect(FAILURE_IDS[0]).toBe("PMK-F001");
    expect(FAILURE_IDS.at(-1)).toBe("PMK-F015");
    expect(Object.keys(FAILURE_CATALOG)).toEqual([...FAILURE_IDS]);
    expect(isFailureId("PMK-F003")).toBe(true);
    expect(isFailureId("PMK-F016")).toBe(false);
  });

  it("keeps the three state machines separate", () => {
    expect(PMK_LIFECYCLE_STATES).toHaveLength(20);
    expect(KS_CASE_STATES).toHaveLength(15);
    expect(KS_SMS_STATES).toHaveLength(13);
    expect(PMK_LIFECYCLE_STATES.some((state) => state.startsWith("KS_CASE_"))).toBe(false);
    expect(KS_CASE_STATES.some((state) => state.startsWith("KS_SMS_"))).toBe(false);
  });

  it("uses canonical actor and event registries", () => {
    expect(ACTOR_IDS).toContain("ACT_BANK_NPCI");
    expect(ACTOR_IDS).toContain("ACT_CSC_OR_ASSISTED_CHANNEL");
    expect(isRegisteredEvent("USER_MARKED_TASK_DONE")).toBe(true);
    expect(isRegisteredEvent("INVENTED_GOVERNMENT_EVENT")).toBe(false);
    expect(new Set(REGISTERED_EVENTS).size).toBe(REGISTERED_EVENTS.length);
  });

  it("preserves the independent-prototype disclosure", () => {
    expect(DISCLAIMER).toBe(
      "Independent hackathon prototype - not an official government service.",
    );
  });
});
