import {
  CITIZEN_FIXTURE_VERSION,
  CITIZEN_PORTAL_SCHEMA_VERSION,
  GEOGRAPHY_FIXTURE_VERSION,
  KNOWLEDGE_CATALOG_VERSION,
  LANGUAGES,
  P2_ACTION_SERVICE_IDS,
  SERVICE_CATALOG_VERSION,
  SERVICE_IDS,
  SYNTHETIC_SERVICE_REQUEST_STATUSES,
  SYNTHETIC_SERVICE_REQUEST_TRANSITIONS,
  SYNTHETIC_SERVICE_REQUEST_TYPES,
} from "@ks/domain";
import { z } from "zod";

const LanguageSchema = z.enum(LANGUAGES);
const ServiceIdSchema = z.enum(SERVICE_IDS);
const P2ActionServiceIdSchema = z.enum(P2_ACTION_SERVICE_IDS);
const ServiceRequestTypeSchema = z.enum(SYNTHETIC_SERVICE_REQUEST_TYPES);
const ServiceRequestStatusSchema = z.enum(SYNTHETIC_SERVICE_REQUEST_STATUSES);
const ServiceRequestTransitionSchema = z.enum(SYNTHETIC_SERVICE_REQUEST_TRANSITIONS);
const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u);
const syntheticTokenSchema = z
  .string()
  .min(8)
  .max(120)
  .regex(/^(?:SYNTH|DEMO)-[A-Z0-9-]+$/u);
const accountIdSchema = z.string().regex(/^SYNTH-CITIZEN-ACCOUNT-RUN-[A-Z0-9]{12,16}$/u);
const serviceRequestIdSchema = z
  .string()
  .regex(/^SYNTH-SERVICE-REQUEST-RUN-[A-Z0-9]{12,16}-[A-Z0-9]{12}$/u);

const installmentSchema = z
  .object({
    installmentId: syntheticTokenSchema,
    cycleAlias: syntheticTokenSchema,
    amountInr: z.literal(2000),
    status: z.enum(["CREDITED_SYNTHETIC", "RETURNED_SYNTHETIC", "PROCESSING_SYNTHETIC"]),
    stage: z.string().min(1).max(80),
    detail: z
      .object({
        bankAlias: syntheticTokenSchema,
        transactionReference: z.string().startsWith("SYNTH-UTR-").max(120).optional(),
        paymentMode: z.literal("DBT_DEMO"),
        creditedDate: isoDateSchema.optional(),
        stageDetail: z.string().min(1).max(200),
      })
      .strict(),
  })
  .strict()
  .superRefine((installment, context) => {
    if (installment.status === "CREDITED_SYNTHETIC" && !installment.detail.creditedDate) {
      context.addIssue({
        code: "custom",
        path: ["detail", "creditedDate"],
        message: "Synthetic credited installments require a credited date",
      });
    }
    if (
      installment.status !== "CREDITED_SYNTHETIC" &&
      (installment.detail.creditedDate || installment.detail.transactionReference)
    ) {
      context.addIssue({
        code: "custom",
        path: ["detail"],
        message: "Only credited synthetic installments may expose credit details",
      });
    }
  });

export const SyntheticCitizenAccountSchema = z
  .object({
    accountId: accountIdSchema,
    reviewerRunId: z.string().regex(/^[A-Z0-9]{12,16}$/u),
    dataLabel: z.literal("SYNTHETIC"),
    schemaVersion: z.literal(CITIZEN_PORTAL_SCHEMA_VERSION),
    fixtureVersion: z.literal(CITIZEN_FIXTURE_VERSION),
    version: z.number().int().positive(),
    languageCode: LanguageSchema,
    profile: z
      .object({
        identityToken: z.string().startsWith("SYNTH-IDENTITY-").max(120),
        farmerAlias: z.string().startsWith("SYNTH-FARMER-").max(120),
        mobileToken: z.string().startsWith("DEMO-MOBILE-").max(120),
        stateAlias: z.string().startsWith("SYNTH-STATE-").max(120),
        districtAlias: z.string().startsWith("SYNTH-DISTRICT-").max(120),
        villageAlias: z.string().startsWith("SYNTH-VILLAGE-").max(120),
      })
      .strict(),
    registration: z
      .object({
        status: z.literal("REGISTERED_SYNTHETIC"),
        mode: z.enum(["SELF_DEMO", "CSC_DEMO"]),
        registrationToken: z.string().startsWith("SYNTH-REGISTRATION-").max(120),
        summary: z.string().min(1).max(240),
        updatedAt: z.iso.datetime(),
      })
      .strict(),
    eKyc: z
      .object({
        status: z.enum(["DONE_SYNTHETIC", "PENDING_SYNTHETIC"]),
        method: z.enum(["CSC_DEMO", "FACE_DEMO"]),
        summary: z.string().min(1).max(240),
        updatedAt: z.iso.datetime(),
      })
      .strict(),
    installments: z.array(installmentSchema).min(6).max(12),
    notifications: z
      .array(
        z
          .object({
            notificationId: syntheticTokenSchema,
            kind: z.enum(["PAYMENT", "PROFILE", "SERVICE_REQUEST"]),
            title: z.string().min(1).max(120),
            message: z.string().min(1).max(300),
            createdAt: z.iso.datetime(),
            read: z.boolean(),
          })
          .strict(),
      )
      .max(50),
    serviceRequestRefs: z.array(serviceRequestIdSchema).max(50),
    linkedRecoveryCaseId: z
      .string()
      .regex(/^SYNTH-CASE-\d{3}-RUN-[A-Z0-9]{12,16}$/u)
      .optional(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .strict()
  .superRefine((account, context) => {
    if (!account.accountId.endsWith(account.reviewerRunId)) {
      context.addIssue({
        code: "custom",
        path: ["accountId"],
        message: "Synthetic account must be owned by its reviewer run",
      });
    }
  });

export const CitizenServiceDefinitionSchema = z
  .object({
    serviceId: ServiceIdSchema,
    catalogVersion: z.literal(SERVICE_CATALOG_VERSION),
    dataLabel: z.literal("SYNTHETIC"),
    priority: z.enum(["P0", "P1", "P2"]),
    title: z.string().min(1).max(120),
    titleHi: z.string().min(1).max(160),
    summary: z.string().min(1).max(320),
    availableChannels: z.array(z.enum(["SELF_DEMO", "CSC_DEMO", "INFORMATION_ONLY"])),
    requestType: ServiceRequestTypeSchema.optional(),
    searchPhrases: z.array(z.string().min(1).max(160)).min(2),
  })
  .strict();

const knowledgeSourceSchema = z
  .object({
    sourceId: syntheticTokenSchema,
    title: z.string().min(1).max(160),
    url: z.url(),
    sourceDate: isoDateSchema,
    publisher: z.string().min(1).max(120),
  })
  .strict();

export const CitizenKnowledgeArticleSchema = z
  .object({
    articleId: syntheticTokenSchema,
    catalogVersion: z.literal(KNOWLEDGE_CATALOG_VERSION),
    dataLabel: z.literal("SYNTHETIC"),
    kind: z.enum(["GUIDE", "FAQ"]),
    serviceIds: z.array(ServiceIdSchema).min(1),
    title: z.string().min(1).max(160),
    summary: z.string().min(1).max(320),
    sections: z
      .array(
        z
          .object({
            heading: z.string().min(1).max(120),
            body: z.string().min(1).max(800),
          })
          .strict(),
      )
      .min(1),
    reviewedOn: isoDateSchema,
    sources: z.array(knowledgeSourceSchema).min(1),
  })
  .strict();

export const CitizenResourceSchema = z
  .object({
    resourceId: syntheticTokenSchema,
    catalogVersion: z.literal(KNOWLEDGE_CATALOG_VERSION),
    dataLabel: z.literal("SYNTHETIC"),
    serviceIds: z.array(ServiceIdSchema).min(1),
    title: z.string().min(1).max(160),
    description: z.string().min(1).max(320),
    category: z.enum([
      "SCHEME",
      "FAQ",
      "PAYMENTS",
      "EKYC",
      "KCC",
      "APP",
      "CIRCULARS",
      "OUTREACH",
      "PM_KMY",
      "DEMO",
    ]),
    format: z.enum(["HTML", "PDF", "APP", "VIDEO"]),
    status: z.enum(["CURRENT", "HISTORICAL", "BROKEN_SOURCE", "EXTERNAL"]),
    resourceType: z.enum(["OFFICIAL_PORTAL", "OFFICIAL_GUIDE", "DEMO_GUIDE"]),
    url: z.url(),
    sourceDate: isoDateSchema,
  })
  .strict();

const geographyAggregateSchema = z
  .object({
    beneficiaryCount: z.number().int().nonnegative(),
    serviceRequestCount: z.number().int().nonnegative(),
  })
  .strict();

const villageSchema = z
  .object({
    villageId: z.string().startsWith("SYNTH-VILLAGE-"),
    alias: z.string().startsWith("SYNTH-VILLAGE-"),
    aggregate: geographyAggregateSchema,
  })
  .strict();

const blockSchema = z
  .object({
    blockId: z.string().startsWith("SYNTH-BLOCK-"),
    alias: z.string().startsWith("SYNTH-BLOCK-"),
    villageCount: z.number().int().positive(),
    aggregate: geographyAggregateSchema,
    villages: z.array(villageSchema).min(1),
  })
  .strict();

const subDistrictSchema = z
  .object({
    subDistrictId: z.string().startsWith("SYNTH-SUBDISTRICT-"),
    alias: z.string().startsWith("SYNTH-SUBDISTRICT-"),
    blockCount: z.number().int().positive(),
    villageCount: z.number().int().positive(),
    aggregate: geographyAggregateSchema,
    blocks: z.array(blockSchema).min(1),
  })
  .strict();

const districtSchema = z
  .object({
    districtId: z.string().startsWith("SYNTH-DISTRICT-"),
    alias: z.string().startsWith("SYNTH-DISTRICT-"),
    subDistrictCount: z.number().int().positive(),
    blockCount: z.number().int().positive(),
    villageCount: z.number().int().positive(),
    aggregate: geographyAggregateSchema,
    subDistricts: z.array(subDistrictSchema).min(1),
  })
  .strict();

const stateSchema = z
  .object({
    stateId: z.string().startsWith("SYNTH-STATE-"),
    alias: z.string().startsWith("SYNTH-STATE-"),
    districtCount: z.number().int().positive(),
    subDistrictCount: z.number().int().positive(),
    blockCount: z.number().int().positive(),
    villageCount: z.number().int().positive(),
    aggregate: geographyAggregateSchema,
    districts: z.array(districtSchema).min(1),
  })
  .strict();

export const SyntheticGeographyCatalogSchema = z
  .object({
    fixtureVersion: z.literal(GEOGRAPHY_FIXTURE_VERSION),
    dataLabel: z.literal("SYNTHETIC"),
    states: z.array(stateSchema).min(1),
  })
  .strict();

export const SyntheticPointOfContactSchema = z
  .object({
    contactId: syntheticTokenSchema,
    fixtureVersion: z.literal(GEOGRAPHY_FIXTURE_VERSION),
    dataLabel: z.literal("SYNTHETIC"),
    stateId: z.string().startsWith("SYNTH-STATE-"),
    districtId: z.string().startsWith("SYNTH-DISTRICT-").optional(),
    roleAlias: z.string().startsWith("SYNTH-ROLE-"),
    officeAlias: z.string().startsWith("SYNTH-OFFICE-"),
    contactToken: z.string().startsWith("SYNTH-CONTACT-"),
    channel: z.enum(["SYNTHETIC_HELP_DESK", "SYNTHETIC_CSC_DESK"]),
    availability: z.string().min(1).max(160),
  })
  .strict();

const registrationPayloadSchema = z
  .object({
    farmerAlias: z.string().startsWith("SYNTH-FARMER-").max(120),
    mode: z.enum(["SELF_DEMO", "CSC_DEMO"]),
    declaration: z.literal("SYNTHETIC_ONLY"),
  })
  .strict();
const mobileCorrectionPayloadSchema = z
  .object({
    currentMobileToken: z.string().startsWith("DEMO-MOBILE-").max(120),
    requestedMobileToken: z.string().startsWith("DEMO-MOBILE-").max(120),
    reason: z.string().min(1).max(240),
  })
  .strict();
const nameCorrectionPayloadSchema = z
  .object({
    currentNameAlias: z.string().startsWith("SYNTH-FARMER-").max(120),
    requestedNameAlias: z.string().startsWith("SYNTH-FARMER-").max(120),
    reason: z.string().min(1).max(240),
  })
  .strict();
const missingInformationPayloadSchema = z
  .object({
    field: z.enum(["LAND_ALIAS", "ADDRESS_ALIAS", "CATEGORY_ALIAS"]),
    syntheticValueToken: syntheticTokenSchema,
    note: z.string().min(1).max(240),
  })
  .strict();
const grievancePayloadSchema = z
  .object({
    category: z.enum(["PAYMENT_DELAY", "PROFILE_CORRECTION", "SERVICE_ACCESS"]),
    subject: z.string().min(3).max(120),
    description: z.string().min(3).max(600),
  })
  .strict();
const ekycPayloadSchema = z
  .object({
    identityToken: z.string().startsWith("SYNTH-IDENTITY-").max(120),
    method: z.enum(["CSC_DEMO", "FACE_DEMO"]),
    consent: z.literal("SYNTHETIC_DEMO_CONSENT"),
  })
  .strict();
const refundPayloadSchema = z
  .object({
    installmentId: z.string().startsWith("SYNTH-INSTALLMENT-").max(120),
    reason: z.string().min(1).max(240),
  })
  .strict();
const surrenderPayloadSchema = z
  .object({
    reason: z.string().min(1).max(240),
    declaration: z.literal("SYNTHETIC_SURRENDER_DEMO"),
  })
  .strict();
const revocationPayloadSchema = z
  .object({
    surrenderRequestRef: z.string().startsWith("DEMO-REFERENCE-").max(120),
    reason: z.string().min(1).max(240),
  })
  .strict();
const stateTransferPayloadSchema = z
  .object({
    fromStateAlias: z.string().startsWith("SYNTH-STATE-").max(120),
    toStateAlias: z.string().startsWith("SYNTH-STATE-").max(120),
    addressAlias: z.string().startsWith("SYNTH-ADDRESS-").max(160),
    reason: z.string().min(1).max(240),
  })
  .strict();
const p2ActionPayloadSchema = z
  .object({
    action: P2ActionServiceIdSchema,
    note: z.string().min(1).max(240),
  })
  .strict();

const createRequestBase = {
  requestLabel: z.literal("SYNTHETIC"),
  accountId: accountIdSchema,
};

export const CreateSyntheticServiceRequestSchema = z.discriminatedUnion("type", [
  z
    .object({
      ...createRequestBase,
      type: z.literal("REGISTRATION"),
      serviceId: z.literal("REGISTRATION"),
      safePayload: registrationPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("MOBILE_CORRECTION"),
      serviceId: z.literal("MOBILE_CORRECTION"),
      safePayload: mobileCorrectionPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("NAME_CORRECTION"),
      serviceId: z.literal("NAME_CORRECTION"),
      safePayload: nameCorrectionPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("MISSING_INFORMATION_CORRECTION"),
      serviceId: z.literal("MISSING_INFORMATION"),
      safePayload: missingInformationPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("GRIEVANCE"),
      serviceId: z.literal("GRIEVANCE"),
      safePayload: grievancePayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("EKYC"),
      serviceId: z.literal("EKYC"),
      safePayload: ekycPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("REFUND"),
      serviceId: z.literal("REFUND"),
      safePayload: refundPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("SURRENDER"),
      serviceId: z.literal("SURRENDER"),
      safePayload: surrenderPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("REVOCATION"),
      serviceId: z.literal("REVOCATION"),
      safePayload: revocationPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("STATE_TRANSFER"),
      serviceId: z.literal("STATE_TRANSFER_ADDRESS_CORRECTION"),
      safePayload: stateTransferPayloadSchema,
    })
    .strict(),
  z
    .object({
      ...createRequestBase,
      type: z.literal("P2_ACTION"),
      serviceId: P2ActionServiceIdSchema,
      safePayload: p2ActionPayloadSchema,
    })
    .strict()
    .superRefine((request, context) => {
      if (request.serviceId !== request.safePayload.action) {
        context.addIssue({
          code: "custom",
          path: ["safePayload", "action"],
          message: "P2 action must match the selected service",
        });
      }
    }),
]);
export type CreateSyntheticServiceRequestInput = z.infer<
  typeof CreateSyntheticServiceRequestSchema
>;

const timelineEntrySchema = z
  .object({
    timelineId: syntheticTokenSchema,
    status: ServiceRequestStatusSchema,
    step: z.number().int().positive(),
    label: z.string().min(1).max(200),
    at: z.iso.datetime(),
  })
  .strict();
const auditEntrySchema = z
  .object({
    auditId: syntheticTokenSchema,
    actor: z.enum(["SYNTHETIC_REVIEWER", "SYSTEM"]),
    action: z.union([z.literal("CREATED"), ServiceRequestTransitionSchema]),
    fromStatus: ServiceRequestStatusSchema.optional(),
    toStatus: ServiceRequestStatusSchema,
    idempotencyKey: z.string().min(1).max(240),
    at: z.iso.datetime(),
  })
  .strict();
const persistedRequestBase = {
  serviceRequestId: serviceRequestIdSchema,
  reference: z.string().startsWith("DEMO-REFERENCE-").max(120),
  reviewerRunId: z.string().regex(/^[A-Z0-9]{12,16}$/u),
  accountId: accountIdSchema,
  dataLabel: z.literal("SYNTHETIC"),
  schemaVersion: z.literal(CITIZEN_PORTAL_SCHEMA_VERSION),
  fixtureVersion: z.literal(CITIZEN_FIXTURE_VERSION),
  version: z.number().int().positive(),
  status: ServiceRequestStatusSchema,
  step: z.number().int().positive(),
  currentStep: z
    .object({
      code: z.string().min(1).max(80),
      label: z.string().min(1).max(200),
    })
    .strict(),
  receipt: z
    .object({
      receiptId: z.string().startsWith("DEMO-RECEIPT-").max(120),
      submissionStatus: z.literal("SUBMITTED_TO_DEMO"),
      issuedAt: z.iso.datetime(),
    })
    .strict(),
  filedStatus: z.literal("NOT_FILED_IN_PROTOTYPE"),
  submissionChannel: z.literal("SUBMITTED_TO_DEMO"),
  timeline: z.array(timelineEntrySchema).min(1).max(25),
  audit: z.array(auditEntrySchema).min(1).max(25),
  idempotencyKey: z.string().min(1).max(240),
  requestHash: z.string().startsWith("sha256:").max(100),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
};

function persistedVariant<
  Type extends (typeof SYNTHETIC_SERVICE_REQUEST_TYPES)[number],
  ServiceId extends z.ZodType,
  Payload extends z.ZodType,
>(type: Type, serviceId: ServiceId, safePayload: Payload) {
  return z
    .object({
      ...persistedRequestBase,
      type: z.literal(type),
      serviceId,
      safePayload,
    })
    .strict();
}

export const SyntheticServiceRequestSchema = z.discriminatedUnion("type", [
  persistedVariant("REGISTRATION", z.literal("REGISTRATION"), registrationPayloadSchema),
  persistedVariant(
    "MOBILE_CORRECTION",
    z.literal("MOBILE_CORRECTION"),
    mobileCorrectionPayloadSchema,
  ),
  persistedVariant("NAME_CORRECTION", z.literal("NAME_CORRECTION"), nameCorrectionPayloadSchema),
  persistedVariant(
    "MISSING_INFORMATION_CORRECTION",
    z.literal("MISSING_INFORMATION"),
    missingInformationPayloadSchema,
  ),
  persistedVariant("GRIEVANCE", z.literal("GRIEVANCE"), grievancePayloadSchema),
  persistedVariant("EKYC", z.literal("EKYC"), ekycPayloadSchema),
  persistedVariant("REFUND", z.literal("REFUND"), refundPayloadSchema),
  persistedVariant("SURRENDER", z.literal("SURRENDER"), surrenderPayloadSchema),
  persistedVariant("REVOCATION", z.literal("REVOCATION"), revocationPayloadSchema),
  persistedVariant(
    "STATE_TRANSFER",
    z.literal("STATE_TRANSFER_ADDRESS_CORRECTION"),
    stateTransferPayloadSchema,
  ),
  persistedVariant("P2_ACTION", P2ActionServiceIdSchema, p2ActionPayloadSchema),
]);

export const CitizenRouteRequestSchema = z
  .object({
    requestLabel: z.literal("SYNTHETIC"),
    query: z.string().min(1).max(240),
    languageCode: LanguageSchema.optional(),
  })
  .strict();

export const CitizenServiceRequestTransitionSchema = z
  .object({
    requestLabel: z.literal("MOCKED"),
    transition: ServiceRequestTransitionSchema,
    note: z.string().min(1).max(240).optional(),
  })
  .strict();

export const CitizenLanguageCodeSchema = LanguageSchema;
export const CitizenServiceIdSchema = ServiceIdSchema;
export const CitizenServiceRequestStatusSchema = ServiceRequestStatusSchema;
