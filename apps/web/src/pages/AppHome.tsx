import {
  Check,
  CircleDot,
  FlaskConical,
  MessageSquareText,
  Route,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { DependencyGraph } from "../components/DependencyGraph";
import { LabelChip } from "../components/Shared";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function AppHome() {
  const { activeCase } = useDemo();
  const diagnosed = Boolean(activeCase?.diagnosis.length);
  const journeyStarted = Boolean(activeCase?.tasks.length || activeCase?.diagnosis.length);
  const prerequisitesClear =
    journeyStarted && activeCase?.activeFailureIds.length === 0 && !activeCase.packet;
  const currentTask = activeCase?.tasks.find((task) => task.status === "OPEN");

  return (
    <div className="app-home app-home--consumer">
      <header className="consumer-hero">
        <div>
          <LabelChip tone="synthetic">INDEPENDENT SYNTHETIC DEMO</LabelChip>
          <span className="eyebrow">PM-KISAN missing installment</span>
          <h1>Tell us the problem. Leave with the next safe action.</h1>
          <p>
            PM-KISAN provides eligible farmer families Rs. 6,000 a year in three Rs. 2,000
            installments. This prototype shows how a missing installment can become a simple
            recovery plan without using real government or personal data.
          </p>
        </div>
        <div className="consumer-hero__promise">
          <span>
            <MessageSquareText size={17} /> One message
          </span>
          <span>
            <Route size={17} /> Clear recovery cards
          </span>
          <span>
            <ShieldCheck size={17} /> No real identifiers
          </span>
        </div>
      </header>

      <div className="consumer-stage">
        <SmsSimulator className="sms-simulator--primary" />
        <section className="recovery-reveal" aria-labelledby="recovery-reveal-title">
          <header className="card-header">
            <div>
              <span className="eyebrow">Your recovery plan</span>
              <h2 id="recovery-reveal-title">
                {prerequisitesClear
                  ? "Visible prerequisites are clear"
                  : diagnosed
                    ? activeCase?.diagnosis.length === 1
                      ? "1 issue found"
                      : `${activeCase?.diagnosis.length} separate issues found`
                    : "Start with one message"}
              </h2>
            </div>
            <LabelChip tone={diagnosed ? "warning" : "neutral"}>
              {diagnosed ? "ACTION PLAN READY" : "WAITING FOR MESSAGE"}
            </LabelChip>
          </header>

          {!journeyStarted ? (
            <div className="recovery-empty">
              <MessageSquareText size={29} aria-hidden="true" />
              <h3>Send "PM Kisan ka paisa nahi aaya"</h3>
              <p>
                The case begins neutral. Your first message will trigger the synthetic status check,
                deterministic diagnosis and recovery cards.
              </p>
            </div>
          ) : prerequisitesClear ? (
            <div className="recovery-success">
              <Check size={30} aria-hidden="true" />
              <h3>The two demo blockers are clear</h3>
              <p>
                The separate mocked rechecks cleared eKYC and bank DBT mapping. This is not a
                payment guarantee; it means the visible prerequisites in this synthetic case are
                ready for the mocked payment step.
              </p>
              <DependencyGraph nodes={activeCase?.dependencyGraph ?? []} compact />
              <Link
                className="button button--primary button--full"
                to={`/case/${activeCase?.caseAlias}`}
              >
                Continue to the synthetic payment step
              </Link>
            </div>
          ) : (
            <>
              <div className="magic-summary">
                <strong>You do not need to decode the PM-KISAN workflow.</strong>
                <p>
                  The synthetic case has separate blockers. Complete and recheck each one without
                  sharing Aadhaar, OTP or bank details here.
                </p>
              </div>

              <div className="recovery-card-list">
                {activeCase?.diagnosis.slice(0, 2).map((output, index) => {
                  const task = activeCase.tasks.find(
                    (candidate) => candidate.failureId === output.failureId,
                  );
                  return (
                    <article
                      className={index === 0 ? "recovery-card is-current" : "recovery-card"}
                      key={output.failureId}
                    >
                      <header>
                        <span className="recovery-card__number">{index + 1}</span>
                        <div>
                          <small>{index === 0 ? "DO THIS FIRST" : "THEN DO THIS"}</small>
                          <h3>{output.blockerLabel}</h3>
                        </div>
                        {task?.status === "CLOSED" ? <Check size={19} /> : <CircleDot size={19} />}
                      </header>
                      <p>{output.whatThisMeans}</p>
                      <dl>
                        <div>
                          <dt>Who helps</dt>
                          <dd>{output.actorLabel}</dd>
                        </div>
                        <div>
                          <dt>What to ask</dt>
                          <dd>"{output.whatToAsk}"</dd>
                        </div>
                        <div>
                          <dt>What not to share here</dt>
                          <dd>Aadhaar, OTP, PIN, password or bank account details</dd>
                        </div>
                      </dl>
                    </article>
                  );
                })}
              </div>

              {currentTask && (
                <p className="current-task-note">
                  <Route size={17} />
                  Current action: <strong>{currentTask.title}</strong>
                </p>
              )}

              <DependencyGraph nodes={activeCase?.dependencyGraph ?? []} compact />
              <Link
                className="button button--primary button--full"
                to={`/case/${activeCase?.caseAlias}`}
              >
                Open the full recovery plan
              </Link>
            </>
          )}
        </section>
      </div>

      <section className="demo-boundary-strip">
        <div>
          <Check size={18} />
          <span>
            <strong>Real</strong> app, rules, workflow and SMS simulator
          </span>
        </div>
        <div>
          <FlaskConical size={18} />
          <span>
            <strong>Synthetic</strong> people, records, evidence and payments
          </span>
        </div>
        <div>
          <CircleDot size={18} />
          <span>
            <strong>Mocked</strong> PM-KISAN, eKYC, bank, PFMS and land systems
          </span>
        </div>
      </section>
    </div>
  );
}
