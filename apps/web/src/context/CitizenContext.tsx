import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

  const refreshCitizen = useCallback(async () => {
    if (!authenticated) {
      return;
    }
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
      setAccount(bootstrap.account);
      setServiceRequests(bootstrap.serviceRequests);
      setKnowledge(articleResult.articles);
      setGeography(geographyResult.nodes);
      setContacts(contactResult.contacts);
      setResources(resourceResult.resources);
      setResourceStatus("ready");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Synthetic citizen data is unavailable.");
      setResourceStatus("error");
    } finally {
      setLoading(false);
    }
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || !reviewer?.runId) {
      setAccount(undefined);
      setServiceRequests([]);
      setRouteResult(undefined);
      setError("");
      setResourceStatus("idle");
      return;
    }
    void refreshCitizen();
  }, [authenticated, refreshCitizen, reviewer?.runId]);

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
        const next = { ...result, query: trimmed };
        setRouteResult(next);
        return next;
      } catch {
        const local = routeServiceLocally(trimmed);
        if (!local) {
          const noMatch = {
            serviceId: "FAQ" as const,
            path: "/help",
            confidence: 0,
            source: "FALLBACK",
            label: "Help and service search",
            query: trimmed,
          };
          setRouteResult(noMatch);
          return noMatch;
        }
        const fallback = {
          serviceId: local.id,
          path: local.path,
          confidence: 0.8,
          source: "DETERMINISTIC_FALLBACK",
          label: local.title.en,
          query: trimmed,
        };
        setRouteResult(fallback);
        return fallback;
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
