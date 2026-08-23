import {
  AlertTriangle,
  ArrowRight,
  Check,
  FlaskConical,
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
import { useDemo } from "../context/DemoContext";

export function Brand({
  inverse = false,
  compact = false,
}: {
  inverse?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      className={`brand ${inverse ? "brand--inverse" : ""}`}
      to="/"
      aria-label="Kisan Sahayak home"
    >
      <span className="brand__mark" aria-hidden="true">
        <Leaf size={compact ? 17 : 20} strokeWidth={2.4} />
      </span>
      <span>
        <strong>Kisan Sahayak</strong>
        {!compact && <small>PM-KISAN, redesigned for citizens</small>}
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

export function DisclosureBanner({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={`disclosure ${compact ? "disclosure--compact" : ""}`}
      aria-label="Prototype disclosure"
    >
      <ShieldCheck size={18} aria-hidden="true" />
      <p>
        <strong>Independent hackathon prototype.</strong> Not an official government service.
        Synthetic data only — never enter Aadhaar, OTP, bank, phone, land or real PM-KISAN details.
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
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <FlaskConical size={22} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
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
  const { error, clearError, refresh } = useDemo();
  const location = useLocation();
  if (!error || location.pathname === "/login") {
    return null;
  }
  return (
    <div className="error-toast" role="alert">
      <AlertTriangle size={20} aria-hidden="true" />
      <p>{error}</p>
      <span>
        <button type="button" onClick={() => void refresh()}>
          Refresh
        </button>
        <button type="button" onClick={clearError} aria-label="Dismiss error">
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
