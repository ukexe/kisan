import type { LanguageCode, SmsSession } from "@ks/domain";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";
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
    setLoading(true);
    try {
      if (activeCase) {
        setActiveCase(await ksApi.case(activeCase.caseId));
      }
      if (session) {
        setSession(await ksApi.smsSessionForCase(session.caseId));
      }
    } catch (caught) {
      handleError(caught);
    } finally {
      setLoading(false);
      setAction("");
    }
  }, [activeCase, handleError, session]);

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
      setLoading(true);
      setAction("Preparing synthetic case and SMS simulator");
      setError("");
      try {
        if (!reviewer) {
          throw new Error("Sign in with the synthetic reviewer account first.");
        }
        const runId = runIdOverride ?? reviewer.runId;
        const nextCase = await ksApi.createCase(fixtureId, languageCode, runId);
        const nextSession = await ksApi.createSmsSession(
          nextCase.caseId,
          phoneHashFor(runId, fixtureId),
          languageCode,
        );
        const detailed = await ksApi.case(nextCase.caseId);
        setActiveCase(detailed);
        setSession(nextSession);
        setInterpretation(undefined);
        return detailed;
      } catch (caught) {
        setActiveCase(undefined);
        setSession(undefined);
        handleError(caught);
        throw caught;
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [handleError, reviewer],
  );

  const selectCase = useCallback(
    async (caseIdOrAlias: string) => {
      setLoading(true);
      setAction("Loading synthetic case");
      setError("");
      try {
        const detailed = await ksApi.case(caseIdOrAlias);
        setActiveCase(detailed);
        setSession(await ksApi.smsSessionForCase(detailed.caseId));
        return detailed;
      } catch (caught) {
        setActiveCase(undefined);
        setSession(undefined);
        handleError(caught);
        throw caught;
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [handleError],
  );

  const sendMessage = useCallback(
    async (body: string) => {
      setLoading(true);
      setAction("Understanding message and evaluating dependencies");
      setError("");
      try {
        let currentCase = activeCase;
        let currentSession = session;
        if (!currentCase || !currentSession) {
          currentCase = await initializeDemo();
          currentSession = await ksApi.smsSessionForCase(currentCase.caseId);
        }
        const response = await ksApi.sendSms(
          body,
          currentCase?.fixtureId ?? "SYNTH-PMK-001",
          currentSession?.phoneHash ??
            phoneHashFor(reviewer?.runId ?? "", currentCase?.fixtureId ?? "SYNTH-PMK-001"),
          currentSession?.languageCode ?? "hi-Latn",
        );
        setSession(response.session);
        setActiveCase(await ksApi.case(response.caseState.caseId));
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
        handleError(caught);
        throw caught;
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError, initializeDemo, reviewer?.runId, session],
  );

  const applyCaseMutation = useCallback(
    async (label: string, mutation: (caseId: string) => Promise<unknown>) => {
      if (!activeCase) {
        return;
      }
      setLoading(true);
      setAction(label);
      setError("");
      try {
        await mutation(activeCase.caseId);
        setActiveCase(await ksApi.case(activeCase.caseId));
        setSession(await ksApi.smsSessionForCase(activeCase.caseId));
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError],
  );

  const markTaskDone = useCallback(
    async (taskId: string) => {
      if (!activeCase) {
        return;
      }
      setLoading(true);
      setAction("Recording user self-report");
      setError("");
      try {
        await ksApi.markTaskDone(taskId);
        setActiveCase(await ksApi.case(activeCase.caseId));
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError],
  );

  const applyMockTask = useCallback(
    async (taskId: string, adapterId: string) => {
      await applyCaseMutation("Running separate mocked status recheck", (caseId) =>
        ksApi.applyMockTask(caseId, taskId, adapterId),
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
    if (!session) {
      return;
    }
    setLoading(true);
    setAction("Restarting synthetic conversation");
    try {
      setSession(await ksApi.restartSession(session.smsSessionId));
      if (activeCase) {
        setActiveCase(await ksApi.case(activeCase.caseId));
      }
    } catch (caught) {
      handleError(caught);
    } finally {
      setLoading(false);
      setAction("");
    }
  }, [activeCase, handleError, session]);

  const switchLanguage = useCallback(
    async (languageCode: LanguageCode) => {
      if (!session) {
        return;
      }
      setLoading(true);
      setAction("Switching SMS template language");
      try {
        setSession(await ksApi.switchLanguage(session.smsSessionId, languageCode));
        if (activeCase) {
          setActiveCase(await ksApi.case(activeCase.caseId));
        }
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError, session],
  );

  const resetDemo = useCallback(async () => {
    setLoading(true);
    setAction("Starting a fresh isolated synthetic run");
    setError("");
    try {
      const nextReviewer = await ksApi.resetReviewerRun();
      storeReviewerAccess(nextReviewer);
      setReviewer(nextReviewer);
      setActiveCase(undefined);
      setSession(undefined);
      setInterpretation(undefined);
      return nextReviewer;
    } catch (caught) {
      handleError(caught);
    } finally {
      setLoading(false);
      setAction("");
    }
    throw new Error("The synthetic reviewer run could not be reset.");
  }, [handleError]);

  const login = useCallback(
    async (username: string, password: string) => {
      setLoading(true);
      setAction("Opening a fresh synthetic reviewer session");
      setError("");
      try {
        const nextReviewer = await ksApi.login(username, password);
        storeReviewerAccess(nextReviewer);
        setReviewer(nextReviewer);
        setActiveCase(undefined);
        setSession(undefined);
        setInterpretation(undefined);
      } catch (caught) {
        storeReviewerAccess(undefined);
        setReviewer(undefined);
        handleError(caught);
        throw caught;
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [handleError],
  );

  const logout = useCallback(() => {
    storeReviewerAccess(undefined);
    setReviewer(undefined);
    setActiveCase(undefined);
    setSession(undefined);
    setInterpretation(undefined);
  }, []);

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
