import type {
  AdapterRequestContext,
  AdapterResult,
  BankMapperPort,
  EkycStatusPort,
  GrievancePort,
  LandRecordPort,
  MockPMKisanAdapter,
  PfmsPaymentPort,
  PmkisanStatusPort,
} from "@ks/adapter-ports";
import {
  DISCLAIMER,
  type FailureId,
  type KisanSahayakCase,
  type PmkLifecycleState,
  type RegisteredEvent,
  type SyntheticFixture,
} from "@ks/domain";
import { buildQueryPacket } from "@ks/packet-builder";
import { getFixture } from "@ks/synthetic-fixtures";

export class MockAdapterError extends Error {
  readonly code:
    | "KS_ERR_FIXTURE_NOT_FOUND"
    | "KS_ERR_INVALID_TRANSITION"
    | "KS_ERR_UNSUPPORTED_ACTOR";
  readonly details: Record<string, unknown>;

  constructor(
    code: MockAdapterError["code"],
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "MockAdapterError";
    this.code = code;
    this.details = details;
  }
}

function result<T>(
  adapterId: string,
  value: T,
  cannotConfirm: string,
  eventType?: RegisteredEvent,
): AdapterResult<T> {
  return {
    adapterId,
    adapterLabel: "MOCKED",
    dataLabel: "MOCKED",
    status: "ACCEPTED",
    result: value,
    ...(eventType ? { eventType } : {}),
    cannotConfirm: `${cannotConfirm} ${DISCLAIMER}`,
  };
}

function fixtureOrThrow(fixtureId: string): SyntheticFixture {
  const fixture = getFixture(fixtureId);
  if (!fixture) {
    throw new MockAdapterError(
      "KS_ERR_FIXTURE_NOT_FOUND",
      `Synthetic fixture ${fixtureId} was not found.`,
    );
  }
  return fixture;
}

export class MockPmkisanStatusAdapter implements PmkisanStatusPort {
  readonly adapterId = "mockPmkisanStatus" as const;
  readonly adapterLabel = "MOCKED" as const;

  async getBeneficiary(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture>> {
    return result(
      this.adapterId,
      fixtureOrThrow(fixtureId),
      "No live PM-KISAN beneficiary record was queried.",
      "SYNTHETIC_STATUS_IMPORTED",
    );
  }

  async getPaymentStatus(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["paymentStatus"]>> {
    return result(
      this.adapterId,
      fixtureOrThrow(fixtureId).flags.paymentStatus,
      "No live PM-KISAN, PFMS, or bank status was queried.",
    );
  }

  async getInstallments(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<
    AdapterResult<
      Array<{
        period: SyntheticFixture["installmentPeriod"];
        amountInr: 2000;
        status: SyntheticFixture["flags"]["paymentStatus"];
      }>
    >
  > {
    const fixture = fixtureOrThrow(fixtureId);
    return result(
      this.adapterId,
      [
        {
          period: fixture.installmentPeriod,
          amountInr: fixture.installmentAmountInr,
          status: fixture.flags.paymentStatus,
        },
      ],
      "The installment timeline is a single deterministic synthetic fixture.",
    );
  }
}

export class MockEkycAdapter implements EkycStatusPort {
  readonly adapterId = "mockEkyc" as const;
  readonly adapterLabel = "MOCKED" as const;

  async getEkycStatus(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["eKycStatus"]>> {
    return result(
      this.adapterId,
      fixtureOrThrow(fixtureId).flags.eKycStatus,
      "No Aadhaar authentication or live eKYC check occurred.",
    );
  }

  async markComplete(
    _caseState: KisanSahayakCase,
    _context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC";
      newStatus: "DONE";
      resolvedFailureId: "PMK-F001";
    }>
  > {
    return result(
      this.adapterId,
      {
        eventType: "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
        newStatus: "DONE",
        resolvedFailureId: "PMK-F001",
      },
      "This only advances a mock flag after user self-report; it is not official eKYC confirmation.",
      "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC",
    );
  }
}

export class MockLandRecordAdapter implements LandRecordPort {
  readonly adapterId = "mockLandRecord" as const;
  readonly adapterLabel = "MOCKED" as const;

  async getLandStatus(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["landSeedingStatus"]>> {
    return result(
      this.adapterId,
      fixtureOrThrow(fixtureId).flags.landSeedingStatus,
      "No land record or State portal was queried.",
    );
  }

  async markVerified(
    _caseState: KisanSahayakCase,
    _context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC";
      newStatus: "SEEDED";
      resolvedFailureId: "PMK-F002";
    }>
  > {
    return result(
      this.adapterId,
      {
        eventType: "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC",
        newStatus: "SEEDED",
        resolvedFailureId: "PMK-F002",
      },
      "This is a mock land update. No legal or official land verification occurred.",
      "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC",
    );
  }
}

export class MockBankMapperAdapter implements BankMapperPort {
  readonly adapterId = "mockBankMapper" as const;
  readonly adapterLabel = "MOCKED" as const;

  async getBankStatus(
    fixtureId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["aadhaarBankStatus"]>> {
    return result(
      this.adapterId,
      fixtureOrThrow(fixtureId).flags.aadhaarBankStatus,
      "No bank, NPCI mapper, Aadhaar, account, or PFMS status was checked.",
    );
  }

  async markMapped(
    _caseState: KisanSahayakCase,
    _context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC";
      newStatus: "MAPPER_ACTIVE";
      resolvedFailureId: "PMK-F003";
    }>
  > {
    return result(
      this.adapterId,
      {
        eventType: "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
        newStatus: "MAPPER_ACTIVE",
        resolvedFailureId: "PMK-F003",
      },
      "This is a mock mapper update based on user self-report; no bank or NPCI lookup occurred.",
      "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC",
    );
  }
}

const paymentTransitions = new Map<
  string,
  { toState: PmkLifecycleState; resolvedFailureIds: FailureId[] }
>([
  [
    "PMK_LIFECYCLE_PREREQUISITES_VERIFIED:PAYMENT_CYCLE_OPENED",
    { toState: "PMK_LIFECYCLE_FTO_PENDING", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_FTO_PENDING:FTO_SIGNED",
    { toState: "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE", resolvedFailureIds: ["PMK-F009"] },
  ],
  [
    "PMK_LIFECYCLE_FTO_SIGNED_BY_STATE:SANCTION_ORDER_ISSUED",
    { toState: "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_SANCTION_ORDER_ISSUED:PAYMENT_FILE_SENT",
    { toState: "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_PFMS_PAYMENT_PROCESSING:BANK_RESPONSE_WAITING",
    { toState: "PMK_LIFECYCLE_BANK_RESPONSE_PENDING", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_BANK_RESPONSE_PENDING:BANK_RESPONSE_SUCCESS",
    {
      toState: "PMK_LIFECYCLE_PAYMENT_CREDITED",
      resolvedFailureIds: ["PMK-F009", "PMK-F011", "PMK-F015"],
    },
  ],
  [
    "PMK_LIFECYCLE_BANK_RESPONSE_PENDING:BANK_RESPONSE_FAILED",
    { toState: "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_PAYMENT_RETURNED_OR_REJECTED:FAILED_TXN_SENT_TO_STATE",
    { toState: "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING", resolvedFailureIds: [] },
  ],
  [
    "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING:REPROCESSING_SUCCESS_SYNTHETIC",
    {
      toState: "PMK_LIFECYCLE_PAYMENT_CREDITED",
      resolvedFailureIds: ["PMK-F004", "PMK-F005", "PMK-F006", "PMK-F010", "PMK-F015"],
    },
  ],
  [
    "PMK_LIFECYCLE_STATE_VERIFICATION_REPROCESSING:REPROCESSING_STALLED_SYNTHETIC",
    { toState: "PMK_LIFECYCLE_GRIEVANCE_QUERY_READY", resolvedFailureIds: [] },
  ],
]);

export class MockPfmsPaymentAdapter implements PfmsPaymentPort {
  readonly adapterId = "mockPfmsPayment" as const;
  readonly adapterLabel = "MOCKED" as const;

  async transitionState(
    current: PmkLifecycleState,
    event: RegisteredEvent,
    _context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      fromState: PmkLifecycleState;
      toState: PmkLifecycleState;
      eventType: RegisteredEvent;
      resolvedFailureIds: FailureId[];
    }>
  > {
    const transition = paymentTransitions.get(`${current}:${event}`);
    if (!transition) {
      throw new MockAdapterError(
        "KS_ERR_INVALID_TRANSITION",
        `Event ${event} is not allowed from ${current}.`,
        {
          current,
          event,
          allowedEvents: [...paymentTransitions.keys()]
            .filter((key) => key.startsWith(`${current}:`))
            .map((key) => key.split(":")[1]),
        },
      );
    }
    return result(
      this.adapterId,
      {
        fromState: current,
        toState: transition.toState,
        eventType: event,
        resolvedFailureIds: transition.resolvedFailureIds,
      },
      "This payment transition is synthetic; no PFMS, bank, NPCI, or government system was contacted.",
      event,
    );
  }
}

export class MockGrievanceAdapter implements GrievancePort {
  readonly adapterId = "mockGrievancePacket" as const;
  readonly adapterLabel = "MOCKED" as const;

  async generateGrievancePacket(
    caseState: KisanSahayakCase,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<ReturnType<typeof buildQueryPacket>>> {
    return result(
      this.adapterId,
      buildQueryPacket(caseState),
      "The packet is a synthetic draft and cannot be submitted by this prototype.",
      "PACKET_DRAFTED",
    );
  }

  async getGrievanceStatus(
    _packetId: string,
    _context: AdapterRequestContext,
  ): Promise<AdapterResult<"NOT_FILED_IN_PROTOTYPE">> {
    return result(
      this.adapterId,
      "NOT_FILED_IN_PROTOTYPE",
      "The prototype never files or tracks a real grievance.",
    );
  }
}

export function createMockPMKisanAdapter(): MockPMKisanAdapter {
  return {
    status: new MockPmkisanStatusAdapter(),
    ekyc: new MockEkycAdapter(),
    land: new MockLandRecordAdapter(),
    bank: new MockBankMapperAdapter(),
    payment: new MockPfmsPaymentAdapter(),
    grievance: new MockGrievanceAdapter(),
  };
}

export const ALLOWED_MOCK_PAYMENT_TRANSITIONS = paymentTransitions;
