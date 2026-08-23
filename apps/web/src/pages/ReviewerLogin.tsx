import { ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brand, DisclosureBanner, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { useDemo } from "../context/DemoContext";

export function ReviewerLogin() {
  const { login, loading, error, clearError } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    clearError();
    try {
      await login(username, password);
      const requested =
        location.state &&
        typeof location.state === "object" &&
        "from" in location.state &&
        typeof location.state.from === "string" &&
        location.state.from.startsWith("/") &&
        !location.state.from.startsWith("/login")
          ? location.state.from
          : "/app";
      navigate(requested, {
        replace: true,
        state:
          location.state && typeof location.state === "object" && "query" in location.state
            ? {
                assistance: {
                  serviceId: "serviceId" in location.state ? location.state.serviceId : undefined,
                  query: location.state.query,
                },
              }
            : undefined,
      });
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
        <ThemeToggle />
      </header>
      <main id="reviewer-login" className="reviewer-access__main" tabIndex={-1}>
        <section className="reviewer-access__intro">
          <LabelChip tone="synthetic">SYNTHETIC REVIEWER ACCESS</LabelChip>
          <h1>Open the redesigned PM-KISAN citizen experience</h1>
          <p>
            Explore payments, registration, corrections, grievance, beneficiary discovery, help, and
            the recovery engine in one isolated synthetic run. This never signs in to PM-KISAN.
          </p>
          <DisclosureBanner />
        </section>
        <form
          className="reviewer-access__form"
          onSubmit={(event) => void submit(event)}
          autoComplete="off"
        >
          <div className="reviewer-access__form-heading">
            <LockKeyhole size={23} aria-hidden="true" />
            <div>
              <span className="eyebrow">Reviewer account</span>
              <h2>Open a complete citizen demo</h2>
            </div>
          </div>
          <label htmlFor="reviewer-username">Username</label>
          <input
            id="reviewer-username"
            name="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "reviewer-login-error" : undefined}
            required
          />
          <label htmlFor="reviewer-password">Password</label>
          <input
            id="reviewer-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "reviewer-login-error" : undefined}
            required
          />
          <p className="reviewer-access__note">
            <ShieldCheck size={16} aria-hidden="true" />
            Independent hackathon prototype. Synthetic demo account — no government credentials.
          </p>
          {error && (
            <p id="reviewer-login-error" className="reviewer-access__error" role="alert">
              {error}
            </p>
          )}
          <button className="button button--primary button--full" type="submit" disabled={loading}>
            {loading ? "Opening demo..." : "Enter redesigned service"}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      </main>
    </div>
  );
}
