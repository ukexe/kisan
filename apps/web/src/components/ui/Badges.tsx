import { AlertTriangle, CheckCircle2, CircleAlert, Info } from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger" | "prototype";

export interface BadgeProps {
  tone?: BadgeTone;
  size?: "sm" | "md";
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Badge({ tone = "neutral", size = "md", icon, className, children }: BadgeProps) {
  return (
    <span className={classes("ui-badge", `ui-badge--${tone}`, `ui-badge--${size}`, className)}>
      {icon && (
        <span className="ui-badge__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}

export interface StatusBadgeProps {
  status?: ReactNode;
  tone?: Exclude<BadgeTone, "prototype">;
  icon?: ReactNode;
  visuallyHiddenPrefix?: string;
  className?: string;
  children?: ReactNode;
}

function defaultStatusIcon(tone: StatusBadgeProps["tone"]) {
  switch (tone) {
    case "success":
      return <CheckCircle2 />;
    case "warning":
      return <AlertTriangle />;
    case "danger":
      return <CircleAlert />;
    case "info":
      return <Info />;
    default:
      return <Info />;
  }
}

export function StatusBadge({
  status,
  tone = "neutral",
  icon,
  visuallyHiddenPrefix,
  className,
  children,
}: StatusBadgeProps) {
  const visibleStatus = status ?? children;

  return (
    <span
      className={classes("ui-status-badge", `ui-status-badge--${tone}`, className)}
      data-status-tone={tone}
    >
      <span className="ui-status-badge__icon" aria-hidden="true">
        {icon ?? defaultStatusIcon(tone)}
      </span>
      <span>
        {visuallyHiddenPrefix && <span className="sr-only">{visuallyHiddenPrefix}: </span>}
        {visibleStatus}
      </span>
    </span>
  );
}
