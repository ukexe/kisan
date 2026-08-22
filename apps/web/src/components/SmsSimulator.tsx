import type { LanguageCode } from "@ks/domain";
import {
  CheckCheck,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
  Signal,
  Smartphone,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useDemo } from "../context/DemoContext";
import { ActionButton, LabelChip } from "./Shared";

const suggestedMessages = [
  "PM Kisan ka paisa nahi aaya",
  "DONE",
  "YES",
  "CHECK",
  "STATUS",
] as const;

export function SmsSimulator({ className = "" }: { className?: string }) {
  const {
    activeCase,
    session,
    initializeDemo,
    sendMessage,
    restartConversation,
    switchLanguage,
    loading,
  } = useDemo();
  const [message, setMessage] = useState("");
  const [ivrOpen, setIvrOpen] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const messageCount = session?.messages.length ?? 0;
  const previousMessageCount = useRef(messageCount);

  useEffect(() => {
    if (messageCount > previousMessageCount.current) {
      const log = logRef.current;
      if (log) {
        log.scrollTop = log.scrollHeight;
      }
    }
    previousMessageCount.current = messageCount;
  }, [messageCount]);

  useEffect(() => {
    if (session?.currentSmsState === "KS_SMS_HANDOFF_IVR") {
      setIvrOpen(true);
    }
  }, [session?.currentSmsState]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body = message.trim();
    if (!body || loading) {
      return;
    }
    setMessage("");
    await sendMessage(body);
  };

  const ensureSession = async () => {
    if (!session) {
      await initializeDemo("SYNTH-PMK-001", "hi-Latn");
    }
  };

  return (
    <section className={`sms-simulator ${className}`} aria-labelledby="sms-simulator-title">
      <header className="sms-simulator__header">
        <div>
          <span className="eyebrow">Primary citizen channel</span>
          <h2 id="sms-simulator-title">SMS simulator</h2>
        </div>
        <LabelChip tone="synthetic" icon={<Smartphone size={13} />}>
          SYNTHETIC DEMO
        </LabelChip>
      </header>

      <div className="phone-shell">
        <div className="phone-shell__speaker" aria-hidden="true" />
        <div className="phone-status" aria-hidden="true">
          <time>09:41</time>
          <span>
            <Signal size={13} />
            <Wifi size={13} />
          </span>
        </div>
        <div className="phone-contact">
          <span className="phone-contact__avatar">KS</span>
          <span>
            <strong>Kisan Sahayak demo</strong>
            <small>Template SMS · not official</small>
          </span>
        </div>

        <div
          className="message-log"
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="SMS conversation history"
          tabIndex={0}
        >
          {!session && (
            <div className="phone-empty">
              <ShieldAlert size={24} aria-hidden="true" />
              <p>Start the synthetic simulator. Never enter real personal details.</p>
              <ActionButton onClick={ensureSession} disabled={loading}>
                Accept disclosure & start
              </ActionButton>
            </div>
          )}
          {session?.messages.map((sms) => (
            <article
              className={`message-bubble message-bubble--${sms.direction.toLowerCase()}`}
              key={sms.smsMessageId}
              aria-label={`${sms.direction === "INBOUND" ? "You" : "Kisan Sahayak"} at ${new Date(sms.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
            >
              <p>{sms.body}</p>
              <footer>
                <time dateTime={sms.createdAt}>
                  {new Date(sms.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
                {sms.direction === "OUTBOUND" && (
                  <span title={sms.deliveryState}>
                    {sms.deliveryState.toLowerCase().replaceAll("_", " ")}
                    <CheckCheck size={13} aria-hidden="true" />
                  </span>
                )}
              </footer>
            </article>
          ))}
        </div>

        <form className="sms-composer" onSubmit={submit}>
          <label className="sr-only" htmlFor="sms-message">
            Synthetic SMS message
          </label>
          <input
            id="sms-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type a synthetic demo message"
            maxLength={500}
            autoComplete="off"
            disabled={!session || loading}
          />
          <button
            type="submit"
            disabled={!message.trim() || !session || loading}
            aria-label="Send synthetic SMS"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <div className="sms-quick-actions">
        <span>Fill message:</span>
        {suggestedMessages.map((suggestion) => (
          <button
            type="button"
            key={suggestion}
            onClick={() => setMessage(suggestion)}
            disabled={!session || loading}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <footer className="sms-simulator__footer">
        {session && (
          <span className="sms-state">
            {session.currentSmsState === "KS_SMS_AWAITING_CONFIRMATION"
              ? "Waiting for YES or NO"
              : session.currentSmsState === "KS_SMS_TASK_MARKED"
                ? "Self-reported - reply CHECK"
                : session.currentSmsState === "KS_SMS_STOPPED"
                  ? "Messages stopped"
                  : session.currentSmsState === "KS_SMS_EXPIRED"
                    ? "Session expired"
                    : "Ready for a message"}
          </span>
        )}
        <div className="language-toggle">
          {(["en", "hi-Latn"] as LanguageCode[]).map((language) => (
            <button
              type="button"
              key={language}
              className={session?.languageCode === language ? "is-active" : ""}
              onClick={() => void switchLanguage(language)}
              disabled={!session || loading}
              aria-pressed={session?.languageCode === language}
            >
              {language === "en" ? "English" : "Roman Hindi"}
            </button>
          ))}
        </div>
        <button
          className="text-button"
          type="button"
          onClick={() => void restartConversation()}
          disabled={!session || loading}
        >
          <RotateCcw size={14} />
          Restart conversation
        </button>
        <button
          className="text-button"
          type="button"
          onClick={() => setIvrOpen((value) => !value)}
          aria-expanded={ivrOpen}
        >
          <PhoneCall size={14} />
          Voice fallback
        </button>
      </footer>

      {ivrOpen && (
        <aside className="ivr-preview" aria-labelledby="ivr-preview-title">
          <header>
            <span>
              <Volume2 size={17} />
              <strong id="ivr-preview-title">Simulated IVR preview</strong>
            </span>
            <button type="button" onClick={() => setIvrOpen(false)} aria-label="Close IVR preview">
              <X size={15} />
            </button>
          </header>
          <p>Kisan Sahayak demo. Not an official government service.</p>
          <ol>
            <li>
              <b>1</b> Payment stopped
            </li>
            <li>
              <b>2</b> eKYC
            </li>
            <li>
              <b>3</b> Bank Aadhaar mapping
            </li>
            <li>
              <b>4</b> Land status
            </li>
            <li>
              <b>0</b> Demo operator
            </li>
          </ol>
          <small>SIMULATED · no call is placed</small>
        </aside>
      )}

      {activeCase && (
        <p className="simulator-case-note">
          Connected to <strong>{activeCase.caseAlias}</strong> · {activeCase.dataLabel} · no live
          government lookup
        </p>
      )}
    </section>
  );
}
