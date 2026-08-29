import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  FilePenLine,
  HandCoins,
  HelpCircle,
  Landmark,
  ListTree,
  type LucideIcon,
  MessageSquareText,
  Search,
  ShieldCheck,
  UserPlus,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CoverageHierarchyIllustration } from "../components/illustrations/CoverageHierarchyIllustration";
import { DocumentCheckSpot } from "../components/illustrations/DocumentCheckSpot";
import { EkycChannelsIllustration } from "../components/illustrations/EkycChannelsIllustration";
import { GrievanceCaseIllustration } from "../components/illustrations/GrievanceCaseIllustration";
import { HelpSourceGuideIllustration } from "../components/illustrations/HelpSourceGuideIllustration";
import { ManageBenefitsIllustration } from "../components/illustrations/ManageBenefitsIllustration";
import { PaymentStatusIllustration } from "../components/illustrations/PaymentStatusIllustration";
import { ProfileCorrectionIllustration } from "../components/illustrations/ProfileCorrectionIllustration";
import { RecoveryRouteIllustration } from "../components/illustrations/RecoveryRouteIllustration";
import { RegistrationJourneyIllustration } from "../components/illustrations/RegistrationJourneyIllustration";
import { ServiceTaskBoardIllustration } from "../components/illustrations/ServiceTaskBoardIllustration";
import { SmsBridgeIllustration } from "../components/illustrations/SmsBridgeIllustration";
import { LabelChip } from "../components/Shared";
import { type UiLanguage, useLanguage } from "../context/LanguageContext";
import {
  localized,
  PORTAL_SERVICES,
  type PortalCategory,
  type PortalServiceDefinition,
  type PortalServiceId,
} from "../lib/portalCatalog";
import { type IllustrationKey, serviceUi } from "../lib/uiManifest";

const CATEGORY_ORDER: readonly ("ALL" | PortalCategory)[] = [
  "ALL",
  "PAYMENTS",
  "REGISTRATION",
  "PROFILE",
  "MANAGE_BENEFITS",
  "GRIEVANCE",
  "DISCOVERY",
  "HELP",
];

const STATUS_SERVICES: readonly PortalServiceId[] = [
  "PAYMENT_STATUS",
  "SELF_REGISTRATION_STATUS",
  "REVOCATION_STATUS",
];

const INFORMATION_SERVICES: readonly PortalServiceId[] = [
  "POINT_OF_CONTACT",
  "FAQ",
  "RESOURCES",
  "PM_KMY",
];

type ServicesCopy = (typeof SERVICES_COPY)[UiLanguage];

export function ServicesPage() {
  const { language } = useLanguage();
  const copy = SERVICES_COPY[language];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"ALL" | PortalCategory>("ALL");

  const services = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("en-IN");
    return PORTAL_SERVICES.filter((service) => {
      if (category !== "ALL" && service.category !== category) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return [
        localized(service.title, language),
        localized(service.description, language),
        ...service.phrases,
      ].some((value) => value.toLocaleLowerCase("en-IN").includes(normalized));
    });
  }, [category, language, query]);

  return (
    <div className="services-page" lang={language}>
      <header
        className="service-page-header services-page__header"
        data-service-family="discovery"
        data-illustration-key="service-task-board"
      >
        <div className="service-page-header__content">
          <Link className="service-back-link" to="/app">
            <ArrowLeft size={16} aria-hidden="true" />
            {copy.back}
          </Link>
          <div className="service-page-header__labels">
            <span className="eyebrow">{copy.eyebrow}</span>
            <LabelChip tone="success">
              {PORTAL_SERVICES.length} {copy.serviceCount}
            </LabelChip>
          </div>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
        <div className="service-page-header__visual" aria-hidden="true">
          <ServiceTaskBoardIllustration />
        </div>
      </header>

      <section className="services-discovery" aria-labelledby="service-discovery-title">
        <div className="services-discovery__heading">
          <h2 id="service-discovery-title">{copy.finderTitle}</h2>
          <p>{copy.finderDescription}</p>
        </div>
        <div className="service-finder">
          <label htmlFor="service-filter">{copy.searchLabel}</label>
          <div className="service-finder__control">
            <Search size={19} aria-hidden="true" />
            <input
              id="service-filter"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              autoComplete="off"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")}>
                {copy.clear}
              </button>
            )}
          </div>
        </div>

        <fieldset className="service-category-filter">
          <legend>{copy.categoryLegend}</legend>
          <div>
            {CATEGORY_ORDER.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "is-active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {categoryLabel(item, language)}
              </button>
            ))}
          </div>
        </fieldset>
      </section>

      <div className="services-results">
        <div className="services-results__summary">
          <p className="service-result-count" role="status" aria-live="polite" aria-atomic="true">
            <strong>{services.length}</strong>{" "}
            {services.length === 1 ? copy.resultSingle : copy.resultPlural}
          </p>
          {(query || category !== "ALL") && (
            <button
              className="services-results__reset"
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("ALL");
              }}
            >
              {copy.reset}
            </button>
          )}
        </div>

        {services.length > 0 ? (
          <section className="service-catalog-grid" aria-label={copy.catalogLabel}>
            {services.map((service) => (
              <ServiceCatalogCard
                key={service.id}
                service={service}
                language={language}
                copy={copy}
              />
            ))}
          </section>
        ) : (
          <section className="service-no-results" aria-labelledby="service-no-results-title">
            <span className="service-no-results__icon" aria-hidden="true">
              <HelpCircle size={28} />
            </span>
            <div>
              <h2 id="service-no-results-title">{copy.noResultsTitle}</h2>
              <p>{copy.noResultsBody}</p>
            </div>
            <div className="service-no-results__actions">
              <button
                className="button button--primary"
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("ALL");
                }}
              >
                {copy.showAll}
              </button>
              <Link className="button button--secondary" to="/help">
                {copy.openHelp}
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ServiceCatalogCard({
  service,
  language,
  copy,
}: {
  service: PortalServiceDefinition;
  language: UiLanguage;
  copy: ServicesCopy;
}) {
  const presentation = serviceUi(service.id);
  const Icon = serviceIcon(service.id);

  return (
    <Link
      className="service-catalog-card"
      to={service.path}
      data-service-family={presentation.family}
      data-illustration-key={presentation.cardIllustration}
    >
      <div className="service-catalog-card__visual" aria-hidden="true">
        <ServiceCardIllustration illustrationKey={presentation.cardIllustration} />
      </div>
      <div className="service-catalog-card__meta">
        <span className="service-catalog-card__icon" aria-hidden="true">
          <Icon size={21} />
        </span>
        <div className="service-catalog-card__badges">
          <LabelChip tone="neutral">{categoryLabel(service.category, language)}</LabelChip>
          <LabelChip tone="future">{serviceTypeLabel(service.id, language)}</LabelChip>
          {service.observedStatus === "BROKEN_OFFICIAL_ROUTE" && (
            <LabelChip tone="danger">{copy.sourceGap}</LabelChip>
          )}
        </div>
      </div>
      <div className="service-catalog-card__copy">
        <h2>{localized(service.title, language)}</h2>
        <p>{localized(service.description, language)}</p>
      </div>
      <div className="service-catalog-card__action">
        <span>
          {copy.open} {localized(service.title, language)}
        </span>
        <ArrowRight size={17} aria-hidden="true" />
      </div>
    </Link>
  );
}

function serviceIcon(serviceId: PortalServiceId): LucideIcon {
  if (serviceId === "PAYMENT_STATUS" || serviceId === "PAYMENT_RECOVERY") return WalletCards;
  if (serviceId === "REGISTRATION" || serviceId === "SELF_REGISTRATION_STATUS") return UserPlus;
  if (["MOBILE_UPDATE", "NAME_CORRECTION", "MISSING_INFORMATION"].includes(serviceId)) {
    return FilePenLine;
  }
  if (serviceId === "EKYC") return ShieldCheck;
  if (serviceId === "GRIEVANCE") return ClipboardList;
  if (serviceId === "BENEFICIARY_LIST") return ListTree;
  if (
    ["REFUND", "SURRENDER", "SURRENDER_REVOCATION", "REVOCATION_STATUS", "STATE_TRANSFER"].includes(
      serviceId,
    )
  ) {
    return HandCoins;
  }
  if (serviceId === "POINT_OF_CONTACT") return Landmark;
  if (serviceId === "SMS_ACCESS") return MessageSquareText;
  return HelpCircle;
}

function ServiceCardIllustration({ illustrationKey }: { illustrationKey: IllustrationKey }) {
  if (illustrationKey === "payment-status") return <PaymentStatusIllustration />;
  if (illustrationKey === "recovery-route") return <RecoveryRouteIllustration />;
  if (illustrationKey === "registration-journey") return <RegistrationJourneyIllustration />;
  if (illustrationKey === "profile-correction") return <ProfileCorrectionIllustration />;
  if (illustrationKey === "ekyc-channels") return <EkycChannelsIllustration />;
  if (illustrationKey === "grievance-case") return <GrievanceCaseIllustration />;
  if (illustrationKey === "coverage-hierarchy") return <CoverageHierarchyIllustration />;
  if (illustrationKey === "manage-benefits") return <ManageBenefitsIllustration />;
  if (illustrationKey === "document-check") return <DocumentCheckSpot />;
  if (illustrationKey === "sms-bridge") return <SmsBridgeIllustration />;
  return <HelpSourceGuideIllustration />;
}

function categoryLabel(category: "ALL" | PortalCategory, language: UiLanguage): string {
  return CATEGORY_LABELS[language][category];
}

function serviceTypeLabel(serviceId: PortalServiceId, language: UiLanguage): string {
  const type = STATUS_SERVICES.includes(serviceId)
    ? "status"
    : INFORMATION_SERVICES.includes(serviceId)
      ? "information"
      : "guided";
  return SERVICE_TYPE_LABELS[language][type];
}

const CATEGORY_LABELS = {
  en: {
    ALL: "All services",
    PAYMENTS: "Payments",
    REGISTRATION: "Registration",
    PROFILE: "Profile and corrections",
    GRIEVANCE: "Grievance",
    DISCOVERY: "Coverage discovery",
    MANAGE_BENEFITS: "Manage benefits",
    HELP: "Help, resources and SMS",
  },
  hi: {
    ALL: "सभी सेवाएँ",
    PAYMENTS: "भुगतान",
    REGISTRATION: "पंजीकरण",
    PROFILE: "प्रोफ़ाइल और सुधार",
    GRIEVANCE: "शिकायत",
    DISCOVERY: "कवरेज खोज",
    MANAGE_BENEFITS: "लाभ प्रबंधन",
    HELP: "मदद, संसाधन और एसएमएस",
  },
  "hi-Latn": {
    ALL: "Sabhi sevaayein",
    PAYMENTS: "Payments",
    REGISTRATION: "Registration",
    PROFILE: "Profile aur corrections",
    GRIEVANCE: "Grievance",
    DISCOVERY: "Coverage discovery",
    MANAGE_BENEFITS: "Benefits manage karein",
    HELP: "Madad, resources aur SMS",
  },
} satisfies Record<UiLanguage, Record<"ALL" | PortalCategory, string>>;

const SERVICE_TYPE_LABELS = {
  en: { status: "Status", information: "Information", guided: "Guided action" },
  hi: { status: "स्थिति", information: "जानकारी", guided: "गाइडेड काम" },
  "hi-Latn": { status: "Status", information: "Jaankari", guided: "Guided action" },
} satisfies Record<UiLanguage, Record<"status" | "information" | "guided", string>>;

const SERVICES_COPY = {
  en: {
    back: "Home",
    eyebrow: "Task-first service catalog",
    title: "All PM-KISAN services",
    description:
      "Search 20 status, action, correction, discovery, and help paths without knowing a department name.",
    serviceCount: "SERVICES",
    finderTitle: "What do you need to do?",
    finderDescription: "Search a task or choose a service family. Results update immediately.",
    searchLabel: "Search services and common phrases",
    searchPlaceholder: "paisa, mobile, registration, village…",
    clear: "Clear",
    categoryLegend: "Filter by service family",
    resultSingle: "service shown",
    resultPlural: "services shown",
    reset: "Reset search and filters",
    catalogLabel: "Available PM-KISAN services",
    sourceGap: "KNOWN SOURCE GAP",
    open: "Open",
    noResultsTitle: "No direct match",
    noResultsBody: "Try a shorter phrase, reset the filters, or use guided Help.",
    showAll: "Show all services",
    openHelp: "Open guided Help",
  },
  hi: {
    back: "होम",
    eyebrow: "काम से शुरू होने वाली सेवा सूची",
    title: "सभी पीएम-किसान सेवाएँ",
    description: "विभाग का नाम जाने बिना 20 स्थिति, काम, सुधार, खोज और मदद के रास्ते देखें।",
    serviceCount: "सेवाएँ",
    finderTitle: "आपको क्या करना है?",
    finderDescription: "कोई काम खोजें या सेवा समूह चुनें। नतीजे तुरंत बदलते हैं।",
    searchLabel: "सेवाएँ और आम वाक्य खोजें",
    searchPlaceholder: "पैसा, मोबाइल, पंजीकरण, गाँव…",
    clear: "साफ़ करें",
    categoryLegend: "सेवा समूह से फ़िल्टर करें",
    resultSingle: "सेवा दिखी",
    resultPlural: "सेवाएँ दिखीं",
    reset: "खोज और फ़िल्टर रीसेट करें",
    catalogLabel: "उपलब्ध पीएम-किसान सेवाएँ",
    sourceGap: "ज्ञात स्रोत की कमी",
    open: "खोलें",
    noResultsTitle: "सीधा मिलान नहीं मिला",
    noResultsBody: "छोटा वाक्य लिखें, फ़िल्टर हटाएँ या गाइडेड मदद इस्तेमाल करें।",
    showAll: "सभी सेवाएँ दिखाएँ",
    openHelp: "गाइडेड मदद खोलें",
  },
  "hi-Latn": {
    back: "Home",
    eyebrow: "Task-first service catalog",
    title: "Sabhi PM-KISAN sevaayein",
    description:
      "Department name jaane bina 20 status, action, correction, discovery aur help paths dekhein.",
    serviceCount: "SERVICES",
    finderTitle: "Aapko kya karna hai?",
    finderDescription:
      "Task search karein ya service family chunein. Results turant update hote hain.",
    searchLabel: "Services aur common phrases search karein",
    searchPlaceholder: "paisa, mobile, registration, gaon…",
    clear: "Clear",
    categoryLegend: "Service family se filter karein",
    resultSingle: "service dikh rahi hai",
    resultPlural: "services dikh rahi hain",
    reset: "Search aur filters reset karein",
    catalogLabel: "Available PM-KISAN services",
    sourceGap: "KNOWN SOURCE GAP",
    open: "Kholein",
    noResultsTitle: "Direct match nahi mila",
    noResultsBody: "Chhota phrase try karein, filters reset karein, ya guided Help use karein.",
    showAll: "Sabhi services dikhaayein",
    openHelp: "Guided Help kholein",
  },
} as const;
