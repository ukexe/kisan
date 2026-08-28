import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function CasePage({ mode = "plan" }: { mode?: "plan" | "sms" | "packet" }) {
  const { caseAlias: routeCaseAlias } = useParams();
  const { activeCase, selectCase } = useDemo();
  const [loadFailed, setLoadFailed] = useState(false);
  const caseAlias = routeCaseAlias ?? activeCase?.caseAlias;

  useEffect(() => {
    if (caseAlias && activeCase?.caseAlias !== caseAlias) {
      setLoadFailed(false);
      void selectCase(caseAlias).catch(() => setLoadFailed(true));
    }
  }, [activeCase?.caseAlias, caseAlias, selectCase]);

  useEffect(() => {
    if (mode === "packet" && caseAlias && activeCase?.caseAlias === caseAlias) {
      window.requestAnimationFrame(() => {
        const panel = document.getElementById("packet-panel");
        if (panel) {
          panel.tabIndex = -1;
          panel.focus({ preventScroll: true });
          panel.scrollIntoView({ block: "start" });
        }
      });
    }
  }, [activeCase?.caseAlias, caseAlias, mode]);

  if (loadFailed) {
    return (
      <section className="empty-state case-load-error">
        <h1>We could not find that synthetic recovery case</h1>
        <p>Return to Payment Centre and start with a new message.</p>
        <Link className="button button--primary" to="/payments">
          Open Payment Centre
        </Link>
      </section>
    );
  }

  if (mode === "sms") {
    return (
      <div className="case-page case-page--focused">
        <header className="page-intro">
          <div>
            <span className="eyebrow">SMS channel</span>
            <h1>Continue the synthetic recovery conversation</h1>
            <p>Use DONE, YES and CHECK as separate steps. No real SMS is sent.</p>
          </div>
          <Link
            className="button button--secondary"
            to={caseAlias ? `/case/${caseAlias}` : "/recovery"}
          >
            Open recovery plan
          </Link>
        </header>
        <SmsSimulator />
      </div>
    );
  }

  return (
    <div className={`case-page ${mode === "packet" ? "case-page--packet" : ""}`}>
      <CaseWorkspace />
      {mode === "plan" && (
        <aside className="case-page__sms">
          <SmsSimulator />
        </aside>
      )}
    </div>
  );
}
