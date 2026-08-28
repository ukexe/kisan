import { ArrowRight, CheckCircle2, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import { ServicePageHeader, ServicePanel, SyntheticNotice } from "../components/PortalShared";
import { SmsSimulator } from "../components/SmsSimulator";
import { useLanguage } from "../context/LanguageContext";
import { isLiveSmsTransport, liveSmsProviderLabel, useLiveSmsFeed } from "../hooks/useLiveSmsFeed";

export function SmsAccessPage() {
  const { feed, loading, unavailable } = useLiveSmsFeed();
  const { t } = useLanguage();
  const live = isLiveSmsTransport(feed);
  const providerLabel = liveSmsProviderLabel(feed.provider);
  const status = loading
    ? "SIMULATOR DEFAULT · CHECKING LIVE SMS"
    : live
      ? unavailable
        ? `LAST KNOWN LIVE · ${providerLabel} · FEED STALE`
        : `LIVE SMS ACTIVE · ${providerLabel}`
      : unavailable
        ? "SIMULATOR ACTIVE (DEFAULT) · LIVE STATUS UNAVAILABLE"
        : "SIMULATOR ACTIVE (DEFAULT) · LIVE SMS OFF";

  return (
    <div className="sms-access-page">
      <ServicePageHeader
        eyebrow="Alternate access channel"
        title={t("sms.title")}
        description={t("sms.description")}
        status={status}
        statusTone={unavailable ? "warning" : live ? "success" : "synthetic"}
        backTo="/services"
      />
      <div className="sms-access-intro">
        <article>
          <Smartphone size={22} aria-hidden="true" />
          <strong>Feature-phone friendly</strong>
          <p>Natural English, Hindi, and Hinglish plus short deterministic commands.</p>
        </article>
        <article>
          <MessageSquareText size={22} aria-hidden="true" />
          <strong>Same service context</strong>
          <p>
            A payment message offers a recovery-plan link; it never redirects without your choice.
          </p>
        </article>
        <article>
          <ShieldCheck size={22} aria-hidden="true" />
          <strong>Safe by design</strong>
          <p>Sensitive identifiers are blocked before AI, storage, or browser display.</p>
        </article>
      </div>
      <Link className="button button--secondary sms-guided-journey-link" to="/conversation">
        Open the guided message-to-recovery journey
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
      <ServicePanel
        title="Try the default high-fidelity simulator"
        eyebrow="Default · synthetic SMS"
      >
        <SyntheticNotice>
          No real SMS is sent. Try “PM Kisan ka paisa nahi aaya”, then use DONE, YES, and CHECK as
          separate truthful steps.
        </SyntheticNotice>
        <div className="sms-access-simulator">
          <SmsSimulator />
        </div>
      </ServicePanel>
      <ServicePanel
        title="Phone-to-browser mirror"
        eyebrow={
          loading
            ? "Checking the shared live feed"
            : live
              ? unavailable
                ? "Last successful allowlisted feed"
                : `${providerLabel} · two-person live demo`
              : "Optional allowlisted transport · simulator remains default"
        }
      >
        <div className="sms-wow-explanation">
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>
            {loading
              ? "One shared feed is checking live transport. The simulator stays active by default during this initial check."
              : live
                ? unavailable
                  ? `The ${providerLabel} feed is temporarily unavailable, so the mirror keeps only its last successfully received redacted data.`
                  : `The allowlisted test phones use real ${providerLabel} transport while every beneficiary, government, bank and payment record remains synthetic.`
                : "The signed webhook and redacted feed remain ready for a configured demo gateway. Until then, the built-in simulator stays the default and the product does not fake carrier delivery."}
          </p>
        </div>
        <LiveSmsMirror />
      </ServicePanel>
    </div>
  );
}
