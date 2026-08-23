import type { SmsMessage } from "@ks/domain";
import { MockSmsProvider } from "@ks/sms";
import { InMemoryKisanSahayakRepository } from "../src/repository";
import { KisanSahayakService } from "../src/service";

class FailingSmsProvider extends MockSmsProvider {
  override async sendMessage(
    _message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
  ): Promise<SmsMessage> {
    throw new Error("Synthetic provider failure");
  }
}

function message(id: string, body: string) {
  return {
    provider: "simulator" as const,
    providerMessageId: id,
    phoneHash: "PHONE-HASH-DEMO-01",
    body,
    fixtureId: "SYNTH-PMK-001",
    languageCode: "hi-Latn" as const,
  };
}

describe("TEST-E2E-001 canonical SMS recovery", () => {
  it("requires consent before diagnosing an inbound-first message", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();

    const first = await service.processInboundSms(
      message("SIM-CONSENT-001", "PM Kisan ka paisa nahi aaya"),
    );
    expect(first.session.currentSmsState).toBe("KS_SMS_AWAITING_CONSENT");
    expect(first.caseState.diagnosis).toEqual([]);
    expect(first.outbound.body).toContain("YES");

    const consent = await service.processInboundSms(message("SIM-CONSENT-002", "YES"));
    expect(consent.session.currentSmsState).toBe("KS_SMS_AWAITING_INTENT");
    expect(consent.caseState.diagnosis).toEqual([]);

    const diagnosed = await service.processInboundSms(
      message("SIM-CONSENT-003", "PM Kisan ka paisa nahi aaya"),
    );
    expect(diagnosed.caseState.activeFailureIds).toEqual(["PMK-F001", "PMK-F003"]);
    expect(diagnosed.caseState.diagnosis).toHaveLength(2);
  });

  it("reduces freeform citizen text to a safe retained summary", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    const result = await service.processInboundSms(
      message(
        "SIM-SAFE-SUMMARY-001",
        "My name is Raju from Demo Village and my installment didn't come",
      ),
    );
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain("Raju");
    expect(serialized).not.toContain("Demo Village");
    expect(result.inbound.body).toContain("payment not received");
  });

  it("moves two independent blockers to a synthetic credited state", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    const session = await service.createSmsSession(
      "SYNTH-CASE-001",
      "PHONE-HASH-DEMO-01",
      "hi-Latn",
    );
    expect((await service.getCase(session.caseId)).diagnosis).toEqual([]);

    const first = await service.processInboundSms(
      message("SIM-IN-0001", "PM Kisan ka paisa nahi aaya"),
    );
    expect(first.parsedIntent).toBe("PAYMENT_NOT_RECEIVED");
    expect(first.caseState.activeFailureIds).toEqual(["PMK-F001", "PMK-F003"]);
    expect(first.caseState.tasks).toHaveLength(2);
    expect(first.outbound.body).toContain("Synthetic check");
    expect(first.outbound.body).toContain("eKYC action");
    expect(first.outbound.body).toContain("bank DBT mapping");

    const doneEkyc = await service.processInboundSms(message("SIM-IN-0002", "DONE"));
    expect(doneEkyc.session.currentSmsState).toBe("KS_SMS_AWAITING_CONFIRMATION");
    expect(doneEkyc.outbound.body).toContain("YES");

    const confirmEkyc = await service.processInboundSms(message("SIM-IN-0003", "haan"));
    expect(confirmEkyc.caseState.status.eKycStatus).toBe("NOT_DONE");
    expect(confirmEkyc.caseState.status.aadhaarBankStatus).toBe("MAPPER_PENDING");
    expect(confirmEkyc.caseState.activeFailureIds).toEqual(["PMK-F001", "PMK-F003"]);
    expect(
      confirmEkyc.caseState.events.some((event) => event.eventType === "USER_MARKED_TASK_DONE"),
    ).toBe(true);
    expect(
      confirmEkyc.caseState.events.some(
        (event) => event.eventType === "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
      ),
    ).toBe(false);

    const recheckedEkyc = await service.processInboundSms(message("SIM-IN-0004", "CHECK"));
    expect(recheckedEkyc.caseState.status.eKycStatus).toBe("DONE");
    expect(recheckedEkyc.caseState.activeFailureIds).toEqual(["PMK-F003"]);

    await service.processInboundSms(message("SIM-IN-0005", "DONE"));
    const confirmBank = await service.processInboundSms(message("SIM-IN-0006", "YES"));
    expect(confirmBank.caseState.status.aadhaarBankStatus).toBe("MAPPER_PENDING");
    expect(confirmBank.caseState.activeFailureIds).toEqual(["PMK-F003"]);
    const recheckedBank = await service.processInboundSms(message("SIM-IN-0007", "CHECK"));
    expect(recheckedBank.caseState.status.aadhaarBankStatus).toBe("MAPPER_ACTIVE");
    expect(recheckedBank.caseState.activeFailureIds).toEqual([]);
    expect(recheckedBank.caseState.currentPmkState).toBe("PMK_LIFECYCLE_PREREQUISITES_VERIFIED");

    const completed = await service.advancePayment("SYNTH-CASE-001");
    expect(completed.currentPmkState).toBe("PMK_LIFECYCLE_PAYMENT_CREDITED");
    expect(completed.status.paymentStatus).toBe("CREDITED_SYNTHETIC");
    expect(completed.events.map((event) => event.eventType)).toEqual(
      expect.arrayContaining(["FTO_SIGNED", "PAYMENT_FILE_SENT", "BANK_RESPONSE_SUCCESS"]),
    );
    expect(completed.messages.at(-1)?.body).toContain("synthetic workflow");
    expect(JSON.stringify(completed)).not.toContain("LIVE_OFFICIAL");

    const reopened = await service.prepareCase("SYNTH-CASE-001", "en");
    expect(reopened.currentPmkState).toBe("PMK_LIFECYCLE_PAYMENT_CREDITED");
    expect(reopened.activeFailureIds).toEqual([]);
  });

  it("persists one visible mock payment stage per explicit step", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    let caseState = await service.prepareCase("SYNTH-CASE-001", "en");
    for (const task of caseState.tasks) {
      await service.markTaskDone(task.taskId, "test-harness");
      caseState = await service.applyTaskMockUpdate(caseState.caseId, task.taskId);
    }
    expect(caseState.currentPmkState).toBe("PMK_LIFECYCLE_PREREQUISITES_VERIFIED");

    const states: string[] = [];
    for (let step = 0; step < 6; step += 1) {
      caseState = await service.advancePaymentStep(caseState.caseId);
      states.push(caseState.currentPmkState);
    }
    expect(states).toEqual([
      "PMK_LIFECYCLE_FTO_PENDING",
      "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE",
      "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED",
      "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING",
      "PMK_LIFECYCLE_BANK_RESPONSE_PENDING",
      "PMK_LIFECYCLE_PAYMENT_CREDITED",
    ]);
    expect(caseState.status.paymentStatus).toBe("CREDITED_SYNTHETIC");
    expect(
      caseState.events
        .filter((event) => event.payload.staged === true)
        .map((event) => event.eventType),
    ).toEqual(
      expect.arrayContaining([
        "PAYMENT_CYCLE_OPENED",
        "FTO_SIGNED",
        "SANCTION_ORDER_ISSUED",
        "PAYMENT_FILE_SENT",
        "BANK_RESPONSE_WAITING",
        "BANK_RESPONSE_SUCCESS",
      ]),
    );
  });

  it("maps a natural bank follow-up to the bank task and keeps recheck explicit", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "hi-Latn");
    await service.processInboundSms(message("SIM-NATURAL-001", "PM Kisan ka paisa nahi aaya"));

    const reported = await service.processInboundSms(
      message("SIM-NATURAL-002", "bank wala kar diya"),
    );
    const bankTask = reported.caseState.tasks.find((task) => task.failureId === "PMK-F003");
    const ekycTask = reported.caseState.tasks.find((task) => task.failureId === "PMK-F001");
    expect(reported.parsedIntent).toBe("DONE_BANK");
    expect(bankTask?.status).toBe("MARKED_DONE_BY_USER");
    expect(ekycTask?.status).toBe("OPEN");
    expect(reported.caseState.status.aadhaarBankStatus).toBe("MAPPER_PENDING");
    expect(reported.session.currentSmsState).toBe("KS_SMS_TASK_MARKED");
    expect(reported.outbound.body).toContain("sirf aapki confirmation");

    const rechecked = await service.processInboundSms(message("SIM-NATURAL-003", "haan"));
    expect(rechecked.caseState.status.aadhaarBankStatus).toBe("MAPPER_ACTIVE");
    expect(rechecked.caseState.status.eKycStatus).toBe("NOT_DONE");
    expect(rechecked.caseState.activeFailureIds).toEqual(["PMK-F001"]);
  });

  it("understands a Hindi payment complaint without a menu", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "hi");

    const result = await service.processInboundSms({
      ...message("SIM-HINDI-001", "पीएम किसान का पैसा नहीं आया"),
      languageCode: "hi",
    });
    expect(result.parsedIntent).toBe("PAYMENT_NOT_RECEIVED");
    expect(result.languageCode).toBe("hi");
    expect(result.outbound.body).toContain("सिंथेटिक");
    expect(result.outbound.body).not.toMatch(/\b1\s+payment\b/i);
  });

  it("routes a non-payment SMS to the matching citizen service context", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "hi-Latn");
    const result = await service.processInboundSms(
      message("SIM-SERVICE-ROUTE-001", "mobile number change karna hai"),
    );
    expect(result.parsedIntent).toBe("INTENT_MOBILE_UPDATE");
    expect(result.outbound.body).toContain("mobile number update");
    expect(result.outbound.body).toContain("/profile/mobile");
    expect(result.caseState.diagnosis).toEqual([]);
  });

  it("does not apply duplicate inbound confirmation twice", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    await service.processInboundSms(message("SIM-DUP-000", "PM Kisan ka paisa nahi aaya"));
    await service.processInboundSms(message("SIM-DUP-001", "DONE"));
    const first = await service.processInboundSms(message("SIM-DUP-002", "YES"));
    const replay = await service.processInboundSms(message("SIM-DUP-002", "YES"));
    const firstTransitions = first.caseState.events.filter(
      (event) => event.eventType === "USER_MARKED_TASK_DONE",
    );
    const replayTransitions = replay.caseState.events.filter(
      (event) => event.eventType === "USER_MARKED_TASK_DONE",
    );
    expect(replay.duplicate).toBe(true);
    expect(replayTransitions).toHaveLength(firstTransitions.length);
  });

  it("rate-limits repeated commands while still allowing STOP", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    for (let index = 0; index < 12; index += 1) {
      await service.processInboundSms(message(`SIM-RATE-${index}`, "HELP"));
    }
    await expect(service.processInboundSms(message("SIM-RATE-13", "HELP"))).rejects.toMatchObject({
      code: "KS_ERR_RATE_LIMITED",
    });
    const stopped = await service.processInboundSms(message("SIM-RATE-STOP", "STOP"));
    expect(stopped.session.currentSmsState).toBe("KS_SMS_STOPPED");
  });

  it("preserves replay history and requires re-consent after STOP", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    const started = await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    const stopped = await service.processInboundSms(message("SIM-STOP-001", "STOP"));
    const processedBefore = [...stopped.session.processedProviderMessageIds];
    const messagesBefore = stopped.session.messages.length;

    const restarted = await service.restartConversation(started.smsSessionId);
    expect(restarted.currentSmsState).toBe("KS_SMS_AWAITING_CONSENT");
    expect(restarted.optInStatus).toBe("PENDING");
    expect(restarted.processedProviderMessageIds).toEqual(processedBefore);
    expect(restarted.messages).toHaveLength(messagesBefore + 1);
    expect(restarted.messages.at(-1)?.templateId).toBe("KS_SMS_START_01");
  });

  it("expires an inactive command session and offers a safe restart", async () => {
    let now = new Date("2026-08-18T12:00:00.000Z");
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository, { now: () => now });
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    now = new Date("2026-08-18T12:31:00.000Z");

    const expired = await service.processInboundSms(message("SIM-EXPIRE-001", "HELP"));
    expect(expired.session.currentSmsState).toBe("KS_SMS_EXPIRED");
    expect(expired.outbound.templateId).toBe("KS_SMS_EXPIRED_01");
  });
});

describe("TEST-E2E-002 draft-only fallback", () => {
  it("creates a review-required packet and never files it", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.prepareCase("SYNTH-CASE-005", "en");
    const caseState = await service.generatePacket("SYNTH-CASE-005");

    expect(caseState.packet?.packetLabel).toBe("SYNTHETIC DRAFT ONLY - NOT FILED");
    expect(caseState.packet?.filedStatus).toBe("NOT_FILED_IN_PROTOTYPE");
    expect(caseState.packet?.requiresUserReview).toBe(true);
    expect(caseState.currentCaseState).toBe("KS_CASE_USER_REVIEW_REQUIRED");
  });

  it("refuses payment finalization while a bank-account blocker remains", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.prepareCase("SYNTH-CASE-003", "en");
    await expect(service.advancePayment("SYNTH-CASE-003")).rejects.toMatchObject({
      code: "KS_ERR_INVALID_TRANSITION",
    });
    const caseState = await service.getCase("SYNTH-CASE-003");
    expect(caseState.currentPmkState).toBe("PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED");
  });

  it("does not hide PMK-F012 behind a generic credited SMS", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    await service.createSmsSession("SYNTH-CASE-006", "PHONE-HASH-DEMO-06", "en");
    const status = await service.processInboundSms({
      provider: "simulator",
      providerMessageId: "SIM-CREDIT-NOT-FOUND-001",
      phoneHash: "PHONE-HASH-DEMO-06",
      body: "STATUS",
      fixtureId: "SYNTH-PMK-006",
      languageCode: "en",
    });
    expect(status.outbound.body).toContain("1 action");
    expect(status.outbound.body).not.toContain("payment is CREDITED");
  });

  it("routes PMK-F012 to a draft packet instead of a dead end", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();
    const prepared = await service.prepareCase("SYNTH-CASE-006", "en");
    const task = prepared.tasks.find((candidate) => candidate.failureId === "PMK-F012");
    expect(task).toBeDefined();
    await service.markTaskDone(task?.taskId ?? "", "web-demo");
    const packetCase = await service.applyTaskMockUpdate("SYNTH-CASE-006", task?.taskId ?? "");
    expect(packetCase.packet?.failureIds).toContain("PMK-F012");
    expect(packetCase.packet?.failureIds).toContain("PMK-F015");
  });
});

describe("TEST-SMS-REL provider failure", () => {
  it("records failed delivery instead of fabricating success", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository, {
      smsProvider: new FailingSmsProvider(),
    });
    await service.initialize();
    const session = await service.createSmsSession("SYNTH-CASE-001", "PHONE-HASH-DEMO-01", "en");
    expect(session.messages).toHaveLength(1);
    expect(session.messages.every((item) => item.deliveryState === "FAILED")).toBe(true);
  });
});

describe("TEST-DEMO isolated browser runs", () => {
  it("creates independent case and SMS identities per run and fixture", async () => {
    const repository = new InMemoryKisanSahayakRepository();
    const service = new KisanSahayakService(repository);
    await service.initialize();

    const first = await service.createCase("SYNTH-PMK-001", "en", "RUNAAA010001");
    const second = await service.createCase("SYNTH-PMK-001", "en", "RUNBBB020002");
    const alternate = await service.createCase("SYNTH-PMK-005", "en", "RUNAAA010001");

    expect(first.caseId).not.toBe(second.caseId);
    expect(first.caseAlias).not.toBe(second.caseAlias);
    expect(first.fixtureId).toBe(second.fixtureId);
    expect(alternate.caseId).not.toBe(first.caseId);

    const firstSession = await service.createSmsSession(
      first.caseId,
      "PHONE-HASH-DEMO-RUNAAA010001-001",
      "en",
    );
    const alternateSession = await service.createSmsSession(
      alternate.caseId,
      "PHONE-HASH-DEMO-RUNAAA010001-005",
      "en",
    );
    expect(firstSession.caseId).toBe(first.caseId);
    expect(alternateSession.caseId).toBe(alternate.caseId);
  });
});

describe("TEST-API atomic idempotency", () => {
  it("executes one concurrent mutation and scopes replays to the resource", async () => {
    const service = new KisanSahayakService(new InMemoryKisanSahayakRepository());
    let executions = 0;
    const action = async () => {
      executions += 1;
      await new Promise((resolve) => setTimeout(resolve, 20));
      return { ok: true };
    };

    const results = await Promise.allSettled([
      service.executeIdempotent("same-key", { value: 1 }, "case:one", action),
      service.executeIdempotent("same-key", { value: 1 }, "case:one", action),
    ]);
    expect(executions).toBe(1);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);

    const replay = await service.executeIdempotent("same-key", { value: 1 }, "case:one", action);
    expect(replay.replayed).toBe(true);
    await expect(
      service.executeIdempotent("same-key", { value: 1 }, "case:two", action),
    ).rejects.toMatchObject({ code: "KS_ERR_DUPLICATE_IDEMPOTENCY_KEY" });
  });
});
