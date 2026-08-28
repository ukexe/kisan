import { ArrowRight, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { isLiveSmsTransport, useLiveSmsFeed } from "../hooks/useLiveSmsFeed";

export function LiveSmsRouteBridge() {
  const { feed, stale, unavailable } = useLiveSmsFeed();
  const location = useLocation();
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const serviceRoute = feed.serviceRoute;

  useEffect(() => {
    const main = document.getElementById("app-main-content");
    if (!main) {
      return;
    }
    const host = document.createElement("div");
    host.dataset.liveSmsRouteBridge = "";
    main.insertAdjacentElement("afterbegin", host);
    setPortalTarget(host);
    return () => {
      host.remove();
    };
  }, []);

  if (
    !portalTarget ||
    !isLiveSmsTransport(feed) ||
    !serviceRoute?.path.startsWith("/") ||
    serviceRoute.path.startsWith("//") ||
    location.pathname === serviceRoute.path
  ) {
    return null;
  }

  return createPortal(
    <aside className="context-route-banner" aria-label="Recovery plan available from live SMS">
      <Radio size={20} aria-hidden="true" />
      <div>
        <div role="status" aria-live="polite" aria-atomic="true">
          <small>{unavailable ? "LAST RECEIVED LIVE SMS" : "LIVE SMS UNDERSTOOD"}</small>
          <strong>{serviceRoute.label}</strong>
          <p>
            {stale
              ? "The live feed is temporarily unavailable. This link uses the last successfully received redacted SMS."
              : "A redacted, allowlisted SMS found a relevant recovery route. Open it when you are ready."}
          </p>
        </div>
        <Link
          className="button button--secondary"
          to={serviceRoute.path}
          state={{
            assistance: {
              serviceId: serviceRoute.serviceId,
              label: serviceRoute.label,
              query: "Received from allowlisted live SMS",
              source: "LIVE_SMS_REDACTED_FEED",
            },
          }}
          aria-label={`Open recovery plan for ${serviceRoute.label}`}
        >
          Open recovery plan
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </aside>,
    portalTarget,
  );
}
