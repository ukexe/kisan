import { AlertTriangle, CheckCircle2, CircleAlert, Info, LoaderCircle, X } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./Actions";

export type FeedbackTone = "info" | "success" | "warning" | "danger";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function feedbackIcon(tone: FeedbackTone) {
  switch (tone) {
    case "success":
      return <CheckCircle2 />;
    case "warning":
      return <AlertTriangle />;
    case "danger":
      return <CircleAlert />;
    default:
      return <Info />;
  }
}

export interface NoticeProps {
  tone?: FeedbackTone;
  title: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  announce?: "assertive" | "polite" | false;
  className?: string;
}

export function Notice({
  tone = "info",
  title,
  children,
  action,
  announce = false,
  className,
}: NoticeProps) {
  const liveProps =
    announce === "assertive"
      ? { role: "alert" as const, "aria-live": "assertive" as const }
      : announce === "polite"
        ? { role: "status" as const, "aria-live": "polite" as const }
        : {};

  return (
    <section
      {...liveProps}
      className={classes("ui-notice", `ui-notice--${tone}`, className)}
      aria-atomic={announce ? "true" : undefined}
    >
      <span className="ui-notice__icon" aria-hidden="true">
        {feedbackIcon(tone)}
      </span>
      <div className="ui-notice__content">
        <strong className="ui-notice__title">{title}</strong>
        <div>{children}</div>
      </div>
      {action && <div className="ui-notice__action">{action}</div>}
    </section>
  );
}

export const Alert = Notice;
export const InlineFeedback = Notice;

export type AsyncStateKind = "loading" | "empty" | "error" | "stale" | "success";

export interface AsyncStateProps {
  state: AsyncStateKind;
  title: ReactNode;
  description: ReactNode;
  visual?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  action?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  announce?: "assertive" | "polite" | false;
  className?: string;
}

export function AsyncState({
  state,
  title,
  description,
  visual,
  primaryAction,
  secondaryAction,
  action,
  headingLevel = 2,
  announce = state === "loading" ? "polite" : false,
  className,
}: AsyncStateProps) {
  const Heading = `h${headingLevel}` as "h1" | "h2" | "h3";
  const icon =
    state === "loading" ? (
      <LoaderCircle className="ui-spinner" />
    ) : state === "error" ? (
      <CircleAlert />
    ) : state === "success" ? (
      <CheckCircle2 />
    ) : (
      <Info />
    );
  const liveProps =
    announce === "assertive"
      ? { role: "alert" as const, "aria-live": "assertive" as const }
      : announce === "polite"
        ? { role: "status" as const, "aria-live": "polite" as const }
        : {};

  return (
    <section
      {...liveProps}
      className={classes("ui-async-state", `ui-async-state--${state}`, className)}
      aria-busy={state === "loading" || undefined}
      aria-atomic={announce ? "true" : undefined}
    >
      <div className="ui-async-state__visual" aria-hidden="true">
        {visual ?? icon}
      </div>
      <div className="ui-async-state__content">
        <Heading data-route-focus={headingLevel === 1 ? true : undefined}>{title}</Heading>
        <p>{description}</p>
        {(action || primaryAction || secondaryAction) && (
          <div className="ui-async-state__actions">
            {action ?? primaryAction}
            {secondaryAction}
          </div>
        )}
      </div>
    </section>
  );
}

export interface EmptyStateProps extends Omit<AsyncStateProps, "state"> {}

export function EmptyState(props: EmptyStateProps) {
  return <AsyncState {...props} state="empty" />;
}

export interface ToastMessage {
  id: string;
  title: ReactNode;
  message: ReactNode;
  tone?: FeedbackTone;
  action?: ReactNode;
  dismissLabel?: string;
}

export interface ToastRegionProps {
  messages: readonly ToastMessage[];
  onDismiss?(id: string): void;
  label?: string;
  className?: string;
}

export function ToastRegion({
  messages,
  onDismiss,
  label = "Notifications",
  className,
}: ToastRegionProps) {
  if (messages.length === 0) return null;
  const latestMessage = messages.at(-1);
  const latestTone = latestMessage?.tone ?? "info";

  return (
    <section className={classes("ui-toast-region", className)} aria-label={label}>
      {latestMessage && (
        <div
          className="sr-only"
          role={latestTone === "danger" ? "alert" : "status"}
          aria-live={latestTone === "danger" ? "assertive" : "polite"}
          aria-atomic="true"
        >
          {latestMessage.title}. {latestMessage.message}
        </div>
      )}
      {messages.map((message) => {
        const tone = message.tone ?? "info";
        return (
          <article className={classes("ui-toast", `ui-toast--${tone}`)} key={message.id}>
            <span className="ui-toast__icon" aria-hidden="true">
              {feedbackIcon(tone)}
            </span>
            <div>
              <strong>{message.title}</strong>
              <p>{message.message}</p>
              {message.action}
            </div>
            {onDismiss && (
              <IconButton
                label={message.dismissLabel ?? "Dismiss notification"}
                icon={<X />}
                variant="ghost"
                onClick={() => onDismiss(message.id)}
              />
            )}
          </article>
        );
      })}
    </section>
  );
}

export interface BusyOverlayProps {
  open: boolean;
  label: ReactNode;
  className?: string;
}

export function BusyOverlay({ open, label, className }: BusyOverlayProps) {
  if (!open) return null;

  return (
    <div
      className={classes("ui-busy-overlay", className)}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="ui-busy-overlay__card">
        <LoaderCircle className="ui-spinner" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
