import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Info,
  Leaf,
  LoaderCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation } from "react-router-dom";
import { useCitizen } from "../context/CitizenContext";
import { useDemo } from "../context/DemoContext";
import { ServiceIllustration } from "./ServiceIllustration";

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
  return (
    <span className={`label-chip label-chip--${tone}`}>
      {icon}
      {children}
    </span>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const icon =
    tone === "success" ? (
      <CheckCircle2 size={14} aria-hidden="true" />
    ) : tone === "warning" || tone === "danger" ? (
      <CircleAlert size={14} aria-hidden="true" />
    ) : (
      <Info size={14} aria-hidden="true" />
    );
  return (
    <span className={`status-badge status-badge--${tone}`}>
      {icon}
      <span>{children}</span>
    </span>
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
    <header className={`section-heading section-heading--${align}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </header>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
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
    <Link className={`button button--primary ${inverse ? "button--inverse" : ""}`} to={to}>
      {children}
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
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
    <button className={`button button--${variant}`} type="button" {...props}>
      {children}
    </button>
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
    <div className="empty-state">
      <div className="empty-state__visual">
        <ServiceIllustration kind="success" />
      </div>
      <div className="empty-state__copy">
        {headingLevel === 1 ? (
          <h1>{title}</h1>
        ) : headingLevel === 2 ? (
          <h2>{title}</h2>
        ) : (
          <h3>{title}</h3>
        )}
        <p>{description}</p>
        {action}
      </div>
    </div>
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
    <section className={`async-state async-state--${state}`} aria-live="polite">
      <span aria-hidden="true">
        {state === "loading" ? (
          <LoaderCircle className="spin" size={22} />
        ) : state === "error" ? (
          <AlertTriangle size={22} />
        ) : (
          <Info size={22} />
        )}
      </span>
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
        {action}
      </div>
    </section>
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
    <section className={`notice-card notice-card--${tone}`} aria-label={title}>
      <span aria-hidden="true">
        {tone === "success" ? (
          <CheckCircle2 size={20} />
        ) : tone === "warning" || tone === "danger" ? (
          <CircleAlert size={20} />
        ) : (
          <Info size={20} />
        )}
      </span>
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </section>
  );
}

export function ExternalResourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="external-resource-link">
      {children}
      <ExternalLink size={15} aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function ContextualAssist({ prompt, children }: { prompt: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`contextual-assist ${open ? "is-open" : ""}`}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <Info size={16} aria-hidden="true" />
        {prompt}
      </button>
      {open && <div>{children}</div>}
    </div>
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
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-overlay__card">
        <LoaderCircle className="spin" size={24} aria-hidden="true" />
        <span>{action || "Updating synthetic demo"}</span>
      </div>
    </div>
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
