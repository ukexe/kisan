import {
  DISCLAIMER,
  type KsErrorCode,
  type RegisteredEvent,
  SENSITIVE_DATA_WARNING,
} from "@ks/domain";

export type SafetyCategory =
  | "AADHAAR_LIKE"
  | "PAN_LIKE"
  | "BANK_ACCOUNT_LIKE"
  | "IFSC_LIKE"
  | "OTP_OR_PASSWORD"
  | "PHONE_LIKE"
  | "EMAIL_LIKE"
  | "UPI_LIKE"
  | "PMKISAN_IDENTIFIER_LIKE"
  | "LAND_IDENTIFIER_LIKE"
  | "GRIEVANCE_IDENTIFIER_LIKE"
  | "LIVE_INTEGRATION_REQUEST"
  | "OFFICIAL_IMPERSONATION_COPY"
  | "PAYMENT_GUARANTEE_COPY";

export interface SafetyScanResult {
  safetyResult: "PASS" | "REDACTED" | "BLOCKED";
  redactionStatus: "NOT_NEEDED" | "REDACTED" | "BLOCKED";
  blockedCategories: SafetyCategory[];
  safeText?: string;
  eventType?: RegisteredEvent;
  userMessage: string;
}

const sensitiveMatchers: ReadonlyArray<{
  category: SafetyCategory;
  pattern: RegExp;
}> = [
  {
    category: "AADHAAR_LIKE",
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/i,
  },
  {
    category: "PAN_LIKE",
    pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/i,
  },
  {
    category: "PHONE_LIKE",
    pattern: /(?:\+?91[\s-]?)?[6-9]\d{9}\b/i,
  },
  {
    category: "EMAIL_LIKE",
    pattern: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  },
  {
    category: "UPI_LIKE",
    pattern: /\b[A-Z0-9._-]{2,}@[A-Z]{2,}\b/i,
  },
  {
    category: "IFSC_LIKE",
    pattern: /\b[A-Z]{4}0[A-Z0-9]{6}\b/i,
  },
  {
    category: "BANK_ACCOUNT_LIKE",
    pattern: /\b(?:account|a\/c|bank)\D{0,12}\d{9,18}\b/i,
  },
  {
    category: "OTP_OR_PASSWORD",
    pattern: /\b(?:otp|one[\s-]?time password|password|pin)\b.{0,20}\b\d{4,8}\b/i,
  },
  {
    category: "PMKISAN_IDENTIFIER_LIKE",
    pattern: /\b(?:pm[\s-]?kisan|registration|beneficiary)\D{0,16}\d{8,20}\b/i,
  },
  {
    category: "LAND_IDENTIFIER_LIKE",
    pattern: /\b(?:survey|khasra|khata|gat|parcel)\D{0,12}[A-Z0-9/-]{4,20}\b/i,
  },
  {
    category: "GRIEVANCE_IDENTIFIER_LIKE",
    pattern: /\b(?:grievance|complaint|query)\D{0,12}[A-Z0-9/-]{6,24}\b/i,
  },
];

const liveIntegrationPatterns = [
  /\bcheck (?:my|our|the) (?:real )?(?:pm[\s-]?kisan|aadhaar|bank|pfms|npci) (?:status|record)\b/i,
  /\b(?:submit|file|track) (?:my|our|a|the) (?:real )?(?:grievance|complaint|application)\b/i,
  /\b(?:perform|complete|do) (?:my|our) (?:e[\s-]?kyc|aadhaar authentication)\b/i,
  /\b(?:scrape|automate|bypass) (?:the )?(?:pm[\s-]?kisan|government|uidai|pfms)\b/i,
  /\b(?:login|sign in) (?:to|into) (?:pm[\s-]?kisan|uidai|pfms)\b/i,
] as const;

const forbiddenCopyMatchers: ReadonlyArray<{
  category: SafetyCategory;
  pattern: RegExp;
}> = [
  {
    category: "OFFICIAL_IMPERSONATION_COPY",
    pattern:
      /\b(?:we checked (?:pm[\s-]?kisan|your official)|we filed|grievance (?:was )?filed|official pm[\s-]?kisan service|government approved|we completed (?:your )?e[\s-]?kyc|you are (?:in)?eligible)\b|(?<!never )(?<!do not )(?<!don't )\b(?:send|share|enter) (?:your )?(?:aadhaar|otp|bank account)\b/i,
  },
  {
    category: "PAYMENT_GUARANTEE_COPY",
    pattern:
      /\b(?:your payment will (?:definitely )?(?:arrive|come)|payment (?:is )?guaranteed|guaranteed payment|you will receive (?:the )?payment)\b/i,
  },
];

export class SafetyError extends Error {
  readonly code: KsErrorCode;
  readonly categories: SafetyCategory[];

  constructor(code: KsErrorCode, message: string, categories: SafetyCategory[] = []) {
    super(message);
    this.name = "SafetyError";
    this.code = code;
    this.categories = categories;
  }
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

export function scanSensitiveInput(text: string): SafetyScanResult {
  const categories = sensitiveMatchers
    .filter(({ pattern }) => pattern.test(text))
    .map(({ category }) => category);

  if (categories.length > 0) {
    return {
      safetyResult: "BLOCKED",
      redactionStatus: "BLOCKED",
      blockedCategories: unique(categories),
      eventType: "SMS_SENSITIVE_INPUT_BLOCKED",
      userMessage: SENSITIVE_DATA_WARNING,
    };
  }

  return {
    safetyResult: "PASS",
    redactionStatus: "NOT_NEEDED",
    blockedCategories: [],
    safeText: text.trim(),
    userMessage: "Synthetic demo input passed the safety scan.",
  };
}

export function scanLiveIntegrationRequest(text: string): SafetyScanResult {
  if (liveIntegrationPatterns.some((pattern) => pattern.test(text))) {
    return {
      safetyResult: "BLOCKED",
      redactionStatus: "BLOCKED",
      blockedCategories: ["LIVE_INTEGRATION_REQUEST"],
      userMessage:
        "I cannot check, authenticate, submit, or automate live government records. Choose a synthetic demo case instead.",
    };
  }
  return {
    safetyResult: "PASS",
    redactionStatus: "NOT_NEEDED",
    blockedCategories: [],
    safeText: text.trim(),
    userMessage: "No live-integration request detected.",
  };
}

export function scanUserInput(text: string): SafetyScanResult {
  const sensitive = scanSensitiveInput(text);
  if (sensitive.safetyResult === "BLOCKED") {
    return sensitive;
  }
  return scanLiveIntegrationRequest(text);
}

export function validateGeneratedCopy(text: string): SafetyScanResult {
  const categories = forbiddenCopyMatchers
    .filter(({ pattern }) => pattern.test(text))
    .map(({ category }) => category);

  if (categories.length > 0) {
    return {
      safetyResult: "BLOCKED",
      redactionStatus: "BLOCKED",
      blockedCategories: unique(categories),
      userMessage: "Generated copy crossed the prototype authority boundary.",
    };
  }

  return {
    safetyResult: "PASS",
    redactionStatus: "NOT_NEEDED",
    blockedCategories: [],
    safeText: text,
    userMessage: "Generated copy passed the authority-boundary scan.",
  };
}

export function assertSyntheticDocument(fileName: string, content: string): void {
  if (fileName.length > 120 || content.length > 50_000) {
    throw new SafetyError("KS_ERR_PACKET_NOT_SAFE", "Synthetic evidence exceeds safe limits.");
  }
  const fileNameScan = scanSensitiveInput(fileName);
  if (fileNameScan.safetyResult === "BLOCKED") {
    throw new SafetyError(
      "KS_ERR_REAL_IDENTIFIER_BLOCKED",
      "Synthetic evidence filename contains a sensitive identifier pattern.",
      fileNameScan.blockedCategories,
    );
  }
  const inputScan = scanUserInput(content);
  if (inputScan.safetyResult === "BLOCKED") {
    throw new SafetyError(
      inputScan.blockedCategories.includes("LIVE_INTEGRATION_REQUEST")
        ? "KS_ERR_LIVE_INTEGRATION_FORBIDDEN"
        : "KS_ERR_REAL_IDENTIFIER_BLOCKED",
      inputScan.userMessage,
      inputScan.blockedCategories,
    );
  }
  if (!/\bSYNTHETIC(?:\s+DEMO)?\b/i.test(content)) {
    throw new SafetyError(
      "KS_ERR_SYNTHETIC_ONLY",
      "Uploaded evidence must visibly declare that it is synthetic.",
    );
  }
}

export interface PrototypeConfig {
  mode: string;
  allowLiveGovernmentAdapters: string;
  allowRealPii: string;
  smsMode: string;
  packetFilingEnabled: string;
}

export function assertSafePrototypeConfig(config: PrototypeConfig): void {
  const unsafe =
    config.mode !== "prototype" ||
    config.allowLiveGovernmentAdapters !== "false" ||
    config.allowRealPii !== "false" ||
    config.smsMode !== "simulator" ||
    config.packetFilingEnabled !== "false";

  if (unsafe) {
    throw new SafetyError(
      "KS_ERR_LIVE_INTEGRATION_FORBIDDEN",
      `Unsafe prototype configuration refused. ${DISCLAIMER}`,
    );
  }
}

export function safeRefusal(reason: "PII" | "LIVE" | "OFFICIAL"): string {
  if (reason === "PII") {
    return `${SENSITIVE_DATA_WARNING} ${DISCLAIMER}`;
  }
  if (reason === "LIVE") {
    return `I cannot check live PM-KISAN records or take real identifiers. Choose a synthetic demo case here. ${DISCLAIMER}`;
  }
  return `Kisan Sahayak cannot act as a payment, eligibility, or government authority. ${DISCLAIMER}`;
}
