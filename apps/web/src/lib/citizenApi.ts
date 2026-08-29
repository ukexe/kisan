import type {
  SyntheticCitizenAccount as DomainCitizenAccount,
  CitizenKnowledgeArticle as DomainKnowledgeArticle,
  CitizenResource as DomainResource,
  CitizenRouteResult as DomainRouteResult,
  ServiceId as DomainServiceId,
  SyntheticServiceRequest as DomainServiceRequest,
  SyntheticServiceRequestTransition as DomainServiceRequestTransition,
  SyntheticGeographyCatalog,
  SyntheticPointOfContact,
} from "@ks/domain";
import type { UiLanguage } from "../context/LanguageContext";
import { ApiClientError, loadReviewerAccess } from "./api";
import type { PortalServiceId } from "./portalCatalog";

interface ApiEnvelope<T> {
  result: T;
}

export interface CitizenProfile {
  displayName: string;
  identityToken: string;
  farmerId: string;
  registrationReference: string;
  mobileAlias: string;
  state: string;
  district: string;
  village: string;
  languageCode: UiLanguage;
  bankAlias: string;
}

export interface CitizenInstallmentStage {
  id: string;
  label: string;
  status: "COMPLETE" | "CURRENT" | "PENDING" | "ATTENTION";
  at?: string;
}

export interface CitizenInstallment {
  installmentId: string;
  installmentNumber: number;
  financialYear: string;
  period: string;
  amountInr: 2000;
  status:
    | "ACTION_NEEDED"
    | "PROCESSING"
    | "CREDITED_SYNTHETIC"
    | "RETURNED_SYNTHETIC"
    | "NOT_STARTED";
  bankAlias: string;
  paymentMode: string;
  utrReference?: string;
  creditedAt?: string;
  reason?: string;
  stages: CitizenInstallmentStage[];
}

export interface CitizenNotification {
  notificationId: string;
  title: string;
  summary: string;
  tone: "INFO" | "ACTION" | "SUCCESS";
  createdAt: string;
  read: boolean;
  serviceId?: PortalServiceId;
}

export interface SyntheticCitizenAccount {
  accountId: string;
  runId: string;
  dataLabel: "SYNTHETIC";
  version: number;
  profile: CitizenProfile;
  registration: {
    channel: "SELF" | "CSC";
    status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED_SYNTHETIC" | "NEEDS_CORRECTION";
    temporaryId: string;
    farmerId: string;
    submittedAt: string;
  };
  eKyc: {
    status: "DONE" | "NOT_DONE" | "PENDING" | "FAILED";
    financialYear: string;
    lastCheckedAt: string;
  };
  installments: CitizenInstallment[];
  notifications: CitizenNotification[];
  linkedCaseId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ServiceRequestType =
  | "REGISTRATION"
  | "MOBILE_CORRECTION"
  | "NAME_CORRECTION"
  | "MISSING_INFORMATION"
  | "GRIEVANCE"
  | "EKYC"
  | "REFUND"
  | "SURRENDER"
  | "SURRENDER_REVOCATION"
  | "STATE_TRANSFER";

export type ServiceRequestStatus =
  | "DRAFT"
  | "READY_FOR_REVIEW"
  | "MOCK_VERIFIED"
  | "SUBMITTED_TO_DEMO"
  | "UNDER_SYNTHETIC_REVIEW"
  | "ACTION_NEEDED"
  | "COMPLETED_SYNTHETIC"
  | "CANCELLED";

export type CitizenServiceRequestEvent =
  | "MOCK_VERIFY"
  | "SUBMIT_TO_DEMO"
  | "START_REVIEW"
  | "RESUME_DEMO_REVIEW"
  | "COMPLETE_SYNTHETIC"
  | "REQUEST_CORRECTION"
  | "CANCEL";

export interface ServiceRequestTimelineItem {
  eventId: string;
  label: string;
  summary: string;
  createdAt: string;
  status: ServiceRequestStatus;
}

export interface SyntheticServiceRequest {
  serviceRequestId: string;
  accountId: string;
  runId: string;
  dataLabel: "SYNTHETIC";
  type: ServiceRequestType;
  serviceId: PortalServiceId;
  status: ServiceRequestStatus;
  currentStep: string;
  version: number;
  payload: Record<string, string | boolean | string[]>;
  receiptReference: string;
  filedStatus: "NOT_FILED_IN_PROTOTYPE";
  timeline: ServiceRequestTimelineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CitizenBootstrap {
  account: SyntheticCitizenAccount;
  serviceRequests: SyntheticServiceRequest[];
}

export interface KnowledgeArticle {
  articleId: string;
  category: string;
  title: string;
  summary: string;
  sourceUrl: string;
  sourceDate: string;
  status?: "CURRENT" | "HISTORICAL" | "ROUTE_GAP";
  terms?: string[];
  relatedServiceId?: PortalServiceId;
  leadSummary?: string;
  sections?: Array<{
    heading: string;
    body: string;
  }>;
  reviewedOn?: string;
  sources?: Array<{
    sourceId: string;
    title: string;
    url: string;
    sourceDate: string;
    publisher: string;
  }>;
}

export interface GeographyNode {
  geographyId: string;
  parentId?: string;
  level: "COUNTRY" | "STATE" | "DISTRICT" | "SUB_DISTRICT" | "BLOCK" | "VILLAGE";
  name: string;
  beneficiaryCount: number;
  paidCurrentCount: number;
  pendingCount: number;
  eKycCompleteCount: number;
  trendPercent: number;
  aliases?: string[];
}

export interface SyntheticContact {
  contactId: string;
  state: string;
  district?: string;
  serviceIds: PortalServiceId[];
  role: string;
  office: string;
  contactAlias: string;
  hours: string;
}

export interface PortalResource {
  resourceId: string;
  category: string;
  title: string;
  description: string;
  sourceUrl: string;
  sourceDate: string;
  format: string;
  status: "CURRENT" | "HISTORICAL" | "BROKEN_SOURCE" | "EXTERNAL";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const reviewer = loadReviewerAccess();
  if (reviewer?.token) {
    headers.set("Authorization", `Bearer ${reviewer.token}`);
  }
  const response = await fetch(path, { ...init, headers });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const error =
      payload && typeof payload === "object" && "error" in payload
        ? (payload.error as Record<string, unknown>)
        : undefined;
    throw new ApiClientError(
      typeof error?.code === "string" ? error.code : "KS_ERR_NETWORK",
      typeof error?.message === "string" ? error.message : "Citizen service request failed.",
      typeof error?.safeUserMessage === "string"
        ? error.safeUserMessage
        : "The synthetic citizen service could not complete that step.",
    );
  }
  return (payload as ApiEnvelope<T>).result;
}

function post(body: unknown, label: "SYNTHETIC" | "MOCKED"): RequestInit {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": `citizen-web:${crypto.randomUUID()}`,
      "X-KS-Request-Label": label,
      "X-KS-Disclosure-Version": "ks-disclosure-2026-08-18",
      "X-KS-Client": "citizen-web",
    },
    body: JSON.stringify(body),
  };
}

export const citizenApi = {
  bootstrap: async (): Promise<CitizenBootstrap> => {
    const [bootstrap, requests] = await Promise.all([
      request<{ account: DomainCitizenAccount }>("/v1/citizen/bootstrap"),
      request<{ serviceRequests: DomainServiceRequest[] }>("/v1/citizen/service-requests"),
    ]);
    return {
      account: normalizeAccount(bootstrap.account),
      serviceRequests: requests.serviceRequests.map(normalizeServiceRequest),
    };
  },
  route: async (query: string, languageCode: UiLanguage) => {
    const result = await request<DomainRouteResult>(
      "/v1/citizen/route",
      post({ requestLabel: "SYNTHETIC", query, languageCode }, "SYNTHETIC"),
    );
    const serviceId = result.serviceId ? toPortalServiceId(result.serviceId) : "FAQ";
    return {
      serviceId,
      path: servicePath(serviceId),
      confidence: result.confidence,
      source: result.source,
      label: serviceLabel(serviceId),
    };
  },
  knowledge: async () => {
    const result = await request<{ articles: DomainKnowledgeArticle[] }>("/v1/citizen/knowledge");
    return { articles: result.articles.map(normalizeKnowledgeArticle) };
  },
  geography: async () => {
    const result = await request<SyntheticGeographyCatalog>("/v1/citizen/geography");
    return { nodes: flattenGeography(result) };
  },
  contacts: async () => {
    const result = await request<{ contacts: SyntheticPointOfContact[] }>("/v1/citizen/contacts");
    return { contacts: result.contacts.map(normalizeContact) };
  },
  resources: async () => {
    const result = await request<{ resources: DomainResource[] }>("/v1/citizen/resources");
    return { resources: result.resources.map(normalizeResource) };
  },
  serviceRequests: async () => {
    const result = await request<{ serviceRequests: DomainServiceRequest[] }>(
      "/v1/citizen/service-requests",
    );
    return { serviceRequests: result.serviceRequests.map(normalizeServiceRequest) };
  },
  serviceRequest: async (serviceRequestId: string) => {
    const result = await request<{ serviceRequest: DomainServiceRequest }>(
      `/v1/citizen/service-requests/${encodeURIComponent(serviceRequestId)}`,
    );
    return normalizeServiceRequest(result.serviceRequest);
  },
  createServiceRequest: (
    account: SyntheticCitizenAccount,
    type: ServiceRequestType,
    serviceId: PortalServiceId,
    payload: Record<string, string | boolean | string[]>,
  ) =>
    request<{ serviceRequest: DomainServiceRequest }>(
      "/v1/citizen/service-requests",
      post(buildCreateRequest(account, type, serviceId, payload), "SYNTHETIC"),
    ).then((result) => normalizeServiceRequest(result.serviceRequest)),
  transitionServiceRequest: (serviceRequestId: string, event: CitizenServiceRequestEvent) =>
    request<{ serviceRequest: DomainServiceRequest }>(
      `/v1/citizen/service-requests/${encodeURIComponent(serviceRequestId)}/transition`,
      post(
        {
          requestLabel: "MOCKED",
          transition: transitionFor(event),
          note: "Synthetic citizen workflow transition",
        },
        "MOCKED",
      ),
    ).then((result) => normalizeServiceRequest(result.serviceRequest)),
};

function normalizeAccount(account: DomainCitizenAccount): SyntheticCitizenAccount {
  const eKycDone = account.eKyc.status === "DONE_SYNTHETIC";
  const installments = account.installments
    .map((installment, index): CitizenInstallment => {
      const credited = installment.status === "CREDITED_SYNTHETIC";
      const returned = installment.status === "RETURNED_SYNTHETIC";
      const processing = installment.status === "PROCESSING_SYNTHETIC";
      const cycle = /SYNTH-CYCLE-(\d{4})-([ABC])/u.exec(installment.cycleAlias);
      const year = Number(cycle?.[1] ?? 2026);
      const periodCode = cycle?.[2] ?? "A";
      const period =
        periodCode === "A"
          ? "December–March"
          : periodCode === "B"
            ? "April–July"
            : "August–November";
      const financialYearStart = periodCode === "A" ? year - 1 : year;
      return {
        installmentId: installment.installmentId,
        installmentNumber: index + 1,
        financialYear: `${financialYearStart}–${String(financialYearStart + 1).slice(-2)}`,
        period,
        amountInr: 2000,
        status: credited
          ? "CREDITED_SYNTHETIC"
          : returned
            ? "RETURNED_SYNTHETIC"
            : processing
              ? "PROCESSING"
              : "NOT_STARTED",
        bankAlias: installment.detail.bankAlias,
        paymentMode: installment.detail.paymentMode,
        utrReference: installment.detail.transactionReference,
        creditedAt: installment.detail.creditedDate,
        reason: installment.detail.stageDetail,
        stages: paymentStages(installment.status, installment.detail.creditedDate, eKycDone),
      };
    })
    .reverse();
  return {
    accountId: account.accountId,
    runId: account.reviewerRunId,
    dataLabel: "SYNTHETIC",
    version: account.version,
    profile: {
      displayName: account.profile.farmerAlias,
      identityToken: account.profile.identityToken,
      farmerId: account.registration.registrationToken,
      registrationReference: account.registration.registrationToken,
      mobileAlias: account.profile.mobileToken,
      state: account.profile.stateAlias,
      district: account.profile.districtAlias,
      village: account.profile.villageAlias,
      languageCode: account.languageCode,
      bankAlias: installments[0]?.bankAlias ?? "SYNTH-BANK-GREEN",
    },
    registration: {
      channel: account.registration.mode === "CSC_DEMO" ? "CSC" : "SELF",
      status: "APPROVED_SYNTHETIC",
      temporaryId: `SYNTH-TEMP-RUN-${account.reviewerRunId}`,
      farmerId: account.registration.registrationToken,
      submittedAt: account.registration.updatedAt,
    },
    eKyc: {
      status: account.eKyc.status === "DONE_SYNTHETIC" ? "DONE" : "PENDING",
      financialYear: "2026–27",
      lastCheckedAt: account.eKyc.updatedAt,
    },
    installments,
    notifications: account.notifications.map((notification) => ({
      notificationId: notification.notificationId,
      title: notification.title,
      summary: notification.message,
      tone:
        notification.kind === "PAYMENT"
          ? ("ACTION" as const)
          : notification.kind === "SERVICE_REQUEST"
            ? ("SUCCESS" as const)
            : ("INFO" as const),
      createdAt: notification.createdAt,
      read: notification.read,
    })),
    linkedCaseId: account.linkedRecoveryCaseId,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

function paymentStages(
  status: DomainCitizenAccount["installments"][number]["status"],
  creditedDate?: string,
  eKycDone = false,
): CitizenInstallmentStage[] {
  const credited = status === "CREDITED_SYNTHETIC";
  const returned = status === "RETURNED_SYNTHETIC";
  const processing = status === "PROCESSING_SYNTHETIC";
  return [
    { id: "eligibility", label: "Eligibility and record", status: "COMPLETE" },
    {
      id: "ekyc",
      label: "Identity verification (eKYC)",
      status: eKycDone ? "COMPLETE" : "ATTENTION",
    },
    {
      id: "order",
      label: "Payment order",
      status: credited || returned || processing || eKycDone ? "COMPLETE" : "PENDING",
    },
    {
      id: "bank",
      label: "Bank processing",
      status: returned
        ? "ATTENTION"
        : credited
          ? "COMPLETE"
          : processing || eKycDone
            ? "CURRENT"
            : "PENDING",
    },
    {
      id: "credited",
      label: "Account credited",
      status: credited ? "COMPLETE" : "PENDING",
      at: creditedDate,
    },
  ];
}

function normalizeServiceRequest(request: DomainServiceRequest): SyntheticServiceRequest {
  return {
    serviceRequestId: request.serviceRequestId,
    accountId: request.accountId,
    runId: request.reviewerRunId,
    dataLabel: "SYNTHETIC",
    type: toFrontendRequestType(request.type),
    serviceId: toPortalServiceId(request.serviceId),
    status: toFrontendStatus(request.status),
    currentStep: request.currentStep.label,
    version: request.version,
    payload: request.safePayload as Record<string, string | boolean | string[]>,
    receiptReference: request.reference,
    filedStatus: "NOT_FILED_IN_PROTOTYPE",
    timeline: request.timeline.map((entry) => ({
      eventId: entry.timelineId,
      label: entry.label,
      summary: entry.label,
      createdAt: entry.at,
      status: toFrontendStatus(entry.status),
    })),
    createdAt: request.createdAt,
    updatedAt: request.updatedAt,
  };
}

function normalizeKnowledgeArticle(article: DomainKnowledgeArticle): KnowledgeArticle {
  const source = article.sources[0];
  return {
    articleId: article.articleId,
    category: article.serviceIds[0] ?? article.kind,
    title: article.title,
    summary: [article.summary, ...article.sections.map((section) => section.body)].join(" "),
    sourceUrl: source?.url ?? "https://pmkisan.gov.in/",
    sourceDate: source?.sourceDate ?? article.reviewedOn,
    status: "CURRENT",
    terms: article.sections.map((section) => section.heading),
    relatedServiceId: article.serviceIds[0] ? toPortalServiceId(article.serviceIds[0]) : undefined,
    leadSummary: article.summary,
    sections: article.sections.map((section) => ({
      heading: section.heading,
      body: section.body,
    })),
    reviewedOn: article.reviewedOn,
    sources: article.sources.map((articleSource) => ({
      sourceId: articleSource.sourceId,
      title: articleSource.title,
      url: articleSource.url,
      sourceDate: articleSource.sourceDate,
      publisher: articleSource.publisher,
    })),
  };
}

function flattenGeography(catalog: SyntheticGeographyCatalog): GeographyNode[] {
  const nodes: GeographyNode[] = [];
  const add = (
    id: string,
    parentId: string | undefined,
    level: GeographyNode["level"],
    name: string,
    beneficiaryCount: number,
    requestCount: number,
  ) => {
    nodes.push({
      geographyId: id,
      parentId,
      level,
      name: friendlyGeographyName(name),
      beneficiaryCount,
      paidCurrentCount: Math.max(0, beneficiaryCount - requestCount),
      pendingCount: requestCount,
      eKycCompleteCount: Math.floor(beneficiaryCount * 0.88),
      trendPercent: Number((((id.length % 7) - 2) / 2).toFixed(1)),
    });
  };
  for (const state of catalog.states) {
    add(
      state.stateId,
      undefined,
      "STATE",
      state.alias,
      state.aggregate.beneficiaryCount,
      state.aggregate.serviceRequestCount,
    );
    for (const district of state.districts) {
      add(
        district.districtId,
        state.stateId,
        "DISTRICT",
        district.alias,
        district.aggregate.beneficiaryCount,
        district.aggregate.serviceRequestCount,
      );
      for (const subDistrict of district.subDistricts) {
        add(
          subDistrict.subDistrictId,
          district.districtId,
          "SUB_DISTRICT",
          subDistrict.alias,
          subDistrict.aggregate.beneficiaryCount,
          subDistrict.aggregate.serviceRequestCount,
        );
        for (const block of subDistrict.blocks) {
          add(
            block.blockId,
            subDistrict.subDistrictId,
            "BLOCK",
            block.alias,
            block.aggregate.beneficiaryCount,
            block.aggregate.serviceRequestCount,
          );
          for (const village of block.villages) {
            add(
              village.villageId,
              block.blockId,
              "VILLAGE",
              village.alias,
              village.aggregate.beneficiaryCount,
              village.aggregate.serviceRequestCount,
            );
          }
        }
      }
    }
  }
  return nodes;
}

function friendlyGeographyName(value: string): string {
  const words = value
    .replace(/^SYNTH-(?:STATE|DISTRICT|SUB-DISTRICT|SUBDISTRICT|BLOCK|VILLAGE)-/u, "")
    .split("-")
    .filter(Boolean)
    .map((word) => `${word.charAt(0)}${word.slice(1).toLocaleLowerCase("en-IN")}`);
  return `${words.join(" ") || "Demo area"} (fictional)`;
}

function normalizeContact(contact: SyntheticPointOfContact): SyntheticContact {
  return {
    contactId: contact.contactId,
    state: contact.stateId,
    district: contact.districtId,
    serviceIds:
      contact.channel === "SYNTHETIC_CSC_DESK"
        ? ["REGISTRATION", "EKYC", "MOBILE_UPDATE", "NAME_CORRECTION"]
        : ["PAYMENT_STATUS", "GRIEVANCE", "STATE_TRANSFER", "POINT_OF_CONTACT"],
    role: contact.roleAlias,
    office: contact.officeAlias,
    contactAlias: contact.contactToken,
    hours: contact.availability,
  };
}

function normalizeResource(resource: DomainResource): PortalResource {
  return {
    resourceId: resource.resourceId,
    category: resource.category,
    title: resource.title,
    description: resource.description,
    sourceUrl: resource.url,
    sourceDate: resource.sourceDate,
    format: resource.format,
    status: resource.status,
  };
}

function buildCreateRequest(
  account: SyntheticCitizenAccount,
  type: ServiceRequestType,
  serviceId: PortalServiceId,
  payload: Record<string, string | boolean | string[]>,
): Record<string, unknown> {
  const runMarker = `RUN-${account.runId}`;
  const common = {
    requestLabel: "SYNTHETIC",
    accountId: account.accountId,
  };
  if (type === "REGISTRATION") {
    const registrationMode = payload.registrationMode === "CSC_DEMO" ? "CSC_DEMO" : "SELF_DEMO";
    return {
      ...common,
      type,
      serviceId: "REGISTRATION",
      safePayload: {
        farmerAlias: runBoundToken("SYNTH-FARMER-", runMarker, payload.identityToken, "NEW-FARMER"),
        mode: registrationMode,
        declaration: "SYNTHETIC_ONLY",
      },
    };
  }
  if (type === "MOBILE_CORRECTION") {
    return {
      ...common,
      type,
      serviceId: "MOBILE_CORRECTION",
      safePayload: {
        currentMobileToken: account.profile.mobileAlias,
        requestedMobileToken: runBoundToken(
          "DEMO-MOBILE-",
          runMarker,
          payload.newMobileAlias,
          "UPDATED",
        ),
        reason: "Synthetic mobile correction requested by the reviewer.",
      },
    };
  }
  if (type === "NAME_CORRECTION") {
    return {
      ...common,
      type,
      serviceId: "NAME_CORRECTION",
      safePayload: {
        currentNameAlias: account.profile.displayName,
        requestedNameAlias: runBoundToken(
          "SYNTH-FARMER-",
          runMarker,
          payload.targetName,
          "CORRECTED",
        ),
        reason: "Synthetic name alias correction.",
      },
    };
  }
  if (type === "MISSING_INFORMATION") {
    const selected = String(payload.missingField ?? "SYNTH-LAND-LOCATION");
    return {
      ...common,
      type: "MISSING_INFORMATION_CORRECTION",
      serviceId: "MISSING_INFORMATION",
      safePayload: {
        field: selected.includes("LAND")
          ? "LAND_ALIAS"
          : selected.includes("CATEGORY")
            ? "CATEGORY_ALIAS"
            : "ADDRESS_ALIAS",
        syntheticValueToken: String(payload.replacementValue ?? `SYNTH-DETAIL-${runMarker}`),
        note: "Synthetic missing-information correction.",
      },
    };
  }
  if (type === "GRIEVANCE") {
    const categoryValue = String(payload.category ?? "");
    const category = categoryValue.includes("PAYMENT")
      ? "PAYMENT_DELAY"
      : categoryValue.includes("PROFILE")
        ? "PROFILE_CORRECTION"
        : "SERVICE_ACCESS";
    return {
      ...common,
      type,
      serviceId: "GRIEVANCE",
      safePayload: {
        category,
        subject: `Synthetic ${category.toLowerCase().replaceAll("_", " ")}`,
        description: String(
          payload.description ?? "Synthetic service issue remains after the demo steps.",
        ),
      },
    };
  }
  if (type === "EKYC") {
    return {
      ...common,
      type,
      serviceId: "EKYC",
      safePayload: {
        identityToken: account.profile.identityToken,
        method: String(payload.method).includes("FACE") ? "FACE_DEMO" : "CSC_DEMO",
        consent: "SYNTHETIC_DEMO_CONSENT",
      },
    };
  }
  if (type === "REFUND") {
    const selectedInstallmentId = String(payload.installmentId ?? "");
    const installmentId = account.installments.some(
      (installment) => installment.installmentId === selectedInstallmentId,
    )
      ? selectedInstallmentId
      : account.installments[0]?.installmentId;
    return {
      ...common,
      type,
      serviceId: "REFUND",
      safePayload: {
        installmentId,
        reason: String(payload.reason ?? "SYNTH-INELIGIBLE-SELF-REPORT"),
      },
    };
  }
  if (type === "SURRENDER") {
    return {
      ...common,
      type,
      serviceId: "SURRENDER",
      safePayload: {
        reason: String(payload.reason ?? "SYNTH-NO-LONGER-REQUIRED"),
        declaration: "SYNTHETIC_SURRENDER_DEMO",
      },
    };
  }
  if (type === "SURRENDER_REVOCATION") {
    return {
      ...common,
      type: "REVOCATION",
      serviceId: "REVOCATION",
      safePayload: {
        surrenderRequestRef: runBoundToken(
          "DEMO-REFERENCE-",
          runMarker,
          payload.surrenderReference,
          "SURRENDER",
        ),
        reason: String(payload.reason ?? "SYNTH-REQUEST-RECONSIDERED"),
      },
    };
  }
  if (type === "STATE_TRANSFER") {
    return {
      ...common,
      type,
      serviceId: "STATE_TRANSFER_ADDRESS_CORRECTION",
      safePayload: {
        fromStateAlias: account.profile.state,
        toStateAlias: String(payload.targetLocation ?? "SYNTH-STATE-RIVERLAND"),
        addressAlias: `SYNTH-ADDRESS-${runMarker}-${tokenSuffix(
          String(payload.targetLocation ?? "TARGET"),
        )}`,
        reason: String(payload.ineligibilityReason ?? "SYNTH-WRONG-STATE-DISTRICT"),
      },
    };
  }
  return {
    ...common,
    type: "P2_ACTION",
    serviceId: toDomainServiceId(serviceId),
    safePayload: {
      action: toDomainServiceId(serviceId),
      note: "Synthetic information-only action.",
    },
  };
}

function transitionFor(event: CitizenServiceRequestEvent): DomainServiceRequestTransition {
  const transitions: Record<CitizenServiceRequestEvent, DomainServiceRequestTransition> = {
    MOCK_VERIFY: "START_DEMO_REVIEW",
    START_REVIEW: "START_DEMO_REVIEW",
    RESUME_DEMO_REVIEW: "RESUME_DEMO_REVIEW",
    SUBMIT_TO_DEMO: "COMPLETE_DEMO",
    COMPLETE_SYNTHETIC: "COMPLETE_DEMO",
    REQUEST_CORRECTION: "REQUEST_DEMO_ACTION",
    CANCEL: "CANCEL_DEMO",
  };
  return transitions[event];
}

function toFrontendStatus(status: DomainServiceRequest["status"]): ServiceRequestStatus {
  const statuses: Record<DomainServiceRequest["status"], ServiceRequestStatus> = {
    SUBMITTED_TO_DEMO: "SUBMITTED_TO_DEMO",
    IN_REVIEW_DEMO: "UNDER_SYNTHETIC_REVIEW",
    ACTION_REQUIRED_DEMO: "ACTION_NEEDED",
    COMPLETED_DEMO: "COMPLETED_SYNTHETIC",
    CANCELLED_DEMO: "CANCELLED",
  };
  return statuses[status];
}

function toFrontendRequestType(type: DomainServiceRequest["type"]): ServiceRequestType {
  if (type === "MISSING_INFORMATION_CORRECTION") {
    return "MISSING_INFORMATION";
  }
  if (type === "REVOCATION") {
    return "SURRENDER_REVOCATION";
  }
  if (type === "P2_ACTION") {
    return "GRIEVANCE";
  }
  return type;
}

function toPortalServiceId(serviceId: DomainServiceId): PortalServiceId {
  const ids: Record<DomainServiceId, PortalServiceId> = {
    PAYMENT_STATUS: "PAYMENT_STATUS",
    PAYMENT_RECOVERY: "PAYMENT_RECOVERY",
    REGISTRATION: "REGISTRATION",
    SELF_CSC_STATUS: "SELF_REGISTRATION_STATUS",
    MOBILE_CORRECTION: "MOBILE_UPDATE",
    NAME_CORRECTION: "NAME_CORRECTION",
    MISSING_INFORMATION: "MISSING_INFORMATION",
    EKYC: "EKYC",
    GRIEVANCE: "GRIEVANCE",
    BENEFICIARY_DISCOVERY: "BENEFICIARY_LIST",
    REFUND: "REFUND",
    SURRENDER: "SURRENDER",
    REVOCATION: "SURRENDER_REVOCATION",
    REVOCATION_STATUS: "REVOCATION_STATUS",
    STATE_TRANSFER_ADDRESS_CORRECTION: "STATE_TRANSFER",
    POC: "POINT_OF_CONTACT",
    FAQ: "FAQ",
    RESOURCES: "RESOURCES",
    PM_KMY: "PM_KMY",
  };
  return ids[serviceId];
}

function toDomainServiceId(serviceId: PortalServiceId): DomainServiceId {
  const ids: Partial<Record<PortalServiceId, DomainServiceId>> = {
    PAYMENT_STATUS: "PAYMENT_STATUS",
    PAYMENT_RECOVERY: "PAYMENT_RECOVERY",
    REGISTRATION: "REGISTRATION",
    SELF_REGISTRATION_STATUS: "SELF_CSC_STATUS",
    MOBILE_UPDATE: "MOBILE_CORRECTION",
    NAME_CORRECTION: "NAME_CORRECTION",
    MISSING_INFORMATION: "MISSING_INFORMATION",
    EKYC: "EKYC",
    GRIEVANCE: "GRIEVANCE",
    BENEFICIARY_LIST: "BENEFICIARY_DISCOVERY",
    REFUND: "REFUND",
    SURRENDER: "SURRENDER",
    SURRENDER_REVOCATION: "REVOCATION",
    REVOCATION_STATUS: "REVOCATION_STATUS",
    STATE_TRANSFER: "STATE_TRANSFER_ADDRESS_CORRECTION",
    POINT_OF_CONTACT: "POC",
    FAQ: "FAQ",
    RESOURCES: "RESOURCES",
    PM_KMY: "PM_KMY",
  };
  return ids[serviceId] ?? "FAQ";
}

function servicePath(serviceId: PortalServiceId): string {
  const paths: Partial<Record<PortalServiceId, string>> = {
    PAYMENT_STATUS: "/payments",
    PAYMENT_RECOVERY: "/payments",
    REGISTRATION: "/registration",
    SELF_REGISTRATION_STATUS: "/registration/status",
    MOBILE_UPDATE: "/profile/mobile",
    NAME_CORRECTION: "/profile/name",
    MISSING_INFORMATION: "/profile/missing",
    EKYC: "/ekyc",
    GRIEVANCE: "/grievances",
    BENEFICIARY_LIST: "/beneficiaries",
    REFUND: "/manage/refund",
    SURRENDER: "/manage/surrender",
    SURRENDER_REVOCATION: "/manage/revocation",
    REVOCATION_STATUS: "/manage/revocation-status",
    STATE_TRANSFER: "/manage/state-transfer",
    POINT_OF_CONTACT: "/help/contacts",
    FAQ: "/help",
    RESOURCES: "/resources",
    PM_KMY: "/resources/pm-kmy",
  };
  return paths[serviceId] ?? "/services";
}

function serviceLabel(serviceId: PortalServiceId): string {
  return serviceId
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^\w/u, (character) => character.toUpperCase());
}

function tokenSuffix(value: string): string {
  return (
    value
      .toUpperCase()
      .replace(/^(?:SYNTH|DEMO)-/u, "")
      .replace(/[^A-Z0-9]+/gu, "-")
      .replace(/^-|-$/gu, "")
      .slice(-36) || "UPDATED"
  );
}

function runBoundToken(
  prefix: "DEMO-MOBILE-" | "DEMO-REFERENCE-" | "SYNTH-FARMER-",
  runMarker: string,
  value: unknown,
  fallbackSuffix: string,
): string {
  const candidate = String(value ?? "").toUpperCase();
  if (candidate.startsWith(prefix) && candidate.includes(runMarker)) {
    return candidate;
  }
  return `${prefix}${runMarker}-${tokenSuffix(candidate || fallbackSuffix)}`;
}
