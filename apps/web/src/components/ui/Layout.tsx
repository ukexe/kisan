import { ArrowLeft } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { Link, type To } from "react-router-dom";
import type { ServiceFamily } from "./Cards";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  backTo?: To;
  backLabel?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  visual?: ReactNode;
  variant?: "public" | "service" | "compact" | "recovery";
  headingId?: string;
  family?: ServiceFamily;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  backTo,
  backLabel = "Back",
  status,
  actions,
  visual,
  variant = "service",
  headingId,
  family,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={classes("ui-page-header", `ui-page-header--${variant}`, className)}
      data-service-family={family}
    >
      <div className="ui-page-header__content service-page-header__content">
        {backTo && (
          <Link className="ui-page-header__back service-back-link" to={backTo}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        )}
        {(eyebrow || status) && (
          <div className="ui-page-header__context">
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {status}
          </div>
        )}
        <h1 id={headingId} data-route-focus tabIndex={-1}>
          {title}
        </h1>
        {description && <p>{description}</p>}
        {actions && <div className="ui-page-header__actions">{actions}</div>}
      </div>
      {visual && <div className="ui-page-header__visual service-page-header__visual">{visual}</div>}
    </header>
  );
}

export interface PageLayoutProps {
  children: ReactNode;
  aside?: ReactNode;
  asideLabel?: string;
  width?: "reading" | "form" | "wide";
  containerName?: "page-region" | "flow-region" | "sms-region" | "coverage-region";
  className?: string;
}

export function PageLayout({
  children,
  aside,
  asideLabel = "Related guidance",
  width = "wide",
  containerName = "page-region",
  className,
}: PageLayoutProps) {
  return (
    <div
      className={classes(
        "ui-page-layout",
        `ui-page-layout--${width}`,
        Boolean(aside) && "ui-page-layout--with-aside",
        className,
      )}
      data-container={containerName}
    >
      <div className="ui-page-layout__main service-page-layout__main">{children}</div>
      {aside && (
        <aside className="ui-page-layout__aside service-page-layout__aside" aria-label={asideLabel}>
          {aside}
        </aside>
      )}
    </div>
  );
}

export interface SectionHeadingProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  level?: 2 | 3;
  id?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  level = 2,
  id,
  className,
}: SectionHeadingProps) {
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <header className={classes("ui-section-heading", `ui-section-heading--${align}`, className)}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <Heading id={id}>{title}</Heading>
      {description && <p>{description}</p>}
    </header>
  );
}

export function Stack({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-stack", className)} />;
}

export function Cluster({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-cluster", className)} />;
}

export interface ResponsiveGridProps extends HTMLAttributes<HTMLDivElement> {
  minimum?: "compact" | "card" | "wide";
}

export function ResponsiveGrid({ minimum = "card", className, ...props }: ResponsiveGridProps) {
  return (
    <div
      {...props}
      className={classes("ui-responsive-grid", className)}
      data-grid-minimum={minimum}
    />
  );
}

export function PageContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={classes("ui-page-container", className)} />;
}

export function VisuallyHidden({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={classes("sr-only", className)} />;
}

export interface RouteVisualSlotProps extends HTMLAttributes<HTMLDivElement> {
  informativeLabel?: string;
}

export function RouteVisualSlot({ informativeLabel, className, ...props }: RouteVisualSlotProps) {
  if (informativeLabel) {
    return (
      <div
        {...props}
        className={classes("ui-route-visual", className)}
        role="img"
        aria-label={informativeLabel}
      />
    );
  }

  return <div {...props} className={classes("ui-route-visual", className)} aria-hidden="true" />;
}
