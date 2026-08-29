import type { KsSmsState, LanguageCode, SmsSession } from "@ks/domain";
import { MessageSquareText, RotateCcw, Send, ShieldAlert, Smartphone } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { SmsDeliveryLabel } from "./SmsDeliveryLabel";

export interface SmsSuggestion {
  value: string;
  label: string;
  consequence: string;
}

export interface SmsStatePresentation {
  heading: string;
  description: string;
  composerHint: string;
  suggestions: SmsSuggestion[];
  composerEnabled: boolean;
  tone: "neutral" | "info" | "warning" | "danger" | "success";
  restartLabel?: string;
}

interface SmsConversationProps {
  session?: SmsSession;
  value: string;
  busy?: boolean;
  error?: string;
  currentTaskTitle?: string;
  currentTaskActionable?: boolean;
  onValueChange: (value: string) => void;
  onSend: () => void | Promise<void>;
  onStart: () => void | Promise<void>;
  onRestart: () => void | Promise<void>;
  onLanguageChange: (language: LanguageCode) => void | Promise<void>;
  className?: string;
}

export function SmsConversation({
  session,
  value,
  busy = false,
  error,
  currentTaskTitle,
  currentTaskActionable = false,
  onValueChange,
  onSend,
  onStart,
  onRestart,
  onLanguageChange,
  className = "",
}: SmsConversationProps) {
  const reactId = useId();
  const instanceId = `sms-${reactId.replaceAll(":", "")}`;
  const titleId = `${instanceId}-title`;
  const logId = `${instanceId}-log`;
  const inputId = `${instanceId}-message`;
  const hintId = `${instanceId}-hint`;
  const countId = `${instanceId}-count`;
  const errorId = `${instanceId}-error`;
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const firstRenderRef = useRef(true);
  const lastOutboundIdRef = useRef<string | undefined>(undefined);
  const [announcement, setAnnouncement] = useState("");
  const messageCount = session?.messages.length ?? 0;
  const language = session?.languageCode ?? "hi-Latn";
  const state = session?.currentSmsState ?? "KS_SMS_NEW";
  const presentation = getSmsStatePresentation(
    state,
    language,
    currentTaskTitle,
    session?.caseAlias,
    currentTaskActionable,
  );
  const latestOutbound = [...(session?.messages ?? [])]
    .reverse()
    .find((message) => message.direction === "OUTBOUND");

  useEffect(() => {
    const log = logRef.current;
    if (log && messageCount > 0) {
      log.scrollTop = log.scrollHeight;
    }
  }, [messageCount]);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      lastOutboundIdRef.current = latestOutbound?.smsMessageId;
      return;
    }
    if (latestOutbound && latestOutbound.smsMessageId !== lastOutboundIdRef.current) {
      lastOutboundIdRef.current = latestOutbound.smsMessageId;
      setAnnouncement(
        `Kisan Sahayak replied: ${latestOutbound.body} Current step: ${presentation.heading}.`,
      );
    }
  }, [latestOutbound, presentation.heading]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!presentation.composerEnabled || !value.trim() || busy) {
      return;
    }
    void onSend();
  };

  const fillSuggestion = (suggestion: SmsSuggestion) => {
    onValueChange(suggestion.value);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const showCount = value.length >= 120;
  const inputDisabled = !session || !presentation.composerEnabled || busy;
  const describedBy = [hintId, showCount ? countId : undefined, error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={`sms-conversation ${className}`} aria-labelledby={titleId} aria-busy={busy}>
      <header className="sms-conversation__header">
        <div>
          <span className="eyebrow">Phone conversation</span>
          <h2 id={titleId}>Message Kisan Sahayak</h2>
        </div>
        <span className="sms-conversation__boundary">
          <Smartphone size={15} aria-hidden="true" />
          Synthetic demo
        </span>
      </header>

      <div className="phone-shell">
        <div className="phone-contact">
          <span className="phone-contact__avatar" aria-hidden="true">
            KS
          </span>
          <span>
            <strong>Kisan Sahayak</strong>
            <small>Independent synthetic demo</small>
          </span>
          <span className="phone-contact__status">
            <span aria-hidden="true" />
            {session ? "Conversation ready" : "Not started"}
          </span>
        </div>

        <div
          id={logId}
          className="message-log"
          ref={logRef}
          role="log"
          aria-live="off"
          aria-relevant="additions text"
          aria-label="SMS conversation history"
          tabIndex={0}
        >
          {!session ? (
            <div className="phone-empty">
              <ShieldAlert size={26} aria-hidden="true" />
              <strong>Start with a safe synthetic case</strong>
              <p>No real SMS is sent and no government, bank, or identity record is contacted.</p>
              <button
                className="button button--primary"
                type="button"
                onClick={() => void onStart()}
                disabled={busy}
              >
                {busy ? "Starting synthetic messages…" : "Start synthetic messages"}
              </button>
            </div>
          ) : session.messages.length === 0 ? (
            <div className="phone-empty">
              <MessageSquareText size={26} aria-hidden="true" />
              <strong>Your conversation is ready</strong>
              <p>Write one short issue without real personal or financial details.</p>
            </div>
          ) : (
            session.messages.map((sms) => {
              const sender = sms.direction === "INBOUND" ? "You" : "Kisan Sahayak";
              const safeBody =
                sms.safetyResult === "BLOCKED"
                  ? "Sensitive details were blocked before normal processing."
                  : sms.body;
              return (
                <article
                  className={`message-bubble message-bubble--${sms.direction.toLowerCase()}`}
                  key={sms.smsMessageId}
                  aria-label={`${sender} message`}
                >
                  <small className="message-bubble__sender">{sender}</small>
                  <p lang={sms.languageCode}>{safeBody}</p>
                  <footer>
                    <time dateTime={sms.createdAt}>{formatMessageTime(sms.createdAt)}</time>
                    {sms.direction === "OUTBOUND" && <SmsDeliveryLabel state={sms.deliveryState} />}
                  </footer>
                </article>
              );
            })
          )}
        </div>

        {session && (
          <section
            className={`sms-state-cue sms-state-cue--${presentation.tone}`}
            aria-labelledby={`${instanceId}-state-title`}
          >
            <span className="eyebrow">What is happening now</span>
            <h3 id={`${instanceId}-state-title`}>{presentation.heading}</h3>
            <p>{presentation.description}</p>
          </section>
        )}

        <form className="sms-composer" onSubmit={submit}>
          <label className="sms-composer__label" htmlFor={inputId}>
            Write a short message
            <span className="sr-only"> (Type a message)</span>
          </label>
          <span id={hintId} className="sms-composer__hint">
            {session
              ? presentation.composerHint
              : "Start the synthetic conversation before writing a message."}
          </span>
          <div className="sms-composer__row">
            <input
              ref={inputRef}
              id={inputId}
              value={value}
              onChange={(event) => onValueChange(event.target.value)}
              placeholder="Describe one issue…"
              maxLength={500}
              autoComplete="off"
              disabled={inputDisabled}
              aria-describedby={describedBy}
            />
            <button
              type="submit"
              disabled={inputDisabled || !value.trim()}
              aria-label="Send synthetic message"
            >
              <Send size={19} aria-hidden="true" />
            </button>
          </div>
          {showCount && (
            <output
              id={countId}
              className={
                value.length >= 450 ? "sms-character-count is-near-limit" : "sms-character-count"
              }
              htmlFor={inputId}
              aria-live="polite"
            >
              {value.length} of 500 characters
            </output>
          )}
          {error && (
            <p id={errorId} className="sms-composer__error" role="alert">
              Message not sent. Your text is still here. {error}
            </p>
          )}
        </form>

        {session && presentation.suggestions.length > 0 && (
          <section className="sms-quick-actions" aria-labelledby={`${instanceId}-suggestions`}>
            <h3 id={`${instanceId}-suggestions`}>Suggested replies</h3>
            <p>Suggestions fill the message box only. Review and send them yourself.</p>
            <div>
              {presentation.suggestions.map((suggestion) => (
                <button
                  type="button"
                  key={`${state}-${suggestion.value}`}
                  onClick={() => fillSuggestion(suggestion)}
                  disabled={busy || !presentation.composerEnabled}
                  aria-label={`${suggestion.label}. ${suggestion.consequence}`}
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="sms-conversation__controls">
        <fieldset className="sms-language-toggle">
          <legend>Message language</legend>
          {(["en", "hi", "hi-Latn"] as LanguageCode[]).map((option) => (
            <button
              type="button"
              key={option}
              className={session?.languageCode === option ? "is-active" : ""}
              onClick={() => void onLanguageChange(option)}
              disabled={!session || busy}
              aria-pressed={session?.languageCode === option}
              lang={option}
            >
              {option === "en" ? "English" : option === "hi" ? "हिन्दी" : "Hinglish"}
            </button>
          ))}
        </fieldset>
        {session && (
          <button
            className="button button--ghost sms-restart-button"
            type="button"
            onClick={() => void onRestart()}
            disabled={busy}
          >
            <RotateCcw size={16} aria-hidden="true" />
            {presentation.restartLabel ?? "Restart conversation"}
          </button>
        )}
      </div>

      <p className="sms-conversation__note">
        A reply can update this synthetic case only through the existing demo flow. It cannot change
        PM-KISAN, bank, identity, land, or payment systems.
      </p>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </section>
  );
}

export function getSmsStatePresentation(
  state: KsSmsState,
  language: LanguageCode,
  currentTaskTitle?: string,
  caseAlias?: string,
  currentTaskActionable = false,
): SmsStatePresentation {
  const task = currentTaskTitle || "the current synthetic task";
  const syntheticCase = caseAlias || "the available synthetic case";

  switch (state) {
    case "KS_SMS_NEW":
      return {
        heading: local(language, {
          en: "Start safely",
          hi: "सुरक्षित रूप से शुरू करें",
          "hi-Latn": "Surakshit tareeke se shuru karein",
        }),
        description: local(language, {
          en: "The independent-demo disclosure and consent step come before any issue is processed.",
          hi: "किसी समस्या पर काम करने से पहले स्वतंत्र डेमो की जानकारी और सहमति ज़रूरी है।",
          "hi-Latn":
            "Kisi problem par kaam se pehle independent demo boundary aur consent zaroori hai.",
        }),
        composerHint: "Restart the synthetic conversation to receive the disclosure.",
        suggestions: [],
        composerEnabled: false,
        tone: "info",
        restartLabel: "Start synthetic conversation",
      };
    case "KS_SMS_DISCLOSURE_SENT":
      return consentPresentation(language, "Read the demo boundary");
    case "KS_SMS_AWAITING_CONSENT":
      return consentPresentation(language, "Reply YES to continue or NO to stop");
    case "KS_SMS_ACTIVE":
      return {
        heading: local(language, {
          en: "Conversation active",
          hi: "बातचीत चालू है",
          "hi-Latn": "Conversation chalu hai",
        }),
        description: local(language, {
          en: "Describe one issue in your own words, ask for HELP, or send STOP.",
          hi: "एक समस्या अपने शब्दों में लिखें, HELP माँगें या STOP भेजें।",
          "hi-Latn": "Ek problem apne shabdon me likhein, HELP maangein ya STOP bhejein.",
        }),
        composerHint: "Describe one issue without personal details.",
        suggestions: intentSuggestions(language),
        composerEnabled: true,
        tone: "success",
      };
    case "KS_SMS_AWAITING_CASE_SELECTION":
      return {
        heading: local(language, {
          en: "Choose a synthetic case",
          hi: "सिंथेटिक केस चुनें",
          "hi-Latn": "Synthetic case chunein",
        }),
        description: `Use only the supplied fictional alias, such as ${syntheticCase}. Never send a real registration or phone identifier.`,
        composerHint: "Enter only the supplied synthetic case alias, or choose MENU.",
        suggestions: [
          suggestion(syntheticCase, syntheticCase, "Fills the supplied fictional case alias."),
          suggestion("MENU", "MENU", "Returns to the safe demo menu."),
          suggestion("STOP", "STOP", "Stops demo messages."),
        ],
        composerEnabled: true,
        tone: "warning",
      };
    case "KS_SMS_AWAITING_INTENT":
      if (currentTaskTitle && currentTaskActionable) {
        return {
          heading: local(language, {
            en: "Continue the current recovery step",
            hi: "मौजूदा रिकवरी काम जारी रखें",
            "hi-Latn": "Current recovery step jaari rakhein",
          }),
          description: local(language, {
            en: `Current task: ${task}. Tell us naturally after the offline task, or use DONE. This records a statement first; it does not run the recheck.`,
            hi: `मौजूदा काम: ${task}। ऑफलाइन काम के बाद अपने शब्दों में बताएँ या DONE भेजें। इससे पहले केवल आपका बयान दर्ज होगा; दोबारा जाँच नहीं चलेगी।`,
            "hi-Latn": `Current task: ${task}. Offline task ke baad apne shabdon me batayein ya DONE bhejein. Pehle sirf statement record hoga; recheck nahi chalega.`,
          }),
          composerHint: "Say naturally that the current task is done, or send DONE.",
          suggestions: completionSuggestions(language, task),
          composerEnabled: true,
          tone: "warning",
        };
      }
      return {
        heading: local(language, {
          en: "Tell us what happened",
          hi: "बताएँ क्या हुआ",
          "hi-Latn": "Batayein kya hua",
        }),
        description: local(language, {
          en: "Use natural language and keep it to one issue. No real identifier is needed.",
          hi: "अपने शब्दों में केवल एक समस्या लिखें। किसी असली पहचान संख्या की ज़रूरत नहीं है।",
          "hi-Latn": "Apne shabdon me ek problem likhein. Koi asli identifier zaroori nahi hai.",
        }),
        composerHint: "For example: PM Kisan payment did not arrive.",
        suggestions: intentSuggestions(language),
        composerEnabled: true,
        tone: "info",
      };
    case "KS_SMS_AWAITING_CONFIRMATION":
      return {
        heading: local(language, {
          en: "Confirm your self-report",
          hi: "अपने बताए काम की पुष्टि करें",
          "hi-Latn": "Apne self-report ko confirm karein",
        }),
        description: local(language, {
          en: `YES records your statement about ${task} only. It does not update an official status.`,
          hi: `YES केवल ${task} के बारे में आपका बयान दर्ज करता है। इससे कोई आधिकारिक स्थिति नहीं बदलती।`,
          "hi-Latn": `YES sirf ${task} ke baare me aapka statement record karta hai. Official status nahi badalta.`,
        }),
        composerHint: "Reply YES to record the self-report or NO to cancel.",
        suggestions: yesNoSuggestions(),
        composerEnabled: true,
        tone: "warning",
      };
    case "KS_SMS_TASK_MARKED":
      return {
        heading: local(language, {
          en: "Self-report recorded; recheck separately",
          hi: "आपका बयान दर्ज हुआ; दोबारा जाँच अलग से करें",
          "hi-Latn": "Self-report record hua; recheck alag se karein",
        }),
        description: local(language, {
          en: "No official status changed. CHECK runs the existing synthetic recheck as a separate step.",
          hi: "कोई आधिकारिक स्थिति नहीं बदली। CHECK अलग सिंथेटिक दोबारा जाँच चलाता है।",
          "hi-Latn": "Official status nahi badla. CHECK alag synthetic recheck chalata hai.",
        }),
        composerHint: "Send CHECK for the separate synthetic recheck.",
        suggestions: [
          suggestion("CHECK", "CHECK", "Runs the separate synthetic recheck."),
          suggestion("STATUS", "STATUS", "Shows the current synthetic case status."),
          suggestion("STOP", "STOP", "Stops demo messages."),
        ],
        composerEnabled: true,
        tone: "warning",
      };
    case "KS_SMS_HELP_REQUESTED":
      return {
        heading: local(language, {
          en: "Choose an example or ask in your own words",
          hi: "उदाहरण चुनें या अपने शब्दों में पूछें",
          "hi-Latn": "Example chunein ya apne shabdon me poochein",
        }),
        description: local(language, {
          en: "Payment, registration, corrections, eKYC, grievances, coverage, and resources are available as synthetic examples.",
          hi: "भुगतान, पंजीकरण, सुधार, eKYC, शिकायत, कवरेज और संसाधन सिंथेटिक उदाहरणों के रूप में उपलब्ध हैं।",
          "hi-Latn":
            "Payment, registration, correction, eKYC, grievance, coverage aur resources synthetic examples hain.",
        }),
        composerHint: "Choose one example or write one short issue.",
        suggestions: [
          ...intentSuggestions(language).slice(0, 3),
          suggestion("CALL", "CALL", "Requests demo voice-help information; no call is started."),
          suggestion("MENU", "MENU", "Returns to the safe demo menu."),
          suggestion("STOP", "STOP", "Stops demo messages."),
        ],
        composerEnabled: true,
        tone: "info",
      };
    case "KS_SMS_HANDOFF_IVR":
      return {
        heading: local(language, {
          en: "Voice-help handoff requested",
          hi: "आवाज़ से मदद की जानकारी माँगी गई",
          "hi-Latn": "Voice-help ki jaankari maangi gayi",
        }),
        description: local(language, {
          en: "This is a demo handoff only. No phone call has started.",
          hi: "यह केवल डेमो हैंडऑफ़ है। कोई फोन कॉल शुरू नहीं हुई है।",
          "hi-Latn": "Yeh sirf demo handoff hai. Koi phone call shuru nahi hui.",
        }),
        composerHint: "Send MENU to return or STOP to stop messages.",
        suggestions: [
          suggestion("MENU", "MENU", "Returns to the safe demo menu."),
          suggestion("STOP", "STOP", "Stops demo messages."),
        ],
        composerEnabled: true,
        tone: "info",
      };
    case "KS_SMS_STOPPED":
      return {
        heading: local(language, {
          en: "Messages stopped",
          hi: "संदेश रोक दिए गए",
          "hi-Latn": "Messages band hain",
        }),
        description: local(language, {
          en: "The composer is off. Restarting requires the demo boundary and consent again.",
          hi: "मैसेज बॉक्स बंद है। दोबारा शुरू करने पर डेमो सीमा और सहमति फिर से ज़रूरी होगी।",
          "hi-Latn":
            "Message box band hai. Restart par demo boundary aur consent dobara zaroori hai.",
        }),
        composerHint: "Use Restart SMS help to begin consent again.",
        suggestions: [],
        composerEnabled: false,
        tone: "neutral",
        restartLabel: "Restart SMS help",
      };
    case "KS_SMS_EXPIRED":
      return {
        heading: local(language, {
          en: "Session expired for safety",
          hi: "सुरक्षा के लिए सत्र समाप्त हुआ",
          "hi-Latn": "Safety ke liye session expire hua",
        }),
        description: local(language, {
          en: "History remains visible. Restart safely to renew consent before continuing.",
          hi: "पुराने संदेश दिखते रहेंगे। आगे बढ़ने से पहले सुरक्षित रूप से दोबारा शुरू कर सहमति दें।",
          "hi-Latn":
            "Purane messages dikhte rahenge. Aage badhne se pehle safely restart karke consent dein.",
        }),
        composerHint: "Restart safely before sending another message.",
        suggestions: [],
        composerEnabled: false,
        tone: "warning",
        restartLabel: "Restart safely",
      };
    case "KS_SMS_ABUSE_LOCKED":
      return {
        heading: local(language, {
          en: "Messaging is temporarily unavailable",
          hi: "मैसेजिंग अभी उपलब्ध नहीं है",
          "hi-Latn": "Messaging abhi available nahi hai",
        }),
        description: local(language, {
          en: "The safe-use boundary stopped this conversation. No blocked content or internal threshold is shown.",
          hi: "सुरक्षित उपयोग सीमा ने यह बातचीत रोक दी। रोकी गई सामग्री या आंतरिक सीमा नहीं दिखाई जाती।",
          "hi-Latn":
            "Safe-use boundary ne conversation roki. Blocked content ya internal threshold nahi dikhaya jata.",
        }),
        composerHint: "Use the web Help route instead.",
        suggestions: [],
        composerEnabled: false,
        tone: "danger",
      };
  }
}

function consentPresentation(language: LanguageCode, englishHeading: string): SmsStatePresentation {
  return {
    heading:
      language === "en"
        ? englishHeading
        : local(language, {
            en: englishHeading,
            hi: "जारी रखने के लिए YES या रोकने के लिए NO भेजें",
            "hi-Latn": "Continue ke liye YES ya rokne ke liye NO bhejein",
          }),
    description: local(language, {
      en: "No issue is processed before consent. Read the independent-demo boundary first.",
      hi: "सहमति से पहले किसी समस्या पर काम नहीं होता। पहले स्वतंत्र डेमो सीमा पढ़ें।",
      "hi-Latn":
        "Consent se pehle problem process nahi hoti. Independent demo boundary pehle padhein.",
    }),
    composerHint: "Reply YES to continue or NO to stop.",
    suggestions: yesNoSuggestions(),
    composerEnabled: true,
    tone: "warning",
  };
}

function intentSuggestions(language: LanguageCode): SmsSuggestion[] {
  const values =
    language === "hi"
      ? [
          ["पीएम किसान का भुगतान नहीं आया", "भुगतान नहीं आया"],
          ["मेरा मोबाइल नंबर बदलना है", "मोबाइल नंबर सुधार"],
          ["नया किसान पंजीकरण चाहिए", "पंजीकरण सहायता"],
        ]
      : language === "hi-Latn"
        ? [
            ["PM Kisan ka paisa nahi aaya", "Payment nahi aaya"],
            ["Mera mobile number badalna hai", "Mobile number correction"],
            ["Naya farmer registration chahiye", "Registration help"],
          ]
        : [
            ["My PM-KISAN payment did not arrive", "Payment did not arrive"],
            ["I need to change my mobile number", "Mobile number correction"],
            ["I need help with farmer registration", "Registration help"],
          ];
  return [
    ...values.map(([value, label]) =>
      suggestion(
        value ?? "",
        label ?? "",
        "Fills a natural-language example; review before sending.",
      ),
    ),
    suggestion("HELP", "HELP", "Shows safe examples."),
    suggestion("STATUS", "STATUS", "Shows the current synthetic status."),
    suggestion("STOP", "STOP", "Stops demo messages."),
  ];
}

function completionSuggestions(language: LanguageCode, task: string): SmsSuggestion[] {
  const natural =
    language === "hi"
      ? `${task} पूरा हो गया`
      : language === "hi-Latn"
        ? `${task} ho gaya`
        : `I completed ${task}`;
  return [
    suggestion(
      natural,
      language === "en"
        ? "I completed this step"
        : language === "hi"
          ? "यह काम पूरा हुआ"
          : "Yeh step ho gaya",
      "Fills a natural-language self-report. Review before sending.",
    ),
    suggestion("DONE", "DONE", "Requests confirmation for the current self-report."),
    suggestion("STATUS", "STATUS", "Shows the current synthetic case status."),
    suggestion("STOP", "STOP", "Stops demo messages."),
  ];
}

function yesNoSuggestions(): SmsSuggestion[] {
  return [
    suggestion("YES", "YES", "Confirms only the stated synthetic step."),
    suggestion("NO", "NO", "Cancels without making the stated change."),
  ];
}

function suggestion(value: string, label: string, consequence: string): SmsSuggestion {
  return { value, label, consequence };
}

function local(language: LanguageCode, copy: Record<LanguageCode, string>): string {
  return copy[language];
}

function formatMessageTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Time unavailable"
    : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
