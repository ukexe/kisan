import { FAILURE_IDS, type FailureId } from "@ks/domain";
import { SYNTHETIC_FIXTURES, UNIT_ONLY_FAILURE_STATUSES } from "@ks/synthetic-fixtures";
import { buildDependencyGraph, createTasks, diagnoseFixture, evaluateDependencies } from "../src";

function fixtureAt(index: number) {
  const fixture = SYNTHETIC_FIXTURES[index];
  if (!fixture) {
    throw new Error(`Missing synthetic fixture at index ${index}.`);
  }
  return fixture;
}

describe("TEST-RULE deterministic fixture diagnosis", () => {
  const expected: Record<string, FailureId[]> = {
    "SYNTH-PMK-001": ["PMK-F001", "PMK-F003"],
    "SYNTH-PMK-002": ["PMK-F002"],
    "SYNTH-PMK-003": ["PMK-F005", "PMK-F010"],
    "SYNTH-PMK-004": ["PMK-F007"],
    "SYNTH-PMK-005": ["PMK-F009"],
    "SYNTH-PMK-006": ["PMK-F012"],
  };

  for (const fixture of SYNTHETIC_FIXTURES) {
    it(`diagnoses ${fixture.fixtureId}`, () => {
      const outputs = diagnoseFixture(fixture);
      expect(outputs.map((output) => output.failureId)).toEqual(expected[fixture.fixtureId]);
      expect(outputs.every((output) => output.claimRefs.length > 0)).toBe(true);
      expect(outputs.every((output) => output.whatKisanSahayakCannotDo.length > 0)).toBe(true);
    });
  }

  it("keeps two blockers and actor-routed tasks separate", () => {
    const fixture = fixtureAt(0);
    const outputs = diagnoseFixture(fixture);
    const tasks = createTasks(fixture.caseId, outputs);
    expect(tasks).toHaveLength(2);
    expect(tasks.map((task) => task.actorId)).toEqual([
      "ACT_CSC_OR_ASSISTED_CHANNEL",
      "ACT_BANK_NPCI",
    ]);
    expect(new Set(tasks.map((task) => task.taskId)).size).toBe(2);
  });

  it("labels Maharashtra behavior as a state-specific pilot", () => {
    const fixture = fixtureAt(1);
    expect(fixture.stateScope?.pilotWarning).toBe(
      "Maharashtra pilot only - do not generalize nationally.",
    );
    const land = diagnoseFixture(fixture)[0];
    expect(land?.actorId).toBe("ACT_MH_REVENUE_AGRI_PILOT");
    expect(land?.sourceLimitations).toContain(
      "Maharashtra pilot only - do not generalize nationally.",
    );
  });

  it("does not treat a physical verification hold as an eligibility decision", () => {
    const fixture = fixtureAt(3);
    const output = diagnoseFixture(fixture)[0];
    expect(output?.failureId).toBe("PMK-F007");
    expect(output?.deterministicRule).toBe(false);
    expect(output?.whatThisMeans).toContain("not a final rejection");
  });
});

describe("TEST-RULE coverage for PMK-F001 through PMK-F015", () => {
  it("covers unit-only failure statuses without invented IDs", () => {
    const contextByFailure: Partial<Record<FailureId, Parameters<typeof evaluateDependencies>[1]>> =
      {
        "PMK-F011": { bankValidationPending: true },
        "PMK-F014": { structuralPaymentError: true },
      };
    for (const unit of UNIT_ONLY_FAILURE_STATUSES) {
      const outputs = evaluateDependencies(unit.flags, contextByFailure[unit.failureId] ?? {});
      expect(
        outputs.some((output) => output.failureId === unit.failureId),
        `${unit.failureId} should be emitted`,
      ).toBe(true);
    }
    const covered = new Set(
      SYNTHETIC_FIXTURES.flatMap((fixture) =>
        diagnoseFixture(fixture).map((output) => output.failureId),
      ),
    );
    for (const unit of UNIT_ONLY_FAILURE_STATUSES) {
      covered.add(unit.failureId);
    }
    covered.add("PMK-F015");
    expect([...covered].sort()).toEqual([...FAILURE_IDS].sort());
  });

  it("adds PMK-F015 only after an explicit unresolved trigger", () => {
    const fixture = fixtureAt(4);
    const before = diagnoseFixture(fixture);
    const after = diagnoseFixture(fixture, { unresolvedRequested: true });
    expect(before.map((output) => output.failureId)).not.toContain("PMK-F015");
    expect(after.map((output) => output.failureId)).toContain("PMK-F015");
  });

  it("builds a text-equivalent dependency graph", () => {
    const fixture = fixtureAt(0);
    const graph = buildDependencyGraph(fixture.flags);
    expect(graph.map((node) => node.id)).toEqual([
      "LAND",
      "EKYC",
      "BANK_DBT",
      "OFFICIAL_REVIEW",
      "PAYMENT",
      "CREDIT",
    ]);
    expect(graph.find((node) => node.id === "LAND")?.status).toBe("VERIFIED");
    expect(graph.find((node) => node.id === "EKYC")?.status).toBe("BLOCKED");
    expect(graph.find((node) => node.id === "BANK_DBT")?.status).toBe("BLOCKED");
  });

  it("does not show a dormant bank destination as verified", () => {
    const graph = buildDependencyGraph(fixtureAt(2).flags);
    const bank = graph.find((node) => node.id === "BANK_DBT");
    expect(bank?.status).toBe("BLOCKED");
    expect(bank?.failureId).toBe("PMK-F005");
  });

  it("keeps physical verification visible in the consumer dependency view", () => {
    const graph = buildDependencyGraph(fixtureAt(3).flags);
    const review = graph.find((node) => node.id === "OFFICIAL_REVIEW");
    expect(review?.status).toBe("BLOCKED");
    expect(review?.failureId).toBe("PMK-F007");
  });
});
