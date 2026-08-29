import { ArrowRight, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import { ServicePageHeader, ServicePanel } from "../components/PortalShared";
import { type SmsChannelContext, SmsContextCard } from "../components/SmsContextCard";
import { SmsSafetyStrip } from "../components/SmsSafetyStrip";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";
import { useLanguage } from "../context/LanguageContext";
import { isLiveSmsTransport, useLiveSmsFeed } from "../hooks/useLiveSmsFeed";

export function SmsAccessPage() {
  const { feed, loading, stale, unavailable } = useLiveSmsFeed();
  const { activeCase, session, interpretation } = useDemo();
  const { language } = useLanguage();
  const live = isLiveSmsTransport(feed);
  const channel: SmsChannelContext = loading
    ? "checking"
    : live && unavailable && stale
      ? "stale"
      : live && unavailable
        ? "unavailable"
        : live
          ? "live"
          : unavailable
            ? "unavailable"
            : "simulator";
  const copy = SMS_PAGE_COPY[language];

  return (
    <div className="sms-access-page">
      <ServicePageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        status="SYNTHETIC CASE · NOT A GOVERNMENT SMS SERVICE"
        statusTone={unavailable ? "warning" : "synthetic"}
        backTo="/services"
        backLabel={copy.back}
      />
      <SmsSafetyStrip />

      <section className="sms-access-primary" aria-label="SMS conversation and current context">
        <div className="sms-access-simulator">
          <SmsSimulator />
        </div>
        <SmsContextCard
          channel={channel}
          session={session}
          activeCase={activeCase}
          interpretation={interpretation}
          serviceRoute={feed.serviceRoute}
        />
      </section>

      <ServicePanel
        title="Continue between a demo phone and this browser"
        eyebrow="Optional live demo · simulator remains available"
      >
        <LiveSmsMirror showSafety={false} />
      </ServicePanel>

      <section className="sms-access-secondary" aria-labelledby="sms-access-secondary-title">
        <header>
          <span className="eyebrow">More ways to continue</span>
          <h2 id="sms-access-secondary-title">Use the same safe service context</h2>
        </header>
        <div className="sms-access-intro">
          <article>
            <Smartphone size={22} aria-hidden="true" />
            <strong>Feature-phone familiar</strong>
            <p>Natural English, Hindi, and Hinglish plus short commands when a state needs them.</p>
          </article>
          <article>
            <MessageSquareText size={22} aria-hidden="true" />
            <strong>Suggestions fill only</strong>
            <p>
              You review and send every suggested reply. No suggestion silently advances a task.
            </p>
          </article>
          <article>
            <ShieldCheck size={22} aria-hidden="true" />
            <strong>Transport truth</strong>
            <p>Unavailable or stale live updates never become simulated carrier success.</p>
          </article>
        </div>
        <Link className="button button--secondary sms-guided-journey-link" to="/conversation">
          Open the guided message-to-recovery journey
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}

const SMS_PAGE_COPY = {
  en: {
    eyebrow: "SMS access",
    title: "Message Kisan Sahayak",
    description:
      "Use a normal SMS-style conversation to find a service or continue a synthetic recovery task.",
    back: "All services",
  },
  hi: {
    eyebrow: "SMS सहायता",
    title: "किसान सहायक को संदेश भेजें",
    description: "सेवा खोजने या सिंथेटिक रिकवरी काम जारी रखने के लिए सामान्य SMS जैसी बातचीत करें।",
    back: "सभी सेवाएँ",
  },
  "hi-Latn": {
    eyebrow: "SMS access",
    title: "Kisan Sahayak ko message bhejein",
    description:
      "Service dhoondhne ya synthetic recovery task jaari rakhne ke liye normal SMS-style conversation use karein.",
    back: "Sabhi services",
  },
} as const;
