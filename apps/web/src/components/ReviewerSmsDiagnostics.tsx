import type { LanguageCode, SmsSession } from "@ks/domain";
import {
  Activity,
  Braces,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { liveSmsProviderLabel } from "../hooks/useLiveSmsFeed";
import type { CaseDetail, LiveSmsFeed } from "../lib/api";

interface ReviewerInterpretation {
  intent: string;
  languageCode: LanguageCode;
  confidence: number;
  source: string;
  receivedAt: string;
}

export function ReviewerSmsDiagnostics({
  feed,
  loading,
  stale,
  unavailable,
  session,
  activeCase,
  interpretation,
  onRefresh,
}: {
  feed: LiveSmsFeed;
  loading: boolean;
  stale: boolean;
  unavailable: boolean;
  session?: SmsSession;
  activeCase?: CaseDetail;
  interpretation?: ReviewerInterpretation;
  onRefresh: () => Promise<void>;
}) {
  const titleId = `reviewer-sms-${useId().replaceAll(":", "")}`;
  const [refreshing, setRefreshing] = useState(false);
  const [refreshResult, setRefreshResult] = useState("");
  const latestMessage = session?.messages.at(-1);
  const latestFeedMessage = feed.messages.at(-1);
  const parsedIntent =
    latestFeedMessage?.parsedIntent ??
    [...(session?.messages ?? [])].reverse().find((message) => message.parsedIntent)
      ?.parsedIntent ??
    interpretation?.intent;
  const smsEvents =
    activeCase?.events
      .filter((event) => ["KS_SMS", "SMS_DELIVERY", "AI", "SAFETY"].includes(event.stateMachine))
      .slice(-12)
      .reverse() ?? [];

  const refresh = async () => {
    setRefreshing(true);
    setRefreshResult("");
    try {
      await onRefresh();
      setRefreshResult("Reviewer diagnostic check completed. See the recorded condition above.");
    } catch {
      setRefreshResult("Reviewer diagnostics could not be refreshed.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section className="reviewer-sms-diagnostics" aria-labelledby={titleId}>
      <header>
        <div>
          <span className="eyebrow">Reviewer diagnostic · synthetic</span>
          <h2 id={titleId}>SMS diagnostics</h2>
          <p>
            Internal evidence for judging transport and interpretation. These raw fields never
            appear in the citizen conversation.
          </p>
        </div>
        <span
          className={`reviewer-diagnostic-status ${
            unavailable ? "is-unavailable" : loading ? "is-loading" : "is-ready"
          }`}
        >
          {unavailable ? (
            <TriangleAlert size={16} aria-hidden="true" />
          ) : loading ? (
            <Activity size={16} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} aria-hidden="true" />
          )}
          {loading
            ? "Checking"
            : unavailable
              ? stale
                ? "Stale cached feed"
                : "Unavailable"
              : feed.configured
                ? "Configured"
                : "Simulator"}
        </span>
      </header>

      <div className="reviewer-diagnostic-actions">
        <button
          className="button button--secondary"
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
        >
          <RefreshCw size={16} aria-hidden="true" />
          {refreshing ? "Refreshing diagnostics…" : "Refresh diagnostics"}
        </button>
        <span role="status" aria-live="polite" aria-atomic="true">
          {refreshResult}
        </span>
      </div>

      <details open>
        <summary>Transport and session evidence</summary>
        <dl className="reviewer-diagnostic-grid">
          <DiagnosticField label="Mode" value={feed.mode} />
          <DiagnosticField
            label="Provider"
            value={`${liveSmsProviderLabel(feed.provider)} (${feed.provider})`}
          />
          <DiagnosticField label="Configured" value={String(feed.configured)} />
          <DiagnosticField
            label="Feed condition"
            value={unavailable ? (stale ? "STALE_CACHED" : "UNAVAILABLE") : "AVAILABLE"}
          />
          <DiagnosticField
            label="Last successful feed"
            value={<DiagnosticTime value={feed.updatedAt} />}
          />
          <DiagnosticField
            label="Exact conversation state"
            value={session?.currentSmsState ?? "NO_SESSION"}
          />
          <DiagnosticField
            label="Exact delivery state"
            value={latestMessage?.deliveryState ?? latestFeedMessage?.deliveryState ?? "NO_MESSAGE"}
          />
          <DiagnosticField label="Parsed intent" value={parsedIntent ?? "NOT_INTERPRETED"} />
          <DiagnosticField
            label="Language"
            value={interpretation?.languageCode ?? session?.languageCode ?? "NOT_AVAILABLE"}
          />
          <DiagnosticField
            label="Interpretation source"
            value={interpretation?.source ?? "NOT_AVAILABLE"}
          />
          <DiagnosticField
            label="Interpretation confidence"
            value={
              interpretation
                ? `${Math.round(interpretation.confidence * 100)}% reviewer evidence`
                : "NOT_AVAILABLE"
            }
          />
          <DiagnosticField
            label="Interpretation received"
            value={<DiagnosticTime value={interpretation?.receivedAt ?? null} />}
          />
          <DiagnosticField
            label="Service route"
            value={
              feed.serviceRoute
                ? `${feed.serviceRoute.serviceId} → ${feed.serviceRoute.path}`
                : "NO_ROUTE"
            }
          />
        </dl>
      </details>

      <details>
        <summary>Provider stage ledger ({feed.stages.length})</summary>
        {feed.stages.length > 0 ? (
          <ol className="reviewer-stage-ledger">
            {feed.stages.map((stage) => (
              <li key={stage.key}>
                <span aria-hidden="true">
                  <Activity size={15} />
                </span>
                <div>
                  <strong>{stage.label}</strong>
                  <span>
                    {stage.key} · {stage.status}
                  </span>
                  <DiagnosticTime value={stage.at} />
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="reviewer-diagnostic-empty">No provider stages are present in this feed.</p>
        )}
      </details>

      <details>
        <summary>Extracted recovery actions ({feed.actions.length})</summary>
        {feed.actions.length > 0 ? (
          <ol className="reviewer-action-ledger">
            {feed.actions.map((action) => (
              <li key={`${action.title}-${action.who}`}>
                <strong>{action.title}</strong>
                <dl>
                  <DiagnosticField label="Actor" value={action.who} />
                  <DiagnosticField label="Ask" value={action.ask} />
                  <DiagnosticField label="Next" value={action.next} />
                  <DiagnosticField label="Raw status" value={action.status} />
                </dl>
              </li>
            ))}
          </ol>
        ) : (
          <p className="reviewer-diagnostic-empty">No recovery action was extracted.</p>
        )}
      </details>

      <details>
        <summary>SMS, delivery, AI, and safety events ({smsEvents.length})</summary>
        {smsEvents.length > 0 ? (
          <ol className="reviewer-event-ledger">
            {smsEvents.map((event) => (
              <li key={event.eventId}>
                <span aria-hidden="true">
                  <Braces size={15} />
                </span>
                <div>
                  <strong>{event.eventType}</strong>
                  <p>{event.summary}</p>
                  <dl>
                    <DiagnosticField label="Event reference" value={event.eventId} />
                    <DiagnosticField label="State machine" value={event.stateMachine} />
                    <DiagnosticField
                      label="Transition"
                      value={`${event.fromState ?? "NONE"} → ${event.toState ?? "NONE"}`}
                    />
                    <DiagnosticField label="Evidence confidence" value={event.confidence} />
                    <DiagnosticField label="Redaction" value={event.redactionStatus} />
                    <DiagnosticField
                      label="Safe payload summary"
                      value={safePayloadSummary(event.payload)}
                    />
                    <DiagnosticField
                      label="Recorded"
                      value={<DiagnosticTime value={event.createdAt} />}
                    />
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="reviewer-diagnostic-empty">
            Start a synthetic SMS journey to populate event evidence.
          </p>
        )}
      </details>

      <p className="reviewer-diagnostic-boundary">
        <ShieldCheck size={17} aria-hidden="true" />
        Internal synthetic evidence only. Secret-like, phone, body, and provider-message fields are
        omitted from payload summaries.
      </p>
    </section>
  );
}

function DiagnosticField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function DiagnosticTime({ value }: { value: string | null }) {
  if (!value) {
    return <>NOT_AVAILABLE</>;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return <>{value}</>;
  }
  return (
    <time dateTime={value}>
      {new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "long",
      }).format(date)}
    </time>
  );
}

function safePayloadSummary(payload: Record<string, unknown>): string {
  const blockedKey = /body|display|phone|secret|password|token|providerMessageId|idempotency/i;
  const safeEntries = Object.entries(payload)
    .filter(([key]) => !blockedKey.test(key))
    .flatMap(([key, value]) => {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return [`${key}: ${String(value).slice(0, 120)}`];
      }
      if (Array.isArray(value)) {
        return [`${key}: ${value.length} item(s)`];
      }
      return [];
    });
  return safeEntries.length > 0 ? safeEntries.join(" · ") : "No safe scalar fields";
}
