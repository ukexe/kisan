import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";

export function CasePage() {
  const { caseAlias = "KS-42" } = useParams();
  const { activeCase, selectCase } = useDemo();

  useEffect(() => {
    if (activeCase?.caseAlias !== caseAlias) {
      void selectCase(caseAlias);
    }
  }, [activeCase?.caseAlias, caseAlias, selectCase]);

  return (
    <div className="case-page">
      <CaseWorkspace />
      <aside className="case-page__sms">
        <SmsSimulator />
      </aside>
    </div>
  );
}
