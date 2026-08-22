import type { InboundSmsMessage, SmsProvider } from "@ks/adapter-ports";
import {
  DISCLAIMER,
  type KisanSahayakCase,
  type KsSmsState,
  type LanguageCode,
  type RegisteredEvent,
  type SmsDeliveryState,
  type SmsMessage,
  type SmsSession,
} from "@ks/domain";
import { scanUserInput, validateGeneratedCopy } from "@ks/safety";

export const SMS_TEMPLATE_CATALOG = {
  KS_SMS_DISCLOSURE_01: {
    en: "KS demo: Not an official govt service. Synthetic PM-KISAN help only. Reply YES to start, NO cancel. Never send Aadhaar/bank/OTP.",
    "hi-Latn":
      "KS demo: Sarkari seva nahi. Sirf synthetic PM-KISAN madad. Shuru ke liye YES, band ke liye NO. Aadhaar/bank/OTP na bheje.",
  },
  KS_SMS_MENU_01: {
    en: "KS demo menu: 1 payment, 2 eKYC, 3 bank DBT, 4 land, STATUS track, CALL voice, STOP stop. Not official.",
    "hi-Latn":
      "KS demo menu: 1 paisa, 2 eKYC, 3 bank DBT, 4 zameen, STATUS track, CALL voice, STOP band. Sarkari nahi.",
  },
  KS_SMS_HELP_01: {
    en: "KS demo help: Not official. Never send Aadhaar/bank/OTP. Reply MENU options, STATUS track, CALL voice, STOP stop.",
    "hi-Latn":
      "KS demo madad: Sarkari nahi. Aadhaar/bank/OTP na bheje. MENU options, STATUS track, CALL voice, STOP band.",
  },
  KS_SMS_STOP_01: {
    en: "You are unsubscribed from Kisan Sahayak demo SMS. No more reminders. Reply START to opt in again.",
    "hi-Latn":
      "Kisan Sahayak demo SMS band hai. Ab reminder nahi aayega. Dobara shuru karne ke liye START bheje.",
  },
  KS_SMS_START_01: {
    en: "KS demo: Reply YES to restart SMS help. Not official. Never send Aadhaar/bank/OTP.",
    "hi-Latn":
      "KS demo: SMS madad dobara shuru karne ke liye YES bheje. Sarkari nahi. Aadhaar/bank/OTP na bheje.",
  },
  KS_SMS_CANCEL_01: {
    en: "Cancelled. No change made. Reply MENU for demo options.",
    "hi-Latn": "Radd kiya. Koi badlav nahi. Demo options ke liye MENU bheje.",
  },
  KS_SMS_SENSITIVE_01: {
    en: "KS demo: Never send Aadhaar, bank, OTP or real PM-KISAN details. Use a synthetic demo case. Reply MENU or CALL. Not official.",
    "hi-Latn":
      "KS demo: Aadhaar, bank, OTP ya asli PM-KISAN detail na bheje. Synthetic case use kare. MENU ya CALL bheje.",
  },
  KS_SMS_LIVE_REFUSAL_01: {
    en: "KS demo cannot check or submit live government records. Choose a synthetic case in the app. Reply MENU or CALL. Not official.",
    "hi-Latn":
      "KS demo live sarkari record check ya submit nahi karta. App me synthetic case chune. MENU ya CALL bheje.",
  },
  KS_SMS_AMBIG_01: {
    en: "KS demo: I found more than one possible issue. Reply 1 payment, 2 eKYC, 3 bank DBT, 4 land, CALL voice.",
    "hi-Latn":
      "KS demo: Ek se zyada mudde mile. 1 paisa, 2 eKYC, 3 bank DBT, 4 zameen, CALL voice.",
  },
  KS_SMS_UNKNOWN_01: {
    en: "KS demo: Sorry, I did not understand. Reply 1 payment, 2 eKYC, 3 bank, 4 land, HELP, CALL or STOP.",
    "hi-Latn": "KS demo: Samajh nahi aaya. 1 paisa, 2 eKYC, 3 bank, 4 zameen, HELP, CALL ya STOP.",
  },
  KS_SMS_UNKNOWN_02: {
    en: "KS demo: SMS works best with numbers. Reply CALL for voice help or MENU for options. Not official.",
    "hi-Latn":
      "KS demo: SMS me number aasaan hai. Voice ke liye CALL ya options ke liye MENU bheje.",
  },
  KS_SMS_PAUSED_01: {
    en: "KS demo: Pausing SMS to avoid confusion. Reply MENU later or CALL for voice help.",
    "hi-Latn":
      "KS demo: Uljhan rokne ke liye SMS pause hai. Baad me MENU ya voice ke liye CALL bheje.",
  },
  KS_SMS_IVR_01: {
    en: "KS demo: Voice help can explain this better. Demo IVR is available in the app. Reply MENU or STOP.",
    "hi-Latn":
      "KS demo: Voice madad behtar samjha sakti hai. App me demo IVR dekhe. MENU ya STOP bheje.",
  },
  KS_SMS_PAYMENT_01: {
    en: "KS demo: A stopped payment may involve eKYC, bank DBT, land or system wait. Your synthetic case will be checked now.",
    "hi-Latn":
      "KS demo: Ruka paisa eKYC, bank DBT, zameen ya system wait se ho sakta hai. Synthetic case ab check hoga.",
  },
  KS_SMS_EKYC_01: {
    en: "KS demo eKYC options: portal OTP, CSC biometric, or app face-auth. Reply DONE only after the offline task, or CALL voice.",
    "hi-Latn":
      "KS demo eKYC: portal OTP, CSC biometric ya app face-auth. Offline task ke baad DONE, voice ke liye CALL.",
  },
  KS_SMS_BANK_01: {
    en: "KS demo: Bank DBT/NPCI mapper needs action. Reply DONE after the offline bank task, 1 checklist or CALL voice.",
    "hi-Latn":
      "KS demo: Bank DBT/NPCI mapper action chahiye. Bank task ke baad DONE, checklist ke liye 1 ya CALL.",
  },
  KS_SMS_LAND_01: {
    en: "KS demo: Land verification needs official local follow-up. Reply DONE after the offline task, 1 checklist or CALL.",
    "hi-Latn":
      "KS demo: Zameen verification ke liye official local follow-up chahiye. Task ke baad DONE, 1 checklist ya CALL.",
  },
  KS_SMS_CONFIRM_01: {
    en: "KS demo: Mark {task} done for case {case}? Reply YES confirm, NO cancel. This is self-reported, not official.",
    "hi-Latn":
      "KS demo: Case {case} ka {task} done mark kare? YES confirm, NO cancel. Yeh self-report hai, official nahi.",
  },
  KS_SMS_DONE_01: {
    en: "KS demo: {task} marked done by you in case {case}. This did not update PM-KISAN. Reply CHECK for the mocked demo recheck.",
    "hi-Latn":
      "KS demo: Case {case} me {task} aapne done mark kiya. PM-KISAN update nahi hua. Mock recheck ke liye CHECK bheje.",
  },
  KS_SMS_RECHECK_01: {
    en: "KS demo: Mocked recheck complete for {task}. Next: {next}. No live government, bank or identity system was checked.",
    "hi-Latn":
      "KS demo: {task} ka mocked recheck poora. Agla: {next}. Koi live sarkari, bank ya identity system check nahi hua.",
  },
  KS_SMS_RECHECK_NOT_READY_01: {
    en: "KS demo: No self-reported task is waiting for recheck. Reply DONE after the current offline action or STATUS to track.",
    "hi-Latn":
      "KS demo: Recheck ke liye self-reported task nahi hai. Offline action ke baad DONE ya track ke liye STATUS bheje.",
  },
  KS_SMS_STATUS_01: {
    en: "KS demo {case}: {count} blocker(s). Current: {current}. Next: {next}. Reply DONE after the offline task. Not official.",
    "hi-Latn":
      "KS demo {case}: {count} blocker. Abhi: {current}. Agla: {next}. Offline task ke baad DONE. Sarkari nahi.",
  },
  KS_SMS_READY_01: {
    en: "KS demo {case}: visible prerequisites are clear. Synthetic payment state is {current}. This is not a payment promise.",
    "hi-Latn":
      "KS demo {case}: dikh rahe prerequisite clear hain. Synthetic payment state {current}. Payment ka vaada nahi.",
  },
  KS_SMS_CREDITED_01: {
    en: "KS demo {case}: payment is CREDITED in the synthetic workflow. No real payment or government record was checked.",
    "hi-Latn":
      "KS demo {case}: synthetic workflow me payment CREDITED hai. Koi asli payment ya sarkari record check nahi hua.",
  },
  KS_SMS_DUPLICATE_01: {
    en: "KS demo: This message was already processed. No duplicate change was made. Reply STATUS to track.",
    "hi-Latn":
      "KS demo: Yeh message pehle process hua. Duplicate badlav nahi hua. Track ke liye STATUS bheje.",
  },
  KS_SMS_NO_TASK_01: {
    en: "KS demo: No open citizen task is ready to mark. Reply STATUS to see the synthetic case.",
    "hi-Latn":
      "KS demo: Mark karne ke liye open task nahi hai. Synthetic case ke liye STATUS bheje.",
  },
  KS_SMS_EXPIRED_01: {
    en: "KS demo: Session expired for safety. Reply MENU to restart or STOP to stop messages.",
    "hi-Latn":
      "KS demo: Safety ke liye session expire hua. Dobara MENU ya messages band ke liye STOP bheje.",
  },
} as const;

export type SmsTemplateId = keyof typeof SMS_TEMPLATE_CATALOG;

export type SmsCommand =
  | "STOP"
  | "START"
  | "HELP"
  | "CALL"
  | "MENU"
  | "YES"
  | "NO"
  | "DONE"
  | "CHECK"
  | "STATUS"
  | "OPTION_1"
  | "OPTION_2"
  | "OPTION_3"
  | "OPTION_4"
  | "INTENT_PAYMENT_STOPPED"
  | "INTENT_EKYC"
  | "INTENT_BANK_MAPPING"
  | "INTENT_LAND_SEEDING"
  | "INTENT_GRIEVANCE"
  | "SENSITIVE_INPUT"
  | "LIVE_INTEGRATION_REQUEST"
  | "AMBIGUOUS"
  | "UNKNOWN";

export interface ParsedSmsCommand {
  command: SmsCommand;
  normalizedBody: string;
  languageCode: LanguageCode;
  confidence: number;
  matchedIntents: SmsCommand[];
  safetyResult: "PASS" | "BLOCKED";
}

const commandAliases: Record<string, SmsCommand> = {
  STOP: "STOP",
  BAND: "STOP",
  UNSUBSCRIBE: "STOP",
  START: "START",
  SHURU: "START",
  HELP: "HELP",
  MADAD: "HELP",
  SAHAYATA: "HELP",
  CALL: "CALL",
  PHONE: "CALL",
  IVR: "CALL",
  MENU: "MENU",
  HOME: "MENU",
  YES: "YES",
  Y: "YES",
  HA: "YES",
  HAAN: "YES",
  HAN: "YES",
  OK: "YES",
  NO: "NO",
  N: "NO",
  NAHI: "NO",
  DONE: "DONE",
  HO_GAYA: "DONE",
  COMPLETE: "DONE",
  CHECK: "CHECK",
  RECHECK: "CHECK",
  DOBARA: "CHECK",
  STATUS: "STATUS",
  TRACK: "STATUS",
  ONE: "OPTION_1",
  TWO: "OPTION_2",
  THREE: "OPTION_3",
  FOUR: "OPTION_4",
  "1": "OPTION_1",
  "2": "OPTION_2",
  "3": "OPTION_3",
  "4": "OPTION_4",
};

const intentMatchers: ReadonlyArray<{ command: SmsCommand; pattern: RegExp }> = [
  {
    command: "INTENT_EKYC",
    pattern: /\b(?:e[\s-]?kyc|kyc)\b/i,
  },
  {
    command: "INTENT_BANK_MAPPING",
    pattern: /\b(?:bank|npci|dbt|aadhaar[\s-]?bank|account)\b/i,
  },
  {
    command: "INTENT_LAND_SEEDING",
    pattern: /\b(?:land|zameen|jameen|seeding|seed)\b/i,
  },
  {
    command: "INTENT_PAYMENT_STOPPED",
    pattern:
      /\b(?:money|paisa|payment|installment|instalment|kist|nahi\s+(?:aaya|aya|mila)|didn'?t\s+(?:come|arrive))\b/i,
  },
  {
    command: "INTENT_GRIEVANCE",
    pattern: /\b(?:complaint|grievance|shikayat)\b/i,
  },
];

export function detectSmsLanguage(body: string): LanguageCode {
  return /\b(?:paisa|nahi|aaya|aya|mila|haan|madad|zameen|jameen|kist|bheje|shuru)\b/i.test(body)
    ? "hi-Latn"
    : "en";
}

export function normalizeSmsBody(body: string): string {
  return body.trim().replace(/\s+/g, " ").toUpperCase();
}

export function parseSmsCommand(body: string): ParsedSmsCommand {
  const normalizedBody = normalizeSmsBody(body);
  const languageCode = detectSmsLanguage(body);
  const direct = commandAliases[normalizedBody];
  if (direct && ["STOP", "START", "HELP", "CALL", "MENU"].includes(direct)) {
    return {
      command: direct,
      normalizedBody,
      languageCode,
      confidence: 1,
      matchedIntents: [direct],
      safetyResult: "PASS",
    };
  }

  const safety = scanUserInput(body);
  if (safety.safetyResult === "BLOCKED") {
    const live = safety.blockedCategories.includes("LIVE_INTEGRATION_REQUEST");
    return {
      command: live ? "LIVE_INTEGRATION_REQUEST" : "SENSITIVE_INPUT",
      normalizedBody: "[BLOCKED]",
      languageCode,
      confidence: 1,
      matchedIntents: [],
      safetyResult: "BLOCKED",
    };
  }

  if (direct) {
    return {
      command: direct,
      normalizedBody,
      languageCode,
      confidence: 1,
      matchedIntents: [direct],
      safetyResult: "PASS",
    };
  }

  const matchedIntents = intentMatchers
    .filter(({ pattern }) => pattern.test(body))
    .map(({ command }) => command);

  if (matchedIntents.length > 1) {
    return {
      command: "AMBIGUOUS",
      normalizedBody,
      languageCode,
      confidence: 0.7,
      matchedIntents,
      safetyResult: "PASS",
    };
  }
  if (matchedIntents[0]) {
    return {
      command: matchedIntents[0],
      normalizedBody,
      languageCode,
      confidence: 0.88,
      matchedIntents,
      safetyResult: "PASS",
    };
  }
  return {
    command: "UNKNOWN",
    normalizedBody,
    languageCode,
    confidence: 0,
    matchedIntents: [],
    safetyResult: "PASS",
  };
}

export function renderSmsTemplate(
  templateId: SmsTemplateId,
  languageCode: LanguageCode,
  variables: Record<string, string> = {},
): string {
  let rendered: string = SMS_TEMPLATE_CATALOG[templateId][languageCode];
  for (const [key, value] of Object.entries(variables)) {
    if (!/^[\p{L}\p{N} /&()._-]{1,60}$/u.test(value)) {
      throw new Error(`Unsafe SMS template variable: ${key}`);
    }
    rendered = rendered.replaceAll(`{${key}}`, value);
  }
  if (/\{[a-z]+\}/i.test(rendered)) {
    throw new Error(`Missing SMS template variable for ${templateId}.`);
  }
  const copySafety = validateGeneratedCopy(rendered);
  if (copySafety.safetyResult === "BLOCKED") {
    throw new Error(`SMS template ${templateId} crossed the authority boundary.`);
  }
  return rendered;
}

export function estimateSmsSegments(body: string): number {
  const isUnicode = [...body].some((character) => (character.codePointAt(0) ?? 0) > 127);
  const single = isUnicode ? 70 : 160;
  const multipart = isUnicode ? 67 : 153;
  return body.length <= single ? 1 : Math.ceil(body.length / multipart);
}

export const DELIVERY_STATE_RANK: Record<SmsDeliveryState, number> = {
  QUEUED: 0,
  SUBMITTED: 1,
  SENT_TO_CARRIER: 2,
  DELIVERED: 4,
  FAILED: 3,
  UNDELIVERED: 3,
  BLOCKED_DLT: 3,
  BLOCKED_DND: 3,
  EXPIRED: 3,
};

export function applyMonotonicDeliveryState(
  current: SmsDeliveryState,
  next: SmsDeliveryState,
): SmsDeliveryState {
  if (current === "DELIVERED") {
    return current;
  }
  return DELIVERY_STATE_RANK[next] >= DELIVERY_STATE_RANK[current] ? next : current;
}

export interface SmsResolution {
  nextState: KsSmsState;
  templateId: SmsTemplateId;
  variables: Record<string, string>;
  eventType: RegisteredEvent;
  pendingTaskId?: string;
  caseAction?: "MARK_PENDING_TASK_DONE" | "APPLY_PENDING_TASK_RECHECK" | "GENERATE_PACKET";
  unknownCommandCount: number;
}

function firstOpenTask(caseState: KisanSahayakCase) {
  return caseState.tasks.find((task) => task.status === "OPEN");
}

function nextTaskAfter(caseState: KisanSahayakCase, pendingTaskId?: string) {
  const pendingIndex = caseState.tasks.findIndex((task) => task.taskId === pendingTaskId);
  return caseState.tasks.slice(pendingIndex + 1).find((task) => task.status === "OPEN");
}

export function resolveSmsCommand(
  session: SmsSession,
  parsed: ParsedSmsCommand,
  caseState: KisanSahayakCase,
): SmsResolution {
  const currentTask = firstOpenTask(caseState);

  if (parsed.command === "STOP") {
    return {
      nextState: "KS_SMS_STOPPED",
      templateId: "KS_SMS_STOP_01",
      variables: {},
      eventType: "SMS_STOP_RECEIVED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "START") {
    return {
      nextState: "KS_SMS_AWAITING_CONSENT",
      templateId: "KS_SMS_START_01",
      variables: {},
      eventType: "SMS_START_RECEIVED",
      unknownCommandCount: 0,
    };
  }
  if (session.currentSmsState === "KS_SMS_STOPPED") {
    return {
      nextState: "KS_SMS_STOPPED",
      templateId: "KS_SMS_STOP_01",
      variables: {},
      eventType: "SMS_STOP_RECEIVED",
      unknownCommandCount: 0,
    };
  }
  if (session.currentSmsState === "KS_SMS_EXPIRED" && parsed.command !== "MENU") {
    return {
      nextState: "KS_SMS_EXPIRED",
      templateId: "KS_SMS_EXPIRED_01",
      variables: {},
      eventType: "SMS_SESSION_EXPIRED",
      unknownCommandCount: session.unknownCommandCount,
    };
  }
  if (parsed.command === "SENSITIVE_INPUT") {
    return {
      nextState: session.currentSmsState,
      templateId: "KS_SMS_SENSITIVE_01",
      variables: {},
      eventType: "SMS_SENSITIVE_INPUT_BLOCKED",
      unknownCommandCount: session.unknownCommandCount,
    };
  }
  if (parsed.command === "LIVE_INTEGRATION_REQUEST") {
    return {
      nextState: session.currentSmsState,
      templateId: "KS_SMS_LIVE_REFUSAL_01",
      variables: {},
      eventType: "SMS_SENSITIVE_INPUT_BLOCKED",
      unknownCommandCount: session.unknownCommandCount,
    };
  }
  if (parsed.command === "HELP") {
    return {
      nextState: "KS_SMS_HELP_REQUESTED",
      templateId: "KS_SMS_HELP_01",
      variables: {},
      eventType: "SMS_HELP_RECEIVED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "CALL") {
    return {
      nextState: "KS_SMS_HANDOFF_IVR",
      templateId: "KS_SMS_IVR_01",
      variables: {},
      eventType: "SMS_IVR_HANDOFF_REQUESTED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "MENU") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_MENU_01",
      variables: {},
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }

  if (
    session.currentSmsState === "KS_SMS_AWAITING_CONSENT" ||
    session.currentSmsState === "KS_SMS_DISCLOSURE_SENT" ||
    session.currentSmsState === "KS_SMS_NEW"
  ) {
    if (parsed.command === "YES") {
      return {
        nextState: "KS_SMS_AWAITING_INTENT",
        templateId: "KS_SMS_MENU_01",
        variables: {},
        eventType: "SMS_CONSENT_RECEIVED",
        unknownCommandCount: 0,
      };
    }
    if (parsed.command === "NO") {
      return {
        nextState: "KS_SMS_STOPPED",
        templateId: "KS_SMS_CANCEL_01",
        variables: {},
        eventType: "SMS_STOP_RECEIVED",
        unknownCommandCount: 0,
      };
    }
    return {
      nextState: "KS_SMS_AWAITING_CONSENT",
      templateId: "KS_SMS_DISCLOSURE_01",
      variables: {},
      eventType: "SMS_DISCLOSURE_SENT",
      unknownCommandCount: session.unknownCommandCount,
    };
  }

  if (session.currentSmsState === "KS_SMS_AWAITING_CONFIRMATION") {
    if (parsed.command === "YES" && session.pendingTaskId) {
      const pendingTask = caseState.tasks.find((task) => task.taskId === session.pendingTaskId);
      return {
        nextState: "KS_SMS_TASK_MARKED",
        templateId: "KS_SMS_DONE_01",
        variables: {
          task: pendingTask?.title.slice(0, 38) ?? "task",
          case: caseState.caseAlias,
        },
        eventType: "SMS_CONFIRMATION_RECEIVED",
        pendingTaskId: session.pendingTaskId,
        caseAction: "MARK_PENDING_TASK_DONE",
        unknownCommandCount: 0,
      };
    }
    if (parsed.command === "NO") {
      return {
        nextState: "KS_SMS_AWAITING_INTENT",
        templateId: "KS_SMS_CANCEL_01",
        variables: {},
        eventType: "SMS_COMMAND_PARSED",
        unknownCommandCount: 0,
      };
    }
  }

  if (parsed.command === "CHECK") {
    if (session.currentSmsState !== "KS_SMS_TASK_MARKED" || !session.pendingTaskId) {
      return {
        nextState: "KS_SMS_AWAITING_INTENT",
        templateId: "KS_SMS_RECHECK_NOT_READY_01",
        variables: {},
        eventType: "SMS_COMMAND_PARSED",
        unknownCommandCount: 0,
      };
    }
    const pendingTask = caseState.tasks.find((task) => task.taskId === session.pendingTaskId);
    const nextTask = nextTaskAfter(caseState, session.pendingTaskId);
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_RECHECK_01",
      variables: {
        task: pendingTask?.title.slice(0, 38) ?? "task",
        next: nextTask?.title.slice(0, 38) ?? "check the recovery plan",
      },
      eventType: "SMS_COMMAND_PARSED",
      pendingTaskId: session.pendingTaskId,
      caseAction: "APPLY_PENDING_TASK_RECHECK",
      unknownCommandCount: 0,
    };
  }

  if (parsed.command === "DONE") {
    if (!currentTask) {
      return {
        nextState: "KS_SMS_AWAITING_INTENT",
        templateId: "KS_SMS_NO_TASK_01",
        variables: {},
        eventType: "SMS_COMMAND_PARSED",
        unknownCommandCount: 0,
      };
    }
    return {
      nextState: "KS_SMS_AWAITING_CONFIRMATION",
      templateId: "KS_SMS_CONFIRM_01",
      variables: {
        task: currentTask.title.slice(0, 42),
        case: caseState.caseAlias,
      },
      eventType: "SMS_TASK_DONE_RECEIVED",
      pendingTaskId: currentTask.taskId,
      unknownCommandCount: 0,
    };
  }

  if (parsed.command === "OPTION_1") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: currentTask
        ? currentTask.failureId === "PMK-F001"
          ? "KS_SMS_EKYC_01"
          : currentTask.failureId === "PMK-F002"
            ? "KS_SMS_LAND_01"
            : "KS_SMS_BANK_01"
        : "KS_SMS_PAYMENT_01",
      variables: {},
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "OPTION_2" || parsed.command === "INTENT_EKYC") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_EKYC_01",
      variables: {},
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "OPTION_3" || parsed.command === "INTENT_BANK_MAPPING") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_BANK_01",
      variables: {},
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }
  if (parsed.command === "OPTION_4" || parsed.command === "INTENT_LAND_SEEDING") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_LAND_01",
      variables: {},
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }

  if (
    parsed.command === "STATUS" ||
    parsed.command === "INTENT_PAYMENT_STOPPED" ||
    parsed.command === "INTENT_GRIEVANCE"
  ) {
    const noBlockers = caseState.activeFailureIds.length === 0;
    const credited = caseState.currentPmkState === "PMK_LIFECYCLE_PAYMENT_CREDITED" && noBlockers;
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: credited
        ? "KS_SMS_CREDITED_01"
        : noBlockers
          ? "KS_SMS_READY_01"
          : "KS_SMS_STATUS_01",
      variables: credited
        ? { case: caseState.caseAlias }
        : noBlockers
          ? {
              case: caseState.caseAlias,
              current: caseState.currentPmkState
                .replace("PMK_LIFECYCLE_", "")
                .replaceAll("_", " ")
                .slice(0, 42),
            }
          : {
              case: caseState.caseAlias,
              count: String(caseState.activeFailureIds.length),
              current: caseState.diagnosis[0]?.blockerLabel.slice(0, 38) ?? "needs review",
              next: currentTask?.title.slice(0, 38) ?? "synthetic recheck",
            },
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }

  if (parsed.command === "AMBIGUOUS") {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_AMBIG_01",
      variables: {},
      eventType: "SMS_COMMAND_AMBIGUOUS",
      unknownCommandCount: session.unknownCommandCount,
    };
  }

  const nextUnknownCount = session.unknownCommandCount + 1;
  return {
    nextState: nextUnknownCount >= 3 ? "KS_SMS_EXPIRED" : "KS_SMS_AWAITING_INTENT",
    templateId:
      nextUnknownCount >= 3
        ? "KS_SMS_PAUSED_01"
        : nextUnknownCount === 2
          ? "KS_SMS_UNKNOWN_02"
          : "KS_SMS_UNKNOWN_01",
    variables: {},
    eventType: "SMS_UNKNOWN_COMMAND",
    unknownCommandCount: nextUnknownCount,
  };
}

function randomId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export class MockSmsProvider implements SmsProvider {
  readonly providerId: "simulator" | "development" = "simulator";
  readonly providerLabel = "MOCKED" as const;
  private readonly delivery = new Map<string, SmsDeliveryState>();

  async sendMessage(
    message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
  ): Promise<SmsMessage> {
    const providerMessageId = randomId("SIM-OUT");
    this.delivery.set(providerMessageId, "DELIVERED");
    return {
      ...message,
      smsMessageId: randomId("SYNTH-SMS-MSG"),
      providerMessageId,
      provider: this.providerId,
      deliveryState: "DELIVERED",
      createdAt: new Date().toISOString(),
    };
  }

  async receiveMessage(payload: unknown): Promise<InboundSmsMessage> {
    return this.normalizeMessage(payload);
  }

  normalizeMessage(payload: unknown): InboundSmsMessage {
    if (!payload || typeof payload !== "object") {
      throw new Error("Invalid simulator SMS payload.");
    }
    const candidate = payload as Record<string, unknown>;
    if (
      typeof candidate.body !== "string" ||
      typeof candidate.providerMessageId !== "string" ||
      typeof candidate.phoneHash !== "string"
    ) {
      throw new Error("Simulator SMS payload is missing normalized fields.");
    }
    return {
      id: randomId("SYNTH-INBOUND"),
      senderHash: candidate.phoneHash,
      recipientAlias: "KS-DEMO",
      body: candidate.body,
      receivedAt:
        typeof candidate.receivedAt === "string" ? candidate.receivedAt : new Date().toISOString(),
      provider: this.providerId,
      providerMessageId: candidate.providerMessageId,
      metadata: { dataLabel: "SYNTHETIC_SMS_SIMULATOR" },
    };
  }

  async getDeliveryStatus(providerMessageId: string): Promise<SmsDeliveryState> {
    return this.delivery.get(providerMessageId) ?? "QUEUED";
  }

  async validateWebhookSignature(): Promise<boolean> {
    return true;
  }
}

export class DevelopmentSimulatorProvider extends MockSmsProvider {
  override readonly providerId = "development" as const;
}

export class ProductionSmsProviderPlaceholder implements SmsProvider {
  readonly providerId = "production-placeholder" as const;
  readonly providerLabel = "FUTURE_AUTHORIZED_PLACEHOLDER" as const;

  async sendMessage(): Promise<SmsMessage> {
    throw new Error(
      `Production SMS is disabled. Provider onboarding, DLT review and an allowlist are required. ${DISCLAIMER}`,
    );
  }

  async receiveMessage(payload: unknown): Promise<InboundSmsMessage> {
    return this.normalizeMessage(payload);
  }

  normalizeMessage(_payload: unknown): InboundSmsMessage {
    throw new Error("Production SMS normalization requires an authorized provider adapter.");
  }

  async getDeliveryStatus(): Promise<SmsDeliveryState> {
    throw new Error("Production SMS delivery lookup is disabled in prototype mode.");
  }

  async validateWebhookSignature(
    rawBody: string,
    signature: string | undefined,
    secret: string | undefined,
  ): Promise<boolean> {
    if (!signature || !secret) {
      return false;
    }
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const supplied = hexToBytes(signature);
    return crypto.subtle.verify("HMAC", key, supplied, new TextEncoder().encode(rawBody));
  }
}

function hexToBytes(value: string): ArrayBuffer {
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    return new ArrayBuffer(0);
  }
  const bytes = new Uint8Array(32);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes.buffer;
}
