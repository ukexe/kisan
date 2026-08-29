import { ArrowRight } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { Link, type To } from "react-router-dom";

export type ServiceFamily =
  | "payments"
  | "registration"
  | "profile"
  | "grievance"
  | "discovery"
  | "help";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: "article" | "section" | "div";
  tone?: "default" | "muted" | "strong" | "info" | "success" | "warning" | "danger";
  accent?: ServiceFamily;
  interactive?: boolean;
}

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Card({
  as: Element = "article",
  tone = "default",
  accent,
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <Element
      {...props}
      className={classes(
        "ui-card",
        `ui-card--${tone}`,
        interactive && "ui-card--interactive",
        className,
      )}
      data-service-family={accent}
    >
      {children}
    </Element>
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-card__header", className)} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-card__body", className)} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-card__footer", className)} />;
}

export interface ServiceCardProps {
  to: To;
  title: string;
  description: string;
  family: ServiceFamily;
  visual?: ReactNode;
  badges?: ReactNode;
  actionLabel?: string;
  routeState?: unknown;
  replace?: boolean;
  className?: string;
  headingLevel?: 2 | 3;
}

export function ServiceCard({
  to,
  title,
  description,
  family,
  visual,
  badges,
  actionLabel = "Open service",
  routeState,
  replace,
  className,
  headingLevel = 3,
}: ServiceCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className={classes("ui-service-card", className)} data-service-family={family}>
      <Link className="ui-service-card__link" to={to} state={routeState} replace={replace}>
        {visual && (
          <span className="ui-service-card__visual" aria-hidden="true">
            {visual}
          </span>
        )}
        <span className="ui-service-card__content">
          {badges && <span className="ui-service-card__badges">{badges}</span>}
          <Heading>{title}</Heading>
          <span className="ui-service-card__description">{description}</span>
          <span className="ui-service-card__action">
            {actionLabel}
            <ArrowRight size={17} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </article>
  );
}
