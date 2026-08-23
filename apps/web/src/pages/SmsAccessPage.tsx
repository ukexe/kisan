import { CheckCircle2, MessageSquareText, ShieldCheck, Smartphone } from "lucide-react";
import { LiveSmsMirror } from "../components/LiveSmsMirror";
import { ServicePageHeader, ServicePanel, SyntheticNotice } from "../components/PortalShared";
import { SmsSimulator } from "../components/SmsSimulator";

export function SmsAccessPage() {
  return (
    <div className="sms-access-page">
      <ServicePageHeader
        eyebrow="Alternate access channel"
        title="Use Kisan Sahayak through SMS"
        description="The SMS channel helps discover a service, understand status, follow recovery, recheck, and return to the same web context."
        status="SIMULATOR ACTIVE · LIVE SMS OFF"
        statusTone="synthetic"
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
          <p>A payment message opens payment recovery, not a disconnected chatbot.</p>
        </article>
        <article>
          <ShieldCheck size={22} aria-hidden="true" />
          <strong>Safe by design</strong>
          <p>Sensitive identifiers are blocked before AI, storage, or browser display.</p>
        </article>
      </div>
      <ServicePanel title="Try the high-fidelity simulator" eyebrow="Synthetic SMS">
        <SyntheticNotice>
          No real SMS is sent. Try “PM Kisan ka paisa nahi aaya”, then use DONE, YES, and CHECK as
          separate truthful steps.
        </SyntheticNotice>
        <div className="sms-access-simulator">
          <SmsSimulator />
        </div>
      </ServicePanel>
      <ServicePanel title="Phone-to-browser mirror" eyebrow="Future allowlisted transport">
        <div className="sms-wow-explanation">
          <CheckCircle2 size={20} aria-hidden="true" />
          <p>
            The existing signed webhook and redacted feed remain ready for a legitimately
            provisioned number. Until then, the product labels the simulator honestly and does not
            fake carrier delivery.
          </p>
        </div>
        <LiveSmsMirror />
      </ServicePanel>
    </div>
  );
}
