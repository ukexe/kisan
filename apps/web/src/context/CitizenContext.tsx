import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  citizenApi,
  type GeographyNode,
  type KnowledgeArticle,
  type PortalResource,
  type ServiceRequestType,
  type SyntheticCitizenAccount,
  type SyntheticContact,
  type SyntheticServiceRequest,
} from "../lib/citizenApi";
import {
  type PortalServiceDefinition,
  type PortalServiceId,
  routeServiceLocally,
} from "../lib/portalCatalog";
import { useDemo } from "./DemoContext";
import { useLanguage } from "./LanguageContext";

interface CitizenRouteResult {
  serviceId: PortalServiceId;
  path: string;
  confidence: number;
  source: string;
  label: string;
  query: string;
}

interface CitizenContextValue {
  account?: SyntheticCitizenAccount;
  serviceRequests: SyntheticServiceRequest[];
  knowledge: KnowledgeArticle[];
  geography: GeographyNode[];
  contacts: SyntheticContact[];
  resources: PortalResource[];
  routeResult?: CitizenRouteResult;
  loading: boolean;
  error: string;
  resourceStatus: "idle" | "loading" | "ready" | "error";
  refreshCitizen: () => Promise<void>;
  clearError: () => void;
  routeQuery: (query: string) => Promise<CitizenRouteResult | undefined>;
  clearRouteResult: () => void;
  createServiceRequest: (
    type: ServiceRequestType,
    serviceId: PortalServiceId,
    payload: Record<string, string | boolean | string[]>,
  ) => Promise<SyntheticServiceRequest>;
  transitionServiceRequest: (
    serviceRequestId: string,
    event:
      | "MOCK_VERIFY"
      | "SUBMIT_TO_DEMO"
      | "START_REVIEW"
      | "COMPLETE_SYNTHETIC"
      | "REQUEST_CORRECTION"
      | "CANCEL",
  ) => Promise<SyntheticServiceRequest>;
  requestsFor: (serviceId: PortalServiceId) => SyntheticServiceRequest[];
}

const CitizenContext = createContext<CitizenContextValue | undefined>(undefined);

export function CitizenProvider({ children }: { children: ReactNode }) {
  const { authenticated, reviewer } = useDemo();
  const { language } = useLanguage();
  const [account, setAccount] = useState<SyntheticCitizenAccount>();
  const [serviceRequests, setServiceRequests] = useState<SyntheticServiceRequest[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeArticle[]>([]);
  const [geography, setGeography] = useState<GeographyNode[]>([]);
  const [contacts, setContacts] = useState<SyntheticContact[]>([]);
  const [resources, setResources] = useState<PortalResource[]>([]);
  const [routeResult, setRouteResult] = useState<CitizenRouteResult>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resourceStatus, setResourceStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle",
  );
  const bootstrapGenerationRef = useRef(0);
  const bootstrapAbortRef = useRef<AbortController | undefined>(undefined);
  const activeRunRef = useRef<string | undefined>(undefined);

  const clearCitizenData = useCallback(() => {
    setAccount(undefined);
    setServiceRequests([]);
    setKnowledge([]);
    setGeography([]);
    setContacts([]);
    setResources([]);
    setRouteResult(undefined);
  }, []);

  const refreshCitizen = useCallback(async () => {
    const runId = reviewer?.runId;
    if (!authenticated || !runId) {
      return;
    }
    bootstrapAbortRef.current?.abort();
    const controller = new AbortController();
    const generation = ++bootstrapGenerationRef.current;
    bootstrapAbortRef.current = controller;
    const isCurrent = () =>
      generation === bootstrapGenerationRef.current && !controller.signal.aborted;
    setLoading(true);
    setError("");
    setResourceStatus("loading");
    try {
      const [bootstrap, articleResult, geographyResult, contactResult, resourceResult] =
        await Promise.all([
          citizenApi.bootstrap(),
          citizenApi.knowledge(),
          citizenApi.geography(),
          citizenApi.contacts(),
          citizenApi.resources(),
        ]);
      if (!isCurrent()) {
        return;
      }
      setAccount(bootstrap.account);
      setServiceRequests(bootstrap.serviceRequests);
      setKnowledge(articleResult.articles);
      setGeography(geographyResult.nodes);
      setContacts(contactResult.contacts);
      setResources(resourceResult.resources);
      setResourceStatus("ready");
    } catch (caught) {
      if (isCurrent()) {
        setError(
          caught instanceof Error ? caught.message : "Synthetic citizen data is unavailable.",
        );
        setResourceStatus("error");
      }
    } finally {
      if (isCurrent()) {
        bootstrapAbortRef.current = undefined;
        setLoading(false);
      }
    }
  }, [authenticated, reviewer?.runId]);

  useEffect(() => {
    const runId = reviewer?.runId;
    if (!authenticated || !runId) {
      bootstrapAbortRef.current?.abort();
      bootstrapAbortRef.current = undefined;
      bootstrapGenerationRef.current += 1;
      activeRunRef.current = undefined;
      clearCitizenData();
      setLoading(false);
      setError("");
      setResourceStatus("idle");
      return;
    }
    if (activeRunRef.current !== runId) {
      activeRunRef.current = runId;
      clearCitizenData();
      setResourceStatus("idle");
    }
    void refreshCitizen();
    return () => {
      bootstrapAbortRef.current?.abort();
      bootstrapAbortRef.current = undefined;
      bootstrapGenerationRef.current += 1;
    };
  }, [authenticated, clearCitizenData, refreshCitizen, reviewer?.runId]);

  const routeQuery = useCallback(
    async (query: string): Promise<CitizenRouteResult | undefined> => {
      const trimmed = query.trim();
      if (!trimmed) {
        return undefined;
      }
      setLoading(true);
      setError("");
      try {
        const result = await citizenApi.route(trimmed, language);
        if (
          !result ||
          result.source === "NO_MATCH" ||
          (result.serviceId === "FAQ" && result.confidence <= 0)
        ) {
          const local = localRouteResult(trimmed);
          const next = local ?? noMatchRouteResult(trimmed);
          setRouteResult(next);
          return next;
        }
        const next = { ...result, query: trimmed };
        setRouteResult(next);
        return next;
      } catch {
        const next = localRouteResult(trimmed) ?? noMatchRouteResult(trimmed);
        setRouteResult(next);
        return next;
      } finally {
        setLoading(false);
      }
    },
    [language],
  );

  const createServiceRequest = useCallback(
    async (
      type: ServiceRequestType,
      serviceId: PortalServiceId,
      payload: Record<string, string | boolean | string[]>,
    ) => {
      if (!account) {
        throw new Error("The synthetic citizen account is not ready.");
      }
      setLoading(true);
      setError("");
      try {
        const request = await citizenApi.createServiceRequest(account, type, serviceId, payload);
        setServiceRequests((current) => [
          request,
          ...current.filter((candidate) => candidate.serviceRequestId !== request.serviceRequestId),
        ]);
        return request;
      } catch (caught) {
        const message =
          caught instanceof Error ? caught.message : "The synthetic request could not be created.";
        setError(message);
        throw caught;
      } finally {
        setLoading(false);
      }
    },
    [account],
  );

  const transitionServiceRequest = useCallback(
    async (
      serviceRequestId: string,
      event:
        | "MOCK_VERIFY"
        | "SUBMIT_TO_DEMO"
        | "START_REVIEW"
        | "COMPLETE_SYNTHETIC"
        | "REQUEST_CORRECTION"
        | "CANCEL",
    ) => {
      setLoading(true);
      setError("");
      try {
        const request = await citizenApi.transitionServiceRequest(serviceRequestId, event);
        setServiceRequests((current) =>
          current.map((candidate) =>
            candidate.serviceRequestId === request.serviceRequestId ? request : candidate,
          ),
        );
        return request;
      } catch (caught) {
        const message =
          caught instanceof Error
            ? caught.message
            : "The synthetic request could not change status.";
        setError(message);
        throw caught;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const value = useMemo<CitizenContextValue>(
    () => ({
      account,
      serviceRequests,
      knowledge,
      geography,
      contacts,
      resources,
      routeResult,
      loading,
      error,
      resourceStatus,
      refreshCitizen,
      clearError: () => setError(""),
      routeQuery,
      clearRouteResult: () => setRouteResult(undefined),
      createServiceRequest,
      transitionServiceRequest,
      requestsFor: (serviceId) =>
        serviceRequests.filter((request) => request.serviceId === serviceId),
    }),
    [
      account,
      contacts,
      createServiceRequest,
      error,
      geography,
      knowledge,
      loading,
      refreshCitizen,
      resourceStatus,
      resources,
      routeQuery,
      routeResult,
      serviceRequests,
      transitionServiceRequest,
    ],
  );

  return <CitizenContext.Provider value={value}>{children}</CitizenContext.Provider>;
}

export function useCitizen(): CitizenContextValue {
  const context = useContext(CitizenContext);
  if (!context) {
    throw new Error("useCitizen must be used inside CitizenProvider.");
  }
  return context;
}

export function serviceTitle(service?: PortalServiceDefinition): string {
  return service?.title.en ?? "PM-KISAN service";
}

function localRouteResult(query: string): CitizenRouteResult | undefined {
  const local = routeServiceLocally(query);
  return local
    ? {
        serviceId: local.id,
        path: local.path,
        confidence: 0.8,
        source: "DETERMINISTIC_FALLBACK",
        label: local.title.en,
        query,
      }
    : undefined;
}

function noMatchRouteResult(query: string): CitizenRouteResult {
  return {
    serviceId: "FAQ",
    path: "/help",
    confidence: 0,
    source: "FALLBACK",
    label: "Help and service search",
    query,
  };
}
