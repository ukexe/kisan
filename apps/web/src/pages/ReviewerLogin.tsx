import { ArrowLeft, ArrowRight, CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ServiceGuideIllustration } from "../components/illustrations/ServiceGuideIllustration";
import { Brand, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { useDemo } from "../context/DemoContext";
import { LanguageToggle, type UiLanguage, useLanguage } from "../context/LanguageContext";

export function ReviewerLogin() {
  const { login, loading, error, clearError } = useDemo();
  const { language } = useLanguage();
  const copy = LOGIN_COPY[language];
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

  const submit = async (event: FormEvent<HTMLFormElement>) => {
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
      // DemoContext owns the safe authentication error shown below.
    }
  };

  const describedBy = error ? "reviewer-login-note reviewer-login-error" : "reviewer-login-note";

  return (
    <div className="reviewer-access" lang={language}>
      <a className="skip-link" href="#reviewer-login">
        {copy.skip}
      </a>
      <header className="reviewer-access__header">
        <Brand compact />
        <div className="reviewer-access__header-tools">
          <Link to="/">
            <ArrowLeft size={16} aria-hidden="true" />
            {copy.back}
          </Link>
          <LanguageToggle compact />
          <ThemeToggle />
        </div>
      </header>

      <main id="reviewer-login" className="reviewer-access__main" tabIndex={-1}>
        <section className="reviewer-access__intro" aria-labelledby="reviewer-login-title">
          <LabelChip tone="synthetic">{copy.eyebrow}</LabelChip>
          <h1 id="reviewer-login-title">{copy.title}</h1>
          <p>{copy.description}</p>
          <aside className="reviewer-access__boundary">
            <ShieldCheck size={19} aria-hidden="true" />
            <p>
              <strong>{copy.boundaryTitle}</strong> {copy.boundaryBody}
            </p>
          </aside>
        </section>

        <form
          className="reviewer-access__form"
          onSubmit={(event) => void submit(event)}
          autoComplete="off"
          aria-busy={loading}
        >
          <div className="reviewer-access__form-heading">
            <span aria-hidden="true">
              <LockKeyhole size={22} />
            </span>
            <div>
              <span className="eyebrow">{copy.account}</span>
              <h2>{copy.formTitle}</h2>
            </div>
          </div>

          <div className="reviewer-access__field">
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
              aria-describedby={describedBy}
              required
            />
          </div>

          <div className="reviewer-access__field">
            <label htmlFor="reviewer-password">{copy.password}</label>
            <input
              id="reviewer-password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="off"
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy}
              required
            />
          </div>

          <p id="reviewer-login-note" className="reviewer-access__note">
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

        <aside className="reviewer-access__support" aria-labelledby="reviewer-support-title">
          <div
            className="reviewer-access__visual"
            data-illustration-key="service-guide"
            aria-hidden="true"
          >
            <ServiceGuideIllustration />
          </div>
          <div>
            <h2 id="reviewer-support-title">{copy.expectTitle}</h2>
            <ol>
              {copy.expectations.map((expectation) => (
                <li key={expectation}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{expectation}</span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </main>
    </div>
  );
}

const LOGIN_COPY = {
  en: {
    skip: "Skip to reviewer access",
    back: "Service hub",
    eyebrow: "SYNTHETIC REVIEWER ACCESS",
    title: "Open the synthetic citizen demo",
    description:
      "Use the supplied reviewer credentials. Sign-in opens one isolated synthetic run and returns to your selected task.",
    boundaryTitle: "Not a PM-KISAN login.",
    boundaryBody: "Never enter government credentials or real data.",
    account: "Reviewer account",
    formTitle: "Continue to your selected task",
    username: "Username",
    password: "Password",
    note: "Fields start empty and are never prefilled. Use only the separate reviewer credentials.",
    loading: "Opening your demo…",
    action: "Open my synthetic demo",
    expectTitle: "What opens next",
    expectations: [
      "A fresh isolated synthetic account",
      "The service or recovery task you selected",
      "No connection to government, identity, or bank systems",
    ],
  },
  hi: {
    skip: "रिव्यूअर प्रवेश पर जाएँ",
    back: "सेवा हब",
    eyebrow: "सिंथेटिक रिव्यूअर प्रवेश",
    title: "सिंथेटिक नागरिक डेमो खोलें",
    description:
      "दिए रिव्यूअर credentials इस्तेमाल करें। Sign-in अलग सिंथेटिक run खोलकर चुने काम पर लौटाता है।",
    boundaryTitle: "यह पीएम-किसान लॉगिन नहीं है।",
    boundaryBody: "सरकारी credentials या असली डेटा कभी न डालें।",
    account: "रिव्यूअर अकाउंट",
    formTitle: "चुने हुए काम पर जाएँ",
    username: "यूज़रनेम",
    password: "पासवर्ड",
    note: "फ़ील्ड खाली शुरू होते हैं और prefill नहीं होते। सिर्फ़ अलग रिव्यूअर credentials इस्तेमाल करें।",
    loading: "डेमो खोला जा रहा है…",
    action: "मेरा सिंथेटिक डेमो खोलें",
    expectTitle: "आगे क्या खुलेगा",
    expectations: [
      "नया अलग सिंथेटिक अकाउंट",
      "आपकी चुनी सेवा या रिकवरी काम",
      "सरकार, पहचान या बैंक प्रणाली से कोई कनेक्शन नहीं",
    ],
  },
  "hi-Latn": {
    skip: "Reviewer access par jaayein",
    back: "Service hub",
    eyebrow: "SYNTHETIC REVIEWER ACCESS",
    title: "Synthetic citizen demo kholein",
    description:
      "Diye reviewer credentials use karein. Sign-in isolated synthetic run kholkar selected task par lautaata hai.",
    boundaryTitle: "Yeh PM-KISAN login nahi.",
    boundaryBody: "Government credentials ya real data kabhi mat daalein.",
    account: "Reviewer account",
    formTitle: "Selected task par jaayein",
    username: "Username",
    password: "Password",
    note: "Fields empty start hote hain aur prefill nahi hote. Sirf separate reviewer credentials use karein.",
    loading: "Demo khol rahe hain…",
    action: "Mera synthetic demo kholein",
    expectTitle: "Aage kya khulega",
    expectations: [
      "Fresh isolated synthetic account",
      "Aapki selected service ya recovery task",
      "Government, identity ya bank systems se koi connection nahi",
    ],
  },
} as const satisfies Record<UiLanguage, Record<string, string | readonly string[]>>;
