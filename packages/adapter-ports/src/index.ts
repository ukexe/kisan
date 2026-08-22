import type {
  AdapterLabel,
  DataLabel,
  EvidenceItem,
  FailureId,
  KisanSahayakCase,
  PmkLifecycleState,
  QueryPacket,
  RegisteredEvent,
  SmsDeliveryState,
  SmsMessage,
  SyntheticFixture,
} from "@ks/domain";

export interface AdapterRequestContext {
  adapterLabel: AdapterLabel;
  operation: string;
  caseId: string;
  idempotencyKey: string;
  requestPayloadHash: string;
  consentScope: "SYNTHETIC_DEMO_ONLY";
}

export interface AdapterResult<T> {
  adapterId: string;
  adapterLabel: AdapterLabel;
  dataLabel: DataLabel;
  status: "OK" | "ACCEPTED" | "REPLAYED" | "BLOCKED" | "FAILED_SYNTHETIC";
  result: T;
  eventType?: RegisteredEvent;
  cannotConfirm: string;
}

export interface PmkisanStatusPort {
  readonly adapterId: "mockPmkisanStatus";
  readonly adapterLabel: "MOCKED";
  getBeneficiary(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture>>;
  getPaymentStatus(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["paymentStatus"]>>;
  getInstallments(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<
    AdapterResult<
      Array<{
        period: SyntheticFixture["installmentPeriod"];
        amountInr: 2000;
        status: SyntheticFixture["flags"]["paymentStatus"];
      }>
    >
  >;
}

export interface EkycStatusPort {
  readonly adapterId: "mockEkyc";
  readonly adapterLabel: "MOCKED";
  getEkycStatus(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["eKycStatus"]>>;
  markComplete(
    caseState: KisanSahayakCase,
    context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "OFFICIAL_EKYC_MARKED_COMPLETE_SYNTHETIC";
      newStatus: "DONE";
      resolvedFailureId: "PMK-F001";
    }>
  >;
}

export interface LandRecordPort {
  readonly adapterId: "mockLandRecord";
  readonly adapterLabel: "MOCKED";
  getLandStatus(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["landSeedingStatus"]>>;
  markVerified(
    caseState: KisanSahayakCase,
    context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "OFFICIAL_LAND_UPDATE_MARKED_SYNTHETIC";
      newStatus: "SEEDED";
      resolvedFailureId: "PMK-F002";
    }>
  >;
}

export interface BankMapperPort {
  readonly adapterId: "mockBankMapper";
  readonly adapterLabel: "MOCKED";
  getBankStatus(
    fixtureId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<SyntheticFixture["flags"]["aadhaarBankStatus"]>>;
  markMapped(
    caseState: KisanSahayakCase,
    context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      eventType: "BANK_MAPPING_MARKED_COMPLETE_SYNTHETIC";
      newStatus: "MAPPER_ACTIVE";
      resolvedFailureId: "PMK-F003";
    }>
  >;
}

export interface PfmsPaymentPort {
  readonly adapterId: "mockPfmsPayment";
  readonly adapterLabel: "MOCKED";
  transitionState(
    current: PmkLifecycleState,
    event: RegisteredEvent,
    context: AdapterRequestContext,
  ): Promise<
    AdapterResult<{
      fromState: PmkLifecycleState;
      toState: PmkLifecycleState;
      eventType: RegisteredEvent;
      resolvedFailureIds: FailureId[];
    }>
  >;
}

export interface GrievancePort {
  readonly adapterId: "mockGrievancePacket";
  readonly adapterLabel: "MOCKED";
  generateGrievancePacket(
    caseState: KisanSahayakCase,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<QueryPacket>>;
  getGrievanceStatus(
    packetId: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<"NOT_FILED_IN_PROTOTYPE">>;
}

export interface EvidencePort {
  parseSyntheticEvidence(
    caseState: KisanSahayakCase,
    fileName: string,
    content: string,
    context: AdapterRequestContext,
  ): Promise<AdapterResult<EvidenceItem>>;
}

export interface InboundSmsMessage {
  id: string;
  senderHash?: string;
  senderAddress?: string;
  recipientAddress?: string;
  recipientAlias: string;
  body: string;
  receivedAt: string;
  provider: "simulator" | "development" | "sinch" | "exotel" | "production-placeholder";
  providerMessageId: string;
  metadata: Record<string, string>;
}

export interface SmsTransportAddress {
  to?: string;
  from?: string;
  idempotencyKey?: string;
}

export interface SmsWebhookVerificationInput {
  rawBody: string;
  headers: Record<string, string | undefined>;
  url: string;
  secret?: string;
}

export interface SmsProvider {
  readonly providerId: "simulator" | "development" | "sinch" | "exotel" | "production-placeholder";
  readonly providerLabel: "MOCKED" | "LIVE_SMS" | "FUTURE_AUTHORIZED_PLACEHOLDER";
  sendMessage(
    message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
    transport?: SmsTransportAddress,
  ): Promise<SmsMessage>;
  receiveMessage(payload: unknown): Promise<InboundSmsMessage>;
  normalizeMessage(payload: unknown): InboundSmsMessage;
  getDeliveryStatus(providerMessageId: string): Promise<SmsDeliveryState>;
  validateWebhookSignature(input: SmsWebhookVerificationInput): Promise<boolean>;
}

export interface MockPMKisanAdapter {
  readonly status: PmkisanStatusPort;
  readonly ekyc: EkycStatusPort;
  readonly land: LandRecordPort;
  readonly bank: BankMapperPort;
  readonly payment: PfmsPaymentPort;
  readonly grievance: GrievancePort;
}

/**
 * Documentation-only production boundary. No implementation or endpoint is
 * included in prototype mode.
 */
export interface PMKisanAuthorizedAdapter {
  readonly adapterLabel: "FUTURE_AUTHORIZED_PLACEHOLDER";
  readonly authorizationRegistryReference: string;
  assertWrittenAuthorization(): never;
}
