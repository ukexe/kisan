import { ArrowRight, FileText, MessageSquareText, RotateCcw, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ActionButton, LabelChip } from "../components/Shared";
import { useDemo } from "../context/DemoContext";

export function ReviewerPage() {
  const { initializeDemo, resetDemo, loading, reviewer } = useDemo();
  const navigate = useNavigate();

  const startCanonical = async () => {
    const access = await resetDemo();
    await initializeDemo("SYNTH-PMK-001", "hi-Latn", access.runId);
    navigate("/conversation");
  };

  const startFallback = async () => {
    const access = await resetDemo();
    await initializeDemo("SYNTH-PMK-005", "en", access.runId);
    navigate("/conversation");
  };

  return (
    <div className="reviewer-page">
      <header className="page-intro">
        <div>
          <span className="eyebrow">Reviewer mode</span>
          <h1>Run the two judged journeys</h1>
          <p>
            Start a fresh isolated case without a terminal or database reset. The consumer journey
            remains the primary experience.
          </p>
        </div>
        <LabelChip tone="synthetic">{reviewer?.runId ?? "SYNTHETIC RUN"}</LabelChip>
      </header>
      <div className="reviewer-scenarios">
        <article>
          <MessageSquareText size={25} aria-hidden="true" />
          <LabelChip tone="success">PRIMARY</LabelChip>
          <h2>KS-42 missing installment</h2>
          <p>One message becomes separate eKYC and bank DBT recovery cards.</p>
          <ActionButton onClick={() => void startCanonical()} disabled={loading}>
            Start canonical journey <ArrowRight size={16} />
          </ActionButton>
        </article>
        <article>
          <FileText size={25} aria-hidden="true" />
          <LabelChip tone="warning">FALLBACK</LabelChip>
          <h2>KS-93 unresolved payment</h2>
          <p>Open the waiting case, then send STATUS to reveal the gated draft packet path.</p>
          <ActionButton variant="secondary" onClick={() => void startFallback()} disabled={loading}>
            Start packet fallback <ArrowRight size={16} />
          </ActionButton>
        </article>
        <article>
          <RotateCcw size={25} aria-hidden="true" />
          <LabelChip tone="neutral">RESET</LabelChip>
          <h2>Fresh reviewer run</h2>
          <p>Rotate the signed synthetic run without changing any other visitor.</p>
          <ActionButton variant="ghost" onClick={() => void resetDemo()} disabled={loading}>
            Start fresh run
          </ActionButton>
        </article>
      </div>
      <section className="reviewer-proof">
        <ShieldCheck size={22} aria-hidden="true" />
        <div>
          <strong>What the judge should remember</strong>
          <p>
            Rules decide the recovery workflow. AI understands and explains. Government systems are
            mocked, every identity is synthetic, and no real payment is checked.
          </p>
        </div>
      </section>
    </div>
  );
}
