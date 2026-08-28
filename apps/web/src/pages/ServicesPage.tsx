import {
  ArrowRight,
  ClipboardList,
  FilePenLine,
  HandCoins,
  HelpCircle,
  Landmark,
  ListTree,
  Search,
  ShieldCheck,
  UserPlus,
  WalletCards,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ServicePageHeader } from "../components/PortalShared";
import {
  ServiceIllustration,
  type ServiceIllustrationKind,
} from "../components/ServiceIllustration";
import { LabelChip } from "../components/Shared";
import { type UiLanguage, useLanguage } from "../context/LanguageContext";
import {
  localized,
  PORTAL_SERVICES,
  type PortalCategory,
  type PortalServiceId,
} from "../lib/portalCatalog";

const categories: Array<{ id: "ALL" | PortalCategory; label: string }> = [
  { id: "ALL", label: "All services" },
  { id: "PAYMENTS", label: "Payments" },
  { id: "REGISTRATION", label: "Registration" },
  { id: "PROFILE", label: "Fix details" },
  { id: "GRIEVANCE", label: "Grievance" },
  { id: "DISCOVERY", label: "Beneficiary discovery" },
  { id: "MANAGE_BENEFITS", label: "Manage benefits" },
  { id: "HELP", label: "Help and resources" },
];

function serviceIcon(id: PortalServiceId) {
  if (id === "PAYMENT_STATUS" || id === "PAYMENT_RECOVERY") {
    return WalletCards;
  }
  if (id === "REGISTRATION" || id === "SELF_REGISTRATION_STATUS") {
    return UserPlus;
  }
  if (["MOBILE_UPDATE", "NAME_CORRECTION", "MISSING_INFORMATION"].includes(id)) {
    return FilePenLine;
  }
  if (id === "GRIEVANCE") {
    return ClipboardList;
  }
  if (id === "BENEFICIARY_LIST") {
    return ListTree;
  }
  if (["REFUND", "SURRENDER", "SURRENDER_REVOCATION", "REVOCATION_STATUS"].includes(id)) {
    return HandCoins;
  }
  if (id === "EKYC" || id === "STATE_TRANSFER") {
    return ShieldCheck;
  }
  if (id === "POINT_OF_CONTACT") {
    return Landmark;
  }
  return HelpCircle;
}

export function ServicesPage() {
  const { language, t } = useLanguage();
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
    <div className="services-page">
      <ServicePageHeader
        eyebrow="Task-first service catalog"
        title={t("services.title")}
        description={t("services.description")}
        status={`${PORTAL_SERVICES.length} GUIDED SERVICES`}
        statusTone="success"
        backTo="/app"
        backLabel="Home"
      />

      <section className="service-finder" aria-label="Filter PM-KISAN services">
        <label htmlFor="service-filter">Search services and common phrases</label>
        <div>
          <Search size={18} aria-hidden="true" />
          <input
            id="service-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="paisa, mobile, registration, village…"
            autoComplete="off"
          />
        </div>
        <fieldset className="service-category-filter">
          <legend className="sr-only">Service categories</legend>
          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={category === item.id ? "is-active" : ""}
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
            >
              {categoryFilterLabel(item.id, language)}
            </button>
          ))}
        </fieldset>
      </section>

      <p className="service-result-count" aria-live="polite">
        {services.length} {services.length === 1 ? "service" : "services"} shown
      </p>
      <section className="complete-service-grid" aria-label="Available PM-KISAN services">
        {services.map((service) => {
          const Icon = serviceIcon(service.id);
          return (
            <Link
              to={service.path}
              key={service.id}
              data-service-family={serviceFamily(service.category)}
            >
              <div className="complete-service-card__visual">
                <ServiceIllustration
                  kind={serviceVisual(service.id)}
                  title={`${localized(service.title, language)} service illustration`}
                />
              </div>
              <header>
                <span>
                  <Icon size={21} aria-hidden="true" />
                </span>
                <div>
                  <LabelChip tone="neutral">{categoryLabel(service.category)}</LabelChip>
                  {service.observedStatus === "BROKEN_OFFICIAL_ROUTE" && (
                    <LabelChip tone="danger">SOURCE LINK UNAVAILABLE</LabelChip>
                  )}
                </div>
              </header>
              <h2>{localized(service.title, language)}</h2>
              <p>{localized(service.description, language)}</p>
              <footer>
                <span>Open {localized(service.title, language)}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </footer>
            </Link>
          );
        })}
      </section>

      {services.length === 0 && (
        <div className="service-no-results" role="status">
          <HelpCircle size={25} aria-hidden="true" />
          <h2>No direct match</h2>
          <p>Try a shorter phrase, browse all services, or open Help for guided discovery.</p>
          <button
            className="button button--secondary"
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("ALL");
            }}
          >
            Show all services
          </button>
        </div>
      )}
    </div>
  );
}

function serviceFamily(category: PortalCategory): string {
  if (category === "PAYMENTS") return "payments";
  if (category === "REGISTRATION") return "registration";
  if (category === "PROFILE") return "profile";
  if (category === "GRIEVANCE") return "grievance";
  if (category === "DISCOVERY") return "discovery";
  return "help";
}

function serviceVisual(id: PortalServiceId): ServiceIllustrationKind {
  if (id === "PAYMENT_STATUS" || id === "PAYMENT_RECOVERY" || id === "REFUND") return "payment";
  if (id === "REGISTRATION" || id === "SELF_REGISTRATION_STATUS") return "registration";
  if (["MOBILE_UPDATE", "NAME_CORRECTION", "MISSING_INFORMATION", "EKYC"].includes(id))
    return "profile";
  if (id === "GRIEVANCE") return "grievance";
  if (id === "BENEFICIARY_LIST" || id === "STATE_TRANSFER") return "location";
  if (id === "SMS_ACCESS") return "sms";
  if (["SURRENDER", "SURRENDER_REVOCATION", "REVOCATION_STATUS"].includes(id)) return "documents";
  return "help";
}

function categoryLabel(category: PortalCategory): string {
  const labels: Record<PortalCategory, string> = {
    PAYMENTS: "Payments",
    REGISTRATION: "Registration",
    PROFILE: "Fix details",
    GRIEVANCE: "Grievance",
    DISCOVERY: "Discovery",
    MANAGE_BENEFITS: "Manage benefits",
    HELP: "Help",
  };
  return labels[category];
}

function categoryFilterLabel(category: "ALL" | PortalCategory, language: UiLanguage): string {
  const labels: Record<UiLanguage, Record<"ALL" | PortalCategory, string>> = {
    en: {
      ALL: "All services",
      PAYMENTS: "Payments",
      REGISTRATION: "Registration",
      PROFILE: "Fix details",
      GRIEVANCE: "Grievance",
      DISCOVERY: "Beneficiary discovery",
      MANAGE_BENEFITS: "Manage benefits",
      HELP: "Help and resources",
    },
    hi: {
      ALL: "सभी सेवाएँ",
      PAYMENTS: "भुगतान",
      REGISTRATION: "पंजीकरण",
      PROFILE: "जानकारी सुधारें",
      GRIEVANCE: "शिकायत",
      DISCOVERY: "लाभार्थी खोज",
      MANAGE_BENEFITS: "लाभ प्रबंधन",
      HELP: "मदद और संसाधन",
    },
    "hi-Latn": {
      ALL: "Sabhi sevaayein",
      PAYMENTS: "Payment",
      REGISTRATION: "Registration",
      PROFILE: "Details sudhaarein",
      GRIEVANCE: "Grievance",
      DISCOVERY: "Beneficiary khoj",
      MANAGE_BENEFITS: "Benefits sambhalein",
      HELP: "Madad aur resources",
    },
  };
  return labels[language][category];
}
