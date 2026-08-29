import type { LanguageCode, SmsSession } from "@ks/domain";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import {
  ApiClientError,
  type CaseDetail,
  type CaseSummary,
  type DashboardData,
  type FixtureSummary,
  ksApi,
  type ReviewerAccess,
  storeReviewerAccess,
} from "../lib/api";

interface ConversationInterpretation {
  originalText: string;
  intent: string;
  intentLabel: string;
  languageCode: LanguageCode;
  languageLabel: string;
  confidence: number;
  source: string;
  receivedAt: string;
}

interface DemoContextValue {
  fixtures: FixtureSummary[];
  cases: CaseSummary[];
  dashboard?: DashboardData;
  activeCase?: CaseDetail;
  session?: SmsSession;
  interpretation?: ConversationInterpretation;
  reviewer?: ReviewerAccess;
  authenticated: boolean;
  loading: boolean;
  action: string;
  error: string;
  initializeDemo: (
    fixtureId?: string,
    languageCode?: LanguageCode,
    runIdOverride?: string,
  ) => Promise<CaseDetail>;
  selectCase: (caseIdOrAlias: string) => Promise<CaseDetail>;
  sendMessage: (body: string) => Promise<void>;
  markTaskDone: (taskId: string) => Promise<void>;
  applyMockTask: (taskId: string, adapterId: string) => Promise<void>;
  advancePayment: () => Promise<void>;
  advancePaymentStep: () => Promise<void>;
  generatePacket: () => Promise<void>;
  uploadEvidence: (
    fileName: string,
    mediaType: "text/plain" | "application/json" | "text/markdown",
    content: string,
  ) => Promise<void>;
  restartConversation: () => Promise<void>;
  switchLanguage: (languageCode: LanguageCode) => Promise<void>;
  resetDemo: () => Promise<ReviewerAccess>;
  refresh: () => Promise<void>;
  clearError: () => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const publicRoute =
    location.pathname === "/" ||
    location.pathname === "/about-safety" ||
    location.pathname === "/login";
  const [reviewer, setReviewer] = useState<ReviewerAccess | undefined>();
  const [fixtures, setFixtures] = useState<FixtureSummary[]>([]);
  const cases: CaseSummary[] = [];
  const dashboard: DashboardData | undefined = undefined;
  const [activeCase, setActiveCase] = useState<CaseDetail>();
  const [session, setSession] = useState<SmsSession>();
  const [interpretation, setInterpretation] = useState<ConversationInterpretation>();
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState("Loading synthetic demo");
  const [error, setError] = useState("");
  const activeCaseRef = useRef<CaseDetail | undefined>(undefined);
  const sessionRef = useRef<SmsSession | undefined>(undefined);
  const caseGenerationRef = useRef(0);
  const reviewerGenerationRef = useRef(0);

  const commitCaseContext = useCallback(
    (nextCase: CaseDetail | undefined, nextSession: SmsSession | undefined) => {
      if (nextCase && nextSession && nextCase.caseId !== nextSession.caseId) {
        throw new Error("The synthetic case and SMS session did not match.");
      }
      activeCaseRef.current = nextCase;
      sessionRef.current = nextSession;
      setActiveCase(nextCase);
      setSession(nextSession);
    },
    [],
  );

  const beginCaseSelection = useCallback(() => {
    const generation = ++caseGenerationRef.current;
    commitCaseContext(undefined, undefined);
    setInterpretation(undefined);
    return generation;
  }, [commitCaseContext]);

  const handleError = useCallback((caught: unknown) => {
    const message =
      caught instanceof ApiClientError
        ? caught.safeUserMessage
        : caught instanceof Error
          ? caught.message
          : "The synthetic demo could not complete that step.";
    setError(message);
  }, []);

  const refresh = useCallback(async () => {
    const generation = caseGenerationRef.current;
    const targetCase = activeCaseRef.current;
    const targetSession = sessionRef.current;
    setLoading(true);
    try {
      const nextCase = targetCase ? await ksApi.case(targetCase.caseId) : undefined;
      const nextSession = targetSession
        ? await ksApi.smsSessionForCase(targetSession.caseId)
        : undefined;
      if (generation !== caseGenerationRef.current) {
        return;
      }
      assertCaseContextMatches(nextCase, nextSession, targetCase?.caseId);
      commitCaseContext(nextCase, nextSession);
    } catch (caught) {
      if (generation === caseGenerationRef.current) {
        handleError(caught);
      }
    } finally {
      if (generation === caseGenerationRef.current) {
        setLoading(false);
        setAction("");
      }
    }
  }, [commitCaseContext, handleError]);

  useEffect(() => {
    if (publicRoute || !reviewer) {
      setLoading(false);
      setAction("");
      return;
    }
    let cancelled = false;
    const bootstrap = async () => {
      try {
        const nextFixtures = await ksApi.fixtures();
        if (!cancelled) {
          setFixtures(nextFixtures);
        }
      } catch (caught) {
        if (!cancelled) {
          handleError(caught);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setAction("");
        }
      }
    };
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [handleError, publicRoute, reviewer]);

  const initializeDemo = useCallback(
    async (
      fixtureId = "SYNTH-PMK-001",
      languageCode: LanguageCode = "hi-Latn",
      runIdOverride?: string,
    ) => {
      const generation = beginCaseSelection();
      setLoading(true);
      setAction("Preparing synthetic case and SMS simulator");
      setError("");
      try {
        if (!reviewer) {
          throw new Error("Sign in with the synthetic reviewer account first.");
        }
        const runId = runIdOverride ?? reviewer.runId;
        const nextCase = await ksApi.createCase(fixtureId, languageCode, runId);
        assertCurrentCaseGeneration(generation, caseGenerationRef);
        const nextSession = await ksApi.createSmsSession(
          nextCase.caseId,
          phoneHashFor(runId, fixtureId),
          languageCode,
        );
        assertCurrentCaseGeneration(generation, caseGenerationRef);
        const detailed = await ksApi.case(nextCase.caseId);
        assertCurrentCaseGeneration(generation, caseGenerationRef);
        assertCaseContextMatches(detailed, nextSession, nextCase.caseId);
        commitCaseContext(detailed, nextSession);
        setInterpretation(undefined);
        return detailed;
      } catch (caught) {
        if (generation === caseGenerationRef.current) {
          commitCaseContext(undefined, undefined);
          handleError(caught);
        }
        throw caught;
      } finally {
        if (generation === caseGenerationRef.current) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [beginCaseSelection, commitCaseContext, handleError, reviewer],
  );

  const selectCase = useCallback(
    async (caseIdOrAlias: string) => {
      const requestedIdentifier = caseIdOrAlias.trim();
      const generation = beginCaseSelection();
      setLoading(true);
      setAction("Loading synthetic case");
      setError("");
      try {
        const detailed = await ksApi.case(requestedIdentifier);
        assertCurrentCaseGeneration(generation, caseGenerationRef);
        if (!caseMatchesIdentifier(detailed, requestedIdentifier)) {
          throw new CaseSelectionMismatchError();
        }
        const nextSession = await ksApi.smsSessionForCase(detailed.caseId);
        assertCurrentCaseGeneration(generation, caseGenerationRef);
        assertCaseContextMatches(detailed, nextSession, detailed.caseId);
        commitCaseContext(detailed, nextSession);
        return detailed;
      } catch (caught) {
        if (generation === caseGenerationRef.current) {
          commitCaseContext(undefined, undefined);
          handleError(caught);
        }
        throw caught;
      } finally {
        if (generation === caseGenerationRef.current) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [beginCaseSelection, commitCaseContext, handleError],
  );

  const sendMessage = useCallback(
    async (body: string) => {
      setLoading(true);
      setAction("Understanding message and evaluating dependencies");
      setError("");
      let generation = caseGenerationRef.current;
      try {
        let currentCase = activeCaseRef.current;
        let currentSession = sessionRef.current;
        if (!currentCase || !currentSession) {
          currentCase = await initializeDemo();
          currentSession = sessionRef.current;
          generation = caseGenerationRef.current;
        }
        if (!currentSession) {
          throw new Error("The synthetic SMS session is not ready.");
        }
        assertCaseContextMatches(currentCase, currentSession, currentCase.caseId);
        const targetCaseId = currentCase.caseId;
        const response = await ksApi.sendSms(
          body,
          currentCase.fixtureId,
          currentSession.phoneHash ?? phoneHashFor(reviewer?.runId ?? "", currentCase.fixtureId),
          currentSession.languageCode,
        );
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        if (response.caseState.caseId !== targetCaseId) {
          throw new CaseSelectionMismatchError();
        }
        assertCaseContextMatches(undefined, response.session, targetCaseId);
        const detailed = await ksApi.case(response.caseState.caseId);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        assertCaseContextMatches(detailed, response.session, targetCaseId);
        commitCaseContext(detailed, response.session);
        setInterpretation({
          originalText:
            response.inbound.safetyResult === "BLOCKED"
              ? "Sensitive details blocked before processing"
              : body,
          intent: response.parsedIntent,
          intentLabel: intentLabel(response.parsedIntent),
          languageCode: response.languageCode,
          languageLabel: languageLabel(response.languageCode),
          confidence: response.intentConfidence,
          source: response.aiIntentSource,
          receivedAt: response.inbound.createdAt,
        });
      } catch (caught) {
        if (generation === caseGenerationRef.current && !isSupersededCaseOperation(caught)) {
          handleError(caught);
        }
        throw caught;
      } finally {
        if (generation === caseGenerationRef.current) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [commitCaseContext, handleError, initializeDemo, reviewer?.runId],
  );

  const applyCaseMutation = useCallback(
    async (
      label: string,
      mutation: (caseId: string, caseDetail: CaseDetail) => Promise<unknown>,
    ) => {
      const targetCase = activeCaseRef.current;
      if (!targetCase) {
        return;
      }
      const generation = caseGenerationRef.current;
      const targetCaseId = targetCase.caseId;
      setLoading(true);
      setAction(label);
      setError("");
      try {
        await mutation(targetCaseId, targetCase);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        const nextCase = await ksApi.case(targetCaseId);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        const nextSession = await ksApi.smsSessionForCase(targetCaseId);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        assertCaseContextMatches(nextCase, nextSession, targetCaseId);
        commitCaseContext(nextCase, nextSession);
      } catch (caught) {
        if (
          generation === caseGenerationRef.current &&
          activeCaseRef.current?.caseId === targetCaseId &&
          !isSupersededCaseOperation(caught)
        ) {
          handleError(caught);
        }
      } finally {
        if (
          generation === caseGenerationRef.current &&
          activeCaseRef.current?.caseId === targetCaseId
        ) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [commitCaseContext, handleError],
  );

  const markTaskDone = useCallback(
    async (taskId: string) => {
      await applyCaseMutation("Recording user self-report", async (caseId, targetCase) => {
        const requestedTask = targetCase.tasks.find((task) => task.taskId === taskId);
        if (!requestedTask) {
          throw new Error("That recovery task does not belong to the active synthetic case.");
        }
        const latestCase = await ksApi.case(caseId);
        const latestTask =
          latestCase.tasks.find((task) => task.taskId === taskId) ??
          latestCase.tasks.find((task) => task.failureId === requestedTask.failureId);
        if (!latestTask) {
          throw new Error("That recovery task is no longer available in the current case.");
        }
        if (latestTask.status === "MARKED_DONE_BY_USER" || latestTask.status === "CLOSED") {
          return;
        }
        if (latestTask.status !== "OPEN" && latestTask.status !== "IN_PROGRESS") {
          return;
        }
        await ksApi.markTaskDone(latestTask.taskId);
      });
    },
    [applyCaseMutation],
  );

  const applyMockTask = useCallback(
    async (taskId: string, adapterId: string) => {
      await applyCaseMutation(
        "Running separate mocked status recheck",
        async (caseId, targetCase) => {
          const requestedTask = targetCase.tasks.find((task) => task.taskId === taskId);
          if (!requestedTask) {
            throw new Error("That recovery task does not belong to the active synthetic case.");
          }
          const latestCase = await ksApi.case(caseId);
          const latestTask =
            latestCase.tasks.find((task) => task.taskId === taskId) ??
            latestCase.tasks.find((task) => task.failureId === requestedTask.failureId);
          if (!latestTask) {
            throw new Error("That recovery task is no longer available in the current case.");
          }
          if (latestTask.status === "CLOSED" && latestTask.adapterAppliedAt) {
            return;
          }
          if (latestTask.status !== "MARKED_DONE_BY_USER" && latestTask.status !== "CLOSED") {
            return;
          }
          await ksApi.applyMockTask(caseId, latestTask.taskId, adapterId);
        },
      );
    },
    [applyCaseMutation],
  );

  const advancePayment = useCallback(async () => {
    await applyCaseMutation("Advancing the mocked payment timeline", (caseId) =>
      ksApi.advancePayment(caseId),
    );
  }, [applyCaseMutation]);

  const advancePaymentStep = useCallback(async () => {
    await applyCaseMutation("Advancing one mocked payment stage", (caseId) =>
      ksApi.advancePaymentStep(caseId),
    );
  }, [applyCaseMutation]);

  const generatePacket = useCallback(async () => {
    await applyCaseMutation("Generating draft-only synthetic packet", (caseId) =>
      ksApi.generatePacket(caseId),
    );
  }, [applyCaseMutation]);

  const uploadEvidence = useCallback(
    async (
      fileName: string,
      mediaType: "text/plain" | "application/json" | "text/markdown",
      content: string,
    ) => {
      await applyCaseMutation("Safety-scanning synthetic evidence", (caseId) =>
        ksApi.uploadEvidence(caseId, fileName, mediaType, content),
      );
    },
    [applyCaseMutation],
  );

  const restartConversation = useCallback(async () => {
    const targetCase = activeCaseRef.current;
    const targetSession = sessionRef.current;
    if (!targetCase || !targetSession) {
      return;
    }
    const generation = caseGenerationRef.current;
    const targetCaseId = targetCase.caseId;
    assertCaseContextMatches(targetCase, targetSession, targetCaseId);
    setLoading(true);
    setAction("Restarting synthetic conversation");
    try {
      const nextSession = await ksApi.restartSession(targetSession.smsSessionId);
      assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
      const nextCase = await ksApi.case(targetCaseId);
      assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
      assertCaseContextMatches(nextCase, nextSession, targetCaseId);
      commitCaseContext(nextCase, nextSession);
    } catch (caught) {
      if (
        generation === caseGenerationRef.current &&
        activeCaseRef.current?.caseId === targetCaseId &&
        !isSupersededCaseOperation(caught)
      ) {
        handleError(caught);
      }
    } finally {
      if (
        generation === caseGenerationRef.current &&
        activeCaseRef.current?.caseId === targetCaseId
      ) {
        setLoading(false);
        setAction("");
      }
    }
  }, [commitCaseContext, handleError]);

  const switchLanguage = useCallback(
    async (languageCode: LanguageCode) => {
      const targetCase = activeCaseRef.current;
      const targetSession = sessionRef.current;
      if (!targetCase || !targetSession) {
        return;
      }
      const generation = caseGenerationRef.current;
      const targetCaseId = targetCase.caseId;
      assertCaseContextMatches(targetCase, targetSession, targetCaseId);
      setLoading(true);
      setAction("Switching SMS template language");
      try {
        const nextSession = await ksApi.switchLanguage(targetSession.smsSessionId, languageCode);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        const nextCase = await ksApi.case(targetCaseId);
        assertCurrentCaseTarget(generation, targetCaseId, caseGenerationRef, activeCaseRef);
        assertCaseContextMatches(nextCase, nextSession, targetCaseId);
        commitCaseContext(nextCase, nextSession);
      } catch (caught) {
        if (
          generation === caseGenerationRef.current &&
          activeCaseRef.current?.caseId === targetCaseId &&
          !isSupersededCaseOperation(caught)
        ) {
          handleError(caught);
        }
      } finally {
        if (
          generation === caseGenerationRef.current &&
          activeCaseRef.current?.caseId === targetCaseId
        ) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [commitCaseContext, handleError],
  );

  const resetDemo = useCallback(async () => {
    const reviewerGeneration = ++reviewerGenerationRef.current;
    ++caseGenerationRef.current;
    commitCaseContext(undefined, undefined);
    setInterpretation(undefined);
    setLoading(true);
    setAction("Starting a fresh isolated synthetic run");
    setError("");
    try {
      const nextReviewer = await ksApi.resetReviewerRun();
      if (reviewerGeneration !== reviewerGenerationRef.current) {
        throw new SupersededCaseOperationError();
      }
      storeReviewerAccess(nextReviewer);
      setReviewer(nextReviewer);
      return nextReviewer;
    } catch (caught) {
      if (reviewerGeneration === reviewerGenerationRef.current) {
        handleError(caught);
      }
    } finally {
      if (reviewerGeneration === reviewerGenerationRef.current) {
        setLoading(false);
        setAction("");
      }
    }
    throw new Error("The synthetic reviewer run could not be reset.");
  }, [commitCaseContext, handleError]);

  const login = useCallback(
    async (username: string, password: string) => {
      const reviewerGeneration = ++reviewerGenerationRef.current;
      ++caseGenerationRef.current;
      commitCaseContext(undefined, undefined);
      setInterpretation(undefined);
      setLoading(true);
      setAction("Opening a fresh synthetic reviewer session");
      setError("");
      try {
        const nextReviewer = await ksApi.login(username, password);
        if (reviewerGeneration !== reviewerGenerationRef.current) {
          throw new SupersededCaseOperationError();
        }
        storeReviewerAccess(nextReviewer);
        setReviewer(nextReviewer);
      } catch (caught) {
        if (reviewerGeneration === reviewerGenerationRef.current) {
          storeReviewerAccess(undefined);
          setReviewer(undefined);
          handleError(caught);
        }
        throw caught;
      } finally {
        if (reviewerGeneration === reviewerGenerationRef.current) {
          setLoading(false);
          setAction("");
        }
      }
    },
    [commitCaseContext, handleError],
  );

  const logout = useCallback(() => {
    ++reviewerGenerationRef.current;
    ++caseGenerationRef.current;
    storeReviewerAccess(undefined);
    setReviewer(undefined);
    commitCaseContext(undefined, undefined);
    setInterpretation(undefined);
    setLoading(false);
    setAction("");
    setError("");
  }, [commitCaseContext]);

  const value: DemoContextValue = {
    fixtures,
    cases,
    dashboard,
    activeCase,
    session,
    interpretation,
    reviewer,
    authenticated: Boolean(reviewer),
    loading,
    action,
    error,
    initializeDemo,
    selectCase,
    sendMessage,
    markTaskDone,
    applyMockTask,
    advancePayment,
    advancePaymentStep,
    generatePacket,
    uploadEvidence,
    restartConversation,
    switchLanguage,
    resetDemo,
    refresh,
    login,
    logout,
    clearError: () => setError(""),
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used inside DemoProvider.");
  }
  return context;
}

function phoneHashFor(runId: string, fixtureId: string): string {
  return `PHONE-HASH-DEMO-${runId}-${fixtureId.slice(-3)}`;
}

function intentLabel(intent: string): string {
  const labels: Record<string, string> = {
    PAYMENT_NOT_RECEIVED: "Payment not received",
    INTENT_PAYMENT_STOPPED: "Payment not received",
    EKYC_HELP: "eKYC help",
    INTENT_EKYC: "eKYC help",
    BANK_MAPPING_HELP: "Bank DBT mapping help",
    INTENT_BANK_MAPPING: "Bank DBT mapping help",
    LAND_SEEDING_HELP: "Land verification help",
    INTENT_LAND_SEEDING: "Land verification help",
    DONE_EKYC: "eKYC step self-reported complete",
    DONE_BANK: "Bank step self-reported complete",
    DONE_LAND: "Land step self-reported complete",
    DONE: "Current step self-reported complete",
    CHECK: "Recheck requested",
    STATUS: "Status requested",
    HELP: "Help requested",
    STOP: "Stop messages",
    SENSITIVE_INPUT: "Sensitive details blocked",
    UNKNOWN: "Needs clarification",
  };
  return labels[intent] ?? intent.toLowerCase().replaceAll("_", " ");
}

function languageLabel(languageCode: LanguageCode): string {
  if (languageCode === "hi") {
    return "Hindi";
  }
  return languageCode === "hi-Latn" ? "Hinglish / Roman Hindi" : "English";
}

class SupersededCaseOperationError extends Error {
  constructor() {
    super("A newer synthetic case operation replaced this request.");
    this.name = "SupersededCaseOperationError";
  }
}

class CaseSelectionMismatchError extends Error {
  constructor() {
    super("The returned synthetic case did not match the requested case.");
    this.name = "CaseSelectionMismatchError";
  }
}

function isSupersededCaseOperation(caught: unknown): boolean {
  return caught instanceof Error && caught.name === "SupersededCaseOperationError";
}

function assertCurrentCaseGeneration(
  generation: number,
  generationRef: { readonly current: number },
): void {
  if (generation !== generationRef.current) {
    throw new SupersededCaseOperationError();
  }
}

function assertCurrentCaseTarget(
  generation: number,
  caseId: string,
  generationRef: { readonly current: number },
  activeCaseRef: { readonly current: CaseDetail | undefined },
): void {
  assertCurrentCaseGeneration(generation, generationRef);
  if (activeCaseRef.current?.caseId !== caseId) {
    throw new SupersededCaseOperationError();
  }
}

function assertCaseContextMatches(
  caseDetail: CaseDetail | undefined,
  smsSession: SmsSession | undefined,
  expectedCaseId?: string,
): void {
  if (
    (expectedCaseId && caseDetail && caseDetail.caseId !== expectedCaseId) ||
    (expectedCaseId && smsSession && smsSession.caseId !== expectedCaseId) ||
    (caseDetail && smsSession && caseDetail.caseId !== smsSession.caseId)
  ) {
    throw new CaseSelectionMismatchError();
  }
}

function caseMatchesIdentifier(caseDetail: CaseDetail, identifier: string): boolean {
  return caseDetail.caseId === identifier || caseDetail.caseAlias === identifier;
}
