import { AlertTriangle, ArrowRight, Check, Leaf, ShieldCheck, X } from "lucide-react";
import { type ButtonHTMLAttributes, type ReactNode, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCitizen } from "../context/CitizenContext";
import { useDemo } from "../context/DemoContext";
import { ServiceIllustration } from "./ServiceIllustration";
import {
  Badge,
  BusyOverlay,
  Button,
  ButtonLink,
  Disclosure,
  ExternalLink,
  Notice,
  AsyncState as UiAsyncState,
  EmptyState as UiEmptyState,
  SectionHeading as UiSectionHeading,
  StatusBadge as UiStatusBadge,
} from "./ui";

export function Brand({
  inverse = false,
  compact = false,
  to = "/",
  tagline = "PM-KISAN help, made clearer",
}: {
  inverse?: boolean;
  compact?: boolean;
  to?: string;
  tagline?: string;
}) {
  return (
    <Link
      className={`brand ${inverse ? "brand--inverse" : ""}`}
      to={to}
      aria-label="Kisan Sahayak home"
    >
      <span className="brand__mark" aria-hidden="true">
        <Leaf size={compact ? 17 : 20} strokeWidth={2.4} />
      </span>
      <span>
        <strong>Kisan Sahayak</strong>
        {!compact && <small>{tagline}</small>}
      </span>
    </Link>
  );
}

export function LabelChip({
  children,
  tone = "neutral",
  icon,
}: {
  children: ReactNode;
  tone?: "neutral" | "synthetic" | "mocked" | "future" | "success" | "warning" | "danger";
  icon?: ReactNode;
}) {
  const badgeTone =
    tone === "synthetic" || tone === "mocked" ? "prototype" : tone === "future" ? "info" : tone;
  return (
    <Badge tone={badgeTone} icon={icon} className={`label-chip label-chip--${tone}`}>
      {children}
    </Badge>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  return (
    <UiStatusBadge tone={tone} className={`status-badge status-badge--${tone}`}>
      {children}
    </UiStatusBadge>
  );
}

export function DisclosureBanner({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={`disclosure ${compact ? "disclosure--compact" : ""}`}
      aria-label="Prototype disclosure"
    >
      <ShieldCheck size={18} aria-hidden="true" />
      <p>
        <strong>Independent prototype · synthetic data.</strong> Not an official government service.
        Never enter Aadhaar, OTP, PIN, bank, phone, land, or real PM-KISAN details.
      </p>
    </aside>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <UiSectionHeading
      eyebrow={eyebrow}
      title={title}
      description={description}
      align={align}
      className={`section-heading section-heading--${align}`}
    />
  );
}

export function Reveal({
  children,
  className = "",
  delay: _delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return <div className={`reveal is-visible ${className}`}>{children}</div>;
}

export function PrimaryLink({
  to,
  children,
  inverse = false,
}: {
  to: string;
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <ButtonLink to={to} variant={inverse ? "inverse" : "primary"} trailingIcon={<ArrowRight />}>
      {children}
    </ButtonLink>
  );
}

export function ActionButton({
  children,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <Button variant={variant} {...props}>
      {children}
    </Button>
  );
}

export function EmptyState({
  title,
  description,
  action,
  headingLevel = 3,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  headingLevel?: 1 | 2 | 3;
}) {
  return (
    <UiEmptyState
      title={title}
      description={description}
      headingLevel={headingLevel}
      primaryAction={action}
      visual={<ServiceIllustration kind="success" />}
      className="empty-state"
    />
  );
}

export function AsyncState({
  state,
  title,
  description,
  action,
}: {
  state: "loading" | "empty" | "error";
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <UiAsyncState
      state={state}
      title={title}
      description={description}
      action={action}
      className={`async-state async-state--${state}`}
    />
  );
}

export function NoticeCard({
  title,
  children,
  tone = "info",
}: {
  title: string;
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "danger";
}) {
  return (
    <Notice tone={tone} title={title} className={`notice-card notice-card--${tone}`}>
      {children}
    </Notice>
  );
}

export function ExternalResourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <ExternalLink href={href} className="external-resource-link">
      {children}
    </ExternalLink>
  );
}

export function ContextualAssist({ prompt, children }: { prompt: string; children: ReactNode }) {
  return (
    <Disclosure summary={prompt} className="contextual-assist">
      {children}
    </Disclosure>
  );
}

export function LoadingOverlay() {
  const { loading, action } = useDemo();
  const location = useLocation();
  const visible =
    loading &&
    !action.startsWith("Understanding message") &&
    location.pathname !== "/" &&
    location.pathname !== "/about-safety";
  useEffect(() => {
    const routeContent = document.getElementById("route-content");
    if (!routeContent) {
      return;
    }
    if (visible) {
      routeContent.setAttribute("inert", "");
      routeContent.setAttribute("aria-busy", "true");
    } else {
      routeContent.removeAttribute("inert");
      routeContent.removeAttribute("aria-busy");
    }
    return () => {
      routeContent.removeAttribute("inert");
      routeContent.removeAttribute("aria-busy");
    };
  }, [visible]);
  if (!visible) {
    return null;
  }
  return (
    <BusyOverlay open label={action || "Updating synthetic demo"} className="loading-overlay" />
  );
}

export function ErrorToast() {
  const { error: demoError, clearError: clearDemoError, refresh } = useDemo();
  const { error: citizenError, clearError: clearCitizenError, refreshCitizen } = useCitizen();
  const location = useLocation();
  const error = citizenError || demoError;
  if (!error || location.pathname === "/login") {
    return null;
  }
  const fromCitizen = Boolean(citizenError);
  return (
    <div className="error-toast" role="alert">
      <AlertTriangle size={20} aria-hidden="true" />
      <p>
        <strong>We could not complete that step.</strong> {error}
      </p>
      <span>
        <button type="button" onClick={() => void (fromCitizen ? refreshCitizen() : refresh())}>
          Try again
        </button>
        <button
          type="button"
          onClick={() => {
            clearCitizenError();
            clearDemoError();
          }}
          aria-label="Dismiss error"
        >
          <X size={18} />
        </button>
      </span>
    </div>
  );
}

export function CheckItem({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return (
    <li className={muted ? "is-muted" : ""}>
      <span className="check-icon" aria-hidden="true">
        <Check size={14} />
      </span>
      {children}
    </li>
  );
}

export function StatusDot({ status }: { status: "good" | "warning" | "bad" | "neutral" }) {
  return <span className={`status-dot status-dot--${status}`} aria-hidden="true" />;
}
