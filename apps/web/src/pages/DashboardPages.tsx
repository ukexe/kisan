import { humanizeState, KS_CASE_STATES, KS_SMS_STATES, PMK_LIFECYCLE_STATES } from "@ks/domain";
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  Database,
  FileClock,
  HeartPulse,
  LockKeyhole,
  MessageSquareText,
  Network,
  Play,
  RefreshCcw,
  RotateCcw,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ActionButton, EmptyState, LabelChip, StatusDot } from "../components/Shared";
import { useDemo } from "../context/DemoContext";

function MetricCard({
  icon,
  label,
  value,
  detail,
  tone = "green",
}: {
  icon: ReactNode;
  label: string;
  value: number | string;
  detail: string;
  tone?: "green" | "gold" | "coral" | "blue";
}) {
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <span>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <p>{detail}</p>
      </div>
    </article>
  );
}

export function DashboardOverview() {
  const { dashboard, cases } = useDemo();
  if (!dashboard) {
    return <EmptyState title="Loading dashboard" description="Reading synthetic system state." />;
  }
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Operator overview</span>
          <h1>Understand the system in 15 seconds</h1>
          <p>Every metric below is derived from synthetic cases and mock adapters.</p>
        </div>
        <LabelChip tone={dashboard.repository.ready ? "success" : "danger"}>
          <StatusDot status={dashboard.repository.ready ? "good" : "bad"} />{" "}
          {dashboard.repository.ready ? "SYSTEM HEALTHY" : "SYSTEM DEGRADED"}
        </LabelChip>
      </header>
      <section className="metric-grid" aria-label="Demo metrics">
        <MetricCard
          icon={<BriefcaseBusiness size={22} />}
          label="Synthetic cases"
          value={dashboard.cases.total}
          detail={`${dashboard.cases.active} active`}
        />
        <MetricCard
          icon={<LockKeyhole size={22} />}
          label="Open tasks"
          value={dashboard.tasks.open}
          detail={`${dashboard.tasks.complete} complete`}
          tone="gold"
        />
        <MetricCard
          icon={<MessageSquareText size={22} />}
          label="SMS messages"
          value={dashboard.sms.messages}
          detail={`${dashboard.sms.sessions} simulator session`}
          tone="blue"
        />
        <MetricCard
          icon={<FileClock size={22} />}
          label="Draft packets"
          value={dashboard.cases.packetReady}
          detail="Not filed"
          tone="coral"
        />
      </section>
      <section className="dashboard-grid">
        <div className="dashboard-panel dashboard-panel--wide">
          <header>
            <div>
              <span className="eyebrow">Live queue</span>
              <h2>Active synthetic cases</h2>
            </div>
            <Link to="/dashboard/cases">
              View all <ArrowRight size={14} />
            </Link>
          </header>
          <div className="case-table">
            <table>
              <thead>
                <tr>
                  <th scope="col">Case</th>
                  <th scope="col">Issue</th>
                  <th scope="col">Blockers</th>
                  <th scope="col">State</th>
                  <th scope="col">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {cases.map((item) => (
                  <tr key={item.caseId}>
                    <td data-label="Case">
                      <span className="case-id-cell">
                        <LabelChip tone="synthetic">{item.caseAlias}</LabelChip>
                        <small>{item.fixtureId}</small>
                      </span>
                    </td>
                    <td data-label="Issue">
                      <strong>{item.title}</strong>
                    </td>
                    <td data-label="Blockers">
                      {item.activeFailureIds.length > 0
                        ? item.activeFailureIds.join(", ")
                        : "None visible"}
                    </td>
                    <td data-label="State">
                      <span className="table-status">
                        <StatusDot
                          status={
                            item.currentPmkState.includes("CREDITED")
                              ? "good"
                              : item.activeFailureIds.length
                                ? "bad"
                                : "warning"
                          }
                        />
                        {humanizeState(item.currentPmkState)}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/dashboard/cases/${item.caseAlias}`}
                        aria-label={`Open ${item.caseAlias}`}
                      >
                        <ArrowRight size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="dashboard-panel">
          <header>
            <div>
              <span className="eyebrow">Failure mix</span>
              <h2>Open blockers</h2>
            </div>
          </header>
          <div className="blocker-bars">
            {dashboard.blockers.map((blocker) => (
              <div key={blocker.failureId}>
                <span>
                  <strong>{blocker.failureId}</strong>
                  <small>{blocker.count} case(s)</small>
                </span>
                <i style={{ width: `${Math.min(100, blocker.count * 22)}%` }} />
              </div>
            ))}
          </div>
        </div>
        <div className="dashboard-panel">
          <header>
            <div>
              <span className="eyebrow">Integration boundary</span>
              <h2>Mock adapter health</h2>
            </div>
          </header>
          <ul className="integration-mini-list">
            {dashboard.integrations.slice(0, 6).map((integration) => (
              <li key={integration.id}>
                <StatusDot status={integration.status === "HEALTHY" ? "good" : "neutral"} />
                <span>
                  <strong>{integration.id}</strong>
                  <small>{integration.label}</small>
                </span>
                <em>{integration.status}</em>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export function CasesDashboard() {
  const { cases } = useDemo();
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Case management</span>
          <h1>All synthetic recovery cases</h1>
          <p>Six deterministic fixtures cover the strongest researched failure journeys.</p>
        </div>
        <LabelChip tone="synthetic">NO REAL BENEFICIARIES</LabelChip>
      </header>
      <div className="case-card-grid">
        {cases.map((item) => (
          <Link
            className="case-queue-card"
            to={`/dashboard/cases/${item.caseAlias}`}
            key={item.caseId}
          >
            <header>
              <LabelChip tone="synthetic">{item.caseAlias}</LabelChip>
              <span>
                <StatusDot status={item.activeFailureIds.length ? "bad" : "good"} />
                {item.activeFailureIds.length} blockers
              </span>
            </header>
            <h2>{item.title}</h2>
            <p>{humanizeState(item.currentPmkState)}</p>
            <div>
              {item.activeFailureIds.map((failure) => (
                <LabelChip key={failure} tone="warning">
                  {failure}
                </LabelChip>
              ))}
            </div>
            <footer>
              <small>{item.openTasks} open tasks</small>
              <span>
                Open case <ArrowRight size={15} />
              </span>
            </footer>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function WorkflowDashboard() {
  const { activeCase, selectCase } = useDemo();
  useEffect(() => {
    if (!activeCase) {
      void selectCase("KS-42");
    }
  }, [activeCase, selectCase]);
  const lanes = [
    {
      title: "Synthetic PM-KISAN lifecycle",
      states: PMK_LIFECYCLE_STATES,
      current: activeCase?.currentPmkState,
      icon: Workflow,
    },
    {
      title: "Kisan Sahayak case lifecycle",
      states: KS_CASE_STATES,
      current: activeCase?.currentCaseState,
      icon: Activity,
    },
    {
      title: "SMS conversation lifecycle",
      states: KS_SMS_STATES,
      current: undefined,
      icon: MessageSquareText,
    },
  ];
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Deterministic orchestration</span>
          <h1>Three state machines, deliberately separate</h1>
          <p>User self-report, advisory case state and payment state can never be confused.</p>
        </div>
        <LabelChip tone="success">RULES OWN TRANSITIONS</LabelChip>
      </header>
      <div className="workflow-lanes">
        {lanes.map((lane) => {
          const Icon = lane.icon;
          return (
            <section key={lane.title}>
              <header>
                <Icon size={20} />
                <h2>{lane.title}</h2>
                <small>{lane.states.length} canonical states</small>
              </header>
              <div>
                {lane.states.map((state) => (
                  <span className={state === lane.current ? "is-current" : ""} key={state}>
                    {state === lane.current && <Sparkles size={12} />}
                    {humanizeState(state)}
                  </span>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function IntegrationsDashboard() {
  const { dashboard } = useDemo();
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Adapters</span>
          <h1>Every government dependency is visibly bounded</h1>
          <p>No hidden client, scraper, credential or live portal sits behind these cards.</p>
        </div>
        <LabelChip tone="mocked">LIVE ACCESS: OFF</LabelChip>
      </header>
      <div className="integration-grid">
        {dashboard?.integrations.map((integration) => (
          <article
            key={integration.id}
            className={integration.status === "DISABLED" ? "is-future" : ""}
          >
            <span>
              {integration.status === "HEALTHY" ? (
                <ServerCog size={22} />
              ) : (
                <LockKeyhole size={22} />
              )}
            </span>
            <LabelChip tone={integration.status === "HEALTHY" ? "mocked" : "future"}>
              {integration.label}
            </LabelChip>
            <h2>{integration.id}</h2>
            <p>
              {integration.status === "HEALTHY"
                ? "Local deterministic adapter serving synthetic state and audited transitions."
                : "Interface shape only. Written authorization, consent and security review required."}
            </p>
            <footer>
              <StatusDot status={integration.status === "HEALTHY" ? "good" : "neutral"} />
              {integration.status}
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}

export function AuditDashboard() {
  const { activeCase, selectCase } = useDemo();
  useEffect(() => {
    if (!activeCase) {
      void selectCase("KS-42");
    }
  }, [activeCase, selectCase]);
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Append-only audit</span>
          <h1>Safe reasoning summary, never chain-of-thought</h1>
          <p>
            Intent, evidence, rule, transition and actor are visible without exposing hidden model
            reasoning.
          </p>
        </div>
        <LabelChip tone="success">{activeCase?.events.length ?? 0} EVENTS</LabelChip>
      </header>
      <div className="audit-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Event</th>
              <th scope="col">Machine</th>
              <th scope="col">Summary</th>
              <th scope="col">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {[...(activeCase?.events ?? [])].reverse().map((event) => (
              <tr key={event.eventId}>
                <td data-label="Time">
                  <time>{new Date(event.createdAt).toLocaleTimeString()}</time>
                </td>
                <td data-label="Event">
                  <strong>{event.eventType}</strong>
                </td>
                <td data-label="Machine">
                  <LabelChip tone="neutral">{event.stateMachine}</LabelChip>
                </td>
                <td data-label="Summary">{event.summary}</td>
                <td data-label="Confidence">
                  <small>{event.confidence.replaceAll("_", " ")}</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function HealthDashboard() {
  const { dashboard } = useDemo();
  const systemReady = dashboard?.repository.ready ?? false;
  const checks = [
    [
      "API",
      systemReady,
      systemReady ? "Typed responses and request IDs available" : "Health data unavailable",
    ],
    ["Database", systemReady, dashboard?.repository.detail ?? "Checking"],
    [
      "OpenAI",
      dashboard?.ai.configured ?? false,
      dashboard?.ai.configured ? "Structured explanation enabled" : "Deterministic fallback active",
    ],
    ["SMS simulator", true, "Mock provider and delivery ledger ready"],
    ["Live government adapters", false, "Disabled by release configuration"],
    ["Packet filing", false, "Impossible in prototype mode"],
  ] as const;
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">System health</span>
          <h1>Production-inspired signals, honest demo boundaries</h1>
          <p>A disabled unsafe feature is healthy in prototype mode.</p>
        </div>
        <LabelChip tone={systemReady ? "success" : "danger"}>
          <HeartPulse size={13} /> {systemReady ? "READY" : "DEGRADED"}
        </LabelChip>
      </header>
      <div className="health-grid">
        {checks.map(([name, enabled, detail]) => (
          <article key={name}>
            <span className={enabled ? "is-on" : "is-off"}>
              {enabled ? <Check size={18} /> : <LockKeyhole size={18} />}
            </span>
            <div>
              <h2>{name}</h2>
              <p>{detail}</p>
            </div>
            <LabelChip tone={enabled ? "success" : name.includes("OpenAI") ? "warning" : "neutral"}>
              {enabled ? "AVAILABLE" : name === "OpenAI" ? "FALLBACK" : "DISABLED"}
            </LabelChip>
          </article>
        ))}
      </div>
      <section className="config-boundary">
        <ShieldCheck size={27} />
        <div>
          <h2>Release-blocking prototype configuration</h2>
          <code>KS_ALLOW_LIVE_GOVERNMENT_ADAPTERS=false</code>
          <code>KS_ALLOW_REAL_PII=false</code>
          <code>KS_PACKET_FILING_ENABLED=false</code>
        </div>
      </section>
    </div>
  );
}

export function DemoControlsPage() {
  const { resetDemo, initializeDemo, loading } = useDemo();
  const navigate = useNavigate();
  const start = async () => {
    const caseState = await initializeDemo("SYNTH-PMK-001", "hi-Latn");
    navigate(`/case/${caseState.caseAlias}`);
  };
  return (
    <div className="dashboard-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Controlled presentation</span>
          <h1>Reset and rehearse without a terminal</h1>
          <p>Every demo action is deterministic and available from the product UI.</p>
        </div>
        <LabelChip tone="synthetic">DEMO MODE</LabelChip>
      </header>
      <div className="demo-control-grid">
        <article>
          <span>
            <Play size={24} />
          </span>
          <h2>Start canonical journey</h2>
          <p>
            Open KS-42 with eKYC and bank mapper blockers, Roman Hindi templates and the SMS
            simulator.
          </p>
          <ActionButton onClick={() => void start()} disabled={loading}>
            Start KS-42 <ArrowRight size={15} />
          </ActionButton>
        </article>
        <article>
          <span>
            <RotateCcw size={24} />
          </span>
          <h2>Start a fresh demo run</h2>
          <p>
            Create a new isolated browser run without changing another visitor’s synthetic case.
          </p>
          <ActionButton variant="secondary" onClick={() => void resetDemo()} disabled={loading}>
            Start fresh run
          </ActionButton>
        </article>
        <article>
          <span>
            <RefreshCcw size={24} />
          </span>
          <h2>Three-minute rehearsal</h2>
          <ol>
            <li>Send missing-payment SMS</li>
            <li>Complete eKYC and bank tasks</li>
            <li>Run mock payment cycle</li>
            <li>Show audit and packet fallback</li>
          </ol>
          <Link className="button button--secondary" to="/app">
            Open simulator
          </Link>
        </article>
      </div>
      <section className="demo-close">
        <div>
          <Check size={18} />
          <strong>Real</strong>
          <span>application, API, AI adapter, database, rules, workflow</span>
        </div>
        <div>
          <Database size={18} />
          <strong>Synthetic</strong>
          <span>people, records, payments and evidence</span>
        </div>
        <div>
          <ServerCog size={18} />
          <strong>Mocked</strong>
          <span>PM-KISAN, bank, PFMS, eKYC and land integrations</span>
        </div>
        <div>
          <Network size={18} />
          <strong>Future</strong>
          <span>official authorized integrations only</span>
        </div>
      </section>
    </div>
  );
}
