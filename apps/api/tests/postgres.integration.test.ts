import { CitizenPortalService } from "../src/citizen-portal-service";
import { PostgresKisanSahayakRepository } from "../src/postgres-repository";
import { KisanSahayakService } from "../src/service";

const databaseUrl = process.env.DATABASE_URL;
const connectionString = databaseUrl ?? "";

describe.skipIf(!databaseUrl)("TEST-DB PostgreSQL persistence", () => {
  it("persists a canonical SMS mutation across repository instances", async () => {
    const firstRepository = new PostgresKisanSahayakRepository(connectionString);
    const firstService = new KisanSahayakService(firstRepository);
    await firstService.resetDemo();
    await firstService.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "hi-Latn");
    await firstService.processInboundSms({
      provider: "simulator",
      providerMessageId: "SIM-POSTGRES-001",
      phoneHash: "PHONE-HASH-DEMO-01",
      body: "PM Kisan ka paisa nahi aaya",
      fixtureId: "SYNTH-PMK-001",
      languageCode: "hi-Latn",
    });

    const secondRepository = new PostgresKisanSahayakRepository(connectionString);
    const caseState = await secondRepository.getCase("SYNTH-CASE-001");
    const session = await secondRepository.getSmsSession("PHONE-HASH-DEMO-01");
    expect(caseState?.activeFailureIds).toEqual(["PMK-F001", "PMK-F003"]);
    expect(caseState?.tasks).toHaveLength(2);
    expect(caseState?.events.some((event) => event.eventType === "SMS_RECEIVED")).toBe(true);
    expect(session?.messages.at(-1)?.direction).toBe("OUTBOUND");

    const key = "TEST-DB:ATOMIC-IDEMPOTENCY";
    expect(
      await firstRepository.reserveIdempotencyResult(key, "test:case-one", "request-hash-one"),
    ).toEqual({ state: "CLAIMED" });
    expect(
      await secondRepository.reserveIdempotencyResult(key, "test:case-one", "request-hash-one"),
    ).toEqual({ state: "IN_PROGRESS" });
    await firstRepository.completeIdempotencyResult(key, "request-hash-one", { ok: true });
    expect(
      await secondRepository.reserveIdempotencyResult(key, "test:case-one", "request-hash-one"),
    ).toMatchObject({ state: "COMPLETED", response: { ok: true } });
    expect(
      await secondRepository.reserveIdempotencyResult(key, "test:case-two", "request-hash-two"),
    ).toEqual({ state: "MISMATCH" });
    expect((await secondRepository.health()).ready).toBe(true);
  }, 120_000);

  it("persists run-owned citizen account and service-request projections", async () => {
    const runId = "CITIZENRUNABCDEF";
    const firstRepository = new PostgresKisanSahayakRepository(connectionString);
    await firstRepository.reset();
    const firstService = new CitizenPortalService(firstRepository, {
      now: () => new Date("2026-08-23T10:30:00.000Z"),
    });
    const account = await firstService.bootstrap(runId);
    const created = await firstService.createServiceRequest(
      runId,
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "GRIEVANCE",
        serviceId: "GRIEVANCE",
        safePayload: {
          category: "PAYMENT_DELAY",
          subject: "Synthetic PostgreSQL payment delay",
          description: "The mock installment remains in a synthetic pending stage.",
        },
      },
      "citizen-postgres:create",
    );

    const secondRepository = new PostgresKisanSahayakRepository(connectionString);
    expect(await secondRepository.getCitizenAccount(runId)).toMatchObject({
      accountId: account.accountId,
      reviewerRunId: runId,
      dataLabel: "SYNTHETIC",
    });
    expect(
      await secondRepository.getServiceRequest(runId, created.request.serviceRequestId),
    ).toMatchObject({
      status: "SUBMITTED_TO_DEMO",
      filedStatus: "NOT_FILED_IN_PROTOTYPE",
      submissionChannel: "SUBMITTED_TO_DEMO",
    });
    expect(await secondRepository.listServiceRequests(runId)).toHaveLength(1);
  }, 120_000);
});
