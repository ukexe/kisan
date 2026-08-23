import { SyntheticFixtureSchema } from "@ks/api-contract";
import type { FailureId, StatusFlags, SyntheticFixture } from "@ks/domain";
import fixture001Json from "../fixtures/SYNTH-PMK-001.json";
import fixture002Json from "../fixtures/SYNTH-PMK-002.json";
import fixture003Json from "../fixtures/SYNTH-PMK-003.json";
import fixture004Json from "../fixtures/SYNTH-PMK-004.json";
import fixture005Json from "../fixtures/SYNTH-PMK-005.json";
import fixture006Json from "../fixtures/SYNTH-PMK-006.json";

const parsedFixtures = [
  fixture001Json,
  fixture002Json,
  fixture003Json,
  fixture004Json,
  fixture005Json,
  fixture006Json,
].map((fixture) => SyntheticFixtureSchema.parse(fixture));

export const SYNTHETIC_FIXTURES: readonly SyntheticFixture[] = parsedFixtures;

export const FIXTURE_BY_ID = new Map(
  SYNTHETIC_FIXTURES.map((fixture) => [fixture.fixtureId, fixture] as const),
);

export const FIXTURE_BY_CASE_ID = new Map(
  SYNTHETIC_FIXTURES.map((fixture) => [fixture.caseId, fixture] as const),
);

export const FIXTURE_BY_ALIAS = new Map(
  SYNTHETIC_FIXTURES.map((fixture) => [fixture.caseAlias, fixture] as const),
);

export function getFixture(fixtureId: string): SyntheticFixture | undefined {
  const fixture = FIXTURE_BY_ID.get(fixtureId);
  return fixture ? structuredClone(fixture) : undefined;
}

export function getFixtureByCaseId(caseId: string): SyntheticFixture | undefined {
  const fixture = FIXTURE_BY_CASE_ID.get(caseId);
  return fixture ? structuredClone(fixture) : undefined;
}

export function listFixtureSummaries() {
  return SYNTHETIC_FIXTURES.map((fixture) => ({
    fixtureId: fixture.fixtureId,
    caseSeed: fixture.caseId,
    caseAlias: fixture.caseAlias,
    title: fixture.title,
    summary: fixture.summary,
    failureIds: fixture.activeFailureIds,
    startingPmkState: fixture.currentPmkState,
    languageCode: fixture.persona.languageCode,
    warning: fixture.stateScope?.pilotWarning,
  }));
}

const clearPrerequisites: StatusFlags = {
  registrationStatus: "BENEFICIARY_UPLOADED",
  stateVerificationStatus: "APPROVED",
  landSeedingStatus: "SEEDED",
  eKycStatus: "DONE",
  aadhaarBankStatus: "MAPPER_ACTIVE",
  physicalVerificationStatus: "NOT_REQUIRED",
  paymentStatus: "NOT_STARTED",
  bankAccountStatus: "VALID",
  aadhaarStatus: "ACTIVE",
  exclusionStatus: "NONE",
  userVisibleCredit: "UNKNOWN",
};

export const UNIT_ONLY_FAILURE_STATUSES: ReadonlyArray<{
  failureId: FailureId;
  flags: StatusFlags;
}> = [
  {
    failureId: "PMK-F004",
    flags: { ...clearPrerequisites, bankAccountStatus: "WRONG_IFSC" },
  },
  {
    failureId: "PMK-F006",
    flags: { ...clearPrerequisites, aadhaarStatus: "UID_DISABLED_FOR_DBT" },
  },
  {
    failureId: "PMK-F008",
    flags: {
      ...clearPrerequisites,
      exclusionStatus: "CONFIRMED",
      physicalVerificationStatus: "EXCLUSION_CONFIRMED_SYNTHETIC",
    },
  },
  {
    failureId: "PMK-F011",
    flags: { ...clearPrerequisites, paymentStatus: "BANK_RESPONSE_PENDING" },
  },
  {
    failureId: "PMK-F013",
    flags: { ...clearPrerequisites, stateVerificationStatus: "PENDING" },
  },
  {
    failureId: "PMK-F014",
    flags: { ...clearPrerequisites, paymentStatus: "FAILED" },
  },
];

export * from "./citizen";
