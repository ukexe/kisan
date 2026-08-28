import {
  ArrowLeft,
  Database,
  FileX2,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  UserX,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Brand, DisclosureBanner, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageToggle } from "../context/LanguageContext";

export function AboutSafety() {
  return (
    <div className="safety-page">
      <a className="skip-link" href="#safety-content">
        Skip to safety information
      </a>
      <header className="simple-header">
        <div className="container">
          <Brand />
          <div className="simple-header__tools">
            <LanguageToggle compact />
            <ThemeToggle />
            <Link to="/">
              <ArrowLeft size={15} /> Back to service hub
            </Link>
          </div>
        </div>
      </header>
      <main id="safety-content" className="container safety-page__content" tabIndex={-1}>
        <LabelChip tone="success">
          <ShieldCheck size={13} /> TRUST BOUNDARY
        </LabelChip>
        <h1>Privacy, data and prototype safety</h1>
        <p className="lead">
          Kisan Sahayak is intentionally unable to process a real PM-KISAN case. Its complete demo
          runs on clearly synthetic identities, records, evidence and payment events.
        </p>
        <DisclosureBanner />
        <section className="safety-principles">
          <article>
            <UserX size={23} />
            <h2>No real identity</h2>
            <p>
              No Aadhaar, PAN, PM-KISAN registration, beneficiary or grievance identifier is
              required. An allowlisted demo phone, if live SMS is configured, is only a channel.
            </p>
          </article>
          <article>
            <KeyRound size={23} />
            <h2>No authentication secrets</h2>
            <p>No OTP, password, biometric, face image or government credential is collected.</p>
          </article>
          <article>
            <Database size={23} />
            <h2>Synthetic storage only</h2>
            <p>
              Government-like records stay synthetic. A live sender number is hashed before
              persistence and never treated as identity proof.
            </p>
          </article>
          <article>
            <FileX2 size={23} />
            <h2>No submission</h2>
            <p>Query packets remain draft-only. No government or grievance form can be filed.</p>
          </article>
          <article>
            <LockKeyhole size={23} />
            <h2>No live adapters</h2>
            <p>
              PM-KISAN, UIDAI, PFMS, NPCI, banks and land systems are not called, scraped or
              automated.
            </p>
          </article>
          <article>
            <ShieldCheck size={23} />
            <h2>Bounded model use</h2>
            <p>
              AI receives safe structured demo facts, cannot mutate workflow state and falls back
              when validation fails.
            </p>
          </article>
        </section>
        <section className="data-note">
          <h2>If sensitive input is entered</h2>
          <p>
            The request is blocked before normal persistence or model processing. Audit metadata
            records only the blocked category and a safe event — not the sensitive value.
          </p>
          <h2>Future production use</h2>
          <p>
            A real system would require written departmental authorization, explicit purpose-bound
            consent, regulated identity and telecom onboarding, security and privacy review,
            retention and deletion policy, human escalation and incident response. None of that
            access is assumed by this prototype.
          </p>
          <h2>Accessibility and feedback</h2>
          <p>
            This prototype is designed toward GIGW and WCAG 2.1 AA principles but is not certified
            as a government service. Report an accessibility or usability problem in the public
            source repository without including personal information.
          </p>
          <a
            className="button button--secondary"
            href="https://github.com/ukexe/kisan/issues"
            target="_blank"
            rel="noreferrer"
          >
            Report a prototype issue
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </section>
      </main>
      <footer className="safety-page__footer">
        <div className="container">
          <Link to="/">Service hub</Link>
          <Link to="/login">Synthetic demo access</Link>
          <a href="/sitemap.xml">Sitemap</a>
        </div>
      </footer>
    </div>
  );
}
