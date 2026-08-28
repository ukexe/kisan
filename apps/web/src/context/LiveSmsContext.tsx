import {
  createContext,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ksApi, type LiveSmsFeed } from "../lib/api";

const POLL_INTERVAL_MS = 1_500;

const EMPTY_FEED: LiveSmsFeed = {
  mode: "SYNTHETIC_DEMO",
  configured: false,
  provider: "simulator",
  publicNumber: null,
  messages: [],
  stages: [],
  actions: [],
  serviceRoute: null,
  updatedAt: null,
};

export interface LiveSmsContextValue {
  feed: LiveSmsFeed;
  loading: boolean;
  unavailable: boolean;
  stale: boolean;
  refresh: () => Promise<void>;
}

export const LiveSmsContext = createContext<LiveSmsContextValue | undefined>(undefined);

export function LiveSmsProvider({ children }: { children: ReactNode }) {
  const [feed, setFeed] = useState<LiveSmsFeed>(EMPTY_FEED);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [stale, setStale] = useState(false);
  const activeRef = useRef(false);
  const hasSuccessfulResponseRef = useRef(false);
  const requestRef = useRef<Promise<void> | null>(null);

  const refresh = useCallback((): Promise<void> => {
    if (requestRef.current) {
      return requestRef.current;
    }

    const request = ksApi
      .liveSmsFeed()
      .then((nextFeed) => {
        if (!activeRef.current) {
          return;
        }
        hasSuccessfulResponseRef.current = true;
        setFeed(nextFeed);
        setUnavailable(false);
        setStale(false);
      })
      .catch(() => {
        if (!activeRef.current) {
          return;
        }
        setUnavailable(true);
        setStale(hasSuccessfulResponseRef.current);
      })
      .finally(() => {
        requestRef.current = null;
        if (activeRef.current) {
          setLoading(false);
        }
      });

    requestRef.current = request;
    return request;
  }, []);

  useEffect(() => {
    activeRef.current = true;
    void refresh();

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    }, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      activeRef.current = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refresh]);

  const value = useMemo(
    () => ({ feed, loading, unavailable, stale, refresh }),
    [feed, loading, refresh, stale, unavailable],
  );

  return <LiveSmsContext.Provider value={value}>{children}</LiveSmsContext.Provider>;
}
