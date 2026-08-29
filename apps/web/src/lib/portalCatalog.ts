import type { UiLanguage } from "../context/LanguageContext";

export type PortalServiceId =
  | "PAYMENT_STATUS"
  | "PAYMENT_RECOVERY"
  | "REGISTRATION"
  | "SELF_REGISTRATION_STATUS"
  | "MOBILE_UPDATE"
  | "NAME_CORRECTION"
  | "MISSING_INFORMATION"
  | "EKYC"
  | "GRIEVANCE"
  | "BENEFICIARY_LIST"
  | "REFUND"
  | "SURRENDER"
  | "SURRENDER_REVOCATION"
  | "REVOCATION_STATUS"
  | "STATE_TRANSFER"
  | "POINT_OF_CONTACT"
  | "FAQ"
  | "RESOURCES"
  | "PM_KMY"
  | "SMS_ACCESS";

export type PortalCategory =
  | "PAYMENTS"
  | "REGISTRATION"
  | "PROFILE"
  | "GRIEVANCE"
  | "DISCOVERY"
  | "MANAGE_BENEFITS"
  | "HELP";

interface LocalizedCopy {
  en: string;
  hi: string;
  "hi-Latn": string;
}

export interface PortalServiceDefinition {
  id: PortalServiceId;
  category: PortalCategory;
  path: string;
  title: LocalizedCopy;
  description: LocalizedCopy;
  phrases: string[];
  priority: "P0" | "P1" | "P2";
  sourceUrl: string;
  observedStatus: "LIVE" | "BROKEN_OFFICIAL_ROUTE" | "PUBLIC_INFORMATION";
}

export const PORTAL_SERVICES: readonly PortalServiceDefinition[] = [
  {
    id: "PAYMENT_STATUS",
    category: "PAYMENTS",
    path: "/payments",
    title: {
      en: "Check my payment",
      hi: "मेरा भुगतान देखें",
      "hi-Latn": "Mera payment check karein",
    },
    description: {
      en: "See your latest ₹2,000 installment, history, reason and next action.",
      hi: "नवीनतम ₹2,000 किस्त, इतिहास, कारण और अगला कदम देखें।",
      "hi-Latn": "Latest ₹2,000 installment, history, reason aur agla kadam dekhein.",
    },
    phrases: ["payment", "status", "paisa", "installment", "kist", "भुगतान", "पैसा", "किस्त"],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/BeneficiaryStatus_New.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "PAYMENT_RECOVERY",
    category: "PAYMENTS",
    path: "/payments",
    title: {
      en: "My payment is missing",
      hi: "मेरा भुगतान नहीं आया",
      "hi-Latn": "Mera payment nahi aaya",
    },
    description: {
      en: "Understand blockers and follow a truthful recovery plan.",
      hi: "रुकावटें समझें और सही रिकवरी योजना पर काम करें।",
      "hi-Latn": "Blockers samjhein aur recovery plan follow karein.",
    },
    phrases: [
      "money did not come",
      "payment not received",
      "paisa nahi aaya",
      "payment nahi mila",
      "पैसा नहीं आया",
      "भुगतान नहीं मिला",
    ],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/BeneficiaryStatus_New.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "REGISTRATION",
    category: "REGISTRATION",
    path: "/registration",
    title: {
      en: "Register as a farmer",
      hi: "नया किसान पंजीकरण",
      "hi-Latn": "Naya farmer registration",
    },
    description: {
      en: "Complete an independent synthetic registration and receive a demo farmer ID.",
      hi: "सिंथेटिक पंजीकरण पूरा करें और डेमो किसान आईडी पाएँ।",
      "hi-Latn": "Synthetic registration poora karke demo farmer ID paayein.",
    },
    phrases: ["register", "registration", "new farmer", "naya farmer", "पंजीकरण", "नया किसान"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/RegistrationFormupdated.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "SELF_REGISTRATION_STATUS",
    category: "REGISTRATION",
    path: "/registration/status",
    title: {
      en: "Check registration status",
      hi: "पंजीकरण की स्थिति देखें",
      "hi-Latn": "Registration status dekhein",
    },
    description: {
      en: "Track a self-registration or CSC-style synthetic application.",
      hi: "स्व-पंजीकरण या CSC-जैसे सिंथेटिक आवेदन को ट्रैक करें।",
      "hi-Latn": "Self ya CSC-style synthetic application track karein.",
    },
    phrases: ["application status", "self registration", "csc status", "आवेदन स्थिति"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/FarmerStatus.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "MOBILE_UPDATE",
    category: "PROFILE",
    path: "/profile/mobile",
    title: {
      en: "Update mobile number",
      hi: "मोबाइल नंबर बदलें",
      "hi-Latn": "Mobile number change karein",
    },
    description: {
      en: "Change a demo mobile alias with mock verification and a receipt.",
      hi: "मॉक सत्यापन और रसीद के साथ डेमो मोबाइल उपनाम बदलें।",
      "hi-Latn": "Mock verification ke saath demo mobile alias badlein.",
    },
    phrases: ["mobile", "phone", "number change", "mobile update", "मोबाइल", "फोन"],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/MobileUpdation_Pub.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "NAME_CORRECTION",
    category: "PROFILE",
    path: "/profile/name",
    title: {
      en: "Correct my name",
      hi: "नाम सही करें",
      "hi-Latn": "Naam sahi karein",
    },
    description: {
      en: "Review a guided synthetic name correction; no Aadhaar authentication occurs.",
      hi: "गाइडेड सिंथेटिक नाम सुधार देखें; कोई आधार प्रमाणीकरण नहीं होता।",
      "hi-Latn": "Guided synthetic name correction; Aadhaar authentication nahi hota.",
    },
    phrases: ["name wrong", "name correction", "naam galat", "naam sahi", "नाम गलत", "नाम सुधार"],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/NameCorrection.aspx",
    observedStatus: "BROKEN_OFFICIAL_ROUTE",
  },
  {
    id: "MISSING_INFORMATION",
    category: "PROFILE",
    path: "/profile/missing",
    title: {
      en: "Add missing information",
      hi: "छूटी जानकारी जोड़ें",
      "hi-Latn": "Missing information jodein",
    },
    description: {
      en: "See which synthetic profile detail needs attention and prepare a correction.",
      hi: "देखें कि किस सिंथेटिक प्रोफ़ाइल जानकारी पर ध्यान देना है।",
      "hi-Latn": "Synthetic profile ki missing detail check karke correction taiyar karein.",
    },
    phrases: ["missing information", "details missing", "record update", "जानकारी छूटी"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/SearchBeneficiaryInformationUpdate.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "EKYC",
    category: "PROFILE",
    path: "/ekyc",
    title: { en: "Understand eKYC", hi: "eKYC समझें", "hi-Latn": "eKYC samjhein" },
    description: {
      en: "See the synthetic state, available documented channels and what happens next.",
      hi: "सिंथेटिक स्थिति, उपलब्ध आधिकारिक मार्ग और अगला कदम देखें।",
      "hi-Latn": "Synthetic state, documented channels aur agla kadam dekhein.",
    },
    phrases: ["ekyc", "kyc", "biometric", "face", "ईकेवाईसी"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/KnowAboutEKYC.aspx",
    observedStatus: "PUBLIC_INFORMATION",
  },
  {
    id: "GRIEVANCE",
    category: "GRIEVANCE",
    path: "/grievances",
    title: {
      en: "Raise or track a grievance",
      hi: "शिकायत बनाएँ या ट्रैक करें",
      "hi-Latn": "Grievance banayein ya track karein",
    },
    description: {
      en: "Check if a grievance is appropriate, prepare it, and submit only to the demo inbox.",
      hi: "देखें शिकायत सही है या नहीं, ड्राफ्ट बनाएँ और केवल डेमो इनबॉक्स में भेजें।",
      "hi-Latn": "Grievance check, draft aur sirf demo inbox mein submit karein.",
    },
    phrases: ["grievance", "complaint", "query", "shikayat", "शिकायत", "समस्या"],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/Grievance.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "BENEFICIARY_LIST",
    category: "DISCOVERY",
    path: "/beneficiaries",
    title: {
      en: "Explore coverage by village",
      hi: "गाँव के अनुसार कवरेज देखें",
      "hi-Latn": "Gaon ke hisaab se coverage dekhein",
    },
    description: {
      en: "Use a list-first fictional hierarchy to explore aggregate synthetic coverage.",
      hi: "सूची से शुरू होने वाले काल्पनिक प्रशासनिक क्रम में कुल सिंथेटिक कवरेज देखें।",
      "hi-Latn": "List-first fictional hierarchy mein aggregate synthetic coverage dekhein.",
    },
    phrases: ["beneficiary list", "village list", "gaon", "beneficiaries", "लाभार्थी सूची", "गाँव"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/Rpt_BeneficiaryStatus_pub.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "REFUND",
    category: "MANAGE_BENEFITS",
    path: "/manage/refund",
    title: { en: "Refund benefits", hi: "लाभ वापस करें", "hi-Latn": "Benefits refund karein" },
    description: {
      en: "Review a synthetic amount and create a mock refund receipt.",
      hi: "सिंथेटिक राशि की समीक्षा करें और मॉक रिफंड रसीद बनाएँ।",
      "hi-Latn": "Synthetic amount review karke mock refund receipt banayein.",
    },
    phrases: ["refund", "repay", "return money", "पैसा वापस", "रिफंड"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/Recovery_Public.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "SURRENDER",
    category: "MANAGE_BENEFITS",
    path: "/manage/surrender",
    title: { en: "Surrender benefits", hi: "लाभ छोड़ें", "hi-Latn": "Benefits surrender karein" },
    description: {
      en: "Understand the consequences before making a reversible demo request.",
      hi: "डेमो अनुरोध करने से पहले परिणाम समझें।",
      "hi-Latn": "Demo request se pehle consequences samjhein.",
    },
    phrases: ["surrender", "stop benefit", "benefit nahi chahiye", "लाभ छोड़ना"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/pmkisanbenefitsurrender.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "SURRENDER_REVOCATION",
    category: "MANAGE_BENEFITS",
    path: "/manage/revocation",
    title: {
      en: "Revoke a surrender",
      hi: "लाभ छोड़ने का अनुरोध वापस लें",
      "hi-Latn": "Surrender request wapas lein",
    },
    description: {
      en: "Create a synthetic revocation request and follow its review stages.",
      hi: "सिंथेटिक रिवोकेशन अनुरोध बनाएँ और समीक्षा चरण देखें।",
      "hi-Latn": "Synthetic revocation request aur review stages dekhein.",
    },
    phrases: ["revoke surrender", "revocation", "restore benefit", "वापस लेना"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/Pmkisanbenefitsurrender_revocation.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "REVOCATION_STATUS",
    category: "MANAGE_BENEFITS",
    path: "/manage/revocation-status",
    title: {
      en: "Check revocation status",
      hi: "रिवोकेशन स्थिति देखें",
      "hi-Latn": "Revocation status dekhein",
    },
    description: {
      en: "See district and state review progress for the synthetic request.",
      hi: "सिंथेटिक अनुरोध की जिला और राज्य समीक्षा प्रगति देखें।",
      "hi-Latn": "Synthetic request ka district aur state review dekhein.",
    },
    phrases: ["revocation status", "surrender status", "रिवोकेशन स्थिति"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/revocation_status.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "STATE_TRANSFER",
    category: "MANAGE_BENEFITS",
    path: "/manage/state-transfer",
    title: {
      en: "Correct cultivable-land location",
      hi: "खेती की ज़मीन का स्थान सही करें",
      "hi-Latn": "Cultivable land location sahi karein",
    },
    description: {
      en: "For the documented ‘wrong State/District’ ineligibility scenario only.",
      hi: "केवल दर्ज ‘गलत राज्य/जिला’ अपात्रता स्थिति के लिए।",
      "hi-Latn": "Sirf documented wrong State/District scenario ke liye.",
    },
    phrases: [
      "state transfer",
      "wrong district",
      "wrong state",
      "address correction",
      "राज्य बदलना",
    ],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/UpdationOfAddressForIneligible.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "POINT_OF_CONTACT",
    category: "HELP",
    path: "/help/contacts",
    title: {
      en: "Who can help me?",
      hi: "मेरी मदद कौन कर सकता है?",
      "hi-Latn": "Meri madad kaun kar sakta hai?",
    },
    description: {
      en: "Find a synthetic role by location and service—never a fabricated real official.",
      hi: "स्थान और सेवा से सिंथेटिक भूमिका खोजें—किसी वास्तविक अधिकारी की नक़ल नहीं।",
      "hi-Latn": "Location aur service se synthetic help role dhoondhein.",
    },
    phrases: ["contact", "officer", "help centre", "poc", "संपर्क", "अधिकारी"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/SearchSNODetails.aspx",
    observedStatus: "LIVE",
  },
  {
    id: "FAQ",
    category: "HELP",
    path: "/help",
    title: { en: "FAQ and help", hi: "सवाल और मदद", "hi-Latn": "FAQ aur madad" },
    description: {
      en: "Search source-dated, plain-language answers and related actions.",
      hi: "स्रोत और तारीख के साथ आसान जवाब और संबंधित काम खोजें।",
      "hi-Latn": "Source-dated seedhe jawab aur related actions dhoondhein.",
    },
    phrases: ["faq", "question", "help", "rules", "सवाल", "मदद", "नियम"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/Documents/RevisedFAQ.pdf",
    observedStatus: "PUBLIC_INFORMATION",
  },
  {
    id: "RESOURCES",
    category: "HELP",
    path: "/resources",
    title: { en: "Resources", hi: "संसाधन", "hi-Latn": "Resources" },
    description: {
      en: "Guidelines, KCC, app information, circulars and dated outreach links.",
      hi: "दिशानिर्देश, KCC, ऐप जानकारी, परिपत्र और तारीख वाले लिंक।",
      "hi-Latn": "Guidelines, KCC, app, circulars aur dated links.",
    },
    phrases: ["download", "guideline", "kcc", "app", "circular", "डाउनलोड"],
    priority: "P1",
    sourceUrl: "https://pmkisan.gov.in/LetterandCirculars.aspx",
    observedStatus: "PUBLIC_INFORMATION",
  },
  {
    id: "PM_KMY",
    category: "HELP",
    path: "/resources/pm-kmy",
    title: { en: "PM-KMY information", hi: "PM-KMY जानकारी", "hi-Latn": "PM-KMY jaankari" },
    description: {
      en: "Understand the separate pension scheme and its source documents.",
      hi: "अलग पेंशन योजना और उसके स्रोत दस्तावेज़ समझें।",
      "hi-Latn": "Alag pension scheme aur source documents samjhein.",
    },
    phrases: ["pm-kmy", "pension", "maan dhan", "पेंशन", "मानधन"],
    priority: "P2",
    sourceUrl: "https://pmkisan.gov.in/Documents/PM-KMY%20-%20Operational%20Guidelines.pdf",
    observedStatus: "PUBLIC_INFORMATION",
  },
  {
    id: "SMS_ACCESS",
    category: "HELP",
    path: "/sms",
    title: {
      en: "Use SMS access",
      hi: "एसएमएस से मदद लें",
      "hi-Latn": "SMS se madad lein",
    },
    description: {
      en: "Use the synthetic SMS simulator as another route into the same service context.",
      hi: "उसी सेवा संदर्भ तक पहुँचने के लिए सिंथेटिक एसएमएस सिम्युलेटर इस्तेमाल करें।",
      "hi-Latn": "Wahi service context paane ke liye synthetic SMS simulator use karein.",
    },
    phrases: ["sms", "feature phone", "text message", "एसएमएस"],
    priority: "P0",
    sourceUrl: "https://pmkisan.gov.in/",
    observedStatus: "PUBLIC_INFORMATION",
  },
] as const;

export function localized(value: LocalizedCopy, language: UiLanguage): string {
  return value[language];
}

export function serviceById(id: PortalServiceId): PortalServiceDefinition {
  const service = PORTAL_SERVICES.find((candidate) => candidate.id === id);
  if (!service) {
    throw new Error(`Unknown portal service ${id}.`);
  }
  return service;
}

export function routeServiceLocally(query: string): PortalServiceDefinition | undefined {
  const normalized = query.trim().toLocaleLowerCase("en-IN");
  if (!normalized) {
    return undefined;
  }
  const scored = PORTAL_SERVICES.map((service) => ({
    service,
    score: service.phrases.reduce(
      (total, phrase) =>
        total + (normalized.includes(phrase.toLocaleLowerCase("en-IN")) ? phrase.length : 0),
      0,
    ),
  })).sort((left, right) => right.score - left.score);
  return scored[0]?.score ? scored[0].service : undefined;
}
