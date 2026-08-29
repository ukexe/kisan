import { ArrowUpRight, LoaderCircle } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { Link, type LinkProps, type To } from "react-router-dom";

export type ActionVariant = "primary" | "secondary" | "ghost" | "danger" | "inverse";
export type ActionSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ActionVariant;
  size?: ActionSize;
  loading?: boolean;
  loadingLabel?: string;
  fullWidth?: boolean | "compact-container";
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function actionClasses({
  variant,
  size,
  fullWidth,
  className,
}: {
  variant: ActionVariant;
  size: ActionSize;
  fullWidth?: boolean | "compact-container";
  className?: string;
}) {
  return classes(
    "ui-action",
    "button",
    `ui-action--${variant}`,
    `button--${variant}`,
    `ui-action--${size}`,
    fullWidth === true && "ui-action--full",
    fullWidth === "compact-container" && "ui-action--compact-full",
    className,
  );
}

export function Button({
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  loadingLabel,
  fullWidth,
  leadingIcon,
  trailingIcon,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  const displayedLabel = loading && loadingLabel ? loadingLabel : children;

  return (
    <button
      {...props}
      type={type}
      className={actionClasses({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <span className="ui-action__icon ui-action__spinner" aria-hidden="true">
          <LoaderCircle />
        </span>
      ) : (
        leadingIcon && (
          <span className="ui-action__icon" aria-hidden="true">
            {leadingIcon}
          </span>
        )
      )}
      <span className="ui-action__label">{displayedLabel}</span>
      {!loading && trailingIcon && (
        <span className="ui-action__icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </button>
  );
}

export interface ButtonLinkProps extends Omit<LinkProps, "to" | "children" | "className"> {
  to: To;
  variant?: ActionVariant;
  size?: ActionSize;
  fullWidth?: boolean | "compact-container";
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  to,
  variant = "primary",
  size = "md",
  fullWidth,
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link {...props} to={to} className={actionClasses({ variant, size, fullWidth, className })}>
      {leadingIcon && (
        <span className="ui-action__icon" aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <span className="ui-action__label">{children}</span>
      {trailingIcon && (
        <span className="ui-action__icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </Link>
  );
}

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children"> {
  label: string;
  icon: ReactNode;
  variant?: "ghost" | "outline" | "solid";
  size?: "md" | "lg";
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    icon,
    variant = "ghost",
    size = "md",
    pressed,
    expanded,
    controls,
    type = "button",
    className,
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={classes(
        "ui-icon-button",
        `ui-icon-button--${variant}`,
        `ui-icon-button--${size}`,
        className,
      )}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  );
});

export interface ExternalLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  newTab?: boolean;
  showCue?: boolean;
}

export function ExternalLink({
  href,
  newTab = true,
  showCue = true,
  className,
  children,
  target,
  rel,
  ...props
}: ExternalLinkProps) {
  const resolvedTarget = target ?? (newTab ? "_blank" : undefined);
  const resolvedRel = newTab
    ? Array.from(new Set(`${rel ?? ""} noopener noreferrer`.trim().split(/\s+/))).join(" ")
    : rel;

  return (
    <a
      {...props}
      href={href}
      target={resolvedTarget}
      rel={resolvedRel}
      className={classes("ui-external-link", className)}
    >
      <span>{children}</span>
      {showCue && <ArrowUpRight size={16} aria-hidden="true" />}
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
