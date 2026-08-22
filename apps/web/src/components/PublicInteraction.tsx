import { parseSmsCommand } from "@ks/sms";
import {
  ArrowRight,
  Check,
  Landmark,
  MessageSquareText,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { LabelChip } from "./Shared";

const DEFAULT_MESSAGE = "PM Kisan ka paisa nahi aaya";

export function PublicInteraction() {
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [submitted, setSubmitted] = useState(DEFAULT_MESSAGE);
  const parsed = parseSmsCommand(submitted);
  const paymentIssue = parsed.command === "INTENT_PAYMENT_STOPPED";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = message.trim();
    if (next) {
      setSubmitted(next);
    }
  };

  return (
    <section className="public-interaction" aria-labelledby="public-interaction-title">
      <header>
        <div>
          <span className="eyebrow">Try the idea</span>
          <h2 id="public-interaction-title">Say the problem, not the menu number</h2>
        </div>
        <LabelChip tone="synthetic">INTERACTIVE SYNTHETIC WALKTHROUGH</LabelChip>
      </header>

      <form onSubmit={submit}>
        <label htmlFor="public-demo-message">Tell Kisan Sahayak what went wrong</label>
        <div>
          <input
            id="public-demo-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={160}
          />
          <button type="submit" aria-label="Understand this message">
            <Send size={17} />
            Understand
          </button>
        </div>
        <small>Try: “Payment nahi mila” or “पीएम किसान का पैसा नहीं आया”</small>
      </form>

      <div className="public-interaction__result" aria-live="polite">
        <article>
          <MessageSquareText size={20} />
          <small>You said</small>
          <strong>“{submitted}”</strong>
        </article>
        <ArrowRight size={21} aria-hidden="true" />
        <article className="is-understanding">
          <Sparkles size={20} />
          <small>Kisan Sahayak understands</small>
          <strong>{paymentIssue ? "Payment not received" : "Needs a little clarification"}</strong>
          <span>
            {parsed.languageCode === "hi"
              ? "Hindi"
              : parsed.languageCode === "hi-Latn"
                ? "Hinglish"
                : "English"}{" "}
            · deterministic public preview
          </span>
        </article>
        <ArrowRight size={21} aria-hidden="true" />
        <article className="is-check">
          <Search size={20} />
          <small>Rules check</small>
          <strong>{paymentIssue ? "2 synthetic blockers" : "Waiting for a payment issue"}</strong>
        </article>
      </div>

      {paymentIssue && (
        <div className="public-interaction__plan">
          <article>
            <span>
              <Check size={16} />
            </span>
            <div>
              <small>Action 1 · CSC / official eKYC route</small>
              <strong>Complete or verify eKYC</strong>
              <p>Ask: “Please help me verify the PM-KISAN eKYC step.”</p>
            </div>
          </article>
          <article>
            <span>
              <Landmark size={16} />
            </span>
            <div>
              <small>Action 2 · Your bank</small>
              <strong>Check DBT / NPCI mapper status</strong>
              <p>Ask: “Please verify DBT seeding and the NPCI mapper update.”</p>
            </div>
          </article>
        </div>
      )}

      <footer>
        The public preview runs the real deterministic language parser. In the signed demo, one
        validated AI interpretation is used when configured; rules always own the case state.
      </footer>
    </section>
  );
}
