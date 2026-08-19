import { humanizeState } from "@ks/domain";
import {
  ArrowDown,
  ArrowRight,
  Check,
  CircleDot,
  FlaskConical,
  LockKeyhole,
  MessageSquareText,
  Route,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DependencyGraph } from "../components/DependencyGraph";
import { ActionButton, EmptyState, LabelChip } from "../components/Shared";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function AppHome() {
  const { fixtures, activeCase, initializeDemo, loading } = useDemo();

  return (
    <div className="app-home">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Canonical recovery journey</span>
          <h1>Send one message. See what blocks the payment.</h1>
          <p>
            Select a synthetic citizen context, then message the simulator in English, Roman Hindi
            or Hinglish. No real identity is requested.
          </p>
        </div>
        <div className="journey-pills">
          <span>
            <MessageSquareText size={14} /> SMS
          </span>
          <ArrowRight size={14} />
          <span>
            <Sparkles size={14} /> Understand
          </span>
          <ArrowRight size={14} />
          <span>
            <Route size={14} /> Recover
          </span>
        </div>
      </header>

      <section className="fixture-picker" aria-labelledby="fixture-picker-title">
        <header>
          <div>
            <span className="eyebrow">Synthetic citizen context</span>
            <h2 id="fixture-picker-title">Choose a deterministic demo case</h2>
          </div>
          <small>Use synthetic identities only</small>
        </header>
        <div className="fixture-picker__rail">
          {fixtures.map((fixture, index) => (
            <button
              type="button"
              key={fixture.fixtureId}
              className={activeCase?.fixtureId === fixture.fixtureId ? "is-active" : ""}
              onClick={() => void initializeDemo(fixture.fixtureId, fixture.languageCode)}
              disabled={loading}
            >
              <span className="fixture-picker__index">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <small>
                  {fixture.caseAlias} · {fixture.failureIds.join(" + ")}
                </small>
                <strong>{fixture.title}</strong>
                <em>{fixture.summary}</em>
              </span>
              {activeCase?.fixtureId === fixture.fixtureId ? (
                <Check size={17} />
              ) : (
                <ArrowRight size={17} />
              )}
            </button>
          ))}
        </div>
      </section>

      <div className="demo-stage">
        <SmsSimulator />
        <section className="live-recovery" aria-labelledby="live-recovery-title">
          <header className="live-recovery__header">
            <div>
              <span className="eyebrow">Backend-owned live state</span>
              <h2 id="live-recovery-title">Recovery workspace</h2>
            </div>
            <LabelChip tone="mocked">MOCKED STATUS</LabelChip>
          </header>
          {!activeCase ? (
            <EmptyState
              title="Start the simulator"
              description="Accept the disclosure and send “PM Kisan ka paisa nahi aaya” to run intent → status → diagnosis → tasks."
              action={
                <ActionButton onClick={() => void initializeDemo()} disabled={loading}>
                  Start canonical demo
                </ActionButton>
              }
            />
          ) : (
            <>
              <div className="live-case-header">
                <div>
                  <LabelChip tone="synthetic">{activeCase.caseAlias}</LabelChip>
                  <h3>{activeCase.fixture.title}</h3>
                  <p>{activeCase.aiExplanation?.summary ?? "Waiting for the first message."}</p>
                </div>
                <div className="live-case-header__state">
                  <small>PAYMENT</small>
                  <strong>{humanizeState(activeCase.currentPmkState)}</strong>
                </div>
              </div>
              <DependencyGraph nodes={activeCase.dependencyGraph} compact />
              <div className="live-task-preview">
                <header>
                  <span>Next actions</span>
                  <small>
                    {activeCase.tasks.filter((task) => task.status === "OPEN").length} open
                  </small>
                </header>
                {activeCase.tasks.slice(0, 3).map((task) => (
                  <div key={task.taskId}>
                    <span
                      className={`task-mini-state task-mini-state--${task.status === "CLOSED" ? "done" : task.status === "MARKED_DONE_BY_USER" ? "pending" : "open"}`}
                    >
                      {task.status === "CLOSED" ? (
                        <Check size={13} />
                      ) : task.status === "OPEN" ? (
                        <LockKeyhole size={13} />
                      ) : (
                        <CircleDot size={13} />
                      )}
                    </span>
                    <span>
                      <strong>{task.title}</strong>
                      <small>{task.actorId.replace("ACT_", "").replaceAll("_", " ")}</small>
                    </span>
                  </div>
                ))}
              </div>
              <Link
                className="button button--secondary button--full"
                to={`/case/${activeCase.caseAlias}`}
              >
                Open full case workspace <ArrowDown size={16} />
              </Link>
            </>
          )}
        </section>
      </div>

      <section className="demo-boundary-strip">
        <div>
          <FlaskConical size={18} />
          <span>
            <strong>Synthetic</strong> citizens, records, evidence, payments
          </span>
        </div>
        <div>
          <CircleDot size={18} />
          <span>
            <strong>Mocked</strong> PM-KISAN, eKYC, bank, PFMS, land
          </span>
        </div>
        <div>
          <Check size={18} />
          <span>
            <strong>Real</strong> application, API, AI adapter, rules, workflow
          </span>
        </div>
      </section>
    </div>
  );
}
