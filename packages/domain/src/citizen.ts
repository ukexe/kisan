import type { LanguageCode } from "./index";

export const CITIZEN_PORTAL_SCHEMA_VERSION = "ks.citizen.portal.v1" as const;
export const CITIZEN_FIXTURE_VERSION = "2026-08-23.citizen.v1" as const;
export const SERVICE_CATALOG_VERSION = "2026-08-23.services.v1" as const;
export const KNOWLEDGE_CATALOG_VERSION = "2026-08-23.knowledge.v1" as const;
export const GEOGRAPHY_FIXTURE_VERSION = "2026-08-23.geography.v1" as const;

export const SERVICE_IDS = [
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
] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export const P2_ACTION_SERVICE_IDS = [
  "PAYMENT_STATUS",
  "SELF_CSC_STATUS",
  "BENEFICIARY_DISCOVERY",
  "REVOCATION_STATUS",
  "POC",
  "FAQ",
  "RESOURCES",
  "PM_KMY",
] as const satisfies readonly ServiceId[];
export type P2ActionServiceId = (typeof P2_ACTION_SERVICE_IDS)[number];

export interface CitizenServiceDefinition {
  serviceId: ServiceId;
  catalogVersion: typeof SERVICE_CATALOG_VERSION;
  dataLabel: "SYNTHETIC";
  priority: "P0" | "P1" | "P2";
  title: string;
  titleHi: string;
  summary: string;
  availableChannels: Array<"SELF_DEMO" | "CSC_DEMO" | "INFORMATION_ONLY">;
  requestType?: SyntheticServiceRequestType;
  searchPhrases: string[];
}

export interface CitizenKnowledgeSource {
  sourceId: string;
  title: string;
  url: string;
  sourceDate: string;
  publisher: string;
}

export interface CitizenKnowledgeArticle {
  articleId: string;
  catalogVersion: typeof KNOWLEDGE_CATALOG_VERSION;
  dataLabel: "SYNTHETIC";
  kind: "GUIDE" | "FAQ";
  serviceIds: ServiceId[];
  title: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
  reviewedOn: string;
  sources: CitizenKnowledgeSource[];
}

export interface CitizenResource {
  resourceId: string;
  catalogVersion: typeof KNOWLEDGE_CATALOG_VERSION;
  dataLabel: "SYNTHETIC";
  serviceIds: ServiceId[];
  title: string;
  description: string;
  category:
    | "SCHEME"
    | "FAQ"
    | "PAYMENTS"
    | "EKYC"
    | "KCC"
    | "APP"
    | "CIRCULARS"
    | "OUTREACH"
    | "PM_KMY"
    | "DEMO";
  format: "HTML" | "PDF" | "APP" | "VIDEO";
  status: "CURRENT" | "HISTORICAL" | "BROKEN_SOURCE" | "EXTERNAL";
  resourceType: "OFFICIAL_PORTAL" | "OFFICIAL_GUIDE" | "DEMO_GUIDE";
  url: string;
  sourceDate: string;
}

export interface SyntheticGeographyAggregate {
  beneficiaryCount: number;
  serviceRequestCount: number;
}

export interface SyntheticVillage {
  villageId: string;
  alias: string;
  aggregate: SyntheticGeographyAggregate;
}

export interface SyntheticBlock {
  blockId: string;
  alias: string;
  villageCount: number;
  aggregate: SyntheticGeographyAggregate;
  villages: SyntheticVillage[];
}

export interface SyntheticSubDistrict {
  subDistrictId: string;
  alias: string;
  blockCount: number;
  villageCount: number;
  aggregate: SyntheticGeographyAggregate;
  blocks: SyntheticBlock[];
}

export interface SyntheticDistrict {
  districtId: string;
  alias: string;
  subDistrictCount: number;
  blockCount: number;
  villageCount: number;
  aggregate: SyntheticGeographyAggregate;
  subDistricts: SyntheticSubDistrict[];
}

export interface SyntheticState {
  stateId: string;
  alias: string;
  districtCount: number;
  subDistrictCount: number;
  blockCount: number;
  villageCount: number;
  aggregate: SyntheticGeographyAggregate;
  districts: SyntheticDistrict[];
}

export interface SyntheticGeographyCatalog {
  fixtureVersion: typeof GEOGRAPHY_FIXTURE_VERSION;
  dataLabel: "SYNTHETIC";
  states: SyntheticState[];
}

export interface SyntheticPointOfContact {
  contactId: string;
  fixtureVersion: typeof GEOGRAPHY_FIXTURE_VERSION;
  dataLabel: "SYNTHETIC";
  stateId: string;
  districtId?: string;
  roleAlias: string;
  officeAlias: string;
  contactToken: string;
  channel: "SYNTHETIC_HELP_DESK" | "SYNTHETIC_CSC_DESK";
  availability: string;
}

export interface SyntheticInstallmentHistoryRecord {
  installmentId: string;
  cycleAlias: string;
  amountInr: 2000;
  status: "CREDITED_SYNTHETIC" | "RETURNED_SYNTHETIC" | "PROCESSING_SYNTHETIC";
  stage: string;
  detail: {
    bankAlias: string;
    transactionReference?: string;
    paymentMode: "DBT_DEMO";
    creditedDate?: string;
    stageDetail: string;
  };
}

export interface SyntheticCitizenNotification {
  notificationId: string;
  kind: "PAYMENT" | "PROFILE" | "SERVICE_REQUEST";
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface SyntheticCitizenAccount {
  accountId: string;
  reviewerRunId: string;
  dataLabel: "SYNTHETIC";
  schemaVersion: typeof CITIZEN_PORTAL_SCHEMA_VERSION;
  fixtureVersion: typeof CITIZEN_FIXTURE_VERSION;
  version: number;
  languageCode: LanguageCode;
  profile: {
    identityToken: string;
    farmerAlias: string;
    mobileToken: string;
    stateAlias: string;
    districtAlias: string;
    villageAlias: string;
  };
  registration: {
    status: "REGISTERED_SYNTHETIC";
    mode: "SELF_DEMO" | "CSC_DEMO";
    registrationToken: string;
    summary: string;
    updatedAt: string;
  };
  eKyc: {
    status: "DONE_SYNTHETIC" | "PENDING_SYNTHETIC";
    method: "CSC_DEMO" | "FACE_DEMO";
    summary: string;
    updatedAt: string;
  };
  installments: SyntheticInstallmentHistoryRecord[];
  notifications: SyntheticCitizenNotification[];
  serviceRequestRefs: string[];
  linkedRecoveryCaseId?: string;
  createdAt: string;
  updatedAt: string;
}

export const SYNTHETIC_SERVICE_REQUEST_TYPES = [
  "REGISTRATION",
  "MOBILE_CORRECTION",
  "NAME_CORRECTION",
  "MISSING_INFORMATION_CORRECTION",
  "GRIEVANCE",
  "EKYC",
  "REFUND",
  "SURRENDER",
  "REVOCATION",
  "STATE_TRANSFER",
  "P2_ACTION",
] as const;
export type SyntheticServiceRequestType = (typeof SYNTHETIC_SERVICE_REQUEST_TYPES)[number];

export const SYNTHETIC_SERVICE_REQUEST_STATUSES = [
  "SUBMITTED_TO_DEMO",
  "IN_REVIEW_DEMO",
  "ACTION_REQUIRED_DEMO",
  "COMPLETED_DEMO",
  "CANCELLED_DEMO",
] as const;
export type SyntheticServiceRequestStatus = (typeof SYNTHETIC_SERVICE_REQUEST_STATUSES)[number];

export const SYNTHETIC_SERVICE_REQUEST_TRANSITIONS = [
  "START_DEMO_REVIEW",
  "REQUEST_DEMO_ACTION",
  "RESUME_DEMO_REVIEW",
  "COMPLETE_DEMO",
  "CANCEL_DEMO",
] as const;
export type SyntheticServiceRequestTransition =
  (typeof SYNTHETIC_SERVICE_REQUEST_TRANSITIONS)[number];

export interface SyntheticServiceRequestTimelineEntry {
  timelineId: string;
  status: SyntheticServiceRequestStatus;
  step: number;
  label: string;
  at: string;
}

export interface SyntheticServiceRequestAuditEntry {
  auditId: string;
  actor: "SYNTHETIC_REVIEWER" | "SYSTEM";
  action: "CREATED" | SyntheticServiceRequestTransition;
  fromStatus?: SyntheticServiceRequestStatus;
  toStatus: SyntheticServiceRequestStatus;
  idempotencyKey: string;
  at: string;
}

interface SyntheticServiceRequestBase<
  Type extends SyntheticServiceRequestType,
  Id extends ServiceId,
  Payload,
> {
  serviceRequestId: string;
  reference: string;
  reviewerRunId: string;
  accountId: string;
  dataLabel: "SYNTHETIC";
  schemaVersion: typeof CITIZEN_PORTAL_SCHEMA_VERSION;
  fixtureVersion: typeof CITIZEN_FIXTURE_VERSION;
  version: number;
  type: Type;
  serviceId: Id;
  status: SyntheticServiceRequestStatus;
  step: number;
  currentStep: {
    code: string;
    label: string;
  };
  safePayload: Payload;
  receipt: {
    receiptId: string;
    submissionStatus: "SUBMITTED_TO_DEMO";
    issuedAt: string;
  };
  filedStatus: "NOT_FILED_IN_PROTOTYPE";
  submissionChannel: "SUBMITTED_TO_DEMO";
  timeline: SyntheticServiceRequestTimelineEntry[];
  audit: SyntheticServiceRequestAuditEntry[];
  idempotencyKey: string;
  requestHash: string;
  createdAt: string;
  updatedAt: string;
}

export type RegistrationServiceRequest = SyntheticServiceRequestBase<
  "REGISTRATION",
  "REGISTRATION",
  {
    farmerAlias: string;
    mode: "SELF_DEMO" | "CSC_DEMO";
    declaration: "SYNTHETIC_ONLY";
  }
>;

export type MobileCorrectionServiceRequest = SyntheticServiceRequestBase<
  "MOBILE_CORRECTION",
  "MOBILE_CORRECTION",
  {
    currentMobileToken: string;
    requestedMobileToken: string;
    reason: string;
  }
>;

export type NameCorrectionServiceRequest = SyntheticServiceRequestBase<
  "NAME_CORRECTION",
  "NAME_CORRECTION",
  {
    currentNameAlias: string;
    requestedNameAlias: string;
    reason: string;
  }
>;

export type MissingInformationServiceRequest = SyntheticServiceRequestBase<
  "MISSING_INFORMATION_CORRECTION",
  "MISSING_INFORMATION",
  {
    field: "LAND_ALIAS" | "ADDRESS_ALIAS" | "CATEGORY_ALIAS";
    syntheticValueToken: string;
    note: string;
  }
>;

export type GrievanceServiceRequest = SyntheticServiceRequestBase<
  "GRIEVANCE",
  "GRIEVANCE",
  {
    category: "PAYMENT_DELAY" | "PROFILE_CORRECTION" | "SERVICE_ACCESS";
    subject: string;
    description: string;
  }
>;

export type EkycServiceRequest = SyntheticServiceRequestBase<
  "EKYC",
  "EKYC",
  {
    identityToken: string;
    method: "CSC_DEMO" | "FACE_DEMO";
    consent: "SYNTHETIC_DEMO_CONSENT";
  }
>;

export type RefundServiceRequest = SyntheticServiceRequestBase<
  "REFUND",
  "REFUND",
  {
    installmentId: string;
    reason: string;
  }
>;

export type SurrenderServiceRequest = SyntheticServiceRequestBase<
  "SURRENDER",
  "SURRENDER",
  {
    reason: string;
    declaration: "SYNTHETIC_SURRENDER_DEMO";
  }
>;

export type RevocationServiceRequest = SyntheticServiceRequestBase<
  "REVOCATION",
  "REVOCATION",
  {
    surrenderRequestRef: string;
    reason: string;
  }
>;

export type StateTransferServiceRequest = SyntheticServiceRequestBase<
  "STATE_TRANSFER",
  "STATE_TRANSFER_ADDRESS_CORRECTION",
  {
    fromStateAlias: string;
    toStateAlias: string;
    addressAlias: string;
    reason: string;
  }
>;

export type P2ActionServiceRequest = SyntheticServiceRequestBase<
  "P2_ACTION",
  P2ActionServiceId,
  {
    action: P2ActionServiceId;
    note: string;
  }
>;

export type SyntheticServiceRequest =
  | RegistrationServiceRequest
  | MobileCorrectionServiceRequest
  | NameCorrectionServiceRequest
  | MissingInformationServiceRequest
  | GrievanceServiceRequest
  | EkycServiceRequest
  | RefundServiceRequest
  | SurrenderServiceRequest
  | RevocationServiceRequest
  | StateTransferServiceRequest
  | P2ActionServiceRequest;

export interface CitizenRouteResult {
  query: string;
  languageCode: LanguageCode;
  serviceId: ServiceId | null;
  confidence: number;
  source: "DETERMINISTIC_PHRASE" | "CATALOG_SEARCH" | "OPENAI_STRUCTURED" | "NO_MATCH";
  alternatives: ServiceId[];
}
