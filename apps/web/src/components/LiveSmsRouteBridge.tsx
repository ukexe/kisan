import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLiveSmsFeed } from "../hooks/useLiveSmsFeed";

export function LiveSmsRouteBridge() {
  const { feed } = useLiveSmsFeed();
  const navigate = useNavigate();
  const location = useLocation();
  const handledUpdate = useRef<string | null>(null);

  useEffect(() => {
    if (
      !feed.configured ||
      !feed.serviceRoute ||
      !feed.updatedAt ||
      handledUpdate.current === feed.updatedAt
    ) {
      return;
    }
    handledUpdate.current = feed.updatedAt;
    if (location.pathname === feed.serviceRoute.path) {
      return;
    }
    navigate(feed.serviceRoute.path, {
      state: {
        assistance: {
          serviceId: feed.serviceRoute.serviceId,
          label: feed.serviceRoute.label,
          query: "Received from allowlisted live SMS",
          source: "LIVE_SMS_REDACTED_FEED",
        },
      },
    });
  }, [feed.configured, feed.serviceRoute, feed.updatedAt, location.pathname, navigate]);

  return null;
}
