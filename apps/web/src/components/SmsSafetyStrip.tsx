import { ShieldCheck } from "lucide-react";

export function SmsSafetyStrip({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={`sms-safety-strip ${compact ? "sms-safety-strip--compact" : ""}`}
      aria-label="SMS safety"
    >
      <ShieldCheck size={22} aria-hidden="true" />
      <div>
        <strong>
          Never send Aadhaar, PAN, a bank account, OTP, PIN, password, card, or real PM-KISAN
          details.
        </strong>
        <p>
          A short problem statement is safe. Sensitive details are rejected before normal
          processing. Send <span lang="en">STOP</span> to stop where the demo policy permits.
        </p>
      </div>
    </aside>
  );
}
