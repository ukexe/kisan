import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Circle,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { ServiceIllustration, type ServiceIllustrationKind } from "./ServiceIllustration";
import { ExternalResourceLink, LabelChip, StatusBadge } from "./Shared";

export function ServicePageHeader({
  eyebrow,
  title,
  description,
  status,
  statusTone = "neutral",
  backTo = "/services",
  backLabel = "All services",
}: {
  eyebrow: string;
  title: string;
  description: string;
  status?: string;
  statusTone?: "neutral" | "synthetic" | "mocked" | "success" | "warning" | "danger";
  backTo?: string;
  backLabel?: string;
}) {
  return (
    <header className="service-page-header">
      <div className="service-page-header__content">
        <Link className="service-back-link" to={backTo}>
          <ArrowLeft size={16} aria-hidden="true" /> {backLabel}
        </Link>
        <div>
          <span className="eyebrow">{eyebrow}</span>
          {status && <LabelChip tone={statusTone}>{status}</LabelChip>}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="service-page-header__visual">
        <ServiceIllustration kind={headerIllustration(eyebrow, title)} />
      </div>
    </header>
  );
}

function headerIllustration(eyebrow: string, title: string): ServiceIllustrationKind {
  const value = `${eyebrow} ${title}`.toLocaleLowerCase("en-IN");
  if (value.includes("payment") || value.includes("recovery")) return "payment";
  if (value.includes("registration") || value.includes("register")) return "registration";
  if (value.includes("grievance") || value.includes("complaint")) return "grievance";
  if (value.includes("beneficiary") || value.includes("location") || value.includes("village"))
    return "location";
  if (value.includes("sms") || value.includes("message")) return "sms";
  if (value.includes("help") || value.includes("resource") || value.includes("contact"))
    return "help";
  if (value.includes("profile") || value.includes("correction")) return "profile";
  if (value.includes("farmer")) return "welcome";
  return "documents";
}

export function ServicePageLayout({
  children,
  aside,
  className = "",
}: {
  children: ReactNode;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`service-page-layout ${aside ? "service-page-layout--with-aside" : ""} ${className}`}
    >
      <div className="service-page-layout__main">{children}</div>
      {aside && (
        <aside className="service-page-layout__aside" aria-label="Related guidance">
          {aside}
        </aside>
      )}
    </div>
  );
}

export function ServicePanel({
  title,
  eyebrow,
  children,
  action,
  id,
  tone = "default",
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  action?: ReactNode;
  id?: string;
  tone?: "default" | "attention" | "success" | "info";
}) {
  return (
    <section className={`service-panel service-panel--${tone}`} aria-labelledby={id}>
      <header>
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id={id}>{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function StatusCaseCard({
  amount,
  status,
  statusTone,
  why,
  actions,
  children,
}: {
  amount?: string;
  status: string;
  statusTone: "success" | "warning" | "danger" | "neutral";
  why: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <article className={`status-case-card status-case-card--${statusTone}`}>
      <header>
        <div>
          <small>YOUR PM-KISAN STATUS</small>
          {amount && <strong>{amount}</strong>}
        </div>
        <StatusBadge tone={statusTone}>{status}</StatusBadge>
      </header>
      <div className="status-case-card__why">
        <span>Why</span>
        <p>{why}</p>
      </div>
      {children}
      {actions && <footer>{actions}</footer>}
    </article>
  );
}

export interface ProgressStep {
  id: string;
  label: string;
  description?: string;
  status: "complete" | "current" | "pending" | "attention";
}

export function ProgressSteps({
  steps,
  label = "Progress",
}: {
  steps: readonly ProgressStep[];
  label?: string;
}) {
  return (
    <ol className="portal-progress-steps" aria-label={label}>
      {steps.map((step) => (
        <li
          className={`is-${step.status}`}
          key={step.id}
          aria-current={step.status === "current" ? "step" : undefined}
        >
          <span aria-hidden="true">
            {step.status === "complete" ? (
              <Check size={15} />
            ) : step.status === "pending" ? (
              <Circle size={13} />
            ) : (
              <Info size={15} />
            )}
          </span>
          <div>
            <strong>{step.label}</strong>
            <span className="progress-step__status">
              {step.status === "complete"
                ? "Completed"
                : step.status === "current"
                  ? "Current step"
                  : step.status === "attention"
                    ? "Needs action"
                    : "Not started"}
            </span>
            {step.description && <small>{step.description}</small>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function TaskRows({
  tasks,
}: {
  tasks: Array<{
    title: string;
    description: string;
    status: string;
    tone?: "success" | "warning" | "danger" | "neutral";
    to?: string;
    action?: () => void;
  }>;
}) {
  return (
    <div className="portal-task-rows">
      {tasks.map((task) => {
        const content = (
          <>
            <span className="portal-task-rows__marker" aria-hidden="true" />
            <div>
              <strong>{task.title}</strong>
              <small>{task.description}</small>
            </div>
            <LabelChip tone={task.tone ?? "neutral"}>{task.status}</LabelChip>
            {(task.to || task.action) && <ChevronRight size={17} aria-hidden="true" />}
          </>
        );
        return task.to ? (
          <Link to={task.to} key={task.title}>
            {content}
          </Link>
        ) : (
          <button type="button" onClick={task.action} key={task.title} disabled={!task.action}>
            {content}
          </button>
        );
      })}
    </div>
  );
}

const TERM_EXPLANATIONS: Record<string, { summary: string; source: string }> = {
  ekyc: {
    summary:
      "eKYC is an identity-verification requirement. Official public information describes OTP, biometric CSC, and face-authentication app channels; this demo performs none of them.",
    source: "https://pmkisan.gov.in/KnowAboutEKYC.aspx",
  },
  utr: {
    summary:
      "UTR is the transaction reference associated with a payment. Kisan Sahayak only shows references that begin SYNTH-UTR and never queries a bank.",
    source: "https://pmkisan.gov.in/BeneficiaryStatus_New.aspx",
  },
  dbt: {
    summary:
      "DBT means Direct Benefit Transfer—the route used to send an approved benefit to a bank account. Bank and mapper checks remain outside this prototype.",
    source:
      "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf",
  },
  fto: {
    summary:
      "FTO means Fund Transfer Order. It is one processing stage before PFMS and bank handling, not a promise that money has arrived.",
    source:
      "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines%28English%29.pdf",
  },
  "physical verification": {
    summary:
      "Physical verification is an official review step for some suspected or held cases. A pending review is not the same as a final rejection.",
    source: "https://pmkisan.gov.in/",
  },
};

export function ExplainThis({
  term,
  prompt,
}: {
  term: keyof typeof TERM_EXPLANATIONS;
  prompt?: string;
}) {
  const [open, setOpen] = useState(false);
  const explanation = TERM_EXPLANATIONS[term];
  if (!explanation) {
    return null;
  }
  return (
    <div className={`explain-this ${open ? "is-open" : ""}`}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <Sparkles size={16} aria-hidden="true" /> {prompt ?? `Explain ${term}`}
      </button>
      {open && (
        <section aria-label={`${term} explanation`}>
          <div>
            <LabelChip tone="future">PLAIN-LANGUAGE GUIDE</LabelChip>
            <LabelChip tone="neutral">SOURCE CHECKED 23 AUG 2026</LabelChip>
          </div>
          <p>{explanation.summary}</p>
          <ExternalResourceLink href={explanation.source}>
            <BookOpen size={15} aria-hidden="true" /> View public source
          </ExternalResourceLink>
        </section>
      )}
    </div>
  );
}

export function PrototypeBoundaryCard() {
  return (
    <section className="prototype-boundary-card" aria-label="Prototype boundary">
      <ShieldCheck size={21} aria-hidden="true" />
      <div>
        <strong>What happens in this demo</strong>
        <p>
          The interface, rules, state changes, receipts, and audit history work. Government,
          identity, bank, land, and grievance systems are synthetic or mocked.
        </p>
      </div>
    </section>
  );
}

export function DetailList({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return (
    <dl className="portal-detail-list">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SyntheticNotice({ children }: { children: ReactNode }) {
  return (
    <div className="synthetic-notice">
      <ShieldCheck size={18} aria-hidden="true" />
      <div>
        <strong>Synthetic demo only</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function StatusSummary({
  title,
  description,
  status,
  tone,
  children,
}: {
  title: string;
  description: string;
  status: string;
  tone: "neutral" | "success" | "warning" | "danger" | "info";
  children?: ReactNode;
}) {
  return (
    <section className={`status-summary status-summary--${tone}`}>
      <header>
        <div>
          <span className="eyebrow">What this means</span>
          <h2>{title}</h2>
        </div>
        <StatusBadge tone={tone}>{status}</StatusBadge>
      </header>
      <p>{description}</p>
      {children}
    </section>
  );
}
