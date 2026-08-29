import { type CSSProperties, type ReactNode, useId } from "react";

export type IllustrationProps = {
  className?: string;
  title?: string;
  description?: string;
};

type IllustrationFrameProps = IllustrationProps & {
  children?: ReactNode;
  height: number;
  name: string;
  style?: CSSProperties;
  viewBox: string;
  width: number;
};

export const illustrationColor = {
  ink: "var(--color-text, var(--illustration-ink))",
  muted: "var(--color-text-muted, var(--color-muted))",
  border: "var(--color-border-control, var(--color-border-strong, var(--color-text)))",
  surface: "var(--color-surface, var(--illustration-paper))",
  surfaceMuted: "var(--color-surface-muted, var(--color-surface-soft, var(--color-surface)))",
  surfaceStrong: "var(--color-surface-strong, var(--illustration-phone))",
  primary: "var(--color-primary-fg, var(--color-primary, var(--color-brand)))",
  primarySoft: "var(--color-primary-soft, var(--color-brand-soft))",
  onStrong: "var(--color-on-surface-strong, var(--color-text-inverse, var(--color-surface)))",
  warm: "var(--color-warm-fill, var(--color-accent-warm, var(--color-accent)))",
  warmSoft: "var(--color-warm-soft, var(--color-accent-warm-soft, var(--color-accent-soft)))",
  success: "var(--status-success-fg, var(--color-success))",
  warning: "var(--status-warning-fg, var(--color-warning))",
  warningSoft: "var(--status-warning-soft, var(--color-warning-soft))",
  payments: "var(--service-payments-fg, var(--service-payments))",
  paymentsSoft: "var(--service-payments-soft, var(--color-warm-soft))",
  registration: "var(--service-registration-fg, var(--service-registration))",
  registrationSoft: "var(--service-registration-soft, var(--color-secondary-soft))",
  profile: "var(--service-profile-fg, var(--service-profile))",
  profileSoft: "var(--service-profile-soft, var(--color-secondary-soft))",
  grievance: "var(--service-grievance-fg, var(--service-grievance))",
  grievanceSoft: "var(--service-grievance-soft, var(--status-danger-soft))",
  discovery: "var(--service-discovery-fg, var(--service-discovery))",
  discoverySoft: "var(--service-discovery-soft, var(--color-primary-soft))",
  help: "var(--service-help-fg, var(--service-help))",
  helpSoft: "var(--service-help-soft, var(--color-secondary-soft))",
  skin: "var(--illustration-skin, var(--color-warm-fill))",
  skinAlt: "var(--illustration-skin-alt, var(--color-warm-fg))",
} as const;

export function IllustrationFrame({
  children,
  className = "",
  description,
  height,
  name,
  style,
  title,
  viewBox,
  width,
}: IllustrationFrameProps) {
  const instanceId = useId().replaceAll(":", "");
  const accessibleTitle = title?.trim() || "Decorative service illustration";
  const informative = Boolean(title?.trim());
  const titleId = `illustration-${name}-${instanceId}-title`;
  const descriptionId = `illustration-${name}-${instanceId}-description`;

  return (
    <svg
      aria-hidden={informative ? undefined : "true"}
      aria-labelledby={
        informative ? `${titleId}${description ? ` ${descriptionId}` : ""}` : undefined
      }
      className={`service-illustration illustration illustration--${name} ${className}`.trim()}
      data-illustration={name}
      focusable="false"
      height={height}
      preserveAspectRatio="xMidYMid meet"
      role={informative ? "img" : undefined}
      style={{ height: "auto", maxWidth: "100%", ...style }}
      viewBox={viewBox}
      width={width}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id={titleId}>{accessibleTitle}</title>
      {informative && description && <desc id={descriptionId}>{description}</desc>}
      {children}
    </svg>
  );
}
