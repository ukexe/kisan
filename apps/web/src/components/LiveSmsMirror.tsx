import { Copy, MessageSquareText, Radio, RefreshCw, ShieldCheck, Smartphone } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { isLiveSmsTransport, useLiveSmsFeed } from "../hooks/useLiveSmsFeed";
import { ActionButton, LabelChip } from "./Shared";
import { SmsDeliveryLabel } from "./SmsDeliveryLabel";
import { SmsSafetyStrip } from "./SmsSafetyStrip";

export function LiveSmsMirror({
  compact = false,
  showSafety = true,
}: {
  compact?: boolean;
  showSafety?: boolean;
}) {
  const { feed, loading, refresh, stale, unavailable } = useLiveSmsFeed();
  const titleId = `live-sms-${useId().replaceAll(":", "")}`;
  const [copyResult, setCopyResult] = useState("");
  const [refreshResult, setRefreshResult] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const live = isLiveSmsTransport(feed);
  const safeServiceRoute =
    feed.serviceRoute?.path.startsWith("/") && !feed.serviceRoute.path.startsWith("//")
      ? feed.serviceRoute
      : null;

  const copyNumber = async () => {
    if (!feed.publicNumber) {
      return;
    }
    try {
      await navigator.clipboard.writeText(feed.publicNumber);
      setCopyResult("Demo SMS number copied.");
    } catch {
      setCopyResult("The number could not be copied. Select and copy it manually.");
    }
  };

  const refreshStatus = async () => {
    setRefreshing(true);
    setRefreshResult("");
    try {
      await refresh();
      setRefreshResult("Live demo SMS check completed. See the channel status above.");
    } catch {
      setRefreshResult("Live demo SMS status could not be refreshed.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section
      className={`live-sms-mirror ${compact ? "live-sms-mirror--compact" : ""}`}
      aria-labelledby={titleId}
    >
      <header>
        <div>
          <span className="eyebrow">SMS continuity</span>
          <h3 id={titleId}>
            {loading
              ? "Checking live demo SMS"
              : live
                ? "Live demo conversation"
                : "Simulator-first SMS access"}
          </h3>
        </div>
        <LabelChip
          tone={live ? (unavailable ? "warning" : "success") : "synthetic"}
          icon={live ? <Radio size={13} /> : <Smartphone size={13} />}
        >
          {loading
            ? "CHECKING · SIMULATOR READY"
            : live
              ? unavailable
                ? "LAST REDACTED FEED · UPDATES UNAVAILABLE"
                : "LIVE DEMO AVAILABLE"
              : unavailable
                ? "SIMULATOR · LIVE DEMO UNAVAILABLE"
                : "SIMULATOR READY"}
        </LabelChip>
      </header>

      {showSafety && <SmsSafetyStrip compact />}

      {loading ? (
        <div className="live-not-configured">
          <Smartphone size={27} aria-hidden="true" />
          <div>
            <strong>Checking whether live demo SMS is available.</strong>
            <p>
              The built-in simulator remains ready. No carrier delivery is claimed during this
              check.
            </p>
          </div>
        </div>
      ) : live ? (
        <>
          {unavailable && (
            <div className="live-service-route">
              <RefreshCw size={18} aria-hidden="true" />
              <div>
                <small>LIVE DEMO UPDATES TEMPORARILY UNAVAILABLE</small>
                <strong>
                  {stale
                    ? "Showing the last successfully received redacted conversation."
                    : "Live demo status could not be refreshed."}
                </strong>
                <span>No message was replaced with a simulated delivery event.</span>
                <ActionButton
                  variant="secondary"
                  onClick={() => void refreshStatus()}
                  disabled={refreshing}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {refreshing ? "Refreshing…" : "Refresh status"}
                </ActionButton>
                <span role="status" aria-live="polite" aria-atomic="true">
                  {refreshResult}
                </span>
              </div>
            </div>
          )}
          <div className="live-number">
            <div>
              <small>Private live-demo SMS number</small>
              <strong>{feed.publicNumber ?? "Number pending"}</strong>
            </div>
            {feed.publicNumber && (
              <ActionButton variant="secondary" onClick={() => void copyNumber()}>
                <Copy size={15} aria-hidden="true" /> Copy number
              </ActionButton>
            )}
          </div>
          <p className="live-copy-result" role="status" aria-live="polite" aria-atomic="true">
            {copyResult}
          </p>
          <p className="live-prompt">
            Safe example: <strong>PM Kisan ka paisa nahi aaya</strong>
          </p>
          <div
            className="live-conversation"
            role="log"
            aria-live="off"
            aria-relevant="additions text"
          >
            {feed.messages.length > 0 ? (
              feed.messages.map((message) => (
                <article
                  className={message.direction === "INBOUND" ? "is-citizen" : "is-service"}
                  key={`${message.direction}-${message.createdAt}-${message.body}`}
                  aria-label={
                    message.direction === "INBOUND"
                      ? "Citizen demo message"
                      : "Kisan Sahayak demo reply"
                  }
                >
                  <small>{message.direction === "INBOUND" ? "You" : "Kisan Sahayak"}</small>
                  <p lang={message.languageCode}>{message.body}</p>
                  {message.direction === "OUTBOUND" && (
                    <SmsDeliveryLabel state={message.deliveryState} />
                  )}
                </article>
              ))
            ) : (
              <div className="live-waiting">
                <MessageSquareText size={23} aria-hidden="true" />
                <p>Waiting for the first permitted demo message.</p>
              </div>
            )}
          </div>
          {safeServiceRoute && (
            <div className="live-service-route">
              <Radio size={18} aria-hidden="true" />
              <div>
                <small>RELEVANT SERVICE FOUND</small>
                <strong>{safeServiceRoute.label}</strong>
                <Link className="button button--secondary" to={safeServiceRoute.path}>
                  Open recovery plan
                </Link>
              </div>
            </div>
          )}
          {feed.actions.length > 0 && (
            <div className="live-actions">
              <strong>Safe recovery preview from the message</strong>
              <div>
                {feed.actions.map((action, index) => (
                  <article key={`${action.title}-${action.who}`}>
                    <span>{index + 1}</span>
                    <div>
                      <small>{action.who}</small>
                      <h4>{action.title}</h4>
                      <p>Ask: “{action.ask}”</p>
                      <p>Next: {action.next}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
          <p className="live-disclosure">
            Private live-demo transport · redacted messages · synthetic beneficiary, bank,
            government, and payment context.
          </p>
        </>
      ) : (
        <div className="live-not-configured">
          <Smartphone size={27} aria-hidden="true" />
          <div>
            <strong>Live SMS is off; the built-in simulator remains the default.</strong>
            <p>
              No real SMS will be sent. Continue with the same safe conversation in the simulator.
            </p>
            {unavailable && (
              <>
                <small>
                  Live demo SMS is temporarily unavailable. No live delivery is claimed.
                </small>
                <ActionButton
                  variant="secondary"
                  onClick={() => void refreshStatus()}
                  disabled={refreshing}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {refreshing ? "Refreshing…" : "Refresh status"}
                </ActionButton>
                <span role="status" aria-live="polite" aria-atomic="true">
                  {refreshResult}
                </span>
              </>
            )}
          </div>
        </div>
      )}
      <p className="live-sms-mirror__boundary">
        <ShieldCheck size={16} aria-hidden="true" />
        This citizen preview contains redacted conversation context only. Internal demo evidence is
        available to signed-in reviewers.
      </p>
    </section>
  );
}
