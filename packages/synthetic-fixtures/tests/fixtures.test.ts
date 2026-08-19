import { FAILURE_IDS } from "@ks/domain";
import { getFixture, listFixtureSummaries, SYNTHETIC_FIXTURES } from "../src";

describe("TEST-FIXTURE deterministic synthetic data", () => {
  it("loads exactly six research-defined fixtures", () => {
    expect(SYNTHETIC_FIXTURES).toHaveLength(6);
    expect(SYNTHETIC_FIXTURES.map((fixture) => fixture.fixtureId)).toEqual([
      "SYNTH-PMK-001",
      "SYNTH-PMK-002",
      "SYNTH-PMK-003",
      "SYNTH-PMK-004",
      "SYNTH-PMK-005",
      "SYNTH-PMK-006",
    ]);
    expect(listFixtureSummaries()).toHaveLength(6);
  });

  it("uses obvious synthetic labels and safe aliases", () => {
    for (const fixture of SYNTHETIC_FIXTURES) {
      expect(fixture.recordLabel).toBe("SYNTHETIC");
      expect(fixture.caseId).toMatch(/^SYNTH-CASE-\d{3}$/);
      expect(fixture.caseAlias).toMatch(/^KS-\d{2}$/);
      expect(fixture.persona.personaId).toMatch(/^SYNTH-PERSONA-\d{3}$/);
      expect(fixture.activeFailureIds.every((id) => FAILURE_IDS.includes(id))).toBe(true);
      expect(JSON.stringify(fixture)).not.toMatch(/\b\d{4}[- ]?\d{4}[- ]?\d{4}\b/);
    }
  });

  it("returns defensive clones", () => {
    const first = getFixture("SYNTH-PMK-001");
    const second = getFixture("SYNTH-PMK-001");
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (!first || !second) {
      return;
    }
    first.flags.eKycStatus = "DONE";
    expect(second.flags.eKycStatus).toBe("NOT_DONE");
  });

  it("does not include names or realistic sensitive identifiers", () => {
    const serialized = JSON.stringify(SYNTHETIC_FIXTURES);
    expect(serialized).not.toContain("aadhaar_number");
    expect(serialized).not.toContain("bank_account_number");
    expect(serialized).not.toContain("real_phone_number");
    expect(serialized).not.toContain("Ramesh Kumar");
  });
});
