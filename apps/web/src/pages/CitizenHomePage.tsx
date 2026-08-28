import {
  ArrowRight,
  Bell,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PrototypeBoundaryCard, StatusCaseCard, TaskRows } from "../components/PortalShared";
import {
  ServiceIllustration,
  type ServiceIllustrationKind,
} from "../components/ServiceIllustration";
import { ActionButton, LabelChip } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import { localized, PORTAL_SERVICES, type PortalServiceId } from "../lib/portalCatalog";

const quickServices: PortalServiceId[] = [
  "PAYMENT_STATUS",
  "REGISTRATION",
  "MOBILE_UPDATE",
  "GRIEVANCE",
  "BENEFICIARY_LIST",
  "EKYC",
];

export function CitizenHomePage() {
  const { account, serviceRequests, routeQuery, routeResult, loading, error, refreshCitizen } =
    useCitizen();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const submitSearch = async (event: FormEvent) => {
    event.preventDefault();
    const result = await routeQuery(query);
    if (result) {
      window.setTimeout(
        () => navigate(result.path, { state: { assistance: result } }),
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280,
      );
    }
  };

  if (!account) {
    return (
      <div className="citizen-loading" role="status">
        <Sparkles size={22} aria-hidden="true" />
        <h1>Preparing your synthetic PM-KISAN account</h1>
        <p>
          {error ||
            (loading
              ? "Loading payments, profile, services, and notifications…"
              : "The synthetic citizen account is not available.")}
        </p>
        {error && (
          <ActionButton onClick={() => void refreshCitizen()} disabled={loading}>
            Try loading my demo again
          </ActionButton>
        )}
      </div>
    );
  }

  const latest = account.installments[0];
  const attention =
    latest?.status === "ACTION_NEEDED" ||
    account.eKyc.status !== "DONE" ||
    serviceRequests.some((request) => request.status === "ACTION_NEEDED");
  const unread = account.notifications.filter((notification) => !notification.read);

  return (
    <div className="citizen-home">
      <header className="citizen-home__welcome">
        <div>
          <span className="eyebrow">{t("home.eyebrow")}</span>
          <h1>{t("home.title")}</h1>
          <p>{t("home.description")}</p>
        </div>
        <div className="citizen-home__identity">
          <span>
            <UserRound size={20} aria-hidden="true" />
          </span>
          <div>
            <small>SYNTHETIC ACCOUNT</small>
            <strong>Demo farmer</strong>
            <em>Private synthetic profile</em>
          </div>
        </div>
      </header>

      <form className="citizen-service-search" onSubmit={(event) => void submitSearch(event)}>
        <div>
          <Sparkles size={20} aria-hidden="true" />
          <span>
            <strong>{t("home.searchLabel")}</strong>
            <small>{t("home.searchHint")}</small>
          </span>
        </div>
        <div>
          <Search size={19} aria-hidden="true" />
          <input
            aria-label={t("home.searchLabel")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="PM Kisan ka paisa nahi aaya"
            autoComplete="off"
          />
          <button className="button button--primary" type="submit" disabled={loading}>
            {t("common.search")} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        {routeResult?.query === query.trim() && (
          <p role="status">
            Understood as <strong>{routeResult.label}</strong>. Opening the relevant service.
          </p>
        )}
      </form>

      <div className="citizen-home__grid">
        <StatusCaseCard
          amount="₹2,000"
          status={attention ? t("common.actionNeeded") : t("common.completed")}
          statusTone={attention ? "warning" : "success"}
          why={
            attention
              ? (latest?.reason ??
                "The synthetic account shows eKYC and bank-payment prerequisites that need action.")
              : "The visible synthetic prerequisites are complete and the latest installment is credited."
          }
          actions={
            <>
              <Link className="button button--primary" to="/payments">
                Open Payment Centre <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {attention && (
                <Link className="button button--secondary" to="/recovery">
                  Start recovery
                </Link>
              )}
            </>
          }
        >
          <div className="home-payment-summary">
            <div>
              <span>Latest installment</span>
              <strong>
                {latest?.period ?? "April–July"} · {latest?.financialYear ?? "2026–27"}
              </strong>
            </div>
            <div>
              <span>eKYC</span>
              <strong>{account.eKyc.status.replaceAll("_", " ")}</strong>
            </div>
            <div>
              <span>Bank</span>
              <strong>{account.profile.bankAlias}</strong>
            </div>
          </div>
        </StatusCaseCard>

        <section className="citizen-notifications" aria-labelledby="notification-title">
          <header>
            <div>
              <Bell size={19} aria-hidden="true" />
              <h2 id="notification-title">Updates for you</h2>
            </div>
            <LabelChip tone={unread.length ? "warning" : "neutral"}>{unread.length} NEW</LabelChip>
          </header>
          <div>
            {account.notifications.slice(0, 3).map((notification) => (
              <article key={notification.notificationId}>
                <span
                  className={`notification-icon notification-icon--${notification.tone.toLowerCase()}`}
                >
                  {notification.tone === "ACTION" ? (
                    <CircleAlert size={17} aria-hidden="true" />
                  ) : notification.tone === "SUCCESS" ? (
                    <CheckCircle2 size={17} aria-hidden="true" />
                  ) : (
                    <Clock3 size={17} aria-hidden="true" />
                  )}
                </span>
                <div>
                  <strong>{notification.title}</strong>
                  <p>{notification.summary}</p>
                </div>
              </article>
            ))}
            {account.notifications.length === 0 && (
              <div className="notification-empty">
                <CheckCircle2 size={20} aria-hidden="true" />
                <div>
                  <strong>You’re all caught up</strong>
                  <p>No new synthetic updates need your attention.</p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <section className="home-actions" aria-labelledby="home-actions-title">
        <header>
          <div>
            <span className="eyebrow">Your next actions</span>
            <h2 id="home-actions-title">Do the most important thing first</h2>
          </div>
          <Link to="/services">
            {t("common.viewAll")} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </header>
        <TaskRows
          tasks={[
            {
              title: "Complete or verify eKYC",
              description: "Required before this synthetic payment path can continue.",
              status: account.eKyc.status === "DONE" ? "Completed" : "Start here",
              tone: account.eKyc.status === "DONE" ? "success" : "warning",
              to: "/ekyc",
            },
            {
              title: "Check bank DBT mapping",
              description: "The next separate dependency in the payment recovery plan.",
              status: "Next",
              tone: "neutral",
              to: "/payments",
            },
            {
              title: "Review open service requests",
              description: `${serviceRequests.length} synthetic request${serviceRequests.length === 1 ? "" : "s"} in this isolated run.`,
              status: serviceRequests.length ? "View" : "None open",
              tone: serviceRequests.length ? "warning" : "success",
              to: "/profile",
            },
          ]}
        />
      </section>

      <section className="home-service-catalog" aria-labelledby="home-services-title">
        <header>
          <div>
            <span className="eyebrow">Popular services</span>
            <h2 id="home-services-title">What do you want to do?</h2>
          </div>
        </header>
        <div>
          {quickServices.map((id) => {
            const service = PORTAL_SERVICES.find((candidate) => candidate.id === id);
            if (!service) {
              return null;
            }
            return (
              <Link className="home-service-card" to={service.path} key={service.id}>
                <span className="home-service-card__visual">
                  <ServiceIllustration kind={homeServiceVisual(id)} />
                </span>
                <span className="home-service-card__copy">
                  <strong>{localized(service.title, language)}</strong>
                  <small>{localized(service.description, language)}</small>
                </span>
                <span className="home-service-card__action">
                  Open service <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <PrototypeBoundaryCard />
    </div>
  );
}

function homeServiceVisual(id: PortalServiceId): ServiceIllustrationKind {
  if (id === "PAYMENT_STATUS") return "payment";
  if (id === "REGISTRATION") return "registration";
  if (id === "MOBILE_UPDATE" || id === "EKYC") return "profile";
  if (id === "GRIEVANCE") return "grievance";
  if (id === "BENEFICIARY_LIST") return "location";
  return "help";
}
