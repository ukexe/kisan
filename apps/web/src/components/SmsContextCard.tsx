import type { LanguageCode, SmsSession } from "@ks/domain";
import { ArrowRight, CircleCheck, MessageSquareText } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";
import type { CaseDetail } from "../lib/api";
import { deriveCurrentTask, deriveRecoveryCasePresentation } from "./RecoveryPlan";
import { getSmsStatePresentation } from "./SmsConversation";

export type SmsChannelContext = "checking" | "simulator" | "live" | "stale" | "unavailable";

interface SafeInterpretation {
  intentLabel: string;
  languageCode: LanguageCode;
  languageLabel: string;
}

interface SafeServiceRoute {
  label: string;
  path: string;
}

export function SmsContextCard({
  channel,
  session,
  activeCase,
  interpretation,
  serviceRoute,
}: {
  channel: SmsChannelContext;
  session?: SmsSession;
  activeCase?: CaseDetail;
  interpretation?: SafeInterpretation;
  serviceRoute?: SafeServiceRoute | null;
}) {
  const titleId = `sms-context-${useId().replaceAll(":", "")}`;
  const currentTask = activeCase ? deriveCurrentTask(activeCase.tasks) : undefined;
  const currentTaskActionable =
    currentTask?.status === "OPEN" || currentTask?.status === "IN_PROGRESS";
  const language = session?.languageCode ?? interpretation?.languageCode ?? "hi-Latn";
  const state = session?.currentSmsState ?? "KS_SMS_NEW";
  const statePresentation = getSmsStatePresentation(
    state,
    language,
    currentTask?.title,
    session?.caseAlias,
    currentTaskActionable,
  );
  const route =
    serviceRoute?.path && isSafeInternalPath(serviceRoute.path)
      ? serviceRoute
      : activeCase
        ? { label: "Open the full recovery plan", path: "/recovery" }
        : null;

  return (
    <section className="sms-context-card" aria-labelledby={titleId}>
      <header>
        <span aria-hidden="true">
          <MessageSquareText size={21} />
        </span>
        <div>
          <span className="eyebrow">Conversation context</span>
          <h2 id={titleId}>What is happening now</h2>
        </div>
      </header>

      <p className={`sms-channel-state sms-channel-state--${channel}`}>
        <CircleCheck size={16} aria-hidden="true" />
        {channelCopy(channel)}
      </p>

      <dl>
        <div>
          <dt>I understood</dt>
          <dd>{interpretation?.intentLabel ?? "No issue interpreted yet"}</dd>
        </div>
        <div>
          <dt>Message language</dt>
          <dd>{interpretation?.languageLabel ?? languageLabel(language)}</dd>
        </div>
        <div>
          <dt>Synthetic case</dt>
          <dd>{caseSummary(activeCase)}</dd>
        </div>
        <div>
          <dt>Current task</dt>
          <dd>{currentTask?.title ?? "No recovery task selected"}</dd>
        </div>
        <div>
          <dt>Valid next reply</dt>
          <dd>
            {statePresentation.suggestions[0]?.label ??
              statePresentation.restartLabel ??
              "Use the Help route"}
          </dd>
        </div>
        <div>
          <dt>Last confirmed change</dt>
          <dd>{statePresentation.heading}. No official system change is implied.</dd>
        </div>
      </dl>

      {currentTask?.why && (
        <p className="sms-context-card__why">
          <strong>Why this matters:</strong> {currentTask.why}
        </p>
      )}

      {route && (
        <Link className="button button--secondary" to={route.path}>
          {serviceRoute?.label ? `Open ${serviceRoute.label}` : route.label}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}

      <p className="sms-context-card__boundary">
        Only citizen-safe conversation context is shown here. Internal demo evidence is available
        only to signed-in reviewers.
      </p>
    </section>
  );
}

function channelCopy(channel: SmsChannelContext): string {
  switch (channel) {
    case "checking":
      return "Checking whether live demo SMS is available. The simulator is ready.";
    case "live":
      return "Live demo SMS is available for the allowlisted test setup.";
    case "stale":
      return "Live updates are temporarily unavailable. The last redacted feed remains visible.";
    case "unavailable":
      return "Live demo SMS is unavailable. Continue in the simulator.";
    case "simulator":
      return "Use the simulator. No real SMS will be sent.";
  }
}

function caseSummary(activeCase?: CaseDetail): string {
  if (!activeCase) {
    return "No synthetic case yet";
  }
  const presentation = deriveRecoveryCasePresentation(activeCase);
  if (presentation.status.contradiction) {
    return "Credited status conflicts with an active blocker or missing visible credit";
  }
  if (presentation.creditedOutcome) {
    return "Synthetic payment outcome recorded";
  }
  if (activeCase.activeFailureIds.length > 0) {
    return `${activeCase.activeFailureIds.length} recovery ${
      activeCase.activeFailureIds.length === 1 ? "action remains" : "actions remain"
    }`;
  }
  return "Visible synthetic prerequisites are clear";
}

function languageLabel(language: LanguageCode): string {
  return language === "hi"
    ? "Hindi"
    : language === "hi-Latn"
      ? "Hinglish / Roman Hindi"
      : "English";
}

function isSafeInternalPath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//");
}
