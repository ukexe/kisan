import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function CasePage({ mode = "plan" }: { mode?: "plan" | "sms" | "packet" }) {
  const { caseAlias: routeCaseAlias } = useParams();
  const { activeCase, selectCase } = useDemo();
  const caseAlias = routeCaseAlias ?? activeCase?.caseAlias;

  useEffect(() => {
    if (caseAlias && activeCase?.caseAlias !== caseAlias) {
      void selectCase(caseAlias).catch(() => undefined);
    }
  }, [activeCase?.caseAlias, caseAlias, selectCase]);

  useEffect(() => {
    if (mode === "packet" && caseAlias && activeCase?.caseAlias === caseAlias) {
      window.requestAnimationFrame(() =>
        document.getElementById("packet-panel")?.scrollIntoView({ block: "start" }),
      );
    }
  }, [activeCase?.caseAlias, caseAlias, mode]);

  if (mode === "sms") {
    return (
      <div className="case-page case-page--focused">
        <header className="page-intro">
          <div>
            <span className="eyebrow">SMS channel</span>
            <h1>Continue the synthetic recovery conversation</h1>
            <p>Use DONE, YES and CHECK as separate steps. No real SMS is sent.</p>
          </div>
          <Link className="button button--secondary" to="/recovery">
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
