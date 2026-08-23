import {
  CitizenKnowledgeArticleSchema,
  CitizenResourceSchema,
  CitizenServiceDefinitionSchema,
  SyntheticCitizenAccountSchema,
  SyntheticGeographyCatalogSchema,
  SyntheticPointOfContactSchema,
} from "@ks/api-contract";
import {
  CITIZEN_FIXTURE_VERSION,
  CITIZEN_PORTAL_SCHEMA_VERSION,
  type CitizenKnowledgeArticle,
  type CitizenResource,
  type CitizenServiceDefinition,
  GEOGRAPHY_FIXTURE_VERSION,
  KNOWLEDGE_CATALOG_VERSION,
  type LanguageCode,
  SERVICE_CATALOG_VERSION,
  type SyntheticCitizenAccount,
  type SyntheticGeographyCatalog,
  type SyntheticPointOfContact,
} from "@ks/domain";

const rawServiceCatalog = [
  {
    serviceId: "PAYMENT_STATUS",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P0",
    title: "Payment and installment status",
    titleHi: "भुगतान और किस्त स्थिति",
    summary: "Review the synthetic installment timeline and payment-stage explanations.",
    availableChannels: ["SELF_DEMO", "INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["payment status", "installment status", "kist ka status", "किस्त की स्थिति"],
  },
  {
    serviceId: "PAYMENT_RECOVERY",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P0",
    title: "Payment recovery guidance",
    titleHi: "रुके हुए भुगतान के लिए सहायता",
    summary: "Open the existing synthetic recovery flow when an installment did not arrive.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    searchPhrases: [
      "PM Kisan ka paisa nahi aaya",
      "payment not received",
      "paisa nahi mila",
      "पीएम किसान का पैसा नहीं आया",
    ],
  },
  {
    serviceId: "REGISTRATION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "New farmer registration",
    titleHi: "नया किसान पंजीकरण",
    summary: "Create a demo-only registration request using synthetic aliases.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "REGISTRATION",
    searchPhrases: [
      "naya farmer register karna hai",
      "new farmer registration",
      "नया किसान पंजीकरण",
    ],
  },
  {
    serviceId: "SELF_CSC_STATUS",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Self or CSC registration status",
    titleHi: "स्वयं या सीएससी पंजीकरण स्थिति",
    summary: "Review a synthetic self-registration or CSC request stage.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "P2_ACTION",
    searchPhrases: [
      "self registration status",
      "CSC registration status",
      "registration ka status",
    ],
  },
  {
    serviceId: "MOBILE_CORRECTION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P0",
    title: "Mobile correction",
    titleHi: "मोबाइल सुधार",
    summary: "Replace one conspicuous demo mobile token with another.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "MOBILE_CORRECTION",
    searchPhrases: ["mobile number change karna hai", "change mobile number", "मोबाइल नंबर बदलना है"],
  },
  {
    serviceId: "NAME_CORRECTION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P0",
    title: "Name correction",
    titleHi: "नाम सुधार",
    summary: "Correct a synthetic farmer alias without accepting a real identity.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "NAME_CORRECTION",
    searchPhrases: ["naam galat hai", "name correction", "नाम गलत है"],
  },
  {
    serviceId: "MISSING_INFORMATION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "Missing information correction",
    titleHi: "गुम जानकारी सुधार",
    summary: "Add a missing land, address, or category alias to the demo record.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "MISSING_INFORMATION_CORRECTION",
    searchPhrases: [
      "missing information",
      "details incomplete",
      "jaankari adhuri hai",
      "जानकारी अधूरी है",
    ],
  },
  {
    serviceId: "EKYC",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "eKYC assistance",
    titleHi: "ई-केवाईसी सहायता",
    summary: "Record a mock eKYC assistance request; no authentication is performed.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "EKYC",
    searchPhrases: ["eKYC help", "eKYC pending", "eKYC karna hai", "ई-केवाईसी सहायता"],
  },
  {
    serviceId: "GRIEVANCE",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P0",
    title: "Grievance draft",
    titleHi: "शिकायत डेमो अनुरोध",
    summary: "Create one active demo grievance without filing it with any official system.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "GRIEVANCE",
    searchPhrases: ["grievance help", "complaint draft", "shikayat karni hai", "शिकायत सहायता"],
  },
  {
    serviceId: "BENEFICIARY_DISCOVERY",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Beneficiary discovery",
    titleHi: "लाभार्थी खोज",
    summary: "Browse fictional village aggregates; no real beneficiary list is queried.",
    availableChannels: ["SELF_DEMO", "INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: [
      "mere gaon ki beneficiary list dekhni hai",
      "beneficiary list",
      "village beneficiary list",
      "लाभार्थी सूची",
    ],
  },
  {
    serviceId: "REFUND",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "Refund guidance",
    titleHi: "रिफंड सहायता",
    summary: "Create a demo refund request tied only to a synthetic installment token.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "REFUND",
    searchPhrases: ["refund payment", "return installment", "paisa wapas", "रिफंड सहायता"],
  },
  {
    serviceId: "SURRENDER",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "Voluntary surrender",
    titleHi: "स्वैच्छिक समर्पण",
    summary: "Record a demo-only voluntary surrender declaration.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "SURRENDER",
    searchPhrases: ["voluntary surrender", "benefit surrender", "labh chhodna hai"],
  },
  {
    serviceId: "REVOCATION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "Surrender revocation",
    titleHi: "समर्पण निरस्तीकरण",
    summary: "Request reversal of a synthetic surrender reference.",
    availableChannels: ["SELF_DEMO", "CSC_DEMO"],
    requestType: "REVOCATION",
    searchPhrases: ["revoke surrender", "cancel surrender", "surrender wapas lena hai"],
  },
  {
    serviceId: "REVOCATION_STATUS",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Revocation status",
    titleHi: "निरस्तीकरण स्थिति",
    summary: "Review the stage of a demo revocation request.",
    availableChannels: ["SELF_DEMO", "INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["revocation status", "surrender cancellation status", "revocation ka status"],
  },
  {
    serviceId: "STATE_TRANSFER_ADDRESS_CORRECTION",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P1",
    title: "State transfer or address correction",
    titleHi: "सीमित राज्य स्थानांतरण या पता सुधार",
    summary: "Record a narrow demo state-transfer or address-alias correction.",
    availableChannels: ["CSC_DEMO"],
    requestType: "STATE_TRANSFER",
    searchPhrases: ["state transfer", "address correction", "rajya badalna hai", "पता सुधार"],
  },
  {
    serviceId: "POC",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Point of contact",
    titleHi: "संपर्क सहायता",
    summary: "Find synthetic help-desk and CSC contact aliases.",
    availableChannels: ["INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["contact officer", "help desk", "kisse baat kare", "संपर्क सहायता"],
  },
  {
    serviceId: "FAQ",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Frequently asked questions",
    titleHi: "अक्सर पूछे जाने वाले प्रश्न",
    summary: "Read source-dated, prototype-bounded answers.",
    availableChannels: ["INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["FAQ", "common questions", "sawal jawab", "अक्सर पूछे प्रश्न"],
  },
  {
    serviceId: "RESOURCES",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "Guides and resources",
    titleHi: "मार्गदर्शिका और संसाधन",
    summary: "Open curated, source-dated official links and demo guidance.",
    availableChannels: ["INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["resources", "official guide", "documents", "मार्गदर्शिका"],
  },
  {
    serviceId: "PM_KMY",
    catalogVersion: SERVICE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    priority: "P2",
    title: "PM-KMY information",
    titleHi: "पीएम-केएमवाई जानकारी",
    summary: "Read a bounded pointer to PM-KMY information; enrollment is outside this demo.",
    availableChannels: ["INFORMATION_ONLY"],
    requestType: "P2_ACTION",
    searchPhrases: ["PM KMY", "Kisan Maandhan", "farmer pension", "किसान मानधन"],
  },
] satisfies CitizenServiceDefinition[];

export const CITIZEN_SERVICE_CATALOG: readonly CitizenServiceDefinition[] = rawServiceCatalog.map(
  (service) => CitizenServiceDefinitionSchema.parse(service),
);

const pmKisanSource = {
  sourceId: "SYNTH-SOURCE-PMKISAN-PORTAL",
  title: "PM-KISAN official portal",
  url: "https://pmkisan.gov.in/",
  sourceDate: "2026-08-23",
  publisher: "Department of Agriculture and Farmers Welfare",
} as const;

const mySchemeSource = {
  sourceId: "SYNTH-SOURCE-MYSCHEME-PMKISAN",
  title: "PM-KISAN scheme overview",
  url: "https://www.myscheme.gov.in/schemes/pm-kisan",
  sourceDate: "2026-08-23",
  publisher: "myScheme",
} as const;

const maandhanSource = {
  sourceId: "SYNTH-SOURCE-MAANDHAN-PORTAL",
  title: "Maandhan official portal",
  url: "https://maandhan.in/",
  sourceDate: "2026-08-23",
  publisher: "Maandhan",
} as const;

const rawKnowledgeArticles = [
  {
    articleId: "SYNTH-KNOWLEDGE-PAYMENT-STAGES",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: ["PAYMENT_STATUS", "PAYMENT_RECOVERY"],
    title: "How to read the synthetic payment timeline",
    summary: "A demo guide to stage labels, credit references, and unresolved payment states.",
    sections: [
      {
        heading: "What the timeline means",
        body: "Each stage is fictional demo data. A SYNTH-UTR appears only after a synthetic credited stage.",
      },
      {
        heading: "When to use recovery",
        body: "Choose payment recovery when the demo installment is returned, delayed, or not visible.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource, mySchemeSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-PROFILE-CORRECTIONS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: [
      "MOBILE_CORRECTION",
      "NAME_CORRECTION",
      "MISSING_INFORMATION",
      "STATE_TRANSFER_ADDRESS_CORRECTION",
    ],
    title: "Safe profile-correction demo",
    summary: "Use only conspicuous aliases and tokens in correction requests.",
    sections: [
      {
        heading: "Allowed demo values",
        body: "Use SYNTH-FARMER, DEMO-MOBILE, SYNTH-ADDRESS, and SYNTH-STATE tokens only.",
      },
      {
        heading: "Not accepted",
        body: "The prototype refuses real identity, phone, bank, land, and registration-like numbers.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-GRIEVANCE",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "FAQ",
    serviceIds: ["GRIEVANCE"],
    title: "Does this demo file a grievance?",
    summary: "No. It creates a demo receipt and keeps the filing status visibly not filed.",
    sections: [
      {
        heading: "Submission boundary",
        body: "SUBMITTED_TO_DEMO means the request exists only inside this prototype.",
      },
      {
        heading: "Duplicate prevention",
        body: "A matching active demo grievance is returned instead of creating another official-looking record.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-BENEFICIARY-DISCOVERY",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "FAQ",
    serviceIds: ["BENEFICIARY_DISCOVERY", "POC"],
    title: "Are village counts real?",
    summary: "No. Geography, contacts, and beneficiary aggregates are deliberately fictional.",
    sections: [
      {
        heading: "Fictional hierarchy",
        body: "Every geography name begins with SYNTH and exists only to exercise navigation.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [mySchemeSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-SCHEME-ELIGIBILITY",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "FAQ",
    serviceIds: ["FAQ", "REGISTRATION"],
    title: "Who is PM-KISAN intended for?",
    summary:
      "Current official framing covers eligible landholding farmer families with cultivable land, subject to exclusions and State/UT verification.",
    sections: [
      {
        heading: "Family unit",
        body: "Official scheme material defines the family as husband, wife, and minor children.",
      },
      {
        heading: "Important boundary",
        body: "Kisan Sahayak explains public rules but never decides a real farmer's eligibility.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-SCHEME-EXCLUSIONS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "FAQ",
    serviceIds: ["FAQ", "REGISTRATION"],
    title: "What are exclusion categories?",
    summary:
      "Public guidelines list institutional landholders and specified higher-economic-status categories among the exclusions.",
    sections: [
      {
        heading: "Pending verification is not final rejection",
        body: "The current homepage separately describes suspected cases whose benefits may be held pending physical verification.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-STATUS-FIELDS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: ["PAYMENT_STATUS", "PAYMENT_RECOVERY"],
    title: "What appears in Know Your Status?",
    summary:
      "The public page exposes result shells for payment status, bank name, UTR, payment mode, credited state/date, financial-year eKYC, and messages.",
    sections: [
      {
        heading: "Progressive disclosure",
        body: "This redesign shows the citizen meaning and next action first, while keeping these technical labels under details.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-EKYC-CHANNELS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: ["EKYC", "FAQ"],
    title: "How can eKYC be completed?",
    summary:
      "Official process notes describe OTP, biometric CSC, and face-authentication app modes.",
    sections: [
      {
        heading: "Current route gap",
        body: "The referenced public web eKYC route returned 404 during research, so this demo does not claim it is operational.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-REGISTRATION-STATUS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: ["REGISTRATION", "SELF_CSC_STATUS"],
    title: "Registration status is different from payment status",
    summary:
      "Self/CSC registration status concerns an application and State/UT review; Know Your Status concerns an existing beneficiary/payment record.",
    sections: [
      {
        heading: "Temporary ID",
        body: "The public grievance page says new or pending applicants can use their Temporary ID when seeking help.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [pmKisanSource],
  },
  {
    articleId: "SYNTH-KNOWLEDGE-PMKMY",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    kind: "GUIDE",
    serviceIds: ["PM_KMY"],
    title: "PM-KMY information boundary",
    summary:
      "This portal provides a source-dated pointer and does not enroll or authenticate anyone.",
    sections: [
      {
        heading: "Information only",
        body: "Review the official Maandhan source for current program information outside this prototype.",
      },
    ],
    reviewedOn: "2026-08-23",
    sources: [maandhanSource],
  },
] satisfies CitizenKnowledgeArticle[];

export const CITIZEN_KNOWLEDGE_ARTICLES: readonly CitizenKnowledgeArticle[] =
  rawKnowledgeArticles.map((article) => CitizenKnowledgeArticleSchema.parse(article));

const rawResources = [
  {
    resourceId: "SYNTH-RESOURCE-PMKISAN-PORTAL",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["PAYMENT_STATUS", "REGISTRATION", "EKYC", "GRIEVANCE", "BENEFICIARY_DISCOVERY"],
    title: "PM-KISAN official portal",
    description: "External official source; this prototype does not sign in or submit data.",
    category: "SCHEME",
    format: "HTML",
    status: "EXTERNAL",
    resourceType: "OFFICIAL_PORTAL",
    url: "https://pmkisan.gov.in/",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-REVISED-FAQ",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["FAQ", "RESOURCES"],
    title: "Revised PM-KISAN FAQ",
    description:
      "Current-style FAQ source; older basic and additional FAQ files need historical context.",
    category: "FAQ",
    format: "PDF",
    status: "CURRENT",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/RevisedFAQ.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-BASIC-FAQ-HISTORICAL",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["FAQ", "RESOURCES"],
    title: "Basic PM-KISAN FAQ",
    description:
      "Historical FAQ containing superseded two-hectare framing; shown for provenance, not current eligibility.",
    category: "FAQ",
    format: "PDF",
    status: "HISTORICAL",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/FAQPMKISAN.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-OPERATIONAL-GUIDELINES",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES", "FAQ", "PAYMENT_STATUS"],
    title: "Revised Operational Guidelines",
    description:
      "Scheme structure, exclusions, State responsibilities, portal, grievance, FTO and payment concepts.",
    category: "SCHEME",
    format: "PDF",
    status: "CURRENT",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-EKYC-PROCESS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["EKYC", "RESOURCES"],
    title: "Modes and processes of eKYC",
    description:
      "Official English process note covering OTP, biometric CSC and face-authentication app modes.",
    category: "EKYC",
    format: "PDF",
    status: "CURRENT",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/Note-on-Modes-and-processes-of-ekyc-13th-Nov-English.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-KCC-FORM",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES"],
    title: "Kisan Credit Card application form",
    description:
      "Official one-page KCC form linked from PM-KISAN; banks own the actual credit process.",
    category: "KCC",
    format: "PDF",
    status: "CURRENT",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/Kcc.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-PMKISAN-APP",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES", "EKYC", "PAYMENT_STATUS"],
    title: "PMKISAN GoI mobile app",
    description:
      "Official Android listing; its description and current release notes expose capability differences.",
    category: "APP",
    format: "APP",
    status: "EXTERNAL",
    resourceType: "OFFICIAL_PORTAL",
    url: "https://play.google.com/store/apps/details?id=com.nic.project.pmkisan",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-LETTERS-CIRCULARS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES"],
    title: "Letters and circulars",
    description: "Official index for physical verification and scheme implementation circulars.",
    category: "CIRCULARS",
    format: "HTML",
    status: "CURRENT",
    resourceType: "OFFICIAL_PORTAL",
    url: "https://pmkisan.gov.in/LetterandCirculars.aspx",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-PRESS-RELEASES",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES"],
    title: "Press releases",
    description:
      "Official portal index; several 2025–26 entries have inconsistent installment labels.",
    category: "OUTREACH",
    format: "HTML",
    status: "CURRENT",
    resourceType: "OFFICIAL_PORTAL",
    url: "https://pmkisan.gov.in/PressRelease.aspx",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-VIDEOS",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES", "EKYC"],
    title: "PM-KISAN videos",
    description:
      "Official outreach page covering the app, eKYC, Kisan eMitra and past installment releases.",
    category: "OUTREACH",
    format: "VIDEO",
    status: "EXTERNAL",
    resourceType: "OFFICIAL_PORTAL",
    url: "https://pmkisan.gov.in/Videos.aspx",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-MAANDHAN",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["PM_KMY"],
    title: "PM-KMY Operational Guidelines",
    description: "Official PM-KMY pension-scheme document linked from the PM-KISAN portal.",
    category: "PM_KMY",
    format: "PDF",
    status: "CURRENT",
    resourceType: "OFFICIAL_GUIDE",
    url: "https://pmkisan.gov.in/Documents/PM-KMY%20-%20Operational%20Guidelines.pdf",
    sourceDate: "2026-08-23",
  },
  {
    resourceId: "SYNTH-RESOURCE-DEMO-SAFETY",
    catalogVersion: KNOWLEDGE_CATALOG_VERSION,
    dataLabel: "SYNTHETIC",
    serviceIds: ["RESOURCES", "FAQ"],
    title: "Synthetic demo safety guide",
    description: "Explains accepted aliases, mock transitions, and the no-filing boundary.",
    category: "DEMO",
    format: "HTML",
    status: "BROKEN_SOURCE",
    resourceType: "DEMO_GUIDE",
    url: "https://example.invalid/kisan-sahayak/synthetic-safety",
    sourceDate: "2026-08-23",
  },
] satisfies CitizenResource[];

export const CITIZEN_RESOURCES: readonly CitizenResource[] = rawResources.map((resource) =>
  CitizenResourceSchema.parse(resource),
);

const rawGeography = {
  fixtureVersion: GEOGRAPHY_FIXTURE_VERSION,
  dataLabel: "SYNTHETIC",
  states: [
    {
      stateId: "SYNTH-STATE-RIVERLAND",
      alias: "SYNTH-STATE-RIVERLAND",
      districtCount: 2,
      subDistrictCount: 2,
      blockCount: 2,
      villageCount: 4,
      aggregate: { beneficiaryCount: 312, serviceRequestCount: 27 },
      districts: [
        {
          districtId: "SYNTH-DISTRICT-SUNFIELD",
          alias: "SYNTH-DISTRICT-SUNFIELD",
          subDistrictCount: 1,
          blockCount: 1,
          villageCount: 2,
          aggregate: { beneficiaryCount: 166, serviceRequestCount: 15 },
          subDistricts: [
            {
              subDistrictId: "SYNTH-SUBDISTRICT-EAST-MEADOW",
              alias: "SYNTH-SUBDISTRICT-EAST-MEADOW",
              blockCount: 1,
              villageCount: 2,
              aggregate: { beneficiaryCount: 166, serviceRequestCount: 15 },
              blocks: [
                {
                  blockId: "SYNTH-BLOCK-GREEN-ONE",
                  alias: "SYNTH-BLOCK-GREEN-ONE",
                  villageCount: 2,
                  aggregate: { beneficiaryCount: 166, serviceRequestCount: 15 },
                  villages: [
                    {
                      villageId: "SYNTH-VILLAGE-AMBER",
                      alias: "SYNTH-VILLAGE-AMBER",
                      aggregate: { beneficiaryCount: 84, serviceRequestCount: 8 },
                    },
                    {
                      villageId: "SYNTH-VILLAGE-BLUE",
                      alias: "SYNTH-VILLAGE-BLUE",
                      aggregate: { beneficiaryCount: 82, serviceRequestCount: 7 },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          districtId: "SYNTH-DISTRICT-MOONFIELD",
          alias: "SYNTH-DISTRICT-MOONFIELD",
          subDistrictCount: 1,
          blockCount: 1,
          villageCount: 2,
          aggregate: { beneficiaryCount: 146, serviceRequestCount: 12 },
          subDistricts: [
            {
              subDistrictId: "SYNTH-SUBDISTRICT-WEST-MEADOW",
              alias: "SYNTH-SUBDISTRICT-WEST-MEADOW",
              blockCount: 1,
              villageCount: 2,
              aggregate: { beneficiaryCount: 146, serviceRequestCount: 12 },
              blocks: [
                {
                  blockId: "SYNTH-BLOCK-GREEN-TWO",
                  alias: "SYNTH-BLOCK-GREEN-TWO",
                  villageCount: 2,
                  aggregate: { beneficiaryCount: 146, serviceRequestCount: 12 },
                  villages: [
                    {
                      villageId: "SYNTH-VILLAGE-CORAL",
                      alias: "SYNTH-VILLAGE-CORAL",
                      aggregate: { beneficiaryCount: 73, serviceRequestCount: 6 },
                    },
                    {
                      villageId: "SYNTH-VILLAGE-DEW",
                      alias: "SYNTH-VILLAGE-DEW",
                      aggregate: { beneficiaryCount: 73, serviceRequestCount: 6 },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
} satisfies SyntheticGeographyCatalog;

export const SYNTHETIC_GEOGRAPHY: SyntheticGeographyCatalog =
  SyntheticGeographyCatalogSchema.parse(rawGeography);

const rawContacts = [
  {
    contactId: "SYNTH-CONTACT-STATE-HELP",
    fixtureVersion: GEOGRAPHY_FIXTURE_VERSION,
    dataLabel: "SYNTHETIC",
    stateId: "SYNTH-STATE-RIVERLAND",
    roleAlias: "SYNTH-ROLE-STATE-HELP",
    officeAlias: "SYNTH-OFFICE-RIVERLAND-HELP",
    contactToken: "SYNTH-CONTACT-TOKEN-STATE-HELP",
    channel: "SYNTHETIC_HELP_DESK",
    availability: "SYNTHETIC-WEEKDAY-WINDOW",
  },
  {
    contactId: "SYNTH-CONTACT-SUNFIELD-CSC",
    fixtureVersion: GEOGRAPHY_FIXTURE_VERSION,
    dataLabel: "SYNTHETIC",
    stateId: "SYNTH-STATE-RIVERLAND",
    districtId: "SYNTH-DISTRICT-SUNFIELD",
    roleAlias: "SYNTH-ROLE-CSC-ASSISTANT",
    officeAlias: "SYNTH-OFFICE-SUNFIELD-CSC",
    contactToken: "SYNTH-CONTACT-TOKEN-SUNFIELD-CSC",
    channel: "SYNTHETIC_CSC_DESK",
    availability: "SYNTHETIC-DEMO-WINDOW",
  },
  {
    contactId: "SYNTH-CONTACT-MOONFIELD-CSC",
    fixtureVersion: GEOGRAPHY_FIXTURE_VERSION,
    dataLabel: "SYNTHETIC",
    stateId: "SYNTH-STATE-RIVERLAND",
    districtId: "SYNTH-DISTRICT-MOONFIELD",
    roleAlias: "SYNTH-ROLE-CSC-ASSISTANT",
    officeAlias: "SYNTH-OFFICE-MOONFIELD-CSC",
    contactToken: "SYNTH-CONTACT-TOKEN-MOONFIELD-CSC",
    channel: "SYNTHETIC_CSC_DESK",
    availability: "SYNTHETIC-DEMO-WINDOW",
  },
] satisfies SyntheticPointOfContact[];

export const SYNTHETIC_CONTACTS: readonly SyntheticPointOfContact[] = rawContacts.map((contact) =>
  SyntheticPointOfContactSchema.parse(contact),
);

export function createSyntheticCitizenAccount(
  reviewerRunId: string,
  languageCode: LanguageCode = "hi-Latn",
): SyntheticCitizenAccount {
  const runId = reviewerRunId.toUpperCase();
  if (!/^[A-Z0-9]{12,16}$/u.test(runId)) {
    throw new Error("Synthetic citizen account requires a bounded reviewer run ID.");
  }
  const createdAt = "2026-08-18T09:00:00.000Z";
  const installments: SyntheticCitizenAccount["installments"] = [
    creditedInstallment(runId, "01", "SYNTH-CYCLE-2024-A", "2024-02-18"),
    creditedInstallment(runId, "02", "SYNTH-CYCLE-2024-B", "2024-06-18"),
    creditedInstallment(runId, "03", "SYNTH-CYCLE-2024-C", "2024-10-18"),
    creditedInstallment(runId, "04", "SYNTH-CYCLE-2025-A", "2025-02-18"),
    {
      installmentId: `SYNTH-INSTALLMENT-RUN-${runId}-05`,
      cycleAlias: "SYNTH-CYCLE-2025-B",
      amountInr: 2000,
      status: "RETURNED_SYNTHETIC",
      stage: "SYNTHETIC-BANK-RETURN",
      detail: {
        bankAlias: "SYNTH-BANK-GREEN",
        paymentMode: "DBT_DEMO",
        stageDetail: "Synthetic bank response returned; no transaction reference is available.",
      },
    },
    {
      installmentId: `SYNTH-INSTALLMENT-RUN-${runId}-06`,
      cycleAlias: "SYNTH-CYCLE-2025-C",
      amountInr: 2000,
      status: "PROCESSING_SYNTHETIC",
      stage: "SYNTHETIC-BANK-RESPONSE-PENDING",
      detail: {
        bankAlias: "SYNTH-BANK-GREEN",
        paymentMode: "DBT_DEMO",
        stageDetail: "Synthetic payment file is waiting for a mock bank response.",
      },
    },
  ];
  return SyntheticCitizenAccountSchema.parse({
    accountId: `SYNTH-CITIZEN-ACCOUNT-RUN-${runId}`,
    reviewerRunId: runId,
    dataLabel: "SYNTHETIC",
    schemaVersion: CITIZEN_PORTAL_SCHEMA_VERSION,
    fixtureVersion: CITIZEN_FIXTURE_VERSION,
    version: 1,
    languageCode,
    profile: {
      identityToken: `SYNTH-IDENTITY-RUN-${runId}`,
      farmerAlias: `SYNTH-FARMER-RUN-${runId}`,
      mobileToken: `DEMO-MOBILE-RUN-${runId}-PRIMARY`,
      stateAlias: "SYNTH-STATE-RIVERLAND",
      districtAlias: "SYNTH-DISTRICT-SUNFIELD",
      villageAlias: "SYNTH-VILLAGE-AMBER",
    },
    registration: {
      status: "REGISTERED_SYNTHETIC",
      mode: "SELF_DEMO",
      registrationToken: `SYNTH-REGISTRATION-RUN-${runId}`,
      summary: "Synthetic self-registration is complete inside the demo projection only.",
      updatedAt: createdAt,
    },
    eKyc: {
      status: "PENDING_SYNTHETIC",
      method: "CSC_DEMO",
      summary: "Synthetic eKYC action is pending; no identity authentication occurred.",
      updatedAt: createdAt,
    },
    installments,
    notifications: [
      {
        notificationId: `SYNTH-NOTICE-RUN-${runId}-PROFILE`,
        kind: "PROFILE",
        title: "Synthetic profile ready",
        message: "Only conspicuous demo aliases and tokens are stored.",
        createdAt,
        read: false,
      },
      {
        notificationId: `SYNTH-NOTICE-RUN-${runId}-PAYMENT`,
        kind: "PAYMENT",
        title: "Mock payment stage available",
        message: "The latest synthetic installment is waiting for a mock bank response.",
        createdAt,
        read: false,
      },
    ],
    serviceRequestRefs: [],
    linkedRecoveryCaseId: `SYNTH-CASE-001-RUN-${runId}`,
    createdAt,
    updatedAt: createdAt,
  });
}

export function listCitizenServices(): CitizenServiceDefinition[] {
  return CITIZEN_SERVICE_CATALOG.map((service) => structuredClone(service));
}

export function listCitizenKnowledge(): CitizenKnowledgeArticle[] {
  return CITIZEN_KNOWLEDGE_ARTICLES.map((article) => structuredClone(article));
}

export function getSyntheticGeography(): SyntheticGeographyCatalog {
  return structuredClone(SYNTHETIC_GEOGRAPHY);
}

export function listSyntheticContacts(): SyntheticPointOfContact[] {
  return SYNTHETIC_CONTACTS.map((contact) => structuredClone(contact));
}

export function listCitizenResources(): CitizenResource[] {
  return CITIZEN_RESOURCES.map((resource) => structuredClone(resource));
}

function creditedInstallment(
  runId: string,
  sequence: string,
  cycleAlias: string,
  creditedDate: string,
): SyntheticCitizenAccount["installments"][number] {
  return {
    installmentId: `SYNTH-INSTALLMENT-RUN-${runId}-${sequence}`,
    cycleAlias,
    amountInr: 2000,
    status: "CREDITED_SYNTHETIC",
    stage: "SYNTHETIC-BANK-CREDITED",
    detail: {
      bankAlias: "SYNTH-BANK-GREEN",
      transactionReference: `SYNTH-UTR-RUN-${runId}-${sequence}`,
      paymentMode: "DBT_DEMO",
      creditedDate,
      stageDetail: "Synthetic bank response marked this demo installment credited.",
    },
  };
}
