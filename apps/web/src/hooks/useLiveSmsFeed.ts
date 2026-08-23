import { useEffect, useState } from "react";
import { ksApi, type LiveSmsFeed } from "../lib/api";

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

export function useLiveSmsFeed(enabled = true) {
  const [feed, setFeed] = useState<LiveSmsFeed>(EMPTY_FEED);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    let cancelled = false;
    let timer: number | undefined;

    const refresh = async () => {
      if (document.visibilityState === "hidden") {
        return;
      }
      try {
        const next = await ksApi.liveSmsFeed();
        if (!cancelled) {
          setFeed(next);
          setUnavailable(false);
        }
      } catch {
        if (!cancelled) {
          setUnavailable(true);
        }
      }
    };

    void refresh();
    timer = window.setInterval(() => void refresh(), 1_500);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      if (timer) {
        window.clearInterval(timer);
      }
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  return { feed, unavailable };
}
