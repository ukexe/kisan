import {
  DISCLAIMER,
  type FailureId,
  type KisanSahayakCase,
  PACKET_WATERMARK,
  type QueryPacket,
} from "@ks/domain";
import { SafetyError, validateGeneratedCopy } from "@ks/safety";

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

export function buildQueryPacket(
  caseState: KisanSahayakCase,
  createdAt = new Date().toISOString(),
): QueryPacket {
  const failureIds = unique<FailureId>([
    ...caseState.activeFailureIds,
    ...(caseState.activeFailureIds.includes("PMK-F015")
      ? []
      : (["PMK-F015"] satisfies FailureId[])),
  ]);
  const sourceRefs = unique([
    ...caseState.diagnosis.flatMap((output) => output.claimRefs),
    "03:C-PMK-022",
    "03:C-PMK-023",
    "06:PMK-F015",
  ]);

  const packet: QueryPacket = {
    packetId: `SYNTH-PACKET-${caseState.caseId.replace(/^SYNTH-CASE-/, "")}-A`,
    caseId: caseState.caseId,
    packetLabel: PACKET_WATERMARK,
    packetVersion: (caseState.packet?.packetVersion ?? 0) + 1,
    failureIds,
    caseAlias: caseState.caseAlias,
    citizenStatement:
      "In this synthetic demo, an expected PM-KISAN-like installment did not reach a completed, visible recovery state.",
    issueSummary:
      caseState.diagnosis.length > 0
        ? caseState.diagnosis.map((output) => output.whatThisMeans).join(" ")
        : "The synthetic payment remains unresolved after the visible status was reviewed.",
    installmentPeriod: caseState.fixture.installmentPeriod,
    timeline: caseState.events.map((event) => ({
      at: event.createdAt,
      event: event.eventType,
      summary: event.summary,
    })),
    completedTasks: caseState.tasks
      .filter((task) => task.status === "MARKED_DONE_BY_USER" || task.status === "CLOSED")
      .map((task) => ({
        title: task.title,
        status: task.status,
        warning: "Self-reported in a synthetic case only; not official confirmation.",
      })),
    evidenceList: caseState.evidence.map((item) => ({
      evidenceId: item.evidenceId,
      title: item.title,
      summary: item.summary,
    })),
    unresolvedBlockers: caseState.diagnosis
      .filter((output) => caseState.activeFailureIds.includes(output.failureId))
      .map((output) => `${output.failureId}: ${output.blockerLabel}`),
    requestedAction:
      "Please verify the pending prerequisite or payment state and advise the next official step. No real record was checked by this prototype.",
    sourceRefs,
    requiresUserReview: true,
    filedStatus: "NOT_FILED_IN_PROTOTYPE",
    disclaimer: `${DISCLAIMER} Demo / synthetic - not submitted to government.`,
    createdAt,
  };

  const safety = validateGeneratedCopy(serializePacketText(packet));
  if (safety.safetyResult === "BLOCKED") {
    throw new SafetyError(
      "KS_ERR_PACKET_NOT_SAFE",
      "The draft packet failed the authority-boundary copy check.",
      safety.blockedCategories,
    );
  }
  return packet;
}

export function serializePacketText(packet: QueryPacket): string {
  return [
    packet.packetLabel,
    "",
    `Case reference: ${packet.caseAlias}`,
    `Installment period: ${packet.installmentPeriod}`,
    `Issue: ${packet.issueSummary}`,
    "",
    "Citizen statement",
    packet.citizenStatement,
    "",
    "Unresolved blockers",
    ...(packet.unresolvedBlockers.length > 0
      ? packet.unresolvedBlockers.map((item) => `- ${item}`)
      : ["- No visible blocker; delay remains unresolved in the synthetic workflow."]),
    "",
    "Actions already taken",
    ...(packet.completedTasks.length > 0
      ? packet.completedTasks.map((task) => `- ${task.title}: ${task.status}. ${task.warning}`)
      : ["- No task has been marked complete."]),
    "",
    "Evidence list",
    ...(packet.evidenceList.length > 0
      ? packet.evidenceList.map((item) => `- ${item.title}: ${item.summary}`)
      : ["- No synthetic evidence attached."]),
    "",
    "Requested resolution",
    packet.requestedAction,
    "",
    `Source references: ${packet.sourceRefs.join(", ")}`,
    "",
    packet.disclaimer,
  ].join("\n");
}

export function serializePacketJson(packet: QueryPacket): string {
  return JSON.stringify(packet, null, 2);
}
