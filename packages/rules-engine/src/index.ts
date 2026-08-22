import {
  ACTOR_LABELS,
  type ActorId,
  type CaseTask,
  type FailureId,
  type RecoveryOutput,
  RULE_VERSION,
  type StatusFlags,
  type SyntheticFixture,
} from "@ks/domain";

export interface DiagnosisContext {
  statePilot?: "MH";
  unresolvedRequested?: boolean;
  structuralPaymentError?: boolean;
  bankValidationPending?: boolean;
  mockBankReturnReason?: string;
}

interface RuleDefinition {
  ruleId: string;
  priority: number;
  evaluate: (flags: StatusFlags, context: DiagnosisContext) => RecoveryOutput[];
}

interface RecoveryCopy {
  blockerLabel: string;
  actorId: ActorId;
  whatThisMeans: string;
  whyItMatters: string;
  nextAction: string;
  whatToCarry: string[];
  whatToAsk: string;
  whatHappensNext: string;
  cannotDo: string;
  claimRefs: string[];
  limitations: string[];
  unresolvedIssueIds: string[];
  deterministic: boolean;
  synthetic: boolean;
}

function recovery(
  failureId: FailureId,
  ruleId: string,
  priority: number,
  copy: RecoveryCopy,
  confidence:
    | "VERIFIED_OFFICIAL"
    | "SUPPORTED_OFFICIAL"
    | "SUPPORTED_SECONDARY"
    | "PROTOTYPE_SYNTHETIC"
    | "UNRESOLVED" = "VERIFIED_OFFICIAL",
): RecoveryOutput {
  return {
    failureId,
    ruleId,
    priority,
    blockerLabel: copy.blockerLabel,
    actorId: copy.actorId,
    actorLabel: ACTOR_LABELS[copy.actorId],
    whatThisMeans: copy.whatThisMeans,
    whyItMatters: copy.whyItMatters,
    nextAction: copy.nextAction,
    whatToCarry: copy.whatToCarry,
    whatToAsk: copy.whatToAsk,
    whatHappensNext: copy.whatHappensNext,
    whatKisanSahayakCannotDo: copy.cannotDo,
    evidenceConfidence: confidence,
    claimRefs: copy.claimRefs,
    sourceLimitations: copy.limitations,
    unresolvedIssueIds: copy.unresolvedIssueIds,
    deterministicRule: copy.deterministic,
    prototypeSynthetic: copy.synthetic,
  };
}

export const RULE_CATALOG: readonly RuleDefinition[] = [
  {
    ruleId: "RULE-PMK-EXCLUSION-001",
    priority: 10,
    evaluate: (flags) =>
      flags.exclusionStatus === "CONFIRMED" ||
      flags.physicalVerificationStatus === "EXCLUSION_CONFIRMED_SYNTHETIC"
        ? [
            recovery(
              "PMK-F008",
              "RULE-PMK-EXCLUSION-001",
              10,
              {
                blockerLabel: "Synthetic status indicates confirmed exclusion",
                actorId: "ACT_STATE_UT_LOCAL_OFFICE",
                whatThisMeans:
                  "The fixture says an official-like exclusion decision is already recorded.",
                whyItMatters:
                  "A confirmed exclusion is different from a pending verification and has no payment-recovery rule in this prototype.",
                nextAction:
                  "If the synthetic classification is treated as disputed, prepare a factual query for the appropriate official channel.",
                whatToCarry: ["Synthetic decision summary", "Synthetic evidence checklist"],
                whatToAsk: "Please review the classification and explain the official next step.",
                whatHappensNext:
                  "Kisan Sahayak can prepare a draft packet, but it will not decide eligibility.",
                cannotDo:
                  "Kisan Sahayak cannot decide eligibility, reverse exclusion, or promise delayed installments.",
                claimRefs: ["03:C-PMK-009", "03:C-PMK-010", "06:PMK-F008"],
                limitations: ["The prototype acts only on an explicit synthetic status."],
                unresolvedIssueIds: [],
                deterministic: false,
                synthetic: true,
              },
              "VERIFIED_OFFICIAL",
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-EKYC-001",
    priority: 20,
    evaluate: (flags) =>
      ["NOT_DONE", "PENDING", "FAILED"].includes(flags.eKycStatus)
        ? [
            recovery("PMK-F001", "RULE-PMK-EKYC-001", 20, {
              blockerLabel: "eKYC needs action",
              actorId: "ACT_CSC_OR_ASSISTED_CHANNEL",
              whatThisMeans: "The synthetic status says eKYC is not complete.",
              whyItMatters: "eKYC is a mandatory prerequisite in the researched PM-KISAN flow.",
              nextAction:
                "Use an official PM-KISAN eKYC route outside this demo: portal OTP, CSC biometric, or app face-auth where available.",
              whatToCarry: [
                "Only documents requested by the authorized official channel",
                "This synthetic task checklist",
              ],
              whatToAsk: "Please help me complete or verify the official PM-KISAN eKYC step.",
              whatHappensNext:
                "After you self-report completion, the mock adapter can re-evaluate the synthetic case.",
              cannotDo:
                "Kisan Sahayak cannot collect Aadhaar or OTP, perform authentication, or confirm live eKYC.",
              claimRefs: ["03:C-PMK-017", "03:C-PMK-018", "06:PMK-F001"],
              limitations: ["No public status-sync timing is promised."],
              unresolvedIssueIds: ["U-CANON-004"],
              deterministic: true,
              synthetic: false,
            }),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-LAND-001",
    priority: 30,
    evaluate: (flags, context) =>
      ["NOT_SEEDED", "PENDING", "FAILED"].includes(flags.landSeedingStatus)
        ? [
            recovery(
              "PMK-F002",
              context.statePilot === "MH" ? "RULE-PMK-LAND-MH-001" : "RULE-PMK-LAND-001",
              30,
              {
                blockerLabel: "Land seeding or verification is pending",
                actorId:
                  context.statePilot === "MH"
                    ? "ACT_MH_REVENUE_AGRI_PILOT"
                    : "ACT_STATE_UT_LOCAL_OFFICE",
                whatThisMeans:
                  "The synthetic status does not show the land prerequisite as verified.",
                whyItMatters:
                  "State/UT land and beneficiary verification is part of the prerequisite chain.",
                nextAction:
                  context.statePilot === "MH"
                    ? "Use the labeled Maharashtra pilot checklist for synthetic 7/12, 8A and mutation evidence categories."
                    : "Ask the appropriate State/UT agriculture or revenue channel which land-record evidence is needed.",
                whatToCarry:
                  context.statePilot === "MH"
                    ? [
                        "Synthetic 7/12 summary",
                        "Synthetic 8A summary",
                        "Synthetic mutation summary",
                      ]
                    : [
                        "Synthetic status summary",
                        "Documents requested by the official local channel",
                      ],
                whatToAsk:
                  "Please verify whether the beneficiary and land record are correctly seeded for PM-KISAN.",
                whatHappensNext:
                  "The synthetic case moves to State verification; this is not instant payment release.",
                cannotDo:
                  "Kisan Sahayak cannot inspect or change land records or identify a local office without sourced state guidance.",
                claimRefs: ["03:C-PMK-006", "03:C-PMK-007", "06:PMK-F002"],
                limitations: [
                  context.statePilot === "MH"
                    ? "Maharashtra pilot only - do not generalize nationally."
                    : "Exact office and document routes vary by state.",
                ],
                unresolvedIssueIds: ["U-CANON-005"],
                deterministic: true,
                synthetic: context.statePilot === "MH",
              },
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-BANK-001",
    priority: 40,
    evaluate: (flags) =>
      ["MAPPER_PENDING", "NOT_LINKED", "FAILED"].includes(flags.aadhaarBankStatus)
        ? [
            recovery("PMK-F003", "RULE-PMK-BANK-001", 40, {
              blockerLabel: "Bank DBT / NPCI mapper is not ready",
              actorId: "ACT_BANK_NPCI",
              whatThisMeans:
                "The synthetic bank account is active, but the payment route is not mapper-ready.",
              whyItMatters:
                "Bank CBS linking alone is not the same as an NPCI mapper update for Aadhaar-based DBT.",
              nextAction:
                "Ask the bank specifically for Aadhaar-based DBT seeding and NPCI mapper status, and request an acknowledgement.",
              whatToCarry: [
                "Bank-requested documents through the official branch",
                "Synthetic DBT mapping checklist",
              ],
              whatToAsk:
                "Please verify Aadhaar DBT seeding and the NPCI mapper update, not only normal account KYC.",
              whatHappensNext:
                "After a self-reported bank confirmation, the mock adapter can recheck the synthetic prerequisites.",
              cannotDo:
                "Kisan Sahayak cannot inspect bank, NPCI, PFMS, Aadhaar, or account records.",
              claimRefs: ["03:C-PMK-017", "06:PMK-F003", "06:RP-PMK-003"],
              limitations: [
                "Exact PM-KISAN public mapper reason may not be visible in real status.",
              ],
              unresolvedIssueIds: ["U-CANON-003", "U-CANON-004"],
              deterministic: true,
              synthetic: false,
            }),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-BANK-002",
    priority: 41,
    evaluate: (flags) => {
      const status = flags.bankAccountStatus;
      if (!status || ["VALID", "UNKNOWN"].includes(status)) {
        return [];
      }
      const recordCorrection = ["INVALID", "WRONG_IFSC"].includes(status);
      return [
        recovery(recordCorrection ? "PMK-F004" : "PMK-F005", "RULE-PMK-BANK-002", 41, {
          blockerLabel: recordCorrection
            ? "Bank details need authorized correction"
            : "Bank account cannot currently receive DBT",
          actorId: recordCorrection ? "ACT_STATE_UT_LOCAL_OFFICE" : "ACT_BANK_NPCI",
          whatThisMeans: `The synthetic bank status is ${status.toLowerCase().replaceAll("_", " ")}.`,
          whyItMatters:
            "A validated and operable payment destination is required before payment can complete.",
          nextAction: recordCorrection
            ? "Confirm the correct details with the bank, then use the authorized scheme or State route to correct the synthetic record."
            : "Ask the bank for the exact DBT return reason and the official reactivation or correction route.",
          whatToCarry: ["Synthetic return summary", "Only bank-requested official documents"],
          whatToAsk: "What exact DBT return reason applies, and what correction is required?",
          whatHappensNext:
            "A corrected synthetic status can enter the mock State/PFMS reprocessing path.",
          cannotDo:
            "Kisan Sahayak cannot validate or change a bank account and will not collect account details.",
          claimRefs: [
            recordCorrection ? "06:PMK-F004" : "06:PMK-F005",
            "06:C-DBT-013",
            "06:C-PMK-004",
          ],
          limitations: ["Real citizen-facing correction routes may vary."],
          unresolvedIssueIds: ["U-CANON-003", "U-CANON-004"],
          deterministic: true,
          synthetic: true,
        }),
      ];
    },
  },
  {
    ruleId: "RULE-PMK-AADHAAR-001",
    priority: 42,
    evaluate: (flags) =>
      flags.aadhaarStatus && flags.aadhaarStatus !== "ACTIVE"
        ? [
            recovery(
              "PMK-F006",
              "RULE-PMK-AADHAAR-001",
              42,
              {
                blockerLabel: "Aadhaar DBT enablement needs official review",
                actorId:
                  flags.aadhaarStatus === "DESEEDED" ||
                  flags.aadhaarStatus === "UID_DISABLED_FOR_DBT"
                    ? "ACT_BANK_NPCI"
                    : "ACT_UIDAI_EKYC",
                whatThisMeans: `The synthetic status reports ${flags.aadhaarStatus.toLowerCase().replaceAll("_", " ")}.`,
                whyItMatters: "The DBT identity or mapper route cannot validate in this fixture.",
                nextAction:
                  "Route mapper issues to the bank and identity-validity issues to an authorized UIDAI/PM-KISAN channel.",
                whatToCarry: ["Synthetic failure summary", "Only officially requested documents"],
                whatToAsk: "Which authorized channel owns this DBT identity-status correction?",
                whatHappensNext:
                  "The synthetic case can be re-evaluated after an explicit mock status update.",
                cannotDo:
                  "Kisan Sahayak cannot validate Aadhaar or collect an Aadhaar number or image.",
                claimRefs: ["06:PMK-F006", "06:C-DBT-010", "06:C-DBT-013"],
                limitations: ["PM-KISAN may not expose this detailed reason publicly."],
                unresolvedIssueIds: ["U-CANON-003"],
                deterministic: true,
                synthetic: true,
              },
              "SUPPORTED_OFFICIAL",
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-PHYSICAL-001",
    priority: 50,
    evaluate: (flags) =>
      flags.physicalVerificationStatus === "PENDING"
        ? [
            recovery(
              "PMK-F007",
              "RULE-PMK-PHYSICAL-001",
              50,
              {
                blockerLabel: "Physical verification is pending",
                actorId: "ACT_STATE_UT_LOCAL_OFFICE",
                whatThisMeans:
                  "The synthetic status shows a temporary verification hold, not a final rejection.",
                whyItMatters:
                  "A bank or eKYC action alone cannot clear a separate physical-verification hold.",
                nextAction:
                  "Prepare neutral evidence categories and ask the appropriate State or PM-KISAN channel to explain the verification route.",
                whatToCarry: [
                  "Synthetic status summary",
                  "Neutral family/land/self-declaration evidence only if officially requested",
                ],
                whatToAsk:
                  "What verification is pending, and which official channel should review it?",
                whatHappensNext:
                  "If the synthetic hold is cleared, prerequisites can be re-evaluated; no eligibility outcome is assumed.",
                cannotDo:
                  "Kisan Sahayak cannot decide eligibility or clear a physical verification.",
                claimRefs: ["03:C-PMK-008", "06:PMK-F007"],
                limitations: ["National documents and officer routing are not fully specified."],
                unresolvedIssueIds: ["U-CANON-006"],
                deterministic: false,
                synthetic: false,
              },
              "SUPPORTED_OFFICIAL",
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-PAYMENT-WAIT-001",
    priority: 60,
    evaluate: (flags, context) =>
      flags.paymentStatus === "BANK_RESPONSE_PENDING" ||
      flags.paymentStatus === "PFMS_PROCESSING" ||
      flags.paymentStatus === "FTO_SIGNED" ||
      flags.paymentStatus === "SANCTION_ISSUED"
        ? [
            recovery(
              context.bankValidationPending ? "PMK-F011" : "PMK-F009",
              "RULE-PMK-PAYMENT-WAIT-001",
              60,
              {
                blockerLabel: context.bankValidationPending
                  ? "Bank validation response is pending"
                  : "Payment response is still pending",
                actorId: context.bankValidationPending ? "ACT_BANK_NPCI" : "ACT_PFMS",
                whatThisMeans:
                  "The synthetic payment has entered processing but no final success or return response is recorded.",
                whyItMatters: "A pending response is not yet evidence of a bank-account failure.",
                nextAction:
                  "Wait and recheck the synthetic timeline; prepare a draft query only after the labeled demo wait condition.",
                whatToCarry: ["Synthetic payment timeline"],
                whatToAsk:
                  "Please confirm the current payment-response stage and advise the next step.",
                whatHappensNext:
                  "A mock response can move the case to credited, returned, or draft-packet ready.",
                cannotDo: "Kisan Sahayak cannot poll PFMS or a bank or promise a processing date.",
                claimRefs: [
                  context.bankValidationPending ? "06:PMK-F011" : "06:PMK-F009",
                  "06:C-DBT-005",
                ],
                limitations: ["The T+4 context is generic DBT guidance, not a PM-KISAN guarantee."],
                unresolvedIssueIds: ["U-CANON-003", "U-CANON-004"],
                deterministic: true,
                synthetic: true,
              },
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-PAYMENT-FAILED-001",
    priority: 70,
    evaluate: (flags, context) =>
      ["RETURNED", "REJECTED"].includes(flags.paymentStatus)
        ? [
            recovery("PMK-F010", "RULE-PMK-PAYMENT-FAILED-001", 70, {
              blockerLabel: "Payment was returned or rejected",
              actorId: "ACT_BANK_NPCI",
              whatThisMeans: context.mockBankReturnReason
                ? `The mock payment return family is ${context.mockBankReturnReason.toLowerCase().replaceAll("_", " ")}.`
                : "The fixture has a returned payment but no safe detailed reason.",
              whyItMatters:
                "The responsible actor depends on the disclosed return reason; the system must not guess.",
              nextAction: context.mockBankReturnReason
                ? "Follow the matching bank or State correction task, then use the synthetic reprocessing path."
                : "Ask the official channel or bank to confirm the return reason before taking corrective action.",
              whatToCarry: ["Synthetic return summary", "Synthetic status timeline"],
              whatToAsk: "What exact payment-return reason is recorded, and who owns correction?",
              whatHappensNext:
                "A corrected synthetic status can be sent to mock State verification and reprocessing.",
              cannotDo: "Kisan Sahayak cannot discover a hidden return code or trigger a payment.",
              claimRefs: ["06:PMK-F010", "06:C-PMK-004", "06:C-DBT-013"],
              limitations: ["Real public status may not show detailed APB/PFMS return codes."],
              unresolvedIssueIds: ["U-CANON-003", "U-CANON-004"],
              deterministic: true,
              synthetic: true,
            }),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-STRUCTURAL-001",
    priority: 71,
    evaluate: (flags, context) =>
      flags.paymentStatus === "FAILED" && context.structuralPaymentError
        ? [
            recovery(
              "PMK-F014",
              "RULE-PMK-STRUCTURAL-001",
              71,
              {
                blockerLabel: "System-side payment file needs correction",
                actorId: "ACT_DACFW_PMK_PROGRAM",
                whatThisMeans:
                  "The synthetic fixture reports a structural payment-file or authorization error.",
                whyItMatters: "There is no citizen-side bank, land, or eKYC action for this state.",
                nextAction:
                  "Wait for the responsible program/payment workflow to correct the synthetic batch, or prepare a factual query if unresolved.",
                whatToCarry: ["Synthetic payment timeline"],
                whatToAsk:
                  "Please verify the system-side payment state and advise the next official step.",
                whatHappensNext:
                  "The mock workflow can resolve the batch or move the case to a draft query packet.",
                cannotDo: "Kisan Sahayak cannot authorize or repair a payment file.",
                claimRefs: ["06:PMK-F014", "06:C-DBT-005", "06:C-PMK-004"],
                limitations: ["This detail is unlikely to be citizen-visible and is synthetic."],
                unresolvedIssueIds: ["U-CANON-003"],
                deterministic: true,
                synthetic: true,
              },
              "SUPPORTED_OFFICIAL",
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-SUCCESS-NOT-FOUND-001",
    priority: 80,
    evaluate: (flags) =>
      flags.paymentStatus === "CREDITED_SYNTHETIC" && flags.userVisibleCredit === "NOT_FOUND"
        ? [
            recovery(
              "PMK-F012",
              "RULE-PMK-SUCCESS-NOT-FOUND-001",
              80,
              {
                blockerLabel: "Credit is not visible in the expected account",
                actorId: "ACT_BANK_NPCI",
                whatThisMeans:
                  "The synthetic status says credited, while the demo story cannot find the credit.",
                whyItMatters:
                  "Generic DBT guidance allows a latest-mapped-bank possibility, but that is not proven for a real PM-KISAN case.",
                nextAction:
                  "Ask the bank to confirm the active DBT-mapped destination and credit trace through official channels.",
                whatToCarry: [
                  "Synthetic credited-status summary",
                  "Synthetic contradiction timeline",
                ],
                whatToAsk:
                  "Which active DBT destination received or rejected this synthetic credit?",
                whatHappensNext:
                  "If the contradiction remains, Kisan Sahayak can prepare a draft query packet.",
                cannotDo:
                  "Kisan Sahayak cannot inspect statements, trace real payments, or claim a hidden destination.",
                claimRefs: ["06:PMK-F012", "06:C-DBT-014"],
                limitations: ["The PM-KISAN-specific cause remains tentative."],
                unresolvedIssueIds: ["U-CANON-003"],
                deterministic: false,
                synthetic: true,
              },
              "SUPPORTED_OFFICIAL",
            ),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-STATE-DELAY-001",
    priority: 90,
    evaluate: (flags) =>
      ["NOT_STARTED", "PENDING", "DELAYED"].includes(flags.stateVerificationStatus) &&
      flags.landSeedingStatus === "SEEDED"
        ? [
            recovery("PMK-F013", "RULE-PMK-STATE-DELAY-001", 90, {
              blockerLabel: "State upload or approval is pending",
              actorId: "ACT_STATE_UT_LOCAL_OFFICE",
              whatThisMeans:
                "The synthetic beneficiary record has not completed State/UT verification.",
              whyItMatters:
                "The State/UT identifies, verifies and uploads beneficiary details in the researched flow.",
              nextAction:
                "Use the official State/UT or PM-KISAN query route to request status clarification.",
              whatToCarry: ["Synthetic application/status timeline"],
              whatToAsk: "Which State verification or upload step is still pending?",
              whatHappensNext:
                "The synthetic case can continue after a mock State approval update.",
              cannotDo:
                "Kisan Sahayak cannot approve, upload, or promise a State verification date.",
              claimRefs: ["06:PMK-F013", "06:C-PMK-002", "06:C-PMK-010"],
              limitations: ["No national citizen-facing approval SLA was verified."],
              unresolvedIssueIds: ["U-CANON-005"],
              deterministic: true,
              synthetic: true,
            }),
          ]
        : [],
  },
  {
    ruleId: "RULE-PMK-GRIEVANCE-001",
    priority: 100,
    evaluate: (_flags, context) =>
      context.unresolvedRequested
        ? [
            recovery("PMK-F015", "RULE-PMK-GRIEVANCE-001", 100, {
              blockerLabel: "Unresolved delay needs a factual query",
              actorId: "ACT_GRIEVANCE_CHANNEL",
              whatThisMeans:
                "Visible synthetic prerequisites were addressed, but the case remains unresolved.",
              whyItMatters:
                "A timeline and evidence checklist can make an official query clearer without claiming a cause.",
              nextAction:
                "Review and download a synthetic draft query packet, then use an official channel outside this prototype if appropriate.",
              whatToCarry: [
                "Synthetic timeline",
                "User-marked task history",
                "Synthetic evidence list",
              ],
              whatToAsk:
                "Please verify the unresolved prerequisite/payment state and advise the next official step.",
              whatHappensNext:
                "The packet remains draft-only and requires user review; nothing is submitted.",
              cannotDo:
                "Kisan Sahayak cannot file, submit, or track a real PM-KISAN or CPGRAMS grievance.",
              claimRefs: ["03:C-PMK-022", "03:C-PMK-023", "06:PMK-F015"],
              limitations: ["No reprocessing date or grievance outcome is guaranteed."],
              unresolvedIssueIds: ["U-CANON-004"],
              deterministic: true,
              synthetic: true,
            }),
          ]
        : [],
  },
] as const;

export function evaluateDependencies(
  flags: StatusFlags,
  context: DiagnosisContext = {},
): RecoveryOutput[] {
  if (
    flags.exclusionStatus === "CONFIRMED" ||
    flags.physicalVerificationStatus === "EXCLUSION_CONFIRMED_SYNTHETIC"
  ) {
    return RULE_CATALOG[0]?.evaluate(flags, context) ?? [];
  }

  const outputs = RULE_CATALOG.flatMap((rule) => rule.evaluate(flags, context));
  const byFailure = new Map<FailureId, RecoveryOutput>();

  for (const output of outputs.sort((left, right) => left.priority - right.priority)) {
    if (!byFailure.has(output.failureId)) {
      byFailure.set(output.failureId, output);
    }
  }

  return [...byFailure.values()];
}

export function diagnoseFixture(
  fixture: SyntheticFixture,
  context: Omit<DiagnosisContext, "statePilot" | "mockBankReturnReason"> = {},
): RecoveryOutput[] {
  return evaluateDependencies(fixture.flags, {
    ...context,
    statePilot: fixture.stateScope?.statePilot,
    mockBankReturnReason: fixture.mockBankReturnReason,
  });
}

export function createTasks(caseId: string, recoveryOutputs: RecoveryOutput[]): CaseTask[] {
  return recoveryOutputs.map((output) => ({
    taskId: `SYNTH-TASK-${caseId.replace(/^SYNTH-CASE-/, "")}-${output.failureId.slice(-3)}`,
    caseId,
    failureId: output.failureId,
    actorId: output.actorId,
    taskType: taskTypeFor(output.failureId),
    title: taskTitleFor(output.failureId),
    instruction: `${output.nextAction} ${output.whatKisanSahayakCannotDo}`,
    why: output.whyItMatters,
    whatToCarry: output.whatToCarry,
    whatToAsk: output.whatToAsk,
    expectedNext: output.whatHappensNext,
    evidenceBasis: output.evidenceConfidence,
    claimRefs: output.claimRefs,
    status:
      output.failureId === "PMK-F009" || output.failureId === "PMK-F011"
        ? "WAITING_OFFICIAL_PROCESSING"
        : "OPEN",
    taskRevision: 1,
  }));
}

export function diagnosisSummary(outputs: RecoveryOutput[]): string {
  if (outputs.length === 0) {
    return "No active blocker was found in the synthetic status.";
  }
  if (outputs.length === 1) {
    return `Based on the synthetic status, one blocker is active: ${outputs[0]?.blockerLabel}.`;
  }
  return `Based on the synthetic status, ${outputs.length} separate blockers are active: ${outputs
    .map((output) => output.blockerLabel)
    .join("; ")}.`;
}

export interface DependencyNode {
  id: "LAND" | "EKYC" | "BANK_DBT" | "OFFICIAL_REVIEW" | "PAYMENT" | "CREDIT";
  label: string;
  status: "VERIFIED" | "BLOCKED" | "PENDING" | "NOT_STARTED" | "COMPLETE";
  detail: string;
  failureId?: FailureId;
}

export function buildDependencyGraph(flags: StatusFlags): DependencyNode[] {
  const mapperReady = flags.aadhaarBankStatus === "MAPPER_ACTIVE";
  const accountReady = !flags.bankAccountStatus || flags.bankAccountStatus === "VALID";
  const aadhaarReady = !flags.aadhaarStatus || flags.aadhaarStatus === "ACTIVE";
  const bankReady = mapperReady && accountReady && aadhaarReady;
  const bankFailureId: FailureId = !mapperReady
    ? "PMK-F003"
    : !accountReady
      ? flags.bankAccountStatus === "INVALID" || flags.bankAccountStatus === "WRONG_IFSC"
        ? "PMK-F004"
        : "PMK-F005"
      : "PMK-F006";
  const exclusionConfirmed =
    flags.exclusionStatus === "CONFIRMED" ||
    flags.physicalVerificationStatus === "EXCLUSION_CONFIRMED_SYNTHETIC";
  const physicalReviewPending = flags.physicalVerificationStatus === "PENDING";
  const stateReviewPending = flags.stateVerificationStatus !== "APPROVED";
  const reviewStatus: DependencyNode["status"] = exclusionConfirmed
    ? "BLOCKED"
    : physicalReviewPending
      ? "BLOCKED"
      : stateReviewPending
        ? "PENDING"
        : "VERIFIED";
  const reviewFailureId: FailureId | undefined = exclusionConfirmed
    ? "PMK-F008"
    : physicalReviewPending
      ? "PMK-F007"
      : stateReviewPending
        ? "PMK-F013"
        : undefined;
  return [
    {
      id: "LAND",
      label: "Land",
      status: flags.landSeedingStatus === "SEEDED" ? "VERIFIED" : "BLOCKED",
      detail:
        flags.landSeedingStatus === "SEEDED"
          ? "Land prerequisite verified"
          : "Land seeding or verification needs action",
      ...(flags.landSeedingStatus === "SEEDED" ? {} : { failureId: "PMK-F002" as const }),
    },
    {
      id: "EKYC",
      label: "eKYC",
      status: flags.eKycStatus === "DONE" ? "VERIFIED" : "BLOCKED",
      detail: flags.eKycStatus === "DONE" ? "eKYC complete" : "eKYC needs action",
      ...(flags.eKycStatus === "DONE" ? {} : { failureId: "PMK-F001" as const }),
    },
    {
      id: "BANK_DBT",
      label: "Bank / DBT",
      status: bankReady ? "VERIFIED" : "BLOCKED",
      detail: bankReady
        ? "Bank destination and DBT mapper ready"
        : !mapperReady
          ? "Bank DBT mapper needs action"
          : !accountReady
            ? "Bank account cannot receive DBT"
            : "Aadhaar DBT status needs review",
      ...(bankReady ? {} : { failureId: bankFailureId }),
    },
    {
      id: "OFFICIAL_REVIEW",
      label: "Official verification",
      status: reviewStatus,
      detail: exclusionConfirmed
        ? "Synthetic status shows an exclusion decision requiring official review"
        : physicalReviewPending
          ? "Physical verification is still pending"
          : stateReviewPending
            ? "State or local verification is still pending"
            : "State and physical verification steps are clear",
      ...(reviewFailureId ? { failureId: reviewFailureId } : {}),
    },
    {
      id: "PAYMENT",
      label: "Payment",
      status:
        flags.paymentStatus === "CREDITED_SYNTHETIC"
          ? "COMPLETE"
          : [
                "FTO_PENDING",
                "BANK_RESPONSE_PENDING",
                "PFMS_PROCESSING",
                "FTO_SIGNED",
                "SANCTION_ISSUED",
              ].includes(flags.paymentStatus)
            ? "PENDING"
            : ["RETURNED", "REJECTED", "FAILED"].includes(flags.paymentStatus)
              ? "BLOCKED"
              : "NOT_STARTED",
      detail: flags.paymentStatus.toLowerCase().replaceAll("_", " "),
      ...(["RETURNED", "REJECTED", "FAILED"].includes(flags.paymentStatus)
        ? { failureId: "PMK-F010" as const }
        : {}),
    },
    {
      id: "CREDIT",
      label: "Credit",
      status:
        flags.paymentStatus === "CREDITED_SYNTHETIC" && flags.userVisibleCredit !== "NOT_FOUND"
          ? "COMPLETE"
          : flags.paymentStatus === "CREDITED_SYNTHETIC"
            ? "BLOCKED"
            : "NOT_STARTED",
      detail:
        flags.paymentStatus === "CREDITED_SYNTHETIC"
          ? flags.userVisibleCredit === "NOT_FOUND"
            ? "Credit not visible in demo story"
            : "Synthetic credit recorded"
          : "Waiting for payment",
      ...(flags.paymentStatus === "CREDITED_SYNTHETIC" && flags.userVisibleCredit === "NOT_FOUND"
        ? { failureId: "PMK-F012" as const }
        : {}),
    },
  ];
}

function taskTypeFor(failureId: FailureId): string {
  const map: Record<FailureId, string> = {
    "PMK-F001": "EKYC_ROUTE",
    "PMK-F002": "LAND_SEEDING",
    "PMK-F003": "BANK_NPCI_MAPPING",
    "PMK-F004": "BANK_RECORD_CORRECTION",
    "PMK-F005": "BANK_ACCOUNT_STATUS",
    "PMK-F006": "AADHAAR_DBT_ROUTE",
    "PMK-F007": "PHYSICAL_VERIFICATION",
    "PMK-F008": "EXCLUSION_EXPLANATION",
    "PMK-F009": "PAYMENT_WAIT",
    "PMK-F010": "PAYMENT_RETURN_CORRECTION",
    "PMK-F011": "BANK_VALIDATION_WAIT",
    "PMK-F012": "CREDIT_TRACE",
    "PMK-F013": "STATE_VERIFICATION",
    "PMK-F014": "SYSTEM_PAYMENT_WAIT",
    "PMK-F015": "GRIEVANCE_PACKET",
  };
  return map[failureId];
}

function taskTitleFor(failureId: FailureId): string {
  const map: Record<FailureId, string> = {
    "PMK-F001": "Complete eKYC through an official route",
    "PMK-F002": "Resolve land seeding or verification",
    "PMK-F003": "Verify bank DBT / NPCI mapper",
    "PMK-F004": "Correct bank details through an authorized route",
    "PMK-F005": "Restore an account that can receive DBT",
    "PMK-F006": "Resolve the Aadhaar DBT status through an authorized channel",
    "PMK-F007": "Complete the pending physical-verification follow-up",
    "PMK-F008": "Review the synthetic exclusion status",
    "PMK-F009": "Wait for the final payment response",
    "PMK-F010": "Confirm and correct the payment-return reason",
    "PMK-F011": "Wait for bank validation or request clarification",
    "PMK-F012": "Trace the synthetic credit with the bank",
    "PMK-F013": "Request State verification status",
    "PMK-F014": "Wait for the system-side payment correction",
    "PMK-F015": "Review a draft query packet",
  };
  return map[failureId];
}

export const ACTIVE_RULE_VERSION = RULE_VERSION;
