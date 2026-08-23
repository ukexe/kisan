import { Check, CheckCheck, Copy, MessageSquareText, Radio, Smartphone } from "lucide-react";
import { useState } from "react";
import { useLiveSmsFeed } from "../hooks/useLiveSmsFeed";
import { ActionButton, LabelChip } from "./Shared";

export function LiveSmsMirror({ compact = false }: { compact?: boolean }) {
  const { feed, unavailable } = useLiveSmsFeed();
  const [copied, setCopied] = useState(false);

  const copyNumber = async () => {
    if (!feed.publicNumber) {
      return;
    }
    await navigator.clipboard.writeText(feed.publicNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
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
            {feed.configured ? "Live SMS conversation" : "Live SMS-ready architecture"}
          </h3>
        </div>
        <LabelChip
          tone={feed.configured ? "success" : "synthetic"}
          icon={feed.configured ? <Radio size={13} /> : <Smartphone size={13} />}
        >
          {feed.configured ? "LIVE SMS" : "SYNTHETIC DEMO"}
        </LabelChip>
      </header>

      {feed.configured ? (
        <>
          <div className="live-number">
            <div>
              <small>Send a normal SMS to</small>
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
                  <p>Waiting for the allowlisted demo phone.</p>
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
                <span>{feed.serviceRoute.path}</span>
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
            Real SMS transport · synthetic beneficiary, bank, government and payment data.
          </p>
        </>
      ) : (
        <div className="live-not-configured">
          <Smartphone size={27} />
          <div>
            <strong>No live Indian number is provisioned on this deployment.</strong>
            <p>
              The signed Sinch webhook, provider port, allowlist, deduplication and live browser
              feed are implemented. The product remains in the honest simulator until an India
              extended short code, DLT approval and real-phone tests are complete.
            </p>
            {unavailable && <small>The live-status endpoint is temporarily unavailable.</small>}
          </div>
        </div>
      )}
    </section>
  );
}
