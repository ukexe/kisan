import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ServiceIllustration } from "../components/ServiceIllustration";
import { Brand, DisclosureBanner, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { useDemo } from "../context/DemoContext";
import { LanguageToggle, type UiLanguage, useLanguage } from "../context/LanguageContext";

export function ReviewerLogin() {
  const { login, loading, error, clearError } = useDemo();
  const { language } = useLanguage();
  const copy = loginCopy(language);
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
    }
  }, [error]);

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
        <div>
          <Link to="/">
            <ArrowLeft size={15} aria-hidden="true" /> Service hub
          </Link>
          <LanguageToggle compact />
          <ThemeToggle />
        </div>
      </header>
      <main id="reviewer-login" className="reviewer-access__main" tabIndex={-1}>
        <section className="reviewer-access__intro">
          <LabelChip tone="synthetic">SYNTHETIC REVIEWER ACCESS</LabelChip>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
          <ServiceIllustration kind="welcome" title="A citizen using Kisan Sahayak on a phone" />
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
              <span className="eyebrow">{copy.account}</span>
              <h2>{copy.formTitle}</h2>
            </div>
          </div>
          <label htmlFor="reviewer-username">{copy.username}</label>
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
          <label htmlFor="reviewer-password">{copy.password}</label>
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
            {copy.note}
          </p>
          {error && (
            <p
              ref={errorRef}
              id="reviewer-login-error"
              className="reviewer-access__error"
              role="alert"
              tabIndex={-1}
            >
              {error}
            </p>
          )}
          <button className="button button--primary button--full" type="submit" disabled={loading}>
            {loading ? copy.loading : copy.action}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      </main>
    </div>
  );
}

function loginCopy(language: UiLanguage) {
  const values = {
    en: {
      title: "Open the synthetic citizen demo",
      description:
        "Use the reviewer credentials provided with the submission. This creates one isolated synthetic run and never signs in to PM-KISAN.",
      account: "Reviewer account",
      formTitle: "Open the complete citizen demo",
      username: "Username",
      password: "Password",
      note: "Independent prototype. Synthetic demo account — no government credentials.",
      loading: "Opening your demo…",
      action: "Open my synthetic demo",
    },
    hi: {
      title: "सिंथेटिक नागरिक डेमो खोलें",
      description:
        "सबमिशन के साथ दिए reviewer credentials इस्तेमाल करें। इससे एक अलग सिंथेटिक रन बनता है; पीएम-किसान में लॉगिन नहीं होता।",
      account: "रिव्यूअर अकाउंट",
      formTitle: "पूरा नागरिक डेमो खोलें",
      username: "यूज़रनेम",
      password: "पासवर्ड",
      note: "स्वतंत्र प्रोटोटाइप। सिंथेटिक डेमो अकाउंट — कोई सरकारी credentials नहीं।",
      loading: "डेमो खोला जा रहा है…",
      action: "मेरा सिंथेटिक डेमो खोलें",
    },
    "hi-Latn": {
      title: "Synthetic citizen demo kholein",
      description:
        "Submission ke saath diye reviewer credentials use karein. Isse ek alag synthetic run banta hai; PM-KISAN login nahi hota.",
      account: "Reviewer account",
      formTitle: "Poora citizen demo kholein",
      username: "Username",
      password: "Password",
      note: "Independent prototype. Synthetic demo account — government credentials nahi.",
      loading: "Demo khol rahe hain…",
      action: "Mera synthetic demo kholein",
    },
  } satisfies Record<UiLanguage, Record<string, string>>;
  return values[language];
}
