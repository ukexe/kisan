import { BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { type ReactNode, useId } from "react";
import { useLocation } from "react-router-dom";
import { matchRouteUi } from "../lib/uiManifest";
import { ServiceIllustration } from "./ServiceIllustration";
import { ExternalResourceLink, LabelChip, StatusBadge } from "./Shared";
import {
  DetailsList,
  Disclosure,
  PageHeader,
  PageLayout,
  TaskList,
  TaskRow,
  ProgressSteps as UiProgressSteps,
} from "./ui";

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
  const { pathname } = useLocation();
  const routeUi = matchRouteUi(pathname);
  return (
    <PageHeader
      className="service-page-header"
      eyebrow={eyebrow}
      title={title}
      description={description}
      backTo={backTo}
      backLabel={backLabel}
      family={routeUi.family}
      status={status && <LabelChip tone={statusTone}>{status}</LabelChip>}
      visual={<ServiceIllustration kind={routeUi.headerIllustration} />}
    />
  );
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
    <PageLayout
      aside={aside}
      className={`service-page-layout ${aside ? "service-page-layout--with-aside" : ""} ${className}`}
    >
      {children}
    </PageLayout>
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
  const generatedId = useId().replace(/:/g, "");
  const headingId = id ?? `service-panel-${generatedId}`;
  return (
    <section className={`service-panel service-panel--${tone}`} aria-labelledby={headingId}>
      <header>
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id={headingId}>{title}</h2>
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
  return <UiProgressSteps steps={steps} label={label} className="portal-progress-steps" />;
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
    <TaskList className="portal-task-rows" label="Available tasks">
      {tasks.map((task) => (
        <TaskRow
          id={task.title}
          key={task.title}
          title={task.title}
          description={task.description}
          status={task.status}
          tone={task.tone ?? "neutral"}
          to={task.to}
          onAction={task.action}
        />
      ))}
    </TaskList>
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
  const explanation = TERM_EXPLANATIONS[term];
  if (!explanation) {
    return null;
  }
  return (
    <Disclosure
      className="explain-this"
      summary={
        <>
          <Sparkles size={16} aria-hidden="true" /> {prompt ?? `Explain ${term}`}
        </>
      }
    >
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
    </Disclosure>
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
    <DetailsList
      className="portal-detail-list"
      items={items.map((item) => ({
        id: item.label,
        term: item.label,
        value: item.value,
      }))}
    />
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
