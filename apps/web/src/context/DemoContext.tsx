import type { LanguageCode, SmsSession } from "@ks/domain";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
} from "../lib/api";

interface DemoContextValue {
  fixtures: FixtureSummary[];
  cases: CaseSummary[];
  dashboard?: DashboardData;
  activeCase?: CaseDetail;
  session?: SmsSession;
  loading: boolean;
  action: string;
  error: string;
  initializeDemo: (fixtureId?: string, languageCode?: LanguageCode) => Promise<CaseDetail>;
  selectCase: (caseIdOrAlias: string) => Promise<CaseDetail>;
  sendMessage: (body: string) => Promise<void>;
  markTaskDone: (taskId: string) => Promise<void>;
  applyMockTask: (taskId: string, adapterId: string) => Promise<void>;
  advancePayment: () => Promise<void>;
  generatePacket: () => Promise<void>;
  uploadEvidence: (
    fileName: string,
    mediaType: "text/plain" | "application/json" | "text/markdown",
    content: string,
  ) => Promise<void>;
  restartConversation: () => Promise<void>;
  switchLanguage: (languageCode: LanguageCode) => Promise<void>;
  resetDemo: () => Promise<void>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export function DemoProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const publicRoute = location.pathname === "/" || location.pathname === "/about-safety";
  const [demoRunId, setDemoRunId] = useState(getDemoRunId);
  const [fixtures, setFixtures] = useState<FixtureSummary[]>([]);
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData>();
  const [activeCase, setActiveCase] = useState<CaseDetail>();
  const [session, setSession] = useState<SmsSession>();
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

  const refreshLists = useCallback(async () => {
    const [nextCases, nextDashboard] = await Promise.all([ksApi.cases(), ksApi.dashboard()]);
    setCases(nextCases);
    setDashboard(nextDashboard);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await refreshLists();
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
  }, [activeCase, handleError, refreshLists, session]);

  useEffect(() => {
    if (publicRoute) {
      setLoading(false);
      setAction("");
      return;
    }
    let cancelled = false;
    const bootstrap = async () => {
      try {
        const [nextFixtures, nextCases, nextDashboard] = await Promise.all([
          ksApi.fixtures(),
          ksApi.cases(),
          ksApi.dashboard(),
        ]);
        if (!cancelled) {
          setFixtures(nextFixtures);
          setCases(nextCases);
          setDashboard(nextDashboard);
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
  }, [handleError, publicRoute]);

  const initializeDemo = useCallback(
    async (fixtureId = "SYNTH-PMK-001", languageCode: LanguageCode = "hi-Latn") => {
      setLoading(true);
      setAction("Preparing synthetic case and SMS simulator");
      setError("");
      try {
        const nextCase = await ksApi.createCase(fixtureId, languageCode, demoRunId);
        const nextSession = await ksApi.createSmsSession(
          nextCase.caseId,
          phoneHashFor(demoRunId, fixtureId),
          languageCode,
        );
        const detailed = await ksApi.case(nextCase.caseId);
        setActiveCase(detailed);
        setSession(nextSession);
        await refreshLists();
        return detailed;
      } catch (caught) {
        handleError(caught);
        throw caught;
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [demoRunId, handleError, refreshLists],
  );

  const selectCase = useCallback(
    async (caseIdOrAlias: string) => {
      setLoading(true);
      setAction("Loading synthetic case");
      setError("");
      try {
        const initial = await ksApi.case(caseIdOrAlias);
        if (initial.diagnosis.length === 0) {
          await ksApi.prepareCase(initial.caseId);
        }
        const detailed = await ksApi.case(initial.caseId);
        setActiveCase(detailed);
        setSession(await ksApi.smsSessionForCase(detailed.caseId));
        return detailed;
      } catch (caught) {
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
            phoneHashFor(demoRunId, currentCase?.fixtureId ?? "SYNTH-PMK-001"),
          currentSession?.languageCode ?? "hi-Latn",
        );
        setSession(response.session);
        setActiveCase(await ksApi.case(response.caseState.caseId));
        await refreshLists();
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, demoRunId, handleError, initializeDemo, refreshLists, session],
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
        await refreshLists();
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError, refreshLists],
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
        await refreshLists();
      } catch (caught) {
        handleError(caught);
      } finally {
        setLoading(false);
        setAction("");
      }
    },
    [activeCase, handleError, refreshLists],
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
      const nextRunId = createDemoRunId();
      window.localStorage.setItem("ks-synthetic-demo-run", nextRunId);
      setDemoRunId(nextRunId);
      setActiveCase(undefined);
      setSession(undefined);
      await refreshLists();
    } catch (caught) {
      handleError(caught);
    } finally {
      setLoading(false);
      setAction("");
    }
  }, [handleError, refreshLists]);

  const value = useMemo<DemoContextValue>(
    () => ({
      fixtures,
      cases,
      dashboard,
      activeCase,
      session,
      loading,
      action,
      error,
      initializeDemo,
      selectCase,
      sendMessage,
      markTaskDone,
      applyMockTask,
      advancePayment,
      generatePacket,
      uploadEvidence,
      restartConversation,
      switchLanguage,
      resetDemo,
      refresh,
      clearError: () => setError(""),
    }),
    [
      action,
      activeCase,
      advancePayment,
      applyMockTask,
      cases,
      dashboard,
      error,
      fixtures,
      generatePacket,
      initializeDemo,
      loading,
      markTaskDone,
      refresh,
      resetDemo,
      restartConversation,
      selectCase,
      sendMessage,
      session,
      switchLanguage,
      uploadEvidence,
    ],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error("useDemo must be used inside DemoProvider.");
  }
  return context;
}

function getDemoRunId(): string {
  const key = "ks-synthetic-demo-run";
  const existing = window.localStorage.getItem(key);
  if (existing && /^[A-Z0-9]{16}$/.test(existing)) {
    return existing;
  }
  const created = createDemoRunId();
  window.localStorage.setItem(key, created);
  return created;
}

function createDemoRunId(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase();
}

function phoneHashFor(runId: string, fixtureId: string): string {
  return `PHONE-HASH-DEMO-${runId}-${fixtureId.slice(-3)}`;
}
