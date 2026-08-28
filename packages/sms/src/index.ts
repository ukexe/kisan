import type {
  InboundSmsMessage,
  SmsProvider,
  SmsTransportAddress,
  SmsWebhookVerificationInput,
} from "@ks/adapter-ports";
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
    en: "Kisan Sahayak is an independent demo using synthetic PM-KISAN data. Reply YES to start or NO to stop. Never send Aadhaar, OTP, PIN or bank password.",
    hi: "किसान सहायक स्वतंत्र सिंथेटिक डेमो है। शुरू करने के लिए YES, रोकने के लिए NO। आधार, OTP, PIN या बैंक पासवर्ड न भेजें।",
    "hi-Latn":
      "Kisan Sahayak independent demo hai; synthetic PM-KISAN data use hota hai. Shuru ke liye YES, rokne ke liye NO. Aadhaar, OTP, PIN ya bank password na bheje.",
  },
  KS_SMS_MENU_01: {
    en: "Kisan Sahayak independent demo: tell me what happened in your own words, e.g. PM Kisan payment nahi aaya. Never send Aadhaar, OTP, PIN or bank password. STOP to stop.",
    hi: "किसान सहायक डेमो: समस्या अपने शब्दों में लिखें, जैसे भुगतान नहीं मिला। आधार, OTP, PIN या बैंक पासवर्ड न भेजें। रोकने के लिए STOP।",
    "hi-Latn":
      "Apni problem apne shabdon me bheje, jaise: PM Kisan ka paisa nahi aaya. Aadhaar, OTP, PIN ya bank password na bheje. Rokne ke liye STOP.",
  },
  KS_SMS_HELP_01: {
    en: "KS demo: ask about payment, registration, mobile/name correction, eKYC, grievance or village list. Never send Aadhaar, OTP, PIN or password. STOP to stop.",
    hi: "KS डेमो: भुगतान, पंजीकरण, मोबाइल/नाम, eKYC, शिकायत या गांव सूची पूछें। आधार, OTP, PIN/पासवर्ड न भेजें। STOP से रोकें।",
    "hi-Latn":
      "KS demo: payment, registration, mobile/naam correction, eKYC, grievance ya gaon list pooche. Aadhaar, OTP, PIN/password na bheje. STOP se band.",
  },
  KS_SMS_SERVICE_ROUTE_01: {
    en: "Understood: {service}. Open that service in the Kisan Sahayak web demo at {path}. No government record was checked or changed.",
    hi: "समझा: {service}। किसान सहायक वेब डेमो में {path} सेवा खोलें। कोई सरकारी रिकॉर्ड जांचा या बदला नहीं गया।",
    "hi-Latn":
      "Samajh gaya: {service}. Kisan Sahayak web demo me {path} khole. Koi sarkari record check ya change nahi hua.",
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
    en: "I found more than one possible issue. Please say one thing at a time, such as payment not received, eKYC help, bank DBT help, or land help.",
    hi: "एक से अधिक समस्याएं समझ में आईं। कृपया एक बार में एक बात लिखें, जैसे भुगतान नहीं मिला, eKYC, बैंक DBT या जमीन की मदद।",
    "hi-Latn":
      "Ek se zyada problem samajh aayi. Ek baar me ek baat bheje, jaise payment nahi mila, eKYC, bank DBT ya zameen ki madad.",
  },
  KS_SMS_UNKNOWN_01: {
    en: "I did not understand yet. Please describe the problem another way, such as: payment nahi mila. Send HELP for examples or STOP to stop.",
    hi: "अभी बात समझ नहीं आई। कृपया दूसरे शब्दों में लिखें, जैसे: भुगतान नहीं मिला। उदाहरणों के लिए HELP या रोकने के लिए STOP भेजें।",
    "hi-Latn":
      "Abhi baat samajh nahi aayi. Dusre shabdon me bheje, jaise: payment nahi mila. Examples ke liye HELP ya rokne ke liye STOP.",
  },
  KS_SMS_UNKNOWN_02: {
    en: "Please keep it short and describe one issue. Example: PM Kisan payment nahi aaya. Send HELP for examples or STOP to stop.",
    "hi-Latn":
      "Message chhota rakhe aur ek problem bataye. Jaise: PM Kisan ka paisa nahi aaya. HELP examples ke liye, STOP rokne ke liye.",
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
    en: "Understood as: payment not received. I checked the synthetic case and prepared the recovery steps. No live government or bank record was checked.",
    "hi-Latn":
      "Samajh gaya: payment nahi mila. Synthetic case check karke recovery steps taiyar hain. Koi live sarkari ya bank record check nahi hua.",
  },
  KS_SMS_PLAN_01: {
    en: "Understood: PM-KISAN payment not received. Synthetic check found {count} actions: {first}; {second}. Never send Aadhaar, OTP, PIN or bank password.",
    hi: "समझा: PM-KISAN भुगतान नहीं मिला। सिंथेटिक जांच में {count} काम: {first}; {second}। आधार, OTP, PIN या बैंक पासवर्ड न भेजें।",
    "hi-Latn":
      "Samajh gaya: PM-KISAN payment nahi mila. Synthetic check me {count} kaam mile: {first}; {second}. Aadhaar, OTP, PIN ya bank password na bheje.",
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
    en: "{task} marked complete from your confirmation only. This did not update PM-KISAN, a bank or government system. Reply CHECK to run the synthetic recheck.",
    hi: "{task} केवल आपकी पुष्टि के आधार पर पूरा दर्ज हुआ। PM-KISAN, बैंक या सरकारी सिस्टम अपडेट नहीं हुआ। सिंथेटिक जांच के लिए CHECK भेजें।",
    "hi-Latn":
      "{task} sirf aapki confirmation par complete mark hua. PM-KISAN, bank ya sarkari system update nahi hua. Synthetic recheck ke liye CHECK bheje.",
  },
  KS_SMS_RECHECK_01: {
    en: "Synthetic recheck complete for {task}. Next: {next}. No live government, bank or identity system was checked.",
    hi: "{task} की सिंथेटिक दोबारा जांच पूरी हुई। अगला काम: {next}। कोई लाइव सरकारी, बैंक या पहचान सिस्टम नहीं जांचा गया।",
    "hi-Latn":
      "{task} ka synthetic recheck poora. Agla: {next}. Koi live sarkari, bank ya identity system check nahi hua.",
  },
  KS_SMS_RECHECK_NOT_READY_01: {
    en: "KS demo: No self-reported task is waiting for recheck. Reply DONE after the current offline action or STATUS to track.",
    "hi-Latn":
      "KS demo: Recheck ke liye self-reported task nahi hai. Offline action ke baad DONE ya track ke liye STATUS bheje.",
  },
  KS_SMS_STATUS_01: {
    en: "Synthetic check: {count} action(s) remain. Current: {current}. Next: {next}. Tell me naturally when you finish it, or send CHECK after self-report.",
    hi: "सिंथेटिक जांच: {count} काम बाकी हैं। अभी: {current}। अगला: {next}। काम पूरा होने पर अपने शब्दों में बताएं, फिर CHECK भेजें।",
    "hi-Latn":
      "Synthetic check: {count} kaam baaki. Abhi: {current}. Agla: {next}. Kaam hone par apne shabdon me bataye, phir CHECK bheje.",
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
  | "DONE_EKYC"
  | "DONE_BANK"
  | "DONE_LAND"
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
  | "INTENT_REGISTRATION"
  | "INTENT_MOBILE_UPDATE"
  | "INTENT_NAME_CORRECTION"
  | "INTENT_BENEFICIARY_LIST"
  | "INTENT_REFUND"
  | "INTENT_SURRENDER"
  | "INTENT_STATE_TRANSFER"
  | "INTENT_POINT_OF_CONTACT"
  | "INTENT_PMKMY"
  | "INTENT_RESOURCES"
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
  बंद: "STOP",
  UNSUBSCRIBE: "STOP",
  START: "START",
  SHURU: "START",
  शुरू: "START",
  HELP: "HELP",
  MADAD: "HELP",
  मदद: "HELP",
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
  हाँ: "YES",
  OK: "YES",
  NO: "NO",
  N: "NO",
  NAHI: "NO",
  नहीं: "NO",
  DONE: "DONE",
  HO_GAYA: "DONE",
  COMPLETE: "DONE",
  पूरा: "DONE",
  "KAR DIYA": "DONE",
  "KAR LIYA": "DONE",
  "HO GAYA": "DONE",
  "कर दिया": "DONE",
  "हो गया": "DONE",
  CHECK: "CHECK",
  RECHECK: "CHECK",
  DOBARA: "CHECK",
  "CHECK KARO": "CHECK",
  "AB DEKH": "CHECK",
  "PHIR CHECK KARO": "CHECK",
  "DOBARA CHECK KARO": "CHECK",
  "जांच करो": "CHECK",
  "फिर जांच करो": "CHECK",
  STATUS: "STATUS",
  TRACK: "STATUS",
  स्थिति: "STATUS",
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
    command: "INTENT_MOBILE_UPDATE",
    pattern:
      /\b(?:mobile|phone)\b.*\b(?:change|update|badal|naya)\b|\b(?:change|update|badal)\b.*\b(?:mobile|phone)\b|मोबाइल.*(?:बदल|अपडेट)/iu,
  },
  {
    command: "INTENT_NAME_CORRECTION",
    pattern:
      /\b(?:name|naam)\b.*\b(?:wrong|galat|correct|sahi|change)\b|\b(?:wrong|galat|correct|sahi)\b.*\b(?:name|naam)\b|नाम.*(?:गलत|सही|सुधार)/iu,
  },
  {
    command: "INTENT_REGISTRATION",
    pattern:
      /\b(?:new|naya|farmer|kisan)\b.*\b(?:register|registration|apply)\b|\b(?:register|registration)\b|पंजीकरण|नया\s+किसान/iu,
  },
  {
    command: "INTENT_BENEFICIARY_LIST",
    pattern:
      /\b(?:beneficiary|beneficiaries|gaon|village)\b.*\b(?:list|suchi|dekhn|count)\b|\bbeneficiary\s+list\b|लाभार्थी\s+सूची|गांव.*सूची/iu,
  },
  {
    command: "INTENT_REFUND",
    pattern: /\b(?:refund|repay|return\s+money|paisa\s+wapas)\b|रिफंड|पैसा\s+वापस/iu,
  },
  {
    command: "INTENT_SURRENDER",
    pattern: /\b(?:surrender|stop\s+benefit|benefit\s+nahi\s+chahiye)\b|लाभ\s+छोड़/iu,
  },
  {
    command: "INTENT_STATE_TRANSFER",
    pattern:
      /\b(?:state\s+transfer|wrong\s+(?:state|district)|address\s+correction)\b|राज्य\s+बदल/iu,
  },
  {
    command: "INTENT_POINT_OF_CONTACT",
    pattern: /\b(?:point\s+of\s+contact|poc|officer|contact\s+help)\b|अधिकारी|संपर्क/iu,
  },
  {
    command: "INTENT_PMKMY",
    pattern: /\b(?:pm[\s-]?kmy|maan\s+dhan|pension)\b|पेंशन|मानधन/iu,
  },
  {
    command: "INTENT_RESOURCES",
    pattern: /\b(?:guideline|download|kcc\s+form|circular|resource)\b|दिशानिर्देश|डाउनलोड/iu,
  },
  {
    command: "INTENT_EKYC",
    pattern: /\b(?:e[\s-]?kyc|kyc)\b|ई[\s-]?केवाईसी/iu,
  },
  {
    command: "INTENT_BANK_MAPPING",
    pattern: /\b(?:bank|npci|dbt|aadhaar[\s-]?bank|account)\b|बैंक|डीबीटी/iu,
  },
  {
    command: "INTENT_LAND_SEEDING",
    pattern: /\b(?:land|zameen|jameen|seeding|seed)\b|ज़मीन|जमीन|भूमि/iu,
  },
  {
    command: "INTENT_PAYMENT_STOPPED",
    pattern:
      /\b(?:money|paisa|payment|installment|instalment|kist|nahi\s+(?:aaya|aya|mila)|didn'?t\s+(?:come|arrive))\b|पैसा|भुगतान|किस्त|नहीं\s+(?:मिला|आया)/iu,
  },
  {
    command: "INTENT_GRIEVANCE",
    pattern: /\b(?:complaint|grievance|shikayat)\b|शिकायत/iu,
  },
];

export function detectSmsLanguage(body: string): LanguageCode {
  if (/[\u0900-\u097f]/u.test(body)) {
    return "hi";
  }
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

  const completion = completionCommand(body);
  if (completion) {
    return {
      command: completion,
      normalizedBody,
      languageCode,
      confidence: 0.96,
      matchedIntents: [completion],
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

function completionCommand(body: string): SmsCommand | undefined {
  const completed =
    /\b(?:done|completed?|finished|kar\s+(?:diya|liya)|ho\s+gaya)\b/iu.test(body) ||
    /(?:कर\s*दिया|हो\s*गया|पूरा\s*किया)/u.test(body);
  if (!completed) {
    return undefined;
  }
  if (/\b(?:bank|dbt|npci|account)\b|बैंक|डीबीटी/iu.test(body)) {
    return "DONE_BANK";
  }
  if (/\b(?:e[\s-]?kyc|kyc)\b|ई[\s-]?केवाईसी/iu.test(body)) {
    return "DONE_EKYC";
  }
  if (/\b(?:land|zameen|jameen)\b|ज़मीन|जमीन|भूमि/iu.test(body)) {
    return "DONE_LAND";
  }
  return "DONE";
}

export function renderSmsTemplate(
  templateId: SmsTemplateId,
  languageCode: LanguageCode,
  variables: Record<string, string> = {},
): string {
  const localized = SMS_TEMPLATE_CATALOG[templateId] as Partial<Record<LanguageCode, string>>;
  let rendered = localized[languageCode] ?? localized["hi-Latn"] ?? localized.en;
  if (!rendered) {
    throw new Error(`SMS template ${templateId} has no usable language copy.`);
  }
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

function taskForCompletion(caseState: KisanSahayakCase, command: SmsCommand) {
  const failureByCommand: Partial<Record<SmsCommand, string[]>> = {
    DONE_EKYC: ["PMK-F001"],
    DONE_BANK: ["PMK-F003", "PMK-F004", "PMK-F005", "PMK-F006", "PMK-F010", "PMK-F012"],
    DONE_LAND: ["PMK-F002"],
  };
  const failures = failureByCommand[command] ?? [];
  return caseState.tasks.find(
    (task) => task.status === "OPEN" && failures.includes(task.failureId),
  );
}

function smsActionLabel(failureId: string): string {
  const labels: Record<string, string> = {
    "PMK-F001": "eKYC action",
    "PMK-F002": "land verification",
    "PMK-F003": "bank DBT mapping",
    "PMK-F004": "bank detail correction",
    "PMK-F005": "bank account review",
    "PMK-F006": "DBT identity review",
    "PMK-F007": "physical verification",
    "PMK-F009": "payment response wait",
    "PMK-F010": "payment return correction",
    "PMK-F011": "bank validation wait",
    "PMK-F012": "bank credit trace",
    "PMK-F013": "State verification",
    "PMK-F014": "system payment correction",
    "PMK-F015": "factual query",
  };
  return labels[failureId] ?? "recovery action";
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

  if (
    parsed.command === "CHECK" ||
    (parsed.command === "YES" && session.currentSmsState === "KS_SMS_TASK_MARKED")
  ) {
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

  if (
    parsed.command === "DONE_EKYC" ||
    parsed.command === "DONE_BANK" ||
    parsed.command === "DONE_LAND"
  ) {
    const matchedTask = taskForCompletion(caseState, parsed.command);
    if (!matchedTask) {
      return {
        nextState: "KS_SMS_AWAITING_INTENT",
        templateId: "KS_SMS_NO_TASK_01",
        variables: {},
        eventType: "SMS_COMMAND_PARSED",
        unknownCommandCount: 0,
      };
    }
    return {
      nextState: "KS_SMS_TASK_MARKED",
      templateId: "KS_SMS_DONE_01",
      variables: {
        task: matchedTask.title.slice(0, 38),
        case: caseState.caseAlias,
      },
      eventType: "SMS_TASK_MARKED",
      pendingTaskId: matchedTask.taskId,
      caseAction: "MARK_PENDING_TASK_DONE",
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

  const serviceRoute = smsServiceRoute(parsed.command);
  if (serviceRoute) {
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: "KS_SMS_SERVICE_ROUTE_01",
      variables: serviceRoute,
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }

  if (parsed.command === "INTENT_PAYMENT_STOPPED") {
    const noBlockers = caseState.activeFailureIds.length === 0;
    const actions = caseState.diagnosis.map((output) => smsActionLabel(output.failureId));
    return {
      nextState: "KS_SMS_AWAITING_INTENT",
      templateId: noBlockers ? "KS_SMS_READY_01" : "KS_SMS_PLAN_01",
      variables: noBlockers
        ? {
            case: caseState.caseAlias,
            current: caseState.currentPmkState
              .replace("PMK_LIFECYCLE_", "")
              .replaceAll("_", " ")
              .slice(0, 42),
          }
        : {
            count: String(caseState.activeFailureIds.length),
            first: actions[0] ?? "review the recovery plan",
            second: actions[1] ?? "recheck after completing the first action",
          },
      eventType: "SMS_COMMAND_PARSED",
      unknownCommandCount: 0,
    };
  }

  if (parsed.command === "STATUS" || parsed.command === "INTENT_GRIEVANCE") {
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

function smsServiceRoute(command: SmsCommand): { service: string; path: string } | undefined {
  const routes: Partial<Record<SmsCommand, { service: string; path: string }>> = {
    INTENT_REGISTRATION: { service: "new farmer registration", path: "/registration" },
    INTENT_MOBILE_UPDATE: { service: "mobile number update", path: "/profile/mobile" },
    INTENT_NAME_CORRECTION: { service: "name correction", path: "/profile/name" },
    INTENT_BENEFICIARY_LIST: { service: "village beneficiary list", path: "/beneficiaries" },
    INTENT_REFUND: { service: "benefit refund", path: "/manage/refund" },
    INTENT_SURRENDER: { service: "benefit surrender", path: "/manage/surrender" },
    INTENT_STATE_TRANSFER: {
      service: "cultivable-land location correction",
      path: "/manage/state-transfer",
    },
    INTENT_POINT_OF_CONTACT: { service: "point of contact", path: "/help/contacts" },
    INTENT_PMKMY: { service: "PM-KMY information", path: "/resources/pm-kmy" },
    INTENT_RESOURCES: { service: "guidelines and resources", path: "/resources" },
  };
  return routes[command];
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
    _transport?: SmsTransportAddress,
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

  async validateWebhookSignature(_input: SmsWebhookVerificationInput): Promise<boolean> {
    return true;
  }
}

export class DevelopmentSimulatorProvider extends MockSmsProvider {
  override readonly providerId = "development" as const;
}

export interface SinchSmsConfiguration {
  servicePlanId: string;
  apiToken: string;
  fromNumber: string;
  apiBaseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class SinchSmsProvider implements SmsProvider {
  readonly providerId = "sinch" as const;
  readonly providerLabel = "LIVE_SMS" as const;
  private readonly delivery = new Map<string, SmsDeliveryState>();

  constructor(private readonly configuration: SinchSmsConfiguration) {}

  async sendMessage(
    message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
    transport?: SmsTransportAddress,
  ): Promise<SmsMessage> {
    const to = requireE164(transport?.to, "Sinch outbound recipient");
    const from = requireAddress(transport?.from ?? this.configuration.fromNumber, "Sinch sender");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.configuration.timeoutMs ?? 8_000);
    try {
      const baseUrl = (this.configuration.apiBaseUrl ?? "https://us.sms.api.sinch.com").replace(
        /\/+$/u,
        "",
      );
      const response = await (this.configuration.fetchImpl ?? fetch)(
        `${baseUrl}/xms/v1/${encodeURIComponent(this.configuration.servicePlanId)}/batches`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.configuration.apiToken}`,
            "Content-Type": "application/json",
            ...(transport?.idempotencyKey ? { "Idempotency-Key": transport.idempotencyKey } : {}),
          },
          body: JSON.stringify({
            from,
            to: [to],
            body: message.body,
            delivery_report: "summary",
          }),
          signal: controller.signal,
        },
      );
      if (!response.ok) {
        throw new Error(`Sinch SMS send returned HTTP ${response.status}.`);
      }
      const payload = (await response.json()) as { id?: unknown };
      if (typeof payload.id !== "string" || payload.id.length < 3) {
        throw new Error("Sinch SMS send response did not include a batch ID.");
      }
      this.delivery.set(payload.id, "SUBMITTED");
      return {
        ...message,
        smsMessageId: randomId("SYNTH-SMS-MSG"),
        providerMessageId: payload.id,
        provider: this.providerId,
        deliveryState: "SUBMITTED",
        createdAt: new Date().toISOString(),
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async receiveMessage(payload: unknown): Promise<InboundSmsMessage> {
    return this.normalizeMessage(payload);
  }

  normalizeMessage(payload: unknown): InboundSmsMessage {
    const candidate = recordPayload(payload, "Sinch");
    const id = stringField(candidate, "id", "Sinch");
    const from = requireE164(stringField(candidate, "from", "Sinch"), "Sinch inbound sender");
    const to = requireAddress(stringField(candidate, "to", "Sinch"), "Sinch inbound destination");
    const body = stringField(candidate, "body", "Sinch").trim();
    if (!body || body.length > 500) {
      throw new Error("Sinch inbound body must contain 1-500 characters.");
    }
    return {
      id: `SINCH-IN-${id}`,
      senderAddress: from,
      recipientAddress: to,
      recipientAlias: "KISAN-SAHAYAK",
      body,
      receivedAt:
        typeof candidate.received_at === "string"
          ? candidate.received_at
          : new Date().toISOString(),
      provider: this.providerId,
      providerMessageId: id,
      metadata: { transport: "REAL_SMS", provider: "sinch" },
    };
  }

  async getDeliveryStatus(providerMessageId: string): Promise<SmsDeliveryState> {
    return this.delivery.get(providerMessageId) ?? "SUBMITTED";
  }

  async validateWebhookSignature(input: SmsWebhookVerificationInput): Promise<boolean> {
    if (!input.secret) {
      return false;
    }
    const shared = input.headers["x-ks-webhook-secret"];
    if (shared && (await constantTimeTextEqual(shared, input.secret))) {
      return true;
    }
    const signature = input.headers["x-sinch-webhook-signature"];
    const nonce = input.headers["x-sinch-webhook-signature-nonce"];
    const timestamp = input.headers["x-sinch-webhook-signature-timestamp"];
    if (!signature || !nonce || !timestamp || !freshTimestamp(timestamp, 5 * 60 * 1000)) {
      return false;
    }
    const expected = await hmacText(
      `${input.rawBody}.${nonce}.${timestamp}`,
      input.secret,
      "base64",
    );
    return constantTimeTextEqual(signature.replace(/^sha256=/iu, ""), expected);
  }
}

const HTTPSMS_WEBHOOK_EVENT_TYPES = new Set([
  "message.phone.received",
  "message.phone.sent",
  "message.phone.delivered",
  "message.send.failed",
  "message.send.expired",
]);

export interface HttpsmsSmsConfiguration {
  apiKey: string;
  fromNumber: string;
  apiBaseUrl?: string;
  webhookIssuer?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class HttpsmsSmsProvider implements SmsProvider {
  readonly providerId = "httpsms" as const;
  readonly providerLabel = "LIVE_SMS" as const;
  private readonly delivery = new Map<string, SmsDeliveryState>();

  constructor(private readonly configuration: HttpsmsSmsConfiguration) {}

  async sendMessage(
    message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
    transport?: SmsTransportAddress,
  ): Promise<SmsMessage> {
    const to = requireE164(transport?.to, "httpSMS outbound recipient");
    const from = requireE164(
      transport?.from ?? this.configuration.fromNumber,
      "httpSMS gateway phone",
    );
    if (!message.body.trim() || message.body.length > 2_048) {
      throw new Error("httpSMS outbound content must contain 1-2048 characters.");
    }
    if (transport?.idempotencyKey && transport.idempotencyKey.length > 255) {
      throw new Error("httpSMS request_id must not exceed 255 characters.");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.configuration.timeoutMs ?? 3_000);
    try {
      const baseUrl = (this.configuration.apiBaseUrl ?? "https://api.httpsms.com").replace(
        /\/+$/u,
        "",
      );
      const response = await (this.configuration.fetchImpl ?? fetch)(
        `${baseUrl}/v1/messages/send`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": this.configuration.apiKey,
          },
          body: JSON.stringify({
            from,
            to,
            content: message.body,
            ...(transport?.idempotencyKey ? { request_id: transport.idempotencyKey } : {}),
          }),
          signal: controller.signal,
        },
      );
      if (!response.ok) {
        throw new Error(`httpSMS send returned HTTP ${response.status}.`);
      }
      const payload = (await response.json()) as {
        data?: { id?: unknown };
      };
      const providerMessageId = payload.data?.id;
      if (typeof providerMessageId !== "string" || providerMessageId.length < 3) {
        throw new Error("httpSMS send response did not include data.id.");
      }
      this.delivery.set(providerMessageId, "SUBMITTED");
      return {
        ...message,
        smsMessageId: randomId("SYNTH-SMS-MSG"),
        providerMessageId,
        provider: this.providerId,
        deliveryState: "SUBMITTED",
        createdAt: new Date().toISOString(),
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async receiveMessage(payload: unknown): Promise<InboundSmsMessage> {
    return this.normalizeMessage(payload);
  }

  normalizeMessage(payload: unknown): InboundSmsMessage {
    const event = recordPayload(payload, "httpSMS");
    if (event.specversion !== "1.0" || event.type !== "message.phone.received") {
      throw new Error("httpSMS inbound webhook must be a message.phone.received CloudEvent.");
    }
    const eventId = stringField(event, "id", "httpSMS");
    const data = recordPayload(event.data, "httpSMS data");
    const providerMessageId = stringField(data, "message_id", "httpSMS");
    const from = requireE164(stringField(data, "contact", "httpSMS"), "httpSMS inbound sender");
    const to = requireE164(stringField(data, "owner", "httpSMS"), "httpSMS gateway phone");
    const body = stringField(data, "content", "httpSMS").trim();
    if (!body || body.length > 500) {
      throw new Error("httpSMS inbound content must contain 1-500 characters.");
    }
    const receivedAt = normalizeProviderTimestamp(
      typeof data.timestamp === "string" ? data.timestamp : stringField(event, "time", "httpSMS"),
    );
    return {
      id: `HTTPSMS-IN-${eventId}`,
      senderAddress: from,
      recipientAddress: to,
      recipientAlias: "KISAN-SAHAYAK",
      body,
      receivedAt,
      provider: this.providerId,
      providerMessageId,
      metadata: {
        transport: "REAL_SMS",
        provider: "httpsms",
        providerEventId: eventId,
        eventType: "message.phone.received",
        ...(typeof data.sim === "string" ? { sim: data.sim } : {}),
      },
    };
  }

  async getDeliveryStatus(providerMessageId: string): Promise<SmsDeliveryState> {
    return this.delivery.get(providerMessageId) ?? "SUBMITTED";
  }

  async validateWebhookSignature(input: SmsWebhookVerificationInput): Promise<boolean> {
    try {
      if (!input.secret) {
        return false;
      }
      const authorization = input.headers.authorization;
      const match = /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/u.exec(
        authorization ?? "",
      );
      if (!match?.[1]) {
        return false;
      }
      const token = match[1];
      const [encodedHeader = "", encodedClaims = "", encodedSignature = ""] = token.split(".");
      const header = decodeJwtObject(encodedHeader);
      const claims = decodeJwtObject(encodedClaims);
      if (header.alg !== "HS256" || (header.typ !== undefined && header.typ !== "JWT")) {
        return false;
      }

      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(input.secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"],
      );
      const verified = await crypto.subtle.verify(
        "HMAC",
        key,
        base64UrlToBytes(encodedSignature),
        new TextEncoder().encode(`${encodedHeader}.${encodedClaims}`),
      );
      if (!verified) {
        return false;
      }

      const now = Math.floor(Date.now() / 1000);
      const audience = claims.aud;
      const audienceMatches =
        audience === input.url ||
        (Array.isArray(audience) && audience.length === 1 && audience[0] === input.url);
      if (
        claims.iss !== (this.configuration.webhookIssuer ?? "api.httpsms.com") ||
        typeof claims.sub !== "string" ||
        !claims.sub ||
        !audienceMatches ||
        typeof claims.iat !== "number" ||
        typeof claims.nbf !== "number" ||
        typeof claims.exp !== "number" ||
        claims.iat > now + 30 ||
        claims.nbf > now + 30 ||
        claims.exp < now - 30 ||
        claims.exp <= claims.iat ||
        claims.nbf > claims.exp ||
        claims.exp - claims.iat > 15 * 60
      ) {
        return false;
      }

      const event = recordPayload(JSON.parse(input.rawBody), "httpSMS");
      const eventType = stringField(event, "type", "httpSMS");
      if (
        event.specversion !== "1.0" ||
        !HTTPSMS_WEBHOOK_EVENT_TYPES.has(eventType) ||
        input.headers["x-event-type"] !== eventType ||
        typeof event.id !== "string" ||
        event.id.length === 0
      ) {
        return false;
      }
      const data = recordPayload(event.data, "httpSMS data");
      const owner = requireE164(stringField(data, "owner", "httpSMS"), "httpSMS gateway phone");
      const configuredGateway = requireE164(
        this.configuration.fromNumber,
        "configured httpSMS gateway phone",
      );
      return constantTimeTextEqual(owner, configuredGateway);
    } catch {
      return false;
    }
  }
}

export interface ExotelSmsConfiguration {
  accountSid: string;
  apiKey: string;
  apiToken: string;
  fromNumber: string;
  dltEntityId?: string;
  dltTemplateId?: string;
  apiBaseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export class ExotelSmsProvider implements SmsProvider {
  readonly providerId = "exotel" as const;
  readonly providerLabel = "LIVE_SMS" as const;
  private readonly delivery = new Map<string, SmsDeliveryState>();

  constructor(private readonly configuration: ExotelSmsConfiguration) {}

  async sendMessage(
    message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
    transport?: SmsTransportAddress,
  ): Promise<SmsMessage> {
    const to = requireE164(transport?.to, "Exotel outbound recipient");
    const from = requireAddress(transport?.from ?? this.configuration.fromNumber, "Exotel sender");
    const form = new URLSearchParams({
      From: from,
      To: to,
      Body: message.body,
      ...(this.configuration.dltEntityId ? { DltEntityId: this.configuration.dltEntityId } : {}),
      ...(this.configuration.dltTemplateId
        ? { DltTemplateId: this.configuration.dltTemplateId }
        : {}),
    });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.configuration.timeoutMs ?? 8_000);
    try {
      const baseUrl = (this.configuration.apiBaseUrl ?? "https://api.in.exotel.com").replace(
        /\/+$/u,
        "",
      );
      const credentials = btoa(`${this.configuration.apiKey}:${this.configuration.apiToken}`);
      const response = await (this.configuration.fetchImpl ?? fetch)(
        `${baseUrl}/v1/Accounts/${encodeURIComponent(this.configuration.accountSid)}/Sms/send`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/x-www-form-urlencoded",
            ...(transport?.idempotencyKey ? { "Idempotency-Key": transport.idempotencyKey } : {}),
          },
          body: form.toString(),
          signal: controller.signal,
        },
      );
      if (!response.ok) {
        throw new Error(`Exotel SMS send returned HTTP ${response.status}.`);
      }
      const responseText = (await response.text()).slice(0, 64 * 1024);
      const id =
        /<SmsSid>([^<]+)<\/SmsSid>/iu.exec(responseText)?.[1] ??
        /"SmsSid"\s*:\s*"([^"]+)"/iu.exec(responseText)?.[1] ??
        /"sid"\s*:\s*"([^"]+)"/iu.exec(responseText)?.[1];
      if (!id) {
        throw new Error("Exotel SMS send response did not include an SmsSid.");
      }
      this.delivery.set(id, "SUBMITTED");
      return {
        ...message,
        smsMessageId: randomId("SYNTH-SMS-MSG"),
        providerMessageId: id,
        provider: this.providerId,
        deliveryState: "SUBMITTED",
        createdAt: new Date().toISOString(),
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  async receiveMessage(payload: unknown): Promise<InboundSmsMessage> {
    return this.normalizeMessage(payload);
  }

  normalizeMessage(payload: unknown): InboundSmsMessage {
    const candidate = recordPayload(payload, "Exotel");
    const id = stringField(candidate, "SmsSid", "Exotel");
    const from = requireE164(stringField(candidate, "From", "Exotel"), "Exotel inbound sender");
    const to = requireAddress(stringField(candidate, "To", "Exotel"), "Exotel inbound destination");
    const body = stringField(candidate, "Body", "Exotel").trim();
    if (!body || body.length > 500) {
      throw new Error("Exotel inbound body must contain 1-500 characters.");
    }
    return {
      id: `EXOTEL-IN-${id}`,
      senderAddress: from,
      recipientAddress: to,
      recipientAlias: "KISAN-SAHAYAK",
      body,
      receivedAt:
        typeof candidate.DateCreated === "string"
          ? normalizeProviderTimestamp(candidate.DateCreated)
          : new Date().toISOString(),
      provider: this.providerId,
      providerMessageId: id,
      metadata: {
        transport: "REAL_SMS",
        provider: "exotel",
        ...(typeof candidate.AccountSid === "string"
          ? { accountReference: candidate.AccountSid }
          : {}),
      },
    };
  }

  async getDeliveryStatus(providerMessageId: string): Promise<SmsDeliveryState> {
    return this.delivery.get(providerMessageId) ?? "SUBMITTED";
  }

  async validateWebhookSignature(input: SmsWebhookVerificationInput): Promise<boolean> {
    if (!input.secret) {
      return false;
    }
    const shared = input.headers["x-ks-webhook-secret"];
    if (shared && (await constantTimeTextEqual(shared, input.secret))) {
      return true;
    }
    const signature = input.headers["x-exotel-signature"] ?? input.headers["x-cqa-signature"];
    if (!signature) {
      return false;
    }
    const expected = await hmacText(input.rawBody, input.secret, "hex");
    return constantTimeTextEqual(signature.replace(/^sha256=/iu, ""), expected);
  }
}

export class ProductionSmsProviderPlaceholder implements SmsProvider {
  readonly providerId = "production-placeholder" as const;
  readonly providerLabel = "FUTURE_AUTHORIZED_PLACEHOLDER" as const;

  async sendMessage(
    _message: Omit<SmsMessage, "smsMessageId" | "providerMessageId" | "createdAt">,
    _transport?: SmsTransportAddress,
  ): Promise<SmsMessage> {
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

  async validateWebhookSignature(input: SmsWebhookVerificationInput): Promise<boolean> {
    const signature = input.headers["x-ks-signature"];
    const secret = input.secret;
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
    return crypto.subtle.verify("HMAC", key, supplied, new TextEncoder().encode(input.rawBody));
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

function decodeJwtObject(value: string): Record<string, unknown> {
  const decoded = new TextDecoder().decode(base64UrlToBytes(value));
  return recordPayload(JSON.parse(decoded), "httpSMS JWT");
}

function base64UrlToBytes(value: string): ArrayBuffer {
  if (!value || !/^[A-Za-z0-9_-]+$/u.test(value)) {
    throw new Error("Invalid base64url value.");
  }
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(`${normalized}${padding}`);
  const bytes = new ArrayBuffer(binary.length);
  const view = new Uint8Array(bytes);
  for (let index = 0; index < binary.length; index += 1) {
    view[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function recordPayload(payload: unknown, provider: string): Record<string, unknown> {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error(`${provider} webhook payload must be an object.`);
  }
  return payload as Record<string, unknown>;
}

function stringField(payload: Record<string, unknown>, field: string, provider: string): string {
  const value = payload[field];
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${provider} webhook payload is missing ${field}.`);
  }
  return value.trim();
}

function requireE164(value: string | undefined, label: string): string {
  if (!value || !/^\+[1-9]\d{7,14}$/u.test(value)) {
    throw new Error(`${label} must be a valid E.164 number.`);
  }
  return value;
}

function requireAddress(value: string | undefined, label: string): string {
  if (!value || !/^[+A-Za-z0-9-]{2,20}$/u.test(value)) {
    throw new Error(`${label} is invalid.`);
  }
  return value;
}

function normalizeProviderTimestamp(value: string): string {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) {
    throw new Error("Provider timestamp is invalid.");
  }
  return new Date(timestamp).toISOString();
}

function freshTimestamp(value: string, maximumAgeMs: number): boolean {
  const numeric = Number(value);
  const timestamp = Number.isFinite(numeric)
    ? numeric > 10_000_000_000
      ? numeric
      : numeric * 1000
    : Date.parse(value);
  return Number.isFinite(timestamp) && Math.abs(Date.now() - timestamp) <= maximumAgeMs;
}

async function hmacText(
  value: string,
  secret: string,
  encoding: "hex" | "base64",
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
  if (encoding === "hex") {
    return [...signature].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  let binary = "";
  for (const byte of signature) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

async function constantTimeTextEqual(left: string, right: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [leftHash, rightHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right)),
  ]);
  const leftBytes = new Uint8Array(leftHash);
  const rightBytes = new Uint8Array(rightHash);
  let difference = 0;
  for (let index = 0; index < leftBytes.length; index += 1) {
    difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }
  return difference === 0;
}
