import {
  Check,
  CheckCheck,
  Copy,
  MessageSquareText,
  Radio,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { isLiveSmsTransport, liveSmsProviderLabel, useLiveSmsFeed } from "../hooks/useLiveSmsFeed";
import { ActionButton, LabelChip } from "./Shared";

export function LiveSmsMirror({ compact = false }: { compact?: boolean }) {
  const { feed, loading, refresh, stale, unavailable } = useLiveSmsFeed();
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const live = isLiveSmsTransport(feed);
  const providerLabel = liveSmsProviderLabel(feed.provider);

  const copyNumber = async () => {
    if (!feed.publicNumber) {
      return;
    }
    await navigator.clipboard.writeText(feed.publicNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const refreshStatus = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section
      className={`live-sms-mirror ${compact ? "live-sms-mirror--compact" : ""}`}
      aria-labelledby="live-sms-title"
    >
      <header>
        <div>
          <span className="eyebrow">Phone ↔ web</span>
          <h3 id="live-sms-title">
            {loading
              ? "Checking the SMS channel"
              : live
                ? "Live SMS conversation"
                : "Simulator-first SMS access"}
          </h3>
        </div>
        <LabelChip
          tone={live ? (unavailable ? "warning" : "success") : "synthetic"}
          icon={live ? <Radio size={13} /> : <Smartphone size={13} />}
        >
          {loading
            ? "SIMULATOR DEFAULT · CHECKING"
            : live
              ? `${providerLabel} · ${unavailable ? "FEED STALE" : "LIVE"}`
              : "SIMULATOR · DEFAULT"}
        </LabelChip>
      </header>

      {loading ? (
        <div className="live-not-configured" role="status" aria-live="polite">
          <Smartphone size={27} aria-hidden="true" />
          <div>
            <strong>Checking whether allowlisted live SMS transport is available.</strong>
            <p>
              The built-in simulator remains the default while this one shared feed performs its
              initial status check.
            </p>
          </div>
        </div>
      ) : live ? (
        <>
          {unavailable && (
            <div className="live-service-route" role="status" aria-live="polite">
              <RefreshCw size={18} aria-hidden="true" />
              <div>
                <small>LIVE FEED TEMPORARILY UNAVAILABLE</small>
                <strong>
                  {stale
                    ? "Showing the last successfully received redacted feed."
                    : "Live status could not be refreshed."}
                </strong>
                <span>No messages were cleared or replaced with simulated carrier events.</span>
                <ActionButton
                  variant="secondary"
                  onClick={() => void refreshStatus()}
                  disabled={refreshing}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {refreshing ? "Refreshing…" : "Refresh status"}
                </ActionButton>
              </div>
            </div>
          )}
          <div className="live-number">
            <div>
              <small>Send a normal SMS through {providerLabel} to</small>
              <strong>{feed.publicNumber ?? "Number pending"}</strong>
            </div>
            {feed.publicNumber && (
              <ActionButton variant="secondary" onClick={() => void copyNumber()}>
                <Copy size={15} /> {copied ? "Copied" : "Copy"}
              </ActionButton>
            )}
          </div>
          <p className="live-prompt">
            Send: <strong>PM Kisan ka paisa nahi aaya</strong>
          </p>
          <div className="live-mirror-grid">
            <div className="live-conversation" role="log" aria-live="polite">
              {feed.messages.length > 0 ? (
                feed.messages.map((message) => (
                  <article
                    className={message.direction === "INBOUND" ? "is-citizen" : "is-service"}
                    key={`${message.direction}-${message.createdAt}-${message.body}`}
                  >
                    <small>{message.direction === "INBOUND" ? "Citizen" : "Kisan Sahayak"}</small>
                    <p>{message.body}</p>
                    <span>
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {message.direction === "OUTBOUND" && (
                        <> · {message.deliveryState.toLowerCase().replaceAll("_", " ")}</>
                      )}
                    </span>
                  </article>
                ))
              ) : (
                <div className="live-waiting">
                  <MessageSquareText size={23} />
                  <p>Waiting for one of the two allowlisted demo phones.</p>
                </div>
              )}
            </div>
            <ol className="live-stages">
              {feed.stages.length > 0 ? (
                feed.stages.map((stage) => (
                  <li key={stage.key}>
                    <span>
                      <Check size={14} />
                    </span>
                    <div>
                      <strong>{stage.label}</strong>
                      <time dateTime={stage.at}>
                        {new Date(stage.at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </time>
                    </div>
                  </li>
                ))
              ) : (
                <li className="is-waiting">
                  <span>
                    <CheckCheck size={14} />
                  </span>
                  <div>
                    <strong>Waiting for a real provider event</strong>
                    <time>Live stages appear without a page refresh.</time>
                  </div>
                </li>
              )}
            </ol>
          </div>
          {feed.serviceRoute && (
            <div className="live-service-route" role="status">
              <Radio size={18} aria-hidden="true" />
              <div>
                <small>RELEVANT SERVICE CONTEXT</small>
                <strong>{feed.serviceRoute.label}</strong>
                <Link className="button button--secondary" to={feed.serviceRoute.path}>
                  Open recovery plan
                </Link>
              </div>
            </div>
          )}
          {feed.actions.length > 0 && (
            <div className="live-actions">
              <strong>Recovery plan from the received SMS</strong>
              <div>
                {feed.actions.map((action, index) => (
                  <article key={`${action.title}-${action.who}`}>
                    <span>{index + 1}</span>
                    <div>
                      <small>{action.who}</small>
                      <h4>{action.title}</h4>
                      <p>Ask: “{action.ask}”</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
          <p className="live-disclosure">
            Allowlisted {providerLabel} transport for the private hackathon demo · synthetic
            beneficiary, bank, government and payment data.
          </p>
        </>
      ) : (
        <div className="live-not-configured">
          <Smartphone size={27} />
          <div>
            <strong>Live SMS is off; the built-in simulator remains the default.</strong>
            <p>
              The signed provider webhook, two-phone allowlist, deduplication and live browser feed
              are implemented. The product remains in the simulator until a private hackathon
              gateway is configured and passes real-phone tests.
            </p>
            {unavailable && (
              <>
                <small role="status" aria-live="polite">
                  The live-status endpoint is temporarily unavailable. No live delivery is being
                  claimed.
                </small>
                <ActionButton
                  variant="secondary"
                  onClick={() => void refreshStatus()}
                  disabled={refreshing}
                >
                  <RefreshCw size={15} aria-hidden="true" />
                  {refreshing ? "Refreshing…" : "Refresh status"}
                </ActionButton>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
