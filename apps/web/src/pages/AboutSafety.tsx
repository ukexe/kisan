import {
  ArrowLeft,
  Database,
  FileX2,
  KeyRound,
  LockKeyhole,
  type LucideIcon,
  ShieldCheck,
  UserX,
} from "lucide-react";
import { Link } from "react-router-dom";
import { SafetyBoundaryIllustration } from "../components/illustrations/SafetyBoundaryIllustration";
import { Brand, LabelChip } from "../components/Shared";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageToggle, type UiLanguage, useLanguage } from "../context/LanguageContext";

const PRINCIPLE_ICONS: readonly LucideIcon[] = [
  UserX,
  KeyRound,
  Database,
  FileX2,
  LockKeyhole,
  ShieldCheck,
];

export function AboutSafety() {
  const { language } = useLanguage();
  const copy = SAFETY_COPY[language];

  return (
    <div className="safety-page" lang={language}>
      <a className="skip-link" href="#safety-content">
        {copy.skip}
      </a>
      <header className="simple-header">
        <div className="container">
          <Brand />
          <div className="simple-header__tools">
            <LanguageToggle compact />
            <ThemeToggle />
            <Link to="/">
              <ArrowLeft size={16} aria-hidden="true" />
              {copy.back}
            </Link>
          </div>
        </div>
      </header>

      <main id="safety-content" className="container safety-page__content" tabIndex={-1}>
        <header className="safety-page__intro">
          <LabelChip tone="success">
            <ShieldCheck size={14} aria-hidden="true" />
            {copy.eyebrow}
          </LabelChip>
          <h1>{copy.title}</h1>
          <p className="lead">{copy.lead}</p>
        </header>

        <aside className="safety-page__never" aria-labelledby="safety-never-title">
          <ShieldCheck size={24} aria-hidden="true" />
          <div>
            <h2 id="safety-never-title">{copy.neverTitle}</h2>
            <p>{copy.neverBody}</p>
          </div>
        </aside>

        <section className="safety-boundary" aria-labelledby="safety-boundary-title">
          <header>
            <span className="eyebrow">{copy.boundaryEyebrow}</span>
            <h2 id="safety-boundary-title">{copy.boundaryTitle}</h2>
            <p>{copy.boundaryDescription}</p>
          </header>
          <div
            className="safety-boundary__visual"
            data-illustration-key="safety-boundary"
            aria-hidden="true"
          >
            <SafetyBoundaryIllustration />
          </div>
          <div className="safety-boundary__columns">
            <section aria-labelledby="safety-inside-title">
              <h3 id="safety-inside-title">{copy.insideTitle}</h3>
              <ul>
                {copy.inside.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="safety-outside-title">
              <h3 id="safety-outside-title">{copy.outsideTitle}</h3>
              <ul>
                {copy.outside.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>
        </section>

        <section className="safety-principles" aria-labelledby="safety-principles-title">
          <header className="safety-principles__heading">
            <span className="eyebrow">{copy.principlesEyebrow}</span>
            <h2 id="safety-principles-title">{copy.principlesTitle}</h2>
          </header>
          <div className="safety-principles__grid">
            {copy.principles.map((principle, index) => {
              const Icon = PRINCIPLE_ICONS[index] ?? ShieldCheck;
              return (
                <article key={principle.title}>
                  <span className="safety-principles__icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <h3>{principle.title}</h3>
                  <p>{principle.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="data-note" aria-labelledby="safety-details-title">
          <h2 id="safety-details-title">{copy.detailsTitle}</h2>
          <div className="data-note__sections">
            {copy.details.map((detail) => (
              <section key={detail.title}>
                <h3>{detail.title}</h3>
                <p>{detail.body}</p>
              </section>
            ))}
          </div>
          <a
            className="button button--secondary"
            href="https://github.com/ukexe/kisan/issues"
            target="_blank"
            rel="noreferrer"
          >
            {copy.report}
            <span className="sr-only">({copy.opensNewTab})</span>
          </a>
        </section>
      </main>

      <footer className="safety-page__footer">
        <div className="container">
          <Link to="/">{copy.footerHub}</Link>
          <Link to="/login">{copy.footerDemo}</Link>
          <a href="/sitemap.xml">{copy.footerSitemap}</a>
        </div>
      </footer>
    </div>
  );
}

const SAFETY_COPY = {
  en: {
    skip: "Skip to safety information",
    back: "Back to service hub",
    eyebrow: "TRUST BOUNDARY",
    title: "Privacy, data, and prototype safety",
    lead: "Kisan Sahayak cannot process a real PM-KISAN case. The complete experience uses synthetic identities, records, evidence, service requests, and payment events.",
    neverTitle: "Never enter real personal or financial information",
    neverBody:
      "Do not enter Aadhaar, PAN, PM-KISAN IDs, bank or card details, phone numbers, OTP, PIN, passwords, biometrics, face images, land records, or grievance identifiers.",
    boundaryEyebrow: "A clear product boundary",
    boundaryTitle: "What happens here—and what stays outside",
    boundaryDescription:
      "The interface can demonstrate an understandable recovery workflow without pretending to contact an official system.",
    insideTitle: "Inside this prototype",
    inside: [
      "A working web interface and deterministic workflow",
      "Synthetic service state changes, receipts, and audit history",
      "A configured, bounded language-assistance path when available",
      "SMS adapters only when separately provisioned for the hackathon",
    ],
    outsideTitle: "Always outside this prototype",
    outside: [
      "PM-KISAN, UIDAI, PFMS, NPCI, bank, land, and grievance systems",
      "Real eligibility, identity authentication, payment, or filing",
      "Government endorsement or an official login",
      "Any claim that a real office or bank completed work",
    ],
    principlesEyebrow: "Six safety rules",
    principlesTitle: "The boundary applies at every step",
    principles: [
      {
        title: "No real identity",
        body: "No Aadhaar, PAN, PM-KISAN registration, beneficiary, or grievance identifier is required. A configured sender number is a channel, never identity proof.",
      },
      {
        title: "No authentication secrets",
        body: "No OTP, PIN, password, biometric, face image, or government credential is collected.",
      },
      {
        title: "Synthetic records only",
        body: "Government-like records, evidence, bank state, land state, beneficiary data, and payment outcomes stay synthetic or mocked.",
      },
      {
        title: "No official submission",
        body: "Service receipts stay inside the isolated demo. Query packets remain drafts and no government or grievance form is filed.",
      },
      {
        title: "No live system adapters",
        body: "PM-KISAN, identity, payment, bank, and land systems are not called, scraped, or automated.",
      },
      {
        title: "Bounded AI authority",
        body: "AI may help interpret safe words. Deterministic rules own synthetic status, actors, tasks, rechecks, and escalation readiness.",
      },
    ],
    detailsTitle: "If something goes wrong",
    details: [
      {
        title: "If sensitive input is entered",
        body: "The safety boundary blocks identified sensitive categories before normal persistence or model processing. Audit metadata keeps only the safe blocked category—not the entered value.",
      },
      {
        title: "Before any future production use",
        body: "A real service would require written departmental authorization, purpose-bound consent, regulated identity and telecom onboarding, security and privacy review, retention and deletion rules, human escalation, and incident response. None is assumed here.",
      },
      {
        title: "Accessibility and feedback",
        body: "The remaster targets GIGW-aligned practice and WCAG 2.2 AA. It is not certified and does not claim completed conformance evidence. Report a problem without including personal information.",
      },
    ],
    report: "Report a prototype accessibility or usability issue",
    opensNewTab: "opens in a new tab",
    footerHub: "Service hub",
    footerDemo: "Synthetic demo access",
    footerSitemap: "Sitemap",
  },
  hi: {
    skip: "सुरक्षा जानकारी पर जाएँ",
    back: "सेवा हब पर लौटें",
    eyebrow: "भरोसे की सीमा",
    title: "गोपनीयता, डेटा और प्रोटोटाइप सुरक्षा",
    lead: "किसान सहायक असली पीएम-किसान केस प्रोसेस नहीं कर सकता। पूरा अनुभव सिंथेटिक पहचान, रिकॉर्ड, प्रमाण, सेवा अनुरोध और भुगतान घटनाएँ इस्तेमाल करता है।",
    neverTitle: "असली निजी या वित्तीय जानकारी कभी न डालें",
    neverBody:
      "आधार, PAN, पीएम-किसान आईडी, बैंक या कार्ड जानकारी, फोन नंबर, OTP, PIN, पासवर्ड, बायोमेट्रिक, चेहरा, ज़मीन रिकॉर्ड या शिकायत आईडी न डालें।",
    boundaryEyebrow: "साफ़ प्रोडक्ट सीमा",
    boundaryTitle: "यहाँ क्या होता है—और बाहर क्या रहता है",
    boundaryDescription:
      "इंटरफ़ेस आधिकारिक प्रणाली से जुड़ने का दावा किए बिना समझ आने वाली रिकवरी प्रक्रिया दिखाता है।",
    insideTitle: "इस प्रोटोटाइप के अंदर",
    inside: [
      "काम करने वाला वेब इंटरफ़ेस और तय वर्कफ़्लो",
      "सिंथेटिक सेवा state changes, receipts और audit history",
      "उपलब्ध होने पर सीमित भाषा-सहायता रास्ता",
      "हैकाथॉन के लिए अलग से provision होने पर ही SMS adapters",
    ],
    outsideTitle: "हमेशा प्रोटोटाइप से बाहर",
    outside: [
      "पीएम-किसान, UIDAI, PFMS, NPCI, बैंक, ज़मीन और शिकायत प्रणालियाँ",
      "असली पात्रता, पहचान सत्यापन, भुगतान या filing",
      "सरकारी समर्थन या official login",
      "असली कार्यालय या बैंक के काम पूरा करने का कोई दावा",
    ],
    principlesEyebrow: "छह सुरक्षा नियम",
    principlesTitle: "हर कदम पर यही सीमा लागू होती है",
    principles: [
      {
        title: "कोई असली पहचान नहीं",
        body: "आधार, PAN, पीएम-किसान पंजीकरण, लाभार्थी या शिकायत आईडी नहीं चाहिए। Configured sender number सिर्फ़ चैनल है, पहचान प्रमाण नहीं।",
      },
      {
        title: "कोई authentication secret नहीं",
        body: "OTP, PIN, पासवर्ड, बायोमेट्रिक, चेहरा या सरकारी credential इकट्ठा नहीं होता।",
      },
      {
        title: "सिर्फ़ सिंथेटिक रिकॉर्ड",
        body: "सरकारी-जैसे रिकॉर्ड, प्रमाण, बैंक, ज़मीन, लाभार्थी और भुगतान outcome सिंथेटिक या मॉक रहते हैं।",
      },
      {
        title: "कोई आधिकारिक submission नहीं",
        body: "Service receipts अलग डेमो में रहते हैं। Query packets draft रहते हैं और कोई सरकारी या शिकायत form file नहीं होता।",
      },
      {
        title: "कोई live system adapter नहीं",
        body: "पीएम-किसान, पहचान, भुगतान, बैंक और ज़मीन प्रणालियाँ call, scrape या automate नहीं होतीं।",
      },
      {
        title: "सीमित AI अधिकार",
        body: "AI सुरक्षित शब्द समझने में मदद कर सकता है। तय नियम सिंथेटिक स्थिति, actors, tasks, recheck और escalation readiness संभालते हैं।",
      },
    ],
    detailsTitle: "अगर कोई समस्या हो",
    details: [
      {
        title: "अगर संवेदनशील जानकारी डाली जाए",
        body: "सुरक्षा सीमा पहचानी sensitive category को सामान्य persistence या model processing से पहले रोकती है। Audit metadata केवल सुरक्षित blocked category रखता है, डाली value नहीं।",
      },
      {
        title: "भविष्य में production उपयोग से पहले",
        body: "असली सेवा को लिखित विभागीय अनुमति, purpose-bound consent, regulated identity और telecom onboarding, security/privacy review, retention/deletion नियम, human escalation और incident response चाहिए। यहाँ इनमें से कुछ नहीं माना गया।",
      },
      {
        title: "Accessibility और feedback",
        body: "यह remaster GIGW-aligned practice और WCAG 2.2 AA लक्ष्य की ओर बनाया गया है। यह certified नहीं है और पूरी conformance evidence का दावा नहीं करता। बिना निजी जानकारी के समस्या बताएँ।",
      },
    ],
    report: "प्रोटोटाइप accessibility या usability समस्या बताएँ",
    opensNewTab: "नए टैब में खुलता है",
    footerHub: "सेवा हब",
    footerDemo: "सिंथेटिक डेमो प्रवेश",
    footerSitemap: "साइटमैप",
  },
  "hi-Latn": {
    skip: "Safety information par jaayein",
    back: "Service hub par lautein",
    eyebrow: "TRUST BOUNDARY",
    title: "Privacy, data aur prototype safety",
    lead: "Kisan Sahayak real PM-KISAN case process nahi kar sakta. Poora experience synthetic identities, records, evidence, service requests aur payment events use karta hai.",
    neverTitle: "Real personal ya financial information kabhi enter na karein",
    neverBody:
      "Aadhaar, PAN, PM-KISAN IDs, bank ya card details, phone numbers, OTP, PIN, passwords, biometrics, face images, land records ya grievance IDs mat daalein.",
    boundaryEyebrow: "Clear product boundary",
    boundaryTitle: "Yahaan kya hota hai—aur bahar kya rehta hai",
    boundaryDescription:
      "Interface official system contact karne ka claim kiye bina understandable recovery workflow dikhata hai.",
    insideTitle: "Is prototype ke andar",
    inside: [
      "Working web interface aur deterministic workflow",
      "Synthetic service state changes, receipts aur audit history",
      "Available hone par bounded language-assistance path",
      "Hackathon ke liye separately provision hone par hi SMS adapters",
    ],
    outsideTitle: "Hamesha prototype ke bahar",
    outside: [
      "PM-KISAN, UIDAI, PFMS, NPCI, bank, land aur grievance systems",
      "Real eligibility, identity authentication, payment ya filing",
      "Government endorsement ya official login",
      "Real office ya bank ke complete work ka koi claim",
    ],
    principlesEyebrow: "Chhe safety rules",
    principlesTitle: "Boundary har step par apply hoti hai",
    principles: [
      {
        title: "Koi real identity nahi",
        body: "Aadhaar, PAN, PM-KISAN registration, beneficiary ya grievance ID nahi chahiye. Configured sender number sirf channel hai, identity proof nahi.",
      },
      {
        title: "Koi authentication secret nahi",
        body: "OTP, PIN, password, biometric, face image ya government credential collect nahi hota.",
      },
      {
        title: "Sirf synthetic records",
        body: "Government-like records, evidence, bank, land, beneficiary aur payment outcomes synthetic ya mocked rehte hain.",
      },
      {
        title: "Koi official submission nahi",
        body: "Service receipts isolated demo mein rehte hain. Query packets draft rehte hain aur koi form file nahi hota.",
      },
      {
        title: "Koi live system adapter nahi",
        body: "PM-KISAN, identity, payment, bank aur land systems call, scrape ya automate nahi hote.",
      },
      {
        title: "Bounded AI authority",
        body: "AI safe words interpret karne mein help kar sakta hai. Deterministic rules status, actors, tasks, rechecks aur escalation readiness own karte hain.",
      },
    ],
    detailsTitle: "Agar kuch galat ho",
    details: [
      {
        title: "Sensitive input enter ho jaaye",
        body: "Safety boundary identified sensitive category ko normal persistence ya model processing se pehle block karti hai. Audit metadata sirf safe blocked category rakhta hai, entered value nahi.",
      },
      {
        title: "Future production use se pehle",
        body: "Real service ko written department authorization, purpose-bound consent, regulated identity aur telecom onboarding, security/privacy review, retention/deletion rules, human escalation aur incident response chahiye. Yahaan kuch assume nahi kiya gaya.",
      },
      {
        title: "Accessibility aur feedback",
        body: "Remaster GIGW-aligned practice aur WCAG 2.2 AA target karta hai. Yeh certified nahi hai aur completed conformance evidence claim nahi karta. Personal information ke bina issue report karein.",
      },
    ],
    report: "Prototype accessibility ya usability issue report karein",
    opensNewTab: "naye tab mein khulta hai",
    footerHub: "Service hub",
    footerDemo: "Synthetic demo access",
    footerSitemap: "Sitemap",
  },
} as const satisfies Record<UiLanguage, Record<string, unknown>>;
