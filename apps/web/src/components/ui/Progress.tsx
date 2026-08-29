import { Check, ChevronRight, Circle, CircleAlert, Info } from "lucide-react";
import type { ReactNode } from "react";
import { Link, type To } from "react-router-dom";
import { StatusBadge, type StatusBadgeProps } from "./Badges";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export type ProgressStatus = "complete" | "current" | "pending" | "attention";

export interface ProgressStep {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  status: ProgressStatus;
  statusLabel?: ReactNode;
}

export interface ProgressStepsProps {
  steps: readonly ProgressStep[];
  label?: string;
  orientation?: "auto" | "vertical" | "horizontal";
  className?: string;
}

function stepStatusLabel(status: ProgressStatus) {
  switch (status) {
    case "complete":
      return "Completed";
    case "current":
      return "Current step";
    case "attention":
      return "Needs action";
    default:
      return "Not started";
  }
}

function stepIcon(status: ProgressStatus) {
  switch (status) {
    case "complete":
      return <Check />;
    case "current":
      return <Info />;
    case "attention":
      return <CircleAlert />;
    default:
      return <Circle />;
  }
}

export function ProgressSteps({
  steps,
  label = "Progress",
  orientation = "auto",
  className,
}: ProgressStepsProps) {
  return (
    <ol
      className={classes("ui-progress", `ui-progress--${orientation}`, className)}
      aria-label={label}
    >
      {steps.map((step) => (
        <li
          className={`is-${step.status}`}
          key={step.id}
          aria-current={step.status === "current" ? "step" : undefined}
        >
          <span className="ui-progress__marker" aria-hidden="true">
            {stepIcon(step.status)}
          </span>
          <div className="ui-progress__content">
            <strong>{step.label}</strong>
            <span className="ui-progress__status">
              {step.statusLabel ?? stepStatusLabel(step.status)}
            </span>
            {step.description && <small>{step.description}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface TaskRowProps {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  status: ReactNode;
  tone?: StatusBadgeProps["tone"];
  to?: To;
  onAction?: () => void;
  metadata?: ReactNode;
  disclosure?: ReactNode;
  className?: string;
}

export function TaskRow({
  id,
  title,
  description,
  status,
  tone = "neutral",
  to,
  onAction,
  metadata,
  disclosure,
  className,
}: TaskRowProps) {
  const content = (
    <>
      <span className="ui-task-row__marker" aria-hidden="true" />
      <span className="ui-task-row__content">
        <strong>{title}</strong>
        {description && <small>{description}</small>}
        {metadata && <span className="ui-task-row__metadata">{metadata}</span>}
      </span>
      <StatusBadge tone={tone}>{status}</StatusBadge>
      {(to || onAction) && <ChevronRight className="ui-task-row__chevron" aria-hidden="true" />}
    </>
  );

  return (
    <li className={classes("ui-task-row", className)} data-task-id={id}>
      {to ? (
        <Link to={to}>{content}</Link>
      ) : onAction ? (
        <button type="button" onClick={onAction}>
          {content}
        </button>
      ) : (
        <div className="ui-task-row__static">{content}</div>
      )}
      {disclosure && <div className="ui-task-row__disclosure">{disclosure}</div>}
    </li>
  );
}

export interface TaskListProps {
  children: ReactNode;
  label?: string;
  className?: string;
}

export function TaskList({ children, label = "Tasks", className }: TaskListProps) {
  return (
    <ul className={classes("ui-task-list", className)} aria-label={label}>
      {children}
    </ul>
  );
}

export interface DetailItem {
  id: string;
  term: ReactNode;
  value: ReactNode;
  description?: ReactNode;
  copyAction?: ReactNode;
  technical?: boolean;
}

export interface DetailsListProps {
  items: readonly DetailItem[];
  className?: string;
}

export function DetailsList({ items, className }: DetailsListProps) {
  return (
    <dl className={classes("ui-details-list", className)}>
      {items.map((item) => (
        <div key={item.id} className={item.technical ? "is-technical" : undefined}>
          <dt>{item.term}</dt>
          <dd>
            <span>{item.value}</span>
            {item.description && <small>{item.description}</small>}
            {item.copyAction}
          </dd>
        </div>
      ))}
    </dl>
  );
}
