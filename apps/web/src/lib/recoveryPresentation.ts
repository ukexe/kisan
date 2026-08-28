import type { CaseTask } from "@ks/domain";

export const adapterByFailure: Partial<Record<CaseTask["failureId"], string>> = {
  "PMK-F001": "mockEkyc",
  "PMK-F002": "mockLandRecord",
  "PMK-F003": "mockBankMapper",
  "PMK-F004": "mockBankMapper",
  "PMK-F005": "mockBankMapper",
  "PMK-F006": "mockBankMapper",
  "PMK-F007": "mockPmkisanStatus",
  "PMK-F010": "mockPfmsPayment",
  "PMK-F012": "mockGrievancePacket",
  "PMK-F013": "mockPmkisanStatus",
  "PMK-F015": "mockGrievancePacket",
};

export interface RecoveryActorPresentation {
  badge: "YOU" | "BANK" | "CSC" | "REVENUE OFFICE" | "SYSTEM";
  label: string;
  where: string;
  kind: "bank" | "office" | "person" | "system";
}

export function recoveryActor(actorId: string): RecoveryActorPresentation {
  if (actorId.includes("BANK") || actorId.includes("NPCI") || actorId.includes("PFMS")) {
    return {
      badge: "BANK",
      label: "Your bank or the named payment support channel",
      where: "Your bank branch or its verified customer-service channel.",
      kind: "bank",
    };
  }
  if (actorId.includes("CSC") || actorId.includes("EKYC")) {
    return {
      badge: "CSC",
      label: "A CSC or documented eKYC channel",
      where: "A CSC or documented PM-KISAN eKYC channel outside this prototype.",
      kind: "office",
    };
  }
  if (actorId.includes("STATE") || actorId.includes("REVENUE") || actorId.includes("AGRICULTURE")) {
    return {
      badge: "REVENUE OFFICE",
      label: "The relevant State or local office",
      where: "The relevant agriculture or revenue office; the exact route varies by State.",
      kind: "office",
    };
  }
  if (actorId.includes("FARMER") || actorId.includes("FAMILY")) {
    return {
      badge: "YOU",
      label: "You or a trusted family helper",
      where: "Complete the named step through the documented channel.",
      kind: "person",
    };
  }
  return {
    badge: "SYSTEM",
    label: "The named official processing channel",
    where: "Wait for or contact the support channel named in this action.",
    kind: "system",
  };
}
