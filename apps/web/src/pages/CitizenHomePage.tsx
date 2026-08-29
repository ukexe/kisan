import {
  ArrowRight,
  Bell,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FilePenLine,
  ListTree,
  type LucideIcon,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
  WalletCards,
} from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PaymentStatusIllustration } from "../components/illustrations/PaymentStatusIllustration";
import { PrototypeBoundaryCard } from "../components/PortalShared";
import { LabelChip, StatusBadge } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { type UiLanguage, useLanguage } from "../context/LanguageContext";
import type {
  CitizenInstallment,
  SyntheticCitizenAccount,
  SyntheticServiceRequest,
} from "../lib/citizenApi";
import { localized, PORTAL_SERVICES, type PortalServiceId } from "../lib/portalCatalog";
import { serviceUi } from "../lib/uiManifest";

const QUICK_SERVICE_IDS: readonly PortalServiceId[] = [
  "PAYMENT_STATUS",
  "REGISTRATION",
  "MOBILE_UPDATE",
  "GRIEVANCE",
  "BENEFICIARY_LIST",
  "EKYC",
];

const HOME_SERVICE_ICONS: Partial<Record<PortalServiceId, LucideIcon>> = {
  PAYMENT_STATUS: WalletCards,
  REGISTRATION: UserPlus,
  MOBILE_UPDATE: FilePenLine,
  GRIEVANCE: CircleAlert,
  BENEFICIARY_LIST: ListTree,
  EKYC: ShieldCheck,
};

type HomePaymentState = "ABSENT" | CitizenInstallment["status"];
type HomeCopy = (typeof HOME_COPY)[UiLanguage];

export interface HomePresentation {
  latest?: CitizenInstallment;
  paymentState: HomePaymentState;
  paymentNeedsAction: boolean;
  eKycNeedsAction: boolean;
  actionableRequests: SyntheticServiceRequest[];
  activeRequests: SyntheticServiceRequest[];
  unreadNotifications: number;
}

export function deriveHomePresentation(
  account: SyntheticCitizenAccount,
  serviceRequests: SyntheticServiceRequest[],
): HomePresentation {
  const latest = account.installments[0];
  const activeRequests = serviceRequests.filter(
    (request) => request.status !== "COMPLETED_SYNTHETIC" && request.status !== "CANCELLED",
  );
  const actionableRequests = activeRequests.filter((request) => request.status === "ACTION_NEEDED");
  const paymentState = latest?.status ?? "ABSENT";

  return {
    latest,
    paymentState,
    paymentNeedsAction: paymentState === "ACTION_NEEDED" || paymentState === "RETURNED_SYNTHETIC",
    eKycNeedsAction: account.eKyc.status !== "DONE",
    actionableRequests,
    activeRequests,
    unreadNotifications: account.notifications.filter((notification) => !notification.read).length,
  };
}

export function CitizenHomePage() {
  const { account, serviceRequests, routeQuery, routeResult, loading, error, refreshCitizen } =
    useCitizen();
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [routing, setRouting] = useState(false);
  const [searchError, setSearchError] = useState("");

  const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setSearchError(copy.search.empty);
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
      return;
    }

    setSearchError("");
    setRouting(true);
    try {
      const result = await routeQuery(trimmed);
      if (result) {
        navigate(result.path, { state: { assistance: result } });
      } else {
        setSearchError(copy.search.noResult);
      }
    } catch {
      setSearchError(copy.search.error);
    } finally {
      setRouting(false);
    }
  };

  if (!account) {
    return (
      <div
        className={`citizen-loading citizen-loading--${error ? "error" : "loading"}`}
        lang={language}
      >
        <span className="citizen-loading__icon" aria-hidden="true">
          {error ? <CircleAlert size={24} /> : <Sparkles size={24} />}
        </span>
        <div>
          <h1>{error ? copy.unavailable.title : copy.unavailable.loadingTitle}</h1>
          <p role={error ? "alert" : "status"}>
            {error || (loading ? copy.unavailable.loadingBody : copy.unavailable.unavailableBody)}
          </p>
          <div className="citizen-loading__actions">
            <button
              className="button button--primary"
              type="button"
              onClick={() => void refreshCitizen()}
              disabled={loading}
            >
              {loading ? copy.unavailable.loadingAction : copy.unavailable.retry}
            </button>
            <Link className="button button--secondary" to="/">
              {copy.unavailable.publicSite}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const presentation = deriveHomePresentation(account, serviceRequests);
  const paymentCopy = paymentPresentation(presentation.paymentState, presentation.latest, copy);
  const paymentTone = paymentToneFor(presentation.paymentState);
  const PaymentIcon = paymentIconFor(presentation.paymentState);
  const tasks = buildPriorityTasks(presentation, language, copy);

  return (
    <div className="citizen-home" lang={language}>
      <section className="home-overview" aria-labelledby="home-title">
        <header className="citizen-home__welcome">
          <div>
            <span className="eyebrow">{copy.overview.eyebrow}</span>
            <h1 id="home-title">{copy.overview.title}</h1>
            <p>{copy.overview.description}</p>
          </div>
          <div className="citizen-home__identity">
            <span className="citizen-home__identity-icon" aria-hidden="true">
              <UserRound size={20} />
            </span>
            <div>
              <small>{copy.overview.syntheticAccount}</small>
              <strong>{account.profile.displayName || copy.overview.demoFarmer}</strong>
              <span>{copy.overview.privateProfile}</span>
            </div>
          </div>
        </header>

        <article
          className={`home-payment-card home-payment-card--${paymentTone}`}
          data-service-family="payments"
          aria-labelledby="home-payment-title"
        >
          <div className="home-payment-card__heading">
            <span className="home-payment-card__status-icon" aria-hidden="true">
              <PaymentIcon size={23} />
            </span>
            <div>
              <small>{copy.payment.eyebrow}</small>
              <h2 id="home-payment-title">{paymentCopy.title}</h2>
            </div>
            <StatusBadge tone={paymentTone}>{paymentCopy.status}</StatusBadge>
          </div>

          <div className="home-payment-card__answer">
            {presentation.latest ? (
              <p className="home-payment-card__amount">
                <span>{copy.payment.installment}</span>
                <strong>₹{presentation.latest.amountInr.toLocaleString("en-IN")}</strong>
                <small>
                  {presentation.latest.period} · {presentation.latest.financialYear}
                </small>
              </p>
            ) : (
              <p className="home-payment-card__empty">{copy.payment.noInstallment}</p>
            )}
            <div className="home-payment-card__reason">
              <span>{paymentCopy.reasonLabel}</span>
              <p>{paymentCopy.reason}</p>
            </div>
          </div>

          <dl className="home-payment-card__facts">
            <div>
              <dt>{copy.payment.source}</dt>
              <dd>{copy.payment.accountSnapshot}</dd>
            </div>
            <div>
              <dt>eKYC</dt>
              <dd>{ekycLabel(account.eKyc.status, language)}</dd>
            </div>
            <div>
              <dt>{copy.payment.bank}</dt>
              <dd>{account.profile.bankAlias}</dd>
            </div>
          </dl>

          <div className="home-payment-card__actions">
            <Link className="button button--primary" to="/payments">
              {copy.payment.openCentre}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            {presentation.paymentNeedsAction && account.linkedCaseId && (
              <Link className="button button--secondary" to="/recovery">
                {copy.payment.continueRecovery}
              </Link>
            )}
            {!presentation.paymentNeedsAction && presentation.latest && (
              <Link className="button button--secondary" to="/payments">
                {copy.payment.viewJourney}
              </Link>
            )}
          </div>

          <div
            className="home-payment-card__visual"
            data-illustration-key="payment-status"
            aria-hidden="true"
          >
            <PaymentStatusIllustration />
          </div>
        </article>
      </section>

      <section className="home-search" aria-labelledby="home-search-title">
        <div className="home-search__heading">
          <span className="home-search__icon" aria-hidden="true">
            <Sparkles size={21} />
          </span>
          <div>
            <h2 id="home-search-title">{copy.search.title}</h2>
            <p>{copy.search.description}</p>
          </div>
        </div>
        <form
          className="citizen-service-search"
          onSubmit={(event) => void submitSearch(event)}
          aria-busy={routing}
        >
          <label htmlFor="citizen-service-query">{copy.search.label}</label>
          <div className="citizen-service-search__control">
            <Search size={19} aria-hidden="true" />
            <input
              ref={searchInputRef}
              id="citizen-service-query"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchError("");
              }}
              placeholder="PM Kisan ka paisa nahi aaya"
              autoComplete="off"
              aria-describedby={searchError ? "citizen-service-search-error" : "home-search-hint"}
              aria-invalid={Boolean(searchError)}
            />
            <button className="button button--primary" type="submit" disabled={routing}>
              {routing ? copy.search.routing : copy.search.action}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
          <p id="home-search-hint" className="citizen-service-search__hint">
            {copy.search.hint}
          </p>
          {searchError && (
            <p
              id="citizen-service-search-error"
              className="citizen-service-search__error"
              role="alert"
            >
              <CircleAlert size={17} aria-hidden="true" />
              {searchError}
            </p>
          )}
          {routeResult?.query === query.trim() && routing && (
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {copy.search.understood} {routeResult.label}
            </p>
          )}
        </form>
      </section>

      <section className="home-actions" aria-labelledby="home-actions-title">
        <header>
          <div>
            <span className="eyebrow">{copy.tasks.eyebrow}</span>
            <h2 id="home-actions-title">{copy.tasks.title}</h2>
            <p>{copy.tasks.description}</p>
          </div>
          <Link to="/services">
            {copy.tasks.allServices}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </header>
        <ol className="home-priority-list">
          {tasks.map((task, index) => (
            <li key={task.key}>
              <Link to={task.to}>
                <span className="home-priority-list__number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="home-priority-list__copy">
                  <strong>{task.title}</strong>
                  <small>{task.description}</small>
                </span>
                <LabelChip tone={task.tone}>{task.status}</LabelChip>
                <ArrowRight className="home-priority-list__action" size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="citizen-notifications" aria-labelledby="notification-title">
        <header>
          <div>
            <Bell size={20} aria-hidden="true" />
            <div>
              <span className="eyebrow">{copy.notifications.eyebrow}</span>
              <h2 id="notification-title">{copy.notifications.title}</h2>
            </div>
          </div>
          <LabelChip tone={presentation.unreadNotifications ? "warning" : "neutral"}>
            {presentation.unreadNotifications} {copy.notifications.new}
          </LabelChip>
        </header>
        <div className="citizen-notifications__list">
          {account.notifications.slice(0, 3).map((notification) => {
            const service = notification.serviceId
              ? PORTAL_SERVICES.find((candidate) => candidate.id === notification.serviceId)
              : undefined;
            return (
              <article key={notification.notificationId}>
                <span
                  className={`notification-icon notification-icon--${notification.tone.toLowerCase()}`}
                  aria-hidden="true"
                >
                  {notification.tone === "ACTION" ? (
                    <CircleAlert size={18} />
                  ) : notification.tone === "SUCCESS" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Clock3 size={18} />
                  )}
                </span>
                <div className="citizen-notifications__copy">
                  <strong>{notification.title}</strong>
                  <p>{notification.summary}</p>
                  {service && (
                    <Link to={service.path}>
                      {copy.notifications.open}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
          {account.notifications.length === 0 && (
            <div className="notification-empty">
              <CheckCircle2 size={21} aria-hidden="true" />
              <div>
                <strong>{copy.notifications.emptyTitle}</strong>
                <p>{copy.notifications.emptyBody}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="home-service-catalog" aria-labelledby="home-services-title">
        <header>
          <div>
            <span className="eyebrow">{copy.services.eyebrow}</span>
            <h2 id="home-services-title">{copy.services.title}</h2>
            <p>{copy.services.description}</p>
          </div>
          <Link to="/services">
            {copy.services.viewAll}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </header>
        <div className="home-service-catalog__grid">
          {QUICK_SERVICE_IDS.map((serviceId) => {
            const service = PORTAL_SERVICES.find((candidate) => candidate.id === serviceId);
            if (!service) {
              return null;
            }
            const Icon = HOME_SERVICE_ICONS[serviceId] ?? Sparkles;
            return (
              <Link
                className="home-service-card"
                data-service-family={serviceUi(service.id).family}
                to={service.path}
                key={service.id}
              >
                <div className="home-service-card__icon" aria-hidden="true">
                  <Icon size={22} />
                </div>
                <div className="home-service-card__copy">
                  <h3>{localized(service.title, language)}</h3>
                  <p>{localized(service.description, language)}</p>
                </div>
                <div className="home-service-card__action">
                  <span>{copy.services.open}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <PrototypeBoundaryCard />
    </div>
  );
}

function paymentPresentation(
  state: HomePaymentState,
  latest: CitizenInstallment | undefined,
  copy: HomeCopy,
) {
  if (state === "ABSENT") {
    return {
      title: copy.payment.noRecordTitle,
      status: copy.payment.noRecordStatus,
      reasonLabel: copy.payment.accountShows,
      reason: copy.payment.noInstallment,
    };
  }
  const presentation = copy.payment.states[state];
  return {
    ...presentation,
    reason: latest?.reason || presentation.reason,
  };
}

function paymentToneFor(
  state: HomePaymentState,
): "neutral" | "success" | "warning" | "danger" | "info" {
  if (state === "CREDITED_SYNTHETIC") return "success";
  if (state === "ACTION_NEEDED") return "warning";
  if (state === "RETURNED_SYNTHETIC") return "danger";
  if (state === "PROCESSING") return "info";
  return "neutral";
}

function paymentIconFor(state: HomePaymentState): LucideIcon {
  if (state === "CREDITED_SYNTHETIC") return CheckCircle2;
  if (state === "ACTION_NEEDED" || state === "RETURNED_SYNTHETIC") return CircleAlert;
  if (state === "PROCESSING") return Clock3;
  return WalletCards;
}

function ekycLabel(
  status: SyntheticCitizenAccount["eKyc"]["status"],
  language: UiLanguage,
): string {
  return EKYC_LABELS[language][status];
}

function buildPriorityTasks(
  presentation: HomePresentation,
  language: UiLanguage,
  copy: HomeCopy,
): Array<{
  key: string;
  title: string;
  description: string;
  status: string;
  tone: "neutral" | "success" | "warning" | "danger";
  to: string;
}> {
  const tasks: Array<{
    key: string;
    title: string;
    description: string;
    status: string;
    tone: "neutral" | "success" | "warning" | "danger";
    to: string;
  }> = [];

  if (presentation.paymentNeedsAction) {
    tasks.push({
      key: "payment",
      title: copy.tasks.paymentTitle,
      description: copy.tasks.paymentBody,
      status: copy.tasks.start,
      tone: "warning",
      to: "/payments",
    });
  }
  if (presentation.eKycNeedsAction) {
    tasks.push({
      key: "ekyc",
      title: copy.tasks.ekycTitle,
      description: copy.tasks.ekycBody,
      status: copy.tasks.start,
      tone: "warning",
      to: "/ekyc",
    });
  }

  for (const request of presentation.actionableRequests) {
    const service = PORTAL_SERVICES.find((candidate) => candidate.id === request.serviceId);
    if (!service || tasks.some((task) => task.to === service.path)) {
      continue;
    }
    tasks.push({
      key: request.serviceRequestId,
      title: localized(service.title, language),
      description: request.currentStep || copy.tasks.requestBody,
      status: copy.tasks.review,
      tone: "warning",
      to: service.path,
    });
  }

  if (tasks.length === 0) {
    tasks.push({
      key: "payment-journey",
      title: copy.tasks.journeyTitle,
      description: copy.tasks.journeyBody,
      status: copy.tasks.view,
      tone: "success",
      to: "/payments",
    });
  }

  if (tasks.length < 3 && presentation.activeRequests.length > 0) {
    tasks.push({
      key: "requests",
      title: copy.tasks.requestsTitle,
      description: `${presentation.activeRequests.length} ${copy.tasks.activeRequests}`,
      status: copy.tasks.view,
      tone: "neutral",
      to: "/profile",
    });
  }

  if (tasks.length < 2) {
    tasks.push({
      key: "bank",
      title: copy.tasks.bankTitle,
      description: copy.tasks.bankBody,
      status: copy.tasks.next,
      tone: "neutral",
      to: "/payments",
    });
  }

  return tasks.slice(0, 3);
}

const EKYC_LABELS = {
  en: {
    DONE: "Complete",
    NOT_DONE: "Not complete",
    PENDING: "Pending",
    FAILED: "Needs attention",
  },
  hi: {
    DONE: "पूरा",
    NOT_DONE: "पूरा नहीं",
    PENDING: "लंबित",
    FAILED: "ध्यान ज़रूरी",
  },
  "hi-Latn": {
    DONE: "Complete",
    NOT_DONE: "Complete nahi",
    PENDING: "Pending",
    FAILED: "Action zaroori",
  },
} satisfies Record<UiLanguage, Record<SyntheticCitizenAccount["eKyc"]["status"], string>>;

const HOME_COPY = {
  en: {
    unavailable: {
      title: "We could not load your synthetic account",
      loadingTitle: "Preparing your synthetic PM-KISAN account",
      loadingBody: "Loading payment, profile, services, and notifications…",
      unavailableBody: "The synthetic account is not available yet.",
      retry: "Try loading my demo again",
      loadingAction: "Loading synthetic account…",
      publicSite: "Return to the public site",
    },
    overview: {
      eyebrow: "My PM-KISAN · synthetic demo",
      title: "Your PM-KISAN, at a glance",
      description:
        "See the latest payment answer and the first useful action before anything else.",
      syntheticAccount: "SYNTHETIC ACCOUNT",
      demoFarmer: "Demo farmer",
      privateProfile: "Private synthetic profile",
    },
    payment: {
      eyebrow: "LATEST PAYMENT ANSWER",
      installment: "Installment",
      noInstallment: "No synthetic installment history is available.",
      noRecordTitle: "No installment record",
      noRecordStatus: "No record",
      accountShows: "What the account shows",
      source: "Source",
      accountSnapshot: "Account snapshot",
      bank: "Bank alias",
      openCentre: "Open Payment Centre",
      continueRecovery: "Continue recovery",
      viewJourney: "View payment journey",
      states: {
        ACTION_NEEDED: {
          title: "This payment needs your attention",
          status: "Action needed",
          reasonLabel: "Why this needs attention",
          reason: "The synthetic installment has a payment prerequisite that needs action.",
        },
        PROCESSING: {
          title: "This payment is still processing",
          status: "Processing",
          reasonLabel: "What the account shows",
          reason: "The synthetic payment journey has not reached the credited stage.",
        },
        CREDITED_SYNTHETIC: {
          title: "This installment is credited in the snapshot",
          status: "Credited · synthetic",
          reasonLabel: "What the account shows",
          reason: "The latest account snapshot records a synthetic credited outcome.",
        },
        RETURNED_SYNTHETIC: {
          title: "This payment was returned in the snapshot",
          status: "Returned",
          reasonLabel: "Why this needs attention",
          reason: "The synthetic bank stage returned the installment and needs a separate check.",
        },
        NOT_STARTED: {
          title: "This installment has not started",
          status: "Not started",
          reasonLabel: "What the account shows",
          reason: "The latest account snapshot does not yet show payment processing.",
        },
      },
    },
    search: {
      title: "Ask Kisan Sahayak",
      description: "Describe any PM-KISAN task in your own words.",
      label: "How can we help?",
      hint: "For example: “PM Kisan ka paisa nahi aaya”. Do not enter personal details.",
      action: "Find my service",
      routing: "Finding the service…",
      empty: "Describe one PM-KISAN task or problem.",
      noResult: "Try a shorter phrase or open all services.",
      error: "We could not route that request. Your words are still here; try again.",
      understood: "Understood as",
    },
    tasks: {
      eyebrow: "Your next actions",
      title: "Do the most important thing first",
      description: "Payment and identity tasks stay separate from correction and service requests.",
      allServices: "View all services",
      paymentTitle: "Review the payment hold",
      paymentBody: "See the reason, responsible actor, and first recovery step.",
      ekycTitle: "Complete or verify eKYC",
      ekycBody: "This identity prerequisite is separate from the payment snapshot.",
      bankTitle: "Understand the bank DBT check",
      bankBody: "See what to ask and when to run a separate synthetic recheck.",
      journeyTitle: "Review the latest payment journey",
      journeyBody: "No payment action is inferred from unrelated service requests.",
      requestsTitle: "Review your active service requests",
      requestBody: "This synthetic request has a step that needs review.",
      activeRequests: "active synthetic request(s)",
      start: "Start here",
      review: "Review",
      view: "View",
      next: "Next",
    },
    notifications: {
      eyebrow: "Updates",
      title: "Updates for you",
      new: "NEW",
      open: "Open related service",
      emptyTitle: "You’re all caught up",
      emptyBody: "No new synthetic updates need your attention.",
    },
    services: {
      eyebrow: "Other PM-KISAN services",
      title: "Six useful shortcuts",
      description: "Every shortcut works without its icon or illustration.",
      viewAll: "View all 20 services",
      open: "Open service",
    },
  },
  hi: {
    unavailable: {
      title: "आपका सिंथेटिक अकाउंट लोड नहीं हुआ",
      loadingTitle: "आपका सिंथेटिक पीएम-किसान अकाउंट तैयार हो रहा है",
      loadingBody: "भुगतान, प्रोफ़ाइल, सेवाएँ और सूचनाएँ लोड हो रही हैं…",
      unavailableBody: "सिंथेटिक अकाउंट अभी उपलब्ध नहीं है।",
      retry: "मेरा डेमो फिर लोड करें",
      loadingAction: "सिंथेटिक अकाउंट लोड हो रहा है…",
      publicSite: "सार्वजनिक साइट पर लौटें",
    },
    overview: {
      eyebrow: "मेरा पीएम-किसान · सिंथेटिक डेमो",
      title: "आपका पीएम-किसान, एक नज़र में",
      description: "सबसे पहले नवीनतम भुगतान जवाब और पहला उपयोगी काम देखें।",
      syntheticAccount: "सिंथेटिक अकाउंट",
      demoFarmer: "डेमो किसान",
      privateProfile: "निजी सिंथेटिक प्रोफ़ाइल",
    },
    payment: {
      eyebrow: "नवीनतम भुगतान जवाब",
      installment: "किस्त",
      noInstallment: "कोई सिंथेटिक किस्त इतिहास उपलब्ध नहीं है।",
      noRecordTitle: "किस्त रिकॉर्ड नहीं है",
      noRecordStatus: "रिकॉर्ड नहीं",
      accountShows: "अकाउंट क्या दिखाता है",
      source: "स्रोत",
      accountSnapshot: "अकाउंट स्नैपशॉट",
      bank: "बैंक उपनाम",
      openCentre: "भुगतान केंद्र खोलें",
      continueRecovery: "रिकवरी जारी रखें",
      viewJourney: "भुगतान यात्रा देखें",
      states: {
        ACTION_NEEDED: {
          title: "इस भुगतान पर आपका ध्यान ज़रूरी है",
          status: "कार्रवाई ज़रूरी",
          reasonLabel: "ध्यान क्यों ज़रूरी है",
          reason: "सिंथेटिक किस्त की एक भुगतान शर्त पर काम करना है।",
        },
        PROCESSING: {
          title: "यह भुगतान अभी प्रक्रिया में है",
          status: "प्रक्रिया में",
          reasonLabel: "अकाउंट क्या दिखाता है",
          reason: "सिंथेटिक भुगतान यात्रा अभी credited चरण तक नहीं पहुँची।",
        },
        CREDITED_SYNTHETIC: {
          title: "यह किस्त स्नैपशॉट में credited है",
          status: "क्रेडिट · सिंथेटिक",
          reasonLabel: "अकाउंट क्या दिखाता है",
          reason: "नवीनतम स्नैपशॉट सिंथेटिक credited outcome दिखाता है।",
        },
        RETURNED_SYNTHETIC: {
          title: "यह भुगतान स्नैपशॉट में वापस हुआ",
          status: "वापस हुआ",
          reasonLabel: "ध्यान क्यों ज़रूरी है",
          reason: "सिंथेटिक बैंक चरण ने किस्त लौटाई; अलग जाँच चाहिए।",
        },
        NOT_STARTED: {
          title: "यह किस्त अभी शुरू नहीं हुई",
          status: "शुरू नहीं",
          reasonLabel: "अकाउंट क्या दिखाता है",
          reason: "नवीनतम स्नैपशॉट अभी भुगतान प्रक्रिया नहीं दिखाता।",
        },
      },
    },
    search: {
      title: "किसान सहायक से पूछें",
      description: "पीएम-किसान का कोई भी काम अपने शब्दों में लिखें।",
      label: "हम आपकी कैसे मदद करें?",
      hint: "जैसे: “पीएम किसान का पैसा नहीं आया”। निजी जानकारी न डालें।",
      action: "मेरी सेवा खोजें",
      routing: "सेवा खोजी जा रही है…",
      empty: "पीएम-किसान का एक काम या समस्या लिखें।",
      noResult: "छोटा वाक्य लिखें या सभी सेवाएँ खोलें।",
      error: "अनुरोध का रास्ता नहीं मिला। आपकी बात सुरक्षित है; फिर कोशिश करें।",
      understood: "ऐसे समझा",
    },
    tasks: {
      eyebrow: "आपके अगले काम",
      title: "सबसे ज़रूरी काम पहले करें",
      description: "भुगतान और पहचान काम, सुधार और सेवा अनुरोधों से अलग रहते हैं।",
      allServices: "सभी सेवाएँ देखें",
      paymentTitle: "भुगतान रुकावट देखें",
      paymentBody: "कारण, ज़िम्मेदार और पहला रिकवरी कदम देखें।",
      ekycTitle: "eKYC पूरा या सत्यापित करें",
      ekycBody: "यह पहचान शर्त भुगतान स्नैपशॉट से अलग है।",
      bankTitle: "बैंक DBT जाँच समझें",
      bankBody: "क्या कहना है और अलग सिंथेटिक recheck कब करना है देखें।",
      journeyTitle: "नवीनतम भुगतान यात्रा देखें",
      journeyBody: "दूसरे सेवा अनुरोध से भुगतान कार्रवाई नहीं मानी जाती।",
      requestsTitle: "सक्रिय सेवा अनुरोध देखें",
      requestBody: "इस सिंथेटिक अनुरोध का एक कदम समीक्षा चाहता है।",
      activeRequests: "सक्रिय सिंथेटिक अनुरोध",
      start: "यहाँ से शुरू करें",
      review: "समीक्षा",
      view: "देखें",
      next: "अगला",
    },
    notifications: {
      eyebrow: "अपडेट",
      title: "आपके लिए अपडेट",
      new: "नए",
      open: "संबंधित सेवा खोलें",
      emptyTitle: "सब देखा जा चुका है",
      emptyBody: "कोई नया सिंथेटिक अपडेट ध्यान नहीं चाहता।",
    },
    services: {
      eyebrow: "अन्य पीएम-किसान सेवाएँ",
      title: "छह उपयोगी शॉर्टकट",
      description: "हर शॉर्टकट आइकन या चित्र के बिना भी काम करता है।",
      viewAll: "सभी 20 सेवाएँ देखें",
      open: "सेवा खोलें",
    },
  },
  "hi-Latn": {
    unavailable: {
      title: "Aapka synthetic account load nahi hua",
      loadingTitle: "Aapka synthetic PM-KISAN account taiyar ho raha hai",
      loadingBody: "Payment, profile, services aur notifications load ho rahe hain…",
      unavailableBody: "Synthetic account abhi available nahi hai.",
      retry: "Mera demo phir load karein",
      loadingAction: "Synthetic account load ho raha hai…",
      publicSite: "Public site par lautein",
    },
    overview: {
      eyebrow: "Mera PM-KISAN · synthetic demo",
      title: "Aapka PM-KISAN, ek nazar mein",
      description: "Sabse pehle latest payment answer aur pehla useful action dekhein.",
      syntheticAccount: "SYNTHETIC ACCOUNT",
      demoFarmer: "Demo farmer",
      privateProfile: "Private synthetic profile",
    },
    payment: {
      eyebrow: "LATEST PAYMENT ANSWER",
      installment: "Installment",
      noInstallment: "Koi synthetic installment history available nahi hai.",
      noRecordTitle: "Installment record nahi hai",
      noRecordStatus: "No record",
      accountShows: "Account kya dikhata hai",
      source: "Source",
      accountSnapshot: "Account snapshot",
      bank: "Bank alias",
      openCentre: "Payment Centre kholein",
      continueRecovery: "Recovery jaari rakhein",
      viewJourney: "Payment journey dekhein",
      states: {
        ACTION_NEEDED: {
          title: "Is payment par action zaroori hai",
          status: "Action needed",
          reasonLabel: "Action kyun zaroori hai",
          reason: "Synthetic installment ki ek payment prerequisite par action chahiye.",
        },
        PROCESSING: {
          title: "Yeh payment abhi process ho raha hai",
          status: "Processing",
          reasonLabel: "Account kya dikhata hai",
          reason: "Synthetic payment journey credited stage tak nahi pahunchi.",
        },
        CREDITED_SYNTHETIC: {
          title: "Yeh installment snapshot mein credited hai",
          status: "Credited · synthetic",
          reasonLabel: "Account kya dikhata hai",
          reason: "Latest account snapshot synthetic credited outcome record karta hai.",
        },
        RETURNED_SYNTHETIC: {
          title: "Yeh payment snapshot mein return hua",
          status: "Returned",
          reasonLabel: "Action kyun zaroori hai",
          reason: "Synthetic bank stage ne installment return ki; separate check chahiye.",
        },
        NOT_STARTED: {
          title: "Yeh installment abhi start nahi hui",
          status: "Not started",
          reasonLabel: "Account kya dikhata hai",
          reason: "Latest snapshot abhi payment processing nahi dikhata.",
        },
      },
    },
    search: {
      title: "Kisan Sahayak se poochhein",
      description: "Koi bhi PM-KISAN task apne words mein likhein.",
      label: "Hum kaise madad karein?",
      hint: "Jaise: “PM Kisan ka paisa nahi aaya”. Personal details mat daalein.",
      action: "Meri service dhoondhein",
      routing: "Service dhoondh rahe hain…",
      empty: "Ek PM-KISAN task ya problem likhein.",
      noResult: "Chhota phrase try karein ya sab services kholein.",
      error: "Request route nahi hua. Aapke words yahin hain; phir try karein.",
      understood: "Aise samjha",
    },
    tasks: {
      eyebrow: "Aapke next actions",
      title: "Sabse important action pehle karein",
      description:
        "Payment aur identity tasks, correction aur service requests se alag rehte hain.",
      allServices: "Sab services dekhein",
      paymentTitle: "Payment hold review karein",
      paymentBody: "Reason, responsible actor aur pehla recovery step dekhein.",
      ekycTitle: "eKYC complete ya verify karein",
      ekycBody: "Yeh identity prerequisite payment snapshot se alag hai.",
      bankTitle: "Bank DBT check samjhein",
      bankBody: "Kya poochhna hai aur separate synthetic recheck kab karna hai dekhein.",
      journeyTitle: "Latest payment journey dekhein",
      journeyBody: "Unrelated service request se payment action infer nahi hota.",
      requestsTitle: "Active service requests review karein",
      requestBody: "Is synthetic request ka ek step review maangta hai.",
      activeRequests: "active synthetic request(s)",
      start: "Start here",
      review: "Review",
      view: "View",
      next: "Next",
    },
    notifications: {
      eyebrow: "Updates",
      title: "Aapke updates",
      new: "NEW",
      open: "Related service kholein",
      emptyTitle: "Sab updates dekh liye",
      emptyBody: "Koi naya synthetic update action nahi maangta.",
    },
    services: {
      eyebrow: "Doosri PM-KISAN services",
      title: "Chhe useful shortcuts",
      description: "Har shortcut icon ya illustration ke bina bhi kaam karta hai.",
      viewAll: "Sabhi 20 services dekhein",
      open: "Service kholein",
    },
  },
} as const;
