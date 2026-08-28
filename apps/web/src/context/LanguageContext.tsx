import { Check, ChevronDown, Languages } from "lucide-react";
import {
  createContext,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type UiLanguage = "en" | "hi" | "hi-Latn";

type CopyKey =
  | "nav.home"
  | "nav.payments"
  | "nav.services"
  | "nav.help"
  | "nav.profile"
  | "nav.manage"
  | "nav.sms"
  | "nav.safety"
  | "common.synthetic"
  | "common.prototype"
  | "common.actionNeeded"
  | "common.completed"
  | "common.underReview"
  | "common.next"
  | "common.details"
  | "common.continue"
  | "common.back"
  | "common.search"
  | "common.viewAll"
  | "common.notOfficial"
  | "home.eyebrow"
  | "home.title"
  | "home.description"
  | "home.searchLabel"
  | "home.searchHint"
  | "home.attention"
  | "home.onTrack"
  | "services.title"
  | "services.description"
  | "payments.title"
  | "payments.description"
  | "help.title"
  | "profile.title"
  | "profile.description"
  | "registration.title"
  | "registration.description"
  | "registrationStatus.title"
  | "grievance.title"
  | "grievance.description"
  | "beneficiary.title"
  | "beneficiary.description"
  | "ekyc.title"
  | "ekyc.description"
  | "sms.title"
  | "sms.description";

const COPY: Record<UiLanguage, Record<CopyKey, string>> = {
  en: {
    "nav.home": "Home",
    "nav.payments": "Payments",
    "nav.services": "Services",
    "nav.help": "Help",
    "nav.profile": "Profile",
    "nav.manage": "Manage benefits",
    "nav.sms": "SMS access",
    "nav.safety": "Safety and limits",
    "common.synthetic": "Synthetic demo",
    "common.prototype": "Independent prototype",
    "common.actionNeeded": "Action needed",
    "common.completed": "Completed",
    "common.underReview": "Under review",
    "common.next": "Next action",
    "common.details": "View details",
    "common.continue": "Continue",
    "common.back": "Back",
    "common.search": "Search",
    "common.viewAll": "View all",
    "common.notOfficial": "Not an official government service",
    "home.eyebrow": "My PM-KISAN",
    "home.title": "Everything you need, in one place",
    "home.description":
      "Find a service, understand your synthetic status, and recover when something goes wrong.",
    "home.searchLabel": "How can we help?",
    "home.searchHint": "Ask in your own words, for example “PM Kisan ka paisa nahi aaya”.",
    "home.attention": "Your payment needs attention",
    "home.onTrack": "Your payments are on track",
    "services.title": "PM-KISAN services",
    "services.description": "Choose a task or describe what you need.",
    "payments.title": "Your PM-KISAN payments",
    "payments.description":
      "Status first, explanation second, technical details when you need them.",
    "help.title": "Help and guidance",
    "profile.title": "Your synthetic profile",
    "profile.description":
      "See what is recorded, understand why it matters, and fix one thing at a time.",
    "registration.title": "Register without decoding the portal",
    "registration.description":
      "A guided synthetic registration with clear preparation, review, and confirmation.",
    "registrationStatus.title": "Your registration journey",
    "grievance.title": "Raise or track a grievance",
    "grievance.description":
      "Check whether a grievance is appropriate, prepare a factual case, and follow its demo status.",
    "beneficiary.title": "Find a village without learning the hierarchy",
    "beneficiary.description":
      "Search fictional aggregate coverage with an accessible list and schematic map.",
    "ekyc.title": "Understand the right eKYC step",
    "ekyc.description": "See what eKYC means, the documented channels, and what happens next.",
    "sms.title": "Use Kisan Sahayak through SMS",
    "sms.description":
      "Discover a service, understand status, and open a recovery plan through a synthetic message.",
  },
  hi: {
    "nav.home": "होम",
    "nav.payments": "भुगतान",
    "nav.services": "सेवाएँ",
    "nav.help": "मदद",
    "nav.profile": "प्रोफ़ाइल",
    "nav.manage": "लाभ प्रबंधन",
    "nav.sms": "एसएमएस सुविधा",
    "nav.safety": "सुरक्षा और सीमाएँ",
    "common.synthetic": "सिंथेटिक डेमो",
    "common.prototype": "स्वतंत्र प्रोटोटाइप",
    "common.actionNeeded": "कार्रवाई ज़रूरी",
    "common.completed": "पूरा हुआ",
    "common.underReview": "समीक्षा में",
    "common.next": "अगला कदम",
    "common.details": "विवरण देखें",
    "common.continue": "आगे बढ़ें",
    "common.back": "वापस",
    "common.search": "खोजें",
    "common.viewAll": "सभी देखें",
    "common.notOfficial": "यह आधिकारिक सरकारी सेवा नहीं है",
    "home.eyebrow": "मेरा पीएम-किसान",
    "home.title": "आपकी ज़रूरत की हर सेवा, एक जगह",
    "home.description": "सेवा खोजें, अपनी सिंथेटिक स्थिति समझें और समस्या होने पर अगला कदम जानें।",
    "home.searchLabel": "हम आपकी कैसे मदद करें?",
    "home.searchHint": "अपनी भाषा में पूछें, जैसे “पीएम किसान का पैसा नहीं आया”।",
    "home.attention": "आपके भुगतान पर कार्रवाई ज़रूरी है",
    "home.onTrack": "आपके भुगतान सही दिशा में हैं",
    "services.title": "पीएम-किसान सेवाएँ",
    "services.description": "कोई काम चुनें या अपनी ज़रूरत लिखें।",
    "payments.title": "आपके पीएम-किसान भुगतान",
    "payments.description": "पहले स्थिति, फिर आसान समझ, और ज़रूरत पर तकनीकी विवरण।",
    "help.title": "मदद और मार्गदर्शन",
    "profile.title": "आपकी सिंथेटिक प्रोफ़ाइल",
    "profile.description": "दर्ज जानकारी देखें, उसका मतलब समझें और एक समय में एक सुधार करें।",
    "registration.title": "पोर्टल समझे बिना पंजीकरण करें",
    "registration.description": "तैयारी, समीक्षा और पुष्टि के साथ आसान सिंथेटिक पंजीकरण।",
    "registrationStatus.title": "आपकी पंजीकरण यात्रा",
    "grievance.title": "शिकायत बनाएँ या ट्रैक करें",
    "grievance.description": "पहले देखें शिकायत सही अगला कदम है या नहीं, फिर तथ्यात्मक केस तैयार करें।",
    "beneficiary.title": "प्रशासनिक क्रम सीखे बिना गाँव खोजें",
    "beneficiary.description": "सुलभ सूची और सरल मैप से काल्पनिक कुल आँकड़े खोजें।",
    "ekyc.title": "सही eKYC कदम समझें",
    "ekyc.description": "eKYC का मतलब, दर्ज चैनल और अगला कदम देखें।",
    "sms.title": "एसएमएस से किसान सहायक इस्तेमाल करें",
    "sms.description": "सिंथेटिक संदेश से सेवा खोजें, स्थिति समझें और रिकवरी योजना खोलें।",
  },
  "hi-Latn": {
    "nav.home": "Home",
    "nav.payments": "Payment",
    "nav.services": "Sevaayein",
    "nav.help": "Madad",
    "nav.profile": "Profile",
    "nav.manage": "Benefits sambhalein",
    "nav.sms": "SMS access",
    "nav.safety": "Safety aur limits",
    "common.synthetic": "Synthetic demo",
    "common.prototype": "Independent prototype",
    "common.actionNeeded": "Action zaroori",
    "common.completed": "Poora hua",
    "common.underReview": "Review mein",
    "common.next": "Agla kadam",
    "common.details": "Details dekhein",
    "common.continue": "Aage badhein",
    "common.back": "Wapas",
    "common.search": "Search",
    "common.viewAll": "Sab dekhein",
    "common.notOfficial": "Yeh official government service nahi hai",
    "home.eyebrow": "Mera PM-KISAN",
    "home.title": "PM-KISAN ki har zaroori seva, ek jagah",
    "home.description":
      "Seva dhoondhein, synthetic status samjhein, aur dikkat ho to agla kadam paayein.",
    "home.searchLabel": "Hum kaise madad karein?",
    "home.searchHint": "Apne shabdon mein poochhein, jaise “PM Kisan ka paisa nahi aaya”.",
    "home.attention": "Aapke payment par action zaroori hai",
    "home.onTrack": "Aapke payments track par hain",
    "services.title": "PM-KISAN sevaayein",
    "services.description": "Kaam chunein ya apni zaroorat likhein.",
    "payments.title": "Aapke PM-KISAN payments",
    "payments.description": "Pehle status, phir seedhi samajh, aur zaroorat par technical details.",
    "help.title": "Madad aur guidance",
    "profile.title": "Aapki synthetic profile",
    "profile.description":
      "Recorded details dekhein, unka matlab samjhein, aur ek baar mein ek correction karein.",
    "registration.title": "Portal samjhe bina registration karein",
    "registration.description":
      "Preparation, review aur confirmation ke saath guided synthetic registration.",
    "registrationStatus.title": "Aapki registration journey",
    "grievance.title": "Grievance banayein ya track karein",
    "grievance.description":
      "Pehle check karein grievance sahi agla kadam hai, phir factual case taiyar karein.",
    "beneficiary.title": "Hierarchy seekhe bina gaon dhoondhein",
    "beneficiary.description":
      "Accessible list aur simple map se fictional aggregate coverage dekhein.",
    "ekyc.title": "Sahi eKYC step samjhein",
    "ekyc.description": "eKYC ka matlab, documented channels aur agla kadam dekhein.",
    "sms.title": "SMS se Kisan Sahayak use karein",
    "sms.description":
      "Synthetic message se service dhoondhein, status samjhein aur recovery plan kholein.",
  },
};

interface LanguageContextValue {
  language: UiLanguage;
  setLanguage: (language: UiLanguage) => void;
  t: (key: CopyKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);
const STORAGE_KEY = "ks-language-preference";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<UiLanguage>(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      return stored === "hi" || stored === "hi-Latn" || stored === "en" ? stored : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.dataset.language = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: (next) => {
        setLanguageState(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // The selected language still applies for this page when storage is unavailable.
        }
      },
      t: (key) => COPY[language][key],
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider.");
  }
  return context;
}

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() =>
    LANGUAGE_OPTIONS.findIndex((option) => option.value === language),
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();
  const selected =
    LANGUAGE_OPTIONS.find((option) => option.value === language) ??
    ({ value: "en", label: "English", shortLabel: "EN", lang: "en" } as const);

  useEffect(() => {
    if (!open) return;
    const index = Math.max(
      0,
      LANGUAGE_OPTIONS.findIndex((option) => option.value === language),
    );
    setActive(index);
    window.requestAnimationFrame(() => optionRefs.current[index]?.focus());
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [language, open]);

  const focusOption = (index: number) => {
    const next = (index + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length;
    setActive(next);
    optionRefs.current[next]?.focus();
  };

  const choose = (value: UiLanguage) => {
    setLanguage(value);
    setOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const onOptionKey = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
    value: UiLanguage,
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      focusOption(index + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      focusOption(index - 1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      focusOption(event.key === "Home" ? 0 : LANGUAGE_OPTIONS.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(value);
    }
  };

  return (
    <div
      ref={rootRef}
      className={`language-toggle language-selector ${compact ? "language-selector--compact" : ""}`}
    >
      <span className="language-selector__label" id={`${id}-label`}>
        Language
      </span>
      <div className="language-selector__control">
        <button
          ref={triggerRef}
          className="language-selector__trigger"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-label={`Language, ${selected.label}`}
          data-state={open ? "open" : "closed"}
          onClick={() => setOpen((value) => !value)}
          onKeyDown={(event) => {
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              setOpen(true);
            } else if (event.key === "Escape" && open) {
              event.preventDefault();
              setOpen(false);
            }
          }}
        >
          <Languages className="language-selector__icon" size={16} aria-hidden="true" />
          <span className="language-selector__value" id={`${id}-value`} lang={selected.lang}>
            {selected.label}
          </span>
          <span className="language-selector__short" lang={selected.lang} aria-hidden="true">
            {selected.shortLabel}
          </span>
          <ChevronDown className="language-selector__chevron" size={15} aria-hidden="true" />
        </button>
        {open && (
          <div
            className="language-selector__listbox"
            id={`${id}-listbox`}
            role="listbox"
            aria-labelledby={`${id}-label`}
          >
            {LANGUAGE_OPTIONS.map((option, index) => (
              <button
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                className={`language-selector__option ${active === index ? "is-active" : ""}`}
                type="button"
                role="option"
                key={option.value}
                lang={option.lang}
                aria-selected={language === option.value}
                tabIndex={active === index ? 0 : -1}
                onFocus={() => setActive(index)}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(option.value)}
                onKeyDown={(event) => onOptionKey(event, index, option.value)}
              >
                <span>{option.label}</span>
                {language === option.value && <Check size={16} aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: UiLanguage;
  label: string;
  shortLabel: string;
  lang: "en" | "hi" | "hi-Latn";
}> = [
  { value: "en", label: "English", shortLabel: "EN", lang: "en" },
  { value: "hi", label: "हिन्दी", shortLabel: "हि", lang: "hi" },
  { value: "hi-Latn", label: "Hinglish", shortLabel: "Hi", lang: "hi-Latn" },
];
