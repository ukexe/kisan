import type { CreateSyntheticServiceRequestInput } from "@ks/api-contract";
import { CitizenPortalService } from "../src/citizen-portal-service";
import { InMemoryKisanSahayakRepository } from "../src/repository";

const RUN_ID = "CITIZENRUNABCDEF";
const OTHER_RUN_ID = "CITIZENRUNUVWXYZ";
const NOW = new Date("2026-08-23T10:30:00.000Z");

function grievance(accountId: string) {
  return {
    requestLabel: "SYNTHETIC" as const,
    accountId,
    type: "GRIEVANCE" as const,
    serviceId: "GRIEVANCE" as const,
    safePayload: {
      category: "PAYMENT_DELAY" as const,
      subject: "Synthetic installment delay",
      description: "The mock installment is still waiting for a synthetic bank response.",
    },
  };
}

describe("TEST-CITIZEN-SERVICE account and routing foundation", () => {
  it("bootstraps one deterministic run-owned account with six installments", async () => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository());
    const first = await service.bootstrap(RUN_ID, "hi-Latn");
    const replay = await service.bootstrap(RUN_ID, "en");

    expect(replay).toEqual(first);
    expect(first.accountId).toBe(`SYNTH-CITIZEN-ACCOUNT-RUN-${RUN_ID}`);
    expect(first.reviewerRunId).toBe(RUN_ID);
    expect(first.installments).toHaveLength(6);
    expect(first.installments.every((installment) => installment.amountInr === 2000)).toBe(true);
  });

  it.each([
    ["PM Kisan ka paisa nahi aaya", "PAYMENT_RECOVERY"],
    ["mobile number change karna hai", "MOBILE_CORRECTION"],
    ["naam galat hai", "NAME_CORRECTION"],
    ["naya farmer register karna hai", "REGISTRATION"],
    ["mere gaon ki beneficiary list dekhni hai", "BENEFICIARY_DISCOVERY"],
  ] as const)("routes %s deterministically", async (phrase, expectedServiceId) => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository());
    await expect(service.route(phrase)).resolves.toMatchObject({
      serviceId: expectedServiceId,
      source: "DETERMINISTIC_PHRASE",
    });
  });

  it("returns versioned knowledge, geography, contacts, and resources", () => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository());
    expect(service.getKnowledge().length).toBeGreaterThan(0);
    expect(service.getGeography().states[0]?.alias).toMatch(/^SYNTH-STATE-/);
    expect(service.getContacts().every((contact) => contact.dataLabel === "SYNTHETIC")).toBe(true);
    expect(service.getResources().every((resource) => Boolean(resource.sourceDate))).toBe(true);
  });

  it("uses bounded AI only after deterministic and catalog routing do not match", async () => {
    let calls = 0;
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository(), {
      openAi: {
        apiKey: "test-only",
        fetchImpl: async () => {
          calls += 1;
          return new Response(
            JSON.stringify({
              output: [
                {
                  type: "message",
                  content: [
                    {
                      type: "output_text",
                      text: JSON.stringify({
                        serviceId: "MOBILE_CORRECTION",
                        language: "en",
                        confidence: 0.84,
                        explanation: "The citizen wants to change a contact channel.",
                      }),
                    },
                  ],
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        },
      },
    });
    await expect(service.route("Please change how the demo reaches me")).resolves.toMatchObject({
      serviceId: "MOBILE_CORRECTION",
      source: "OPENAI_STRUCTURED",
    });
    expect(calls).toBe(1);
  });
});

describe("TEST-CITIZEN-SERVICE safe request workflow", () => {
  it("creates an idempotent never-filed grievance and prevents a duplicate", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new CitizenPortalService(repository, { now: () => NOW });
    const account = await service.bootstrap(RUN_ID);

    const first = await service.createServiceRequest(
      RUN_ID,
      grievance(account.accountId),
      "citizen:grievance:first",
    );
    expect(first.replayed).toBe(false);
    expect(first.request.status).toBe("SUBMITTED_TO_DEMO");
    expect(first.request.filedStatus).toBe("NOT_FILED_IN_PROTOTYPE");
    expect(first.request.submissionChannel).toBe("SUBMITTED_TO_DEMO");
    expect(first.request.reference).toMatch(/^DEMO-REFERENCE-/);

    const replay = await service.createServiceRequest(
      RUN_ID,
      grievance(account.accountId),
      "citizen:grievance:first",
    );
    expect(replay.replayed).toBe(true);
    expect(replay.request.serviceRequestId).toBe(first.request.serviceRequestId);

    await expect(
      service.createServiceRequest(
        RUN_ID,
        grievance(account.accountId),
        "citizen:grievance:duplicate",
      ),
    ).rejects.toMatchObject({ code: "KS_ERR_INVALID_STATE" });
    expect(await service.listServiceRequests(RUN_ID)).toHaveLength(1);
  });

  it("applies only allowed mock transitions and preserves the filing boundary", async () => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository(), {
      now: () => NOW,
    });
    const account = await service.bootstrap(RUN_ID);
    const created = await service.createServiceRequest(
      RUN_ID,
      grievance(account.accountId),
      "citizen:transition:create",
    );
    const started = await service.transitionServiceRequest(
      RUN_ID,
      created.request.serviceRequestId,
      "START_DEMO_REVIEW",
      "citizen:transition:start",
      "Synthetic review started",
    );
    expect(started.request.status).toBe("IN_REVIEW_DEMO");
    expect(started.request.step).toBe(2);

    const replay = await service.transitionServiceRequest(
      RUN_ID,
      created.request.serviceRequestId,
      "START_DEMO_REVIEW",
      "citizen:transition:start",
      "Synthetic review started",
    );
    expect(replay.replayed).toBe(true);
    expect(replay.request.step).toBe(2);

    const completed = await service.transitionServiceRequest(
      RUN_ID,
      created.request.serviceRequestId,
      "COMPLETE_DEMO",
      "citizen:transition:complete",
    );
    expect(completed.request.status).toBe("COMPLETED_DEMO");
    expect(completed.request.filedStatus).toBe("NOT_FILED_IN_PROTOTYPE");
    expect(completed.request.receipt.submissionStatus).toBe("SUBMITTED_TO_DEMO");
    expect(completed.request.audit).toHaveLength(3);

    await expect(
      service.transitionServiceRequest(
        RUN_ID,
        created.request.serviceRequestId,
        "START_DEMO_REVIEW",
        "citizen:transition:invalid",
      ),
    ).rejects.toMatchObject({ code: "KS_ERR_INVALID_TRANSITION" });
  });

  it("rejects cross-run access and numeric identifier-like stored text", async () => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository(), {
      now: () => NOW,
    });
    const account = await service.bootstrap(RUN_ID);
    const created = await service.createServiceRequest(
      RUN_ID,
      grievance(account.accountId),
      "citizen:scope:create",
    );

    await expect(
      service.getServiceRequest(OTHER_RUN_ID, created.request.serviceRequestId),
    ).rejects.toMatchObject({ code: "KS_ERR_AUTH_REQUIRED" });

    await expect(
      service.createServiceRequest(
        RUN_ID,
        {
          requestLabel: "SYNTHETIC",
          accountId: account.accountId,
          type: "MOBILE_CORRECTION",
          serviceId: "MOBILE_CORRECTION",
          safePayload: {
            currentMobileToken: account.profile.mobileToken,
            requestedMobileToken: `DEMO-MOBILE-RUN-${RUN_ID}-ALTERNATE`,
            reason: `Identity ${["1234", "5678", "9012"].join(" ")} should never be stored`,
          },
        },
        "citizen:safety:numeric",
      ),
    ).rejects.toMatchObject({ code: "KS_ERR_REAL_IDENTIFIER_BLOCKED" });
  });

  it("creates every supported synthetic service-request type", async () => {
    const service = new CitizenPortalService(new InMemoryKisanSahayakRepository(), {
      now: () => NOW,
    });
    const account = await service.bootstrap(RUN_ID);
    const inputs: CreateSyntheticServiceRequestInput[] = [
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "REGISTRATION",
        serviceId: "REGISTRATION",
        safePayload: {
          farmerAlias: account.profile.farmerAlias,
          mode: "SELF_DEMO",
          declaration: "SYNTHETIC_ONLY",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "MOBILE_CORRECTION",
        serviceId: "MOBILE_CORRECTION",
        safePayload: {
          currentMobileToken: account.profile.mobileToken,
          requestedMobileToken: `DEMO-MOBILE-RUN-${RUN_ID}-SECONDARY`,
          reason: "Synthetic mobile correction.",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "NAME_CORRECTION",
        serviceId: "NAME_CORRECTION",
        safePayload: {
          currentNameAlias: account.profile.farmerAlias,
          requestedNameAlias: `SYNTH-FARMER-RUN-${RUN_ID}-CORRECTED`,
          reason: "Synthetic name correction.",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "MISSING_INFORMATION_CORRECTION",
        serviceId: "MISSING_INFORMATION",
        safePayload: {
          field: "LAND_ALIAS",
          syntheticValueToken: "SYNTH-LAND-READY",
          note: "Synthetic missing information.",
        },
      },
      grievance(account.accountId),
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "EKYC",
        serviceId: "EKYC",
        safePayload: {
          identityToken: account.profile.identityToken,
          method: "CSC_DEMO",
          consent: "SYNTHETIC_DEMO_CONSENT",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "REFUND",
        serviceId: "REFUND",
        safePayload: {
          installmentId: account.installments[0]?.installmentId ?? "SYNTH-INSTALLMENT-MISSING",
          reason: "Synthetic refund.",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "SURRENDER",
        serviceId: "SURRENDER",
        safePayload: {
          reason: "Synthetic surrender.",
          declaration: "SYNTHETIC_SURRENDER_DEMO",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "REVOCATION",
        serviceId: "REVOCATION",
        safePayload: {
          surrenderRequestRef: `DEMO-REFERENCE-RUN-${RUN_ID}-SURRENDER`,
          reason: "Synthetic revocation.",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "STATE_TRANSFER",
        serviceId: "STATE_TRANSFER_ADDRESS_CORRECTION",
        safePayload: {
          fromStateAlias: account.profile.stateAlias,
          toStateAlias: "SYNTH-STATE-MEADOW",
          addressAlias: `SYNTH-ADDRESS-RUN-${RUN_ID}-TARGET`,
          reason: "Synthetic location correction.",
        },
      },
      {
        requestLabel: "SYNTHETIC",
        accountId: account.accountId,
        type: "P2_ACTION",
        serviceId: "FAQ",
        safePayload: {
          action: "FAQ",
          note: "Synthetic information action.",
        },
      },
    ];

    const created = await Promise.all(
      inputs.map((input, index) =>
        service.createServiceRequest(RUN_ID, input, `citizen:all-types:${index}`),
      ),
    );
    expect(created).toHaveLength(inputs.length);
    expect(created.every((result) => result.request.filedStatus === "NOT_FILED_IN_PROTOTYPE")).toBe(
      true,
    );
    expect(new Set(created.map((result) => result.request.type)).size).toBe(inputs.length);
  });
});
