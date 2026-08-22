import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brand, DisclosureBanner, LabelChip } from "../components/Shared";
import { useDemo } from "../context/DemoContext";

const REVIEWER_USERNAME = "reviewer@kisansahayak.demo";
const REVIEWER_PASSWORD = "KISAN-DEMO-2026";

export function ReviewerLogin() {
  const { login, loading, error, clearError } = useDemo();
  const navigate = useNavigate();
  const [username, setUsername] = useState(REVIEWER_USERNAME);
  const [password, setPassword] = useState(REVIEWER_PASSWORD);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    try {
      await login(username, password);
      navigate("/app");
    } catch {
      // The shared error alert presents the safe message.
    }
  };

  return (
    <div className="reviewer-access">
      <a className="skip-link" href="#reviewer-login">
        Skip to reviewer access
      </a>
      <header className="reviewer-access__header">
        <Brand />
      </header>
      <main id="reviewer-login" className="reviewer-access__main" tabIndex={-1}>
        <section className="reviewer-access__intro">
          <LabelChip tone="synthetic">SYNTHETIC REVIEWER ACCESS</LabelChip>
          <h1>Try the PM-KISAN recovery journey</h1>
          <p>
            This account opens an isolated synthetic run. It never signs in to PM-KISAN or uses a
            real beneficiary identity.
          </p>
          <DisclosureBanner />
        </section>
        <form className="reviewer-access__form" onSubmit={(event) => void submit(event)}>
          <div className="reviewer-access__form-heading">
            <LockKeyhole size={23} aria-hidden="true" />
            <div>
              <span className="eyebrow">Reviewer account</span>
              <h2>Open a fresh demo run</h2>
            </div>
          </div>
          <label htmlFor="reviewer-username">Username</label>
          <input
            id="reviewer-username"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
          />
          <label htmlFor="reviewer-password">Password</label>
          <input
            id="reviewer-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          <p className="reviewer-access__note">
            <ShieldCheck size={16} aria-hidden="true" />
            Synthetic credentials only. Do not enter a government password or OTP.
          </p>
          {error && <p className="reviewer-access__error">{error}</p>}
          <button className="button button--primary button--full" type="submit" disabled={loading}>
            {loading ? "Opening demo..." : "Enter Kisan Sahayak"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      </main>
    </div>
  );
}
