import {
  aiExplanations,
  apiIdempotencyKeys,
  caseFailures,
  caseTasks,
  evidenceItems,
  failureCatalog,
  kisanSahayakCases,
  mockAdapterCalls,
  pmkInstallments,
  pmkStatusSnapshots,
  queryPackets,
  ruleEvaluations,
  ruleVersions,
  smsContacts,
  smsMessages,
  smsSessions,
  smsWebhookEvents,
  sourceClaimRefs,
  syntheticCitizenAccounts,
  syntheticPersonas,
  syntheticPmkRecords,
  syntheticServiceRequests,
  taskStatusHistory,
  workflowEvents,
} from "@ks/db-schema";
import {
  FAILURE_CATALOG,
  type KisanSahayakCase,
  RULE_VERSION,
  type SmsSession,
  type SyntheticCitizenAccount,
  type SyntheticFixture,
  type SyntheticServiceRequest,
} from "@ks/domain";
import { sha256 } from "@ks/observability";
import { and, count, desc, eq, inArray, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type {
  IdempotencyReservation,
  KisanSahayakRepository,
  RepositoryHealth,
} from "./repository";

const TABLES_FOR_RESET = [
  "task_status_history",
  "synthetic_service_requests",
  "synthetic_citizen_accounts",
  "sms_webhook_events",
  "sms_messages",
  "sms_sessions",
  "sms_contacts",
  "mock_adapter_calls",
  "rule_evaluations",
  "source_claim_refs",
  "ai_explanations",
  "query_packets",
  "evidence_items",
  "workflow_events",
  "case_tasks",
  "case_failures",
  "pmk_status_snapshots",
  "pmk_installments",
  "api_idempotency_keys",
  "kisan_sahayak_cases",
  "failure_catalog",
  "synthetic_pmk_records",
  "synthetic_personas",
  "rule_versions",
] as const;

export class PostgresKisanSahayakRepository implements KisanSahayakRepository {
  private readonly client: ReturnType<typeof postgres>;
  private readonly database: ReturnType<typeof drizzle>;

  constructor(connectionString: string) {
    this.client = postgres(connectionString, {
      max: 5,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    this.database = drizzle(this.client);
  }

  async reset(): Promise<void> {
    await this.client.unsafe(
      `TRUNCATE TABLE ${TABLES_FOR_RESET.map((table) => `"${table}"`).join(", ")} RESTART IDENTITY CASCADE`,
    );
  }

  async seedFixtures(fixtures: readonly SyntheticFixture[]): Promise<void> {
    await this.database
      .insert(ruleVersions)
      .values({
        ruleVersion: RULE_VERSION,
        sourceFreeze: "research/kisan-sahayak/30_BUILD_READY_SPEC.md:2026-08-18",
        basedOnFiles: [
          "05_PMKISAN_STATE_MACHINE.md",
          "06_FAILURE_MODE_DATABASE.md",
          "12_WORKFLOW_ENGINE.md",
        ],
        isActive: true,
      })
      .onConflictDoUpdate({
        target: ruleVersions.ruleVersion,
        set: { isActive: true },
      });

    await this.database
      .insert(failureCatalog)
      .values(
        Object.values(FAILURE_CATALOG).map((failure) => ({
          failureId: failure.failureId,
          failureName: failure.name,
          defaultActorId: failure.defaultActorId,
          evidenceConfidence: failure.confidence,
          canonicalSourceFile: "06_FAILURE_MODE_DATABASE.md",
          claimRefs: [`06:${failure.failureId}`],
          allowedForDeterministicRule: failure.deterministic,
        })),
      )
      .onConflictDoNothing();

    const claims = [
      ...new Set(
        fixtures
          .flatMap((fixture) => fixture.claimRefs)
          .filter((claimRef) => !claimRef.startsWith("_work:"))
          .concat(Object.keys(FAILURE_CATALOG).map((failureId) => `06:${failureId}`)),
      ),
    ];
    await this.database
      .insert(sourceClaimRefs)
      .values(
        claims.map((claimRef) => ({
          claimRef,
          claimClass: "OFFICIAL_FACT_OR_SYNTHETIC_TRACE",
          confidence: "SUPPORTED",
          sourceFile: claimRef.startsWith("03:")
            ? "03_PMKISAN_DOMAIN_MODEL.md"
            : "06_FAILURE_MODE_DATABASE.md",
          implementationConsequence: "May be used only within the documented confidence boundary.",
        })),
      )
      .onConflictDoNothing();

    for (const fixture of fixtures) {
      await this.database
        .insert(syntheticPersonas)
        .values({
          personaId: fixture.persona.personaId,
          dataLabel: "SYNTHETIC",
          displayRole: fixture.persona.displayRole,
          languageCode: fixture.persona.languageCode,
          accessConstraint: fixture.persona.accessConstraint,
          syntheticLocationScope: fixture.persona.syntheticLocationScope,
          scenarioGoal: fixture.persona.scenarioGoal,
        })
        .onConflictDoUpdate({
          target: syntheticPersonas.personaId,
          set: {
            displayRole: fixture.persona.displayRole,
            languageCode: fixture.persona.languageCode,
            accessConstraint: fixture.persona.accessConstraint,
            syntheticLocationScope: fixture.persona.syntheticLocationScope,
            scenarioGoal: fixture.persona.scenarioGoal,
          },
        });

      await this.database
        .insert(syntheticPmkRecords)
        .values(recordValues(fixture, fixture.currentPmkState, fixture.flags))
        .onConflictDoUpdate({
          target: syntheticPmkRecords.pmkRecordId,
          set: recordValues(fixture, fixture.currentPmkState, fixture.flags),
        });
    }
  }

  async listCases(): Promise<KisanSahayakCase[]> {
    const rows = await this.database
      .select({ projection: kisanSahayakCases.caseProjection })
      .from(kisanSahayakCases)
      .orderBy(desc(kisanSahayakCases.updatedAt));
    return rows.map((row) => structuredClone(row.projection));
  }

  async getCase(caseId: string): Promise<KisanSahayakCase | undefined> {
    const [row] = await this.database
      .select({ projection: kisanSahayakCases.caseProjection })
      .from(kisanSahayakCases)
      .where(eq(kisanSahayakCases.caseId, caseId))
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async getCaseByAlias(caseAlias: string): Promise<KisanSahayakCase | undefined> {
    const [row] = await this.database
      .select({ projection: kisanSahayakCases.caseProjection })
      .from(kisanSahayakCases)
      .where(eq(kisanSahayakCases.caseAlias, caseAlias))
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async saveCase(caseState: KisanSahayakCase): Promise<void> {
    const eventHashes = new Map(
      await Promise.all(
        caseState.events.map(
          async (event) => [event.eventId, await sha256(event.payload)] as const,
        ),
      ),
    );
    const statusHash = await sha256(caseState.status);
    const evidenceHash = await sha256(caseState.evidence.map((item) => item.contentHash));
    const fixture = caseState.fixture;
    const eventRows = caseState.events.map((event) => ({
      eventId: event.eventId,
      caseId: event.caseId,
      eventType: event.eventType,
      stateMachine: event.stateMachine,
      fromState: event.fromState,
      toState: event.toState,
      actorId: event.actorId,
      summary: event.summary,
      payloadHash: eventHashes.get(event.eventId) ?? "sha256:missing",
      payloadRedacted: event.payload,
      redactionStatus: event.redactionStatus,
      evidenceRefs: event.evidenceRefs,
      confidence: event.confidence,
      ruleVersion: RULE_VERSION,
      idempotencyKey: event.idempotencyKey,
      createdAt: event.createdAt,
    }));
    const adapterRows = caseState.events.flatMap((event) => {
      const adapterId =
        typeof event.payload.adapterId === "string" ? event.payload.adapterId : undefined;
      return adapterId?.startsWith("mock")
        ? [
            {
              adapterCallId: `ADAPTER-${event.eventId}`,
              caseId: caseState.caseId,
              adapterId,
              adapterLabel: "MOCKED",
              operation: event.eventType,
              requestHash: eventHashes.get(event.eventId) ?? "sha256:missing",
              responseHash: eventHashes.get(event.eventId),
              idempotencyKey: `adapter:${event.idempotencyKey}`,
              resultStatus: "OK",
            },
          ]
        : [];
    });

    await this.database.transaction(async (transaction) => {
      await transaction
        .insert(syntheticPmkRecords)
        .values(recordValues(fixture, caseState.currentPmkState, caseState.status))
        .onConflictDoUpdate({
          target: syntheticPmkRecords.pmkRecordId,
          set: recordValues(fixture, caseState.currentPmkState, caseState.status),
        });

      await transaction
        .insert(kisanSahayakCases)
        .values({
          caseId: caseState.caseId,
          caseAlias: caseState.caseAlias,
          dataLabel: "SYNTHETIC",
          fixtureId: caseState.fixtureId,
          currentCaseState: caseState.currentCaseState,
          linkedPmkRecordId: fixture.pmkRecordId,
          languageCode: caseState.languageCode,
          disclosureVersion: caseState.disclosureVersion,
          disclosureAcceptedAt: caseState.disclosureAcceptedAt,
          activeFailureIds: caseState.activeFailureIds,
          resolvedFailureIds: caseState.resolvedFailureIds,
          unresolvedIssueIds: caseState.unresolvedIssueIds,
          currentRuleVersion: RULE_VERSION,
          caseProjection: caseState,
          createdAt: caseState.createdAt,
          updatedAt: caseState.updatedAt,
        })
        .onConflictDoUpdate({
          target: kisanSahayakCases.caseId,
          set: {
            currentCaseState: caseState.currentCaseState,
            languageCode: caseState.languageCode,
            activeFailureIds: caseState.activeFailureIds,
            resolvedFailureIds: caseState.resolvedFailureIds,
            unresolvedIssueIds: caseState.unresolvedIssueIds,
            caseProjection: caseState,
            updatedAt: caseState.updatedAt,
          },
        });

      await transaction
        .insert(pmkInstallments)
        .values({
          installmentId: `SYNTH-INST-${caseToken(caseState.caseId)}`,
          pmkRecordId: fixture.pmkRecordId,
          installmentPeriod: fixture.installmentPeriod,
          benefitYear: 2026,
          amountInr: 2000,
          paymentStatus: caseState.status.paymentStatus,
          ftoStatus: ftoStatus(caseState.status.paymentStatus),
          sanctionStatus: sanctionStatus(caseState.status.paymentStatus),
          mockBankReturnReason: fixture.mockBankReturnReason,
          creditedAt:
            caseState.status.paymentStatus === "CREDITED_SYNTHETIC" ? caseState.updatedAt : null,
        })
        .onConflictDoUpdate({
          target: [
            pmkInstallments.pmkRecordId,
            pmkInstallments.benefitYear,
            pmkInstallments.installmentPeriod,
          ],
          set: {
            paymentStatus: caseState.status.paymentStatus,
            ftoStatus: ftoStatus(caseState.status.paymentStatus),
            sanctionStatus: sanctionStatus(caseState.status.paymentStatus),
            creditedAt:
              caseState.status.paymentStatus === "CREDITED_SYNTHETIC" ? caseState.updatedAt : null,
          },
        });

      await transaction
        .insert(pmkStatusSnapshots)
        .values({
          snapshotId: `SYNTH-SNAPSHOT-${caseToken(caseState.caseId)}-${statusHash.slice(-8)}`,
          caseId: caseState.caseId,
          pmkRecordId: fixture.pmkRecordId,
          snapshotLabel: "SYNTHETIC",
          statusHash,
          normalizedPayload: {
            record_label: "SYNTHETIC",
            current_pmk_state: caseState.currentPmkState,
            flags: caseState.status,
          },
          redactionStatus: "NOT_NEEDED",
          sourceAdapterId: "mockPmkisanStatus",
        })
        .onConflictDoNothing();

      if (caseState.diagnosis.length > 0) {
        await transaction
          .insert(ruleEvaluations)
          .values(
            caseState.diagnosis.map((output) => ({
              ruleEvaluationId: `${caseState.caseId}:${statusHash.slice(-12)}:${output.ruleId}`,
              caseId: caseState.caseId,
              ruleVersion: RULE_VERSION,
              ruleId: output.ruleId,
              statusHash,
              emittedFailureIds: [output.failureId],
              emittedEventTypes: ["BLOCKER_CLASSIFIED"],
              confidence: output.evidenceConfidence,
              claimRefs: output.claimRefs,
              idempotencyKey: `${caseState.caseId}:${statusHash}:${RULE_VERSION}:${output.ruleId}`,
            })),
          )
          .onConflictDoNothing();
      }

      await transaction.delete(caseFailures).where(eq(caseFailures.caseId, caseState.caseId));
      const outputByFailure = new Map(
        caseState.diagnosis.map((output) => [output.failureId, output] as const),
      );
      const allFailureIds = [
        ...new Set([...caseState.activeFailureIds, ...caseState.resolvedFailureIds]),
      ];
      if (allFailureIds.length > 0) {
        await transaction.insert(caseFailures).values(
          allFailureIds.map((failureId) => {
            const output = outputByFailure.get(failureId);
            return {
              caseFailureId: `${caseState.caseId}:${failureId}`,
              caseId: caseState.caseId,
              failureId,
              status: caseState.activeFailureIds.includes(failureId)
                ? "ACTIVE"
                : "RESOLVED_SYNTHETIC",
              confidence: output?.evidenceConfidence ?? FAILURE_CATALOG[failureId].confidence,
              ruleId: output?.ruleId ?? "RESOLVED_BY_MOCK_ADAPTER",
              resolvedAt: caseState.activeFailureIds.includes(failureId)
                ? null
                : caseState.updatedAt,
            };
          }),
        );
      }

      const existingTasks = await transaction
        .select({ taskId: caseTasks.taskId })
        .from(caseTasks)
        .where(eq(caseTasks.caseId, caseState.caseId));
      if (existingTasks.length > 0) {
        await transaction.delete(taskStatusHistory).where(
          inArray(
            taskStatusHistory.taskId,
            existingTasks.map((task) => task.taskId),
          ),
        );
      }
      await transaction.delete(caseTasks).where(eq(caseTasks.caseId, caseState.caseId));
      if (caseState.tasks.length > 0) {
        await transaction.insert(caseTasks).values(
          caseState.tasks.map((task) => ({
            taskId: task.taskId,
            caseId: task.caseId,
            failureId: task.failureId,
            actorId: task.actorId,
            taskType: task.taskType,
            title: task.title,
            instruction: task.instruction,
            why: task.why,
            whatToCarry: task.whatToCarry,
            whatToAsk: task.whatToAsk,
            expectedNext: task.expectedNext,
            evidenceBasis: task.evidenceBasis,
            claimRefs: task.claimRefs,
            notAllowedCopy: "Never imply official confirmation, eligibility, or payment.",
            ruleVersion: RULE_VERSION,
            status: task.status,
            taskRevision: task.taskRevision,
            idempotencyKey: `${task.caseId}:${task.failureId}:${task.actorId}:${task.taskType}:${RULE_VERSION}`,
            userMarkedAt: task.userMarkedAt,
            adapterAppliedAt: task.adapterAppliedAt,
            updatedAt: caseState.updatedAt,
          })),
        );
      }

      if (eventRows.length > 0) {
        await transaction.insert(workflowEvents).values(eventRows).onConflictDoNothing();
      }
      if (adapterRows.length > 0) {
        await transaction.insert(mockAdapterCalls).values(adapterRows).onConflictDoNothing();
      }

      const historyRows = caseState.tasks.flatMap((task) => {
        const event =
          [...caseState.events]
            .reverse()
            .find(
              (candidate) =>
                candidate.eventType === "USER_MARKED_TASK_DONE" &&
                candidate.payload.taskId === task.taskId,
            ) ?? caseState.events[0];
        return event
          ? [
              {
                taskHistoryId: `${task.taskId}:${task.taskRevision}`,
                taskId: task.taskId,
                fromStatus: null,
                toStatus: task.status,
                eventId: event.eventId,
                changedByActorId: task.userMarkedAt ? "ACT_FARMER_OR_HELPER" : "SYSTEM",
              },
            ]
          : [];
      });
      if (historyRows.length > 0) {
        await transaction.insert(taskStatusHistory).values(historyRows);
      }

      await transaction.delete(evidenceItems).where(eq(evidenceItems.caseId, caseState.caseId));
      if (caseState.evidence.length > 0) {
        await transaction.insert(evidenceItems).values(
          caseState.evidence.map((item) => ({
            evidenceId: item.evidenceId,
            caseId: item.caseId,
            dataLabel: "SYNTHETIC",
            evidenceType: item.evidenceType,
            title: item.title,
            fileName: item.fileName,
            contentHash: item.contentHash,
            redactionStatus: item.redactionStatus,
            extractionMode: item.extractionMode,
            extractedFields: item.extractedFields,
            summaryRedacted: item.summary,
            usefulForFailureIds: item.usefulForFailureIds,
            usefulness: item.usefulness,
            watermark: item.watermark,
            createdAt: item.createdAt,
          })),
        );
      }

      if (caseState.packet) {
        await transaction
          .insert(queryPackets)
          .values({
            packetId: caseState.packet.packetId,
            caseId: caseState.caseId,
            packetLabel: caseState.packet.packetLabel,
            packetVersion: caseState.packet.packetVersion,
            failureIds: caseState.packet.failureIds,
            evidenceHash,
            packetTemplateVersion: "v1",
            ruleVersion: RULE_VERSION,
            idempotencyKey: `${caseState.caseId}:${evidenceHash}:v1:${RULE_VERSION}`,
            packetPayload: jsonRecord(caseState.packet),
            requiresUserReview: true,
            filedStatus: "NOT_FILED_IN_PROTOTYPE",
            createdAt: caseState.packet.createdAt,
          })
          .onConflictDoNothing();
      }

      if (caseState.aiExplanation) {
        const explanation = caseState.aiExplanation;
        await transaction
          .insert(aiExplanations)
          .values({
            aiExplanationId: `AI-${caseState.caseId}`,
            caseId: caseState.caseId,
            promptType: "STATUS_EXPLANATION",
            inputHash: statusHash,
            outputRedacted: jsonRecord(explanation),
            modelLabel: explanation.modelLabel ?? explanation.source,
            citedClaimRefs: explanation.claimRefs,
            confidence: "PROTOTYPE_SYNTHETIC",
            reviewRequired: false,
            latencyMs: explanation.latencyMs,
          })
          .onConflictDoUpdate({
            target: aiExplanations.aiExplanationId,
            set: {
              inputHash: statusHash,
              outputRedacted: jsonRecord(explanation),
              modelLabel: explanation.modelLabel ?? explanation.source,
              citedClaimRefs: explanation.claimRefs,
              latencyMs: explanation.latencyMs,
            },
          });
      }
    });
  }

  async getCitizenAccount(reviewerRunId: string): Promise<SyntheticCitizenAccount | undefined> {
    const [row] = await this.database
      .select({ projection: syntheticCitizenAccounts.accountProjection })
      .from(syntheticCitizenAccounts)
      .where(eq(syntheticCitizenAccounts.reviewerRunId, reviewerRunId))
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async saveCitizenAccount(account: SyntheticCitizenAccount): Promise<void> {
    await this.database
      .insert(syntheticCitizenAccounts)
      .values({
        accountId: account.accountId,
        reviewerRunId: account.reviewerRunId,
        dataLabel: "SYNTHETIC",
        schemaVersion: account.schemaVersion,
        projectionVersion: account.version,
        accountProjection: account,
        createdAt: account.createdAt,
        updatedAt: account.updatedAt,
      })
      .onConflictDoUpdate({
        target: syntheticCitizenAccounts.accountId,
        set: {
          schemaVersion: account.schemaVersion,
          projectionVersion: account.version,
          accountProjection: account,
          updatedAt: account.updatedAt,
        },
      });
  }

  async listServiceRequests(reviewerRunId: string): Promise<SyntheticServiceRequest[]> {
    const rows = await this.database
      .select({ projection: syntheticServiceRequests.requestProjection })
      .from(syntheticServiceRequests)
      .where(eq(syntheticServiceRequests.reviewerRunId, reviewerRunId))
      .orderBy(desc(syntheticServiceRequests.updatedAt));
    return rows.map((row) => structuredClone(row.projection));
  }

  async getServiceRequest(
    reviewerRunId: string,
    serviceRequestId: string,
  ): Promise<SyntheticServiceRequest | undefined> {
    const [row] = await this.database
      .select({ projection: syntheticServiceRequests.requestProjection })
      .from(syntheticServiceRequests)
      .where(
        and(
          eq(syntheticServiceRequests.reviewerRunId, reviewerRunId),
          eq(syntheticServiceRequests.serviceRequestId, serviceRequestId),
        ),
      )
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async saveServiceRequest(request: SyntheticServiceRequest): Promise<void> {
    await this.database
      .insert(syntheticServiceRequests)
      .values({
        serviceRequestId: request.serviceRequestId,
        accountId: request.accountId,
        reviewerRunId: request.reviewerRunId,
        dataLabel: "SYNTHETIC",
        schemaVersion: request.schemaVersion,
        projectionVersion: request.version,
        requestType: request.type,
        serviceId: request.serviceId,
        status: request.status,
        filingStatus: request.filedStatus,
        submissionChannel: request.submissionChannel,
        idempotencyKey: request.idempotencyKey,
        requestProjection: request,
        createdAt: request.createdAt,
        updatedAt: request.updatedAt,
      })
      .onConflictDoUpdate({
        target: syntheticServiceRequests.serviceRequestId,
        set: {
          schemaVersion: request.schemaVersion,
          projectionVersion: request.version,
          status: request.status,
          requestProjection: request,
          updatedAt: request.updatedAt,
        },
      });
  }

  async getSmsSession(phoneHash: string): Promise<SmsSession | undefined> {
    const [row] = await this.database
      .select({ projection: smsSessions.sessionProjection })
      .from(smsSessions)
      .where(eq(smsSessions.phoneHash, phoneHash))
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async getSmsSessionById(sessionId: string): Promise<SmsSession | undefined> {
    const [row] = await this.database
      .select({ projection: smsSessions.sessionProjection })
      .from(smsSessions)
      .where(eq(smsSessions.smsSessionId, sessionId))
      .limit(1);
    return row ? structuredClone(row.projection) : undefined;
  }

  async listSmsSessions(): Promise<SmsSession[]> {
    const rows = await this.database
      .select({ projection: smsSessions.sessionProjection })
      .from(smsSessions)
      .orderBy(desc(smsSessions.expiresAt));
    return rows.map((row) => structuredClone(row.projection));
  }

  async saveSmsSession(session: SmsSession): Promise<void> {
    const messagesWithHash = await Promise.all(
      session.messages.map(async (message) => ({
        message,
        bodyHash: await sha256(message.body),
      })),
    );
    await this.database.transaction(async (transaction) => {
      await transaction
        .insert(smsContacts)
        .values({
          phoneHash: session.phoneHash,
          contactLabel: "SYNTHETIC_SMS_CONTACT",
          languageCode: session.languageCode,
          optInStatus: session.optInStatus,
          optInSource: "WEB_DEMO",
          optInAt: session.optInStatus === "OPTED_IN" ? new Date().toISOString() : null,
          optOutAt: session.optInStatus === "OPTED_OUT" ? new Date().toISOString() : null,
          suppressionReason: session.optInStatus === "OPTED_OUT" ? "STOP" : null,
        })
        .onConflictDoUpdate({
          target: smsContacts.phoneHash,
          set: {
            languageCode: session.languageCode,
            optInStatus: session.optInStatus,
            optOutAt: session.optInStatus === "OPTED_OUT" ? new Date().toISOString() : null,
            suppressionReason: session.optInStatus === "OPTED_OUT" ? "STOP" : null,
          },
        });

      await transaction
        .insert(smsSessions)
        .values({
          smsSessionId: session.smsSessionId,
          phoneHash: session.phoneHash,
          caseId: session.caseId,
          caseAlias: session.caseAlias,
          currentSmsState: session.currentSmsState,
          languageCode: session.languageCode,
          expiresAt: session.expiresAt,
          lastInboundAt: lastMessageAt(session, "INBOUND"),
          lastOutboundAt: lastMessageAt(session, "OUTBOUND"),
          unknownCommandCount: session.unknownCommandCount,
          rateLimitBucket: `DEMO:${session.caseAlias}`,
          pendingTaskId: session.pendingTaskId,
          processedProviderMessageIds: session.processedProviderMessageIds,
          sessionProjection: session,
        })
        .onConflictDoUpdate({
          target: smsSessions.smsSessionId,
          set: {
            currentSmsState: session.currentSmsState,
            languageCode: session.languageCode,
            expiresAt: session.expiresAt,
            lastInboundAt: lastMessageAt(session, "INBOUND"),
            lastOutboundAt: lastMessageAt(session, "OUTBOUND"),
            unknownCommandCount: session.unknownCommandCount,
            pendingTaskId: session.pendingTaskId,
            processedProviderMessageIds: session.processedProviderMessageIds,
            sessionProjection: session,
          },
        });

      await transaction
        .delete(smsMessages)
        .where(eq(smsMessages.smsSessionId, session.smsSessionId));
      if (messagesWithHash.length > 0) {
        await transaction.insert(smsMessages).values(
          messagesWithHash.map(({ message, bodyHash }) => ({
            smsMessageId: message.smsMessageId,
            smsSessionId: message.smsSessionId,
            provider: message.provider,
            providerMessageId: message.providerMessageId,
            direction: message.direction,
            templateId: message.templateId,
            renderedBodyHash: bodyHash,
            segmentCount: message.body.length <= 160 ? 1 : 2,
            deliveryState: message.deliveryState,
            parsedIntent: message.parsedIntent,
            safetyResult: message.safetyResult,
            createdAt: message.createdAt,
            updatedAt: message.createdAt,
          })),
        );
        const webhookRows = messagesWithHash
          .filter(({ message }) => message.direction === "INBOUND")
          .map(({ message, bodyHash }) => ({
            smsWebhookEventId: `WEBHOOK-${message.smsMessageId}`,
            provider: message.provider,
            providerEventId: message.providerMessageId,
            providerMessageId: message.providerMessageId,
            eventType: "INBOUND_RECEIVED",
            rawPayloadHash: bodyHash,
            idempotencyStatus: "PROCESSED",
            receivedAt: message.createdAt,
            processedAt: message.createdAt,
          }));
        if (webhookRows.length > 0) {
          await transaction.insert(smsWebhookEvents).values(webhookRows).onConflictDoNothing();
        }
      }
    });
  }

  async reserveIdempotencyResult(
    key: string,
    operation: string,
    requestHash: string,
  ): Promise<IdempotencyReservation> {
    await this.database
      .delete(apiIdempotencyKeys)
      .where(lt(apiIdempotencyKeys.expiresAt, new Date().toISOString()));
    const inserted = await this.database
      .insert(apiIdempotencyKeys)
      .values({
        idempotencyKey: key,
        operation,
        requestHash,
        status: "IN_PROGRESS",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      })
      .onConflictDoNothing()
      .returning({ key: apiIdempotencyKeys.idempotencyKey });
    if (inserted.length > 0) {
      return { state: "CLAIMED" };
    }

    const [row] = await this.database
      .select({
        requestHash: apiIdempotencyKeys.requestHash,
        status: apiIdempotencyKeys.status,
        response: apiIdempotencyKeys.responsePayload,
      })
      .from(apiIdempotencyKeys)
      .where(eq(apiIdempotencyKeys.idempotencyKey, key))
      .limit(1);
    if (!row || row.requestHash !== requestHash) {
      return { state: "MISMATCH" };
    }
    return row.status === "COMPLETED"
      ? { state: "COMPLETED", response: row.response }
      : { state: "IN_PROGRESS" };
  }

  async completeIdempotencyResult(
    key: string,
    requestHash: string,
    response: unknown,
  ): Promise<void> {
    const responsePayload = jsonRecord(response);
    await this.database
      .update(apiIdempotencyKeys)
      .set({
        responseHash: await sha256(responsePayload),
        responsePayload,
        status: "COMPLETED",
        updatedAt: new Date().toISOString(),
      })
      .where(
        and(
          eq(apiIdempotencyKeys.idempotencyKey, key),
          eq(apiIdempotencyKeys.requestHash, requestHash),
        ),
      );
  }

  async releaseIdempotencyResult(key: string, requestHash: string): Promise<void> {
    await this.database
      .delete(apiIdempotencyKeys)
      .where(
        and(
          eq(apiIdempotencyKeys.idempotencyKey, key),
          eq(apiIdempotencyKeys.requestHash, requestHash),
          eq(apiIdempotencyKeys.status, "IN_PROGRESS"),
        ),
      );
  }

  async health(): Promise<RepositoryHealth> {
    try {
      await this.client`SELECT 1 AS ready`;
      const [caseCount] = await this.database.select({ value: count() }).from(kisanSahayakCases);
      const [sessionCount] = await this.database.select({ value: count() }).from(smsSessions);
      return {
        storage: "POSTGRESQL_HYPERDRIVE",
        ready: true,
        caseCount: Number(caseCount?.value ?? 0),
        sessionCount: Number(sessionCount?.value ?? 0),
        detail: "PostgreSQL system of record connected through Cloudflare Hyperdrive.",
      };
    } catch {
      return {
        storage: "POSTGRESQL_HYPERDRIVE",
        ready: false,
        caseCount: 0,
        sessionCount: 0,
        detail: "PostgreSQL via Hyperdrive is unavailable.",
      };
    }
  }
}

function recordValues(
  fixture: SyntheticFixture,
  currentPmkState: KisanSahayakCase["currentPmkState"],
  flags: KisanSahayakCase["status"],
) {
  return {
    pmkRecordId: fixture.pmkRecordId,
    dataLabel: "SYNTHETIC" as const,
    fixtureId: fixture.fixtureId,
    fixtureVersion: fixture.fixtureVersion,
    currentPmkState,
    stateCode: fixture.stateScope?.stateCode,
    statePilot: fixture.stateScope?.statePilot,
    pilotWarning: fixture.stateScope?.pilotWarning,
    registrationStatus: flags.registrationStatus,
    stateVerificationStatus: flags.stateVerificationStatus,
    landSeedingStatus: flags.landSeedingStatus,
    eKycStatus: flags.eKycStatus,
    aadhaarBankStatus: flags.aadhaarBankStatus,
    physicalVerificationStatus: flags.physicalVerificationStatus,
    paymentStatus: flags.paymentStatus,
    bankAccountStatus: flags.bankAccountStatus,
    aadhaarStatus: flags.aadhaarStatus,
    exclusionStatus: flags.exclusionStatus,
    userVisibleCredit: flags.userVisibleCredit,
    syntheticPersonaId: fixture.persona.personaId,
    updatedAt: new Date().toISOString(),
  };
}

function ftoStatus(paymentStatus: KisanSahayakCase["status"]["paymentStatus"]): string {
  if (
    [
      "FTO_SIGNED",
      "SANCTION_ISSUED",
      "PFMS_PROCESSING",
      "BANK_RESPONSE_PENDING",
      "CREDITED_SYNTHETIC",
      "RETURNED",
      "REJECTED",
      "FAILED",
    ].includes(paymentStatus)
  ) {
    return "SIGNED";
  }
  return paymentStatus === "FTO_PENDING" ? "PENDING" : "NOT_READY";
}

function sanctionStatus(paymentStatus: KisanSahayakCase["status"]["paymentStatus"]): string {
  return [
    "SANCTION_ISSUED",
    "PFMS_PROCESSING",
    "BANK_RESPONSE_PENDING",
    "CREDITED_SYNTHETIC",
    "RETURNED",
    "REJECTED",
    "FAILED",
  ].includes(paymentStatus)
    ? "ISSUED"
    : "NOT_ISSUED";
}

function lastMessageAt(session: SmsSession, direction: "INBOUND" | "OUTBOUND"): string | null {
  return (
    [...session.messages].reverse().find((message) => message.direction === direction)?.createdAt ??
    null
  );
}

function jsonRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return structuredClone(value as Record<string, unknown>);
  }
  return { value };
}

function caseToken(caseId: string): string {
  return caseId.replace(/^SYNTH-CASE-/, "");
}
