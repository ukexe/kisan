import {
  ArrowRight,
  BookOpen,
  Download,
  FileText,
  HelpCircle,
  Landmark,
  Search,
  ShieldCheck,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import {
  ExplainThis,
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, ExternalResourceLink, LabelChip } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";

export function HelpPage() {
  const { knowledge, resourceStatus, error, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const categories = ["ALL", ...new Set(knowledge.map((article) => article.category))];
  const articles = knowledge.filter((article) => {
    if (category !== "ALL" && article.category !== category) {
      return false;
    }
    const normalized = query.trim().toLocaleLowerCase("en-IN");
    return (
      !normalized ||
      [article.title, article.summary, ...(article.terms ?? [])].some((value) =>
        value.toLocaleLowerCase("en-IN").includes(normalized),
      )
    );
  });

  if (resourceStatus === "loading" && knowledge.length === 0) {
    return (
      <CatalogState
        title="Preparing help and guidance"
        description="Loading source-dated answers…"
      />
    );
  }
  if (resourceStatus === "error" && knowledge.length === 0) {
    return (
      <CatalogState
        title="We could not load help"
        description={error || "The help library is unavailable."}
        action={
          <ActionButton onClick={() => void refreshCitizen()}>Try loading help again</ActionButton>
        }
      />
    );
  }

  return (
    <div className="help-page">
      <ServicePageHeader
        eyebrow="Help and guidance"
        title={t("help.title")}
        description="Search source-dated answers, explain difficult terms, find related actions, or discover a synthetic point of contact."
        status="CURATED KNOWLEDGE"
        statusTone="success"
        backTo="/app"
        backLabel="Home"
      />
      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="Explain a term" eyebrow="Contextual assistance">
              <div className="term-help-list">
                <ExplainThis term="ekyc" />
                <ExplainThis term="utr" />
                <ExplainThis term="dbt" />
                <ExplainThis term="fto" />
                <ExplainThis term="physical verification" />
              </div>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <section className="help-search" aria-label="Search help">
          <label htmlFor="help-search-input">What do you want to understand?</label>
          <div>
            <Search size={18} aria-hidden="true" />
            <input
              id="help-search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="eKYC, payment, eligibility, grievance…"
            />
          </div>
          <div className="help-category-filter">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setCategory(item)}
                className={category === item ? "is-active" : ""}
                aria-pressed={category === item}
              >
                {item === "ALL" ? "All topics" : item.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        </section>

        <ServicePanel
          title="Answers and related actions"
          eyebrow="Source checked 23 August 2026"
          action={<LabelChip tone="neutral">{articles.length} RESULTS</LabelChip>}
        >
          <div className="faq-list">
            {articles.map((article) => (
              <details key={article.articleId}>
                <summary>
                  <span>{article.title}</span>
                  {article.status && (
                    <LabelChip
                      tone={
                        article.status === "HISTORICAL"
                          ? "warning"
                          : article.status === "ROUTE_GAP"
                            ? "danger"
                            : "neutral"
                      }
                    >
                      {article.status.replaceAll("_", " ")}
                    </LabelChip>
                  )}
                </summary>
                <div>
                  <p>{article.summary}</p>
                  <footer>
                    <ExternalResourceLink href={article.sourceUrl}>
                      <BookOpen size={15} aria-hidden="true" /> View public source
                    </ExternalResourceLink>
                    {article.relatedServiceId && (
                      <Link to={servicePath(article.relatedServiceId)}>
                        Open related service <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    )}
                  </footer>
                  <small>Source date: {article.sourceDate}</small>
                </div>
              </details>
            ))}
          </div>
          {articles.length === 0 && (
            <div className="service-no-results" role="status">
              <HelpCircle size={24} aria-hidden="true" />
              <h2>I could not confirm a matching answer</h2>
              <p>Try a shorter term or use the contact and grievance routes below.</p>
            </div>
          )}
        </ServicePanel>

        <div className="help-route-cards">
          <Link to="/help/contacts">
            <Landmark size={21} aria-hidden="true" />
            <div>
              <strong>Who can help me?</strong>
              <p>Find an invented contact role by synthetic State, district, and service.</p>
            </div>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/grievances">
            <FileText size={21} aria-hidden="true" />
            <div>
              <strong>Prepare a grievance</strong>
              <p>Check whether it is appropriate and avoid duplicate demo submissions.</p>
            </div>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/resources">
            <BookOpen size={21} aria-hidden="true" />
            <div>
              <strong>Guidelines and downloads</strong>
              <p>Open official-source links with dates, format, and status context.</p>
            </div>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </ServicePageLayout>
    </div>
  );
}

export function ContactsPage() {
  const { contacts, resourceStatus, error, refreshCitizen } = useCitizen();
  const [state, setState] = useState("ALL");
  const [service, setService] = useState("ALL");
  const states = ["ALL", ...new Set(contacts.map((contact) => contact.state))];
  const filtered = contacts.filter(
    (contact) =>
      (state === "ALL" || contact.state === state) &&
      (service === "ALL" || contact.serviceIds.includes(service as never)),
  );

  if (resourceStatus === "loading" && contacts.length === 0) {
    return (
      <CatalogState title="Preparing help roles" description="Loading the synthetic directory…" />
    );
  }
  if (resourceStatus === "error" && contacts.length === 0) {
    return (
      <CatalogState
        title="We could not load help roles"
        description={error || "The synthetic contact directory is unavailable."}
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading help roles again
          </ActionButton>
        }
      />
    );
  }

  return (
    <div className="contacts-page">
      <ServicePageHeader
        eyebrow="Point of contact"
        title="Who can help me?"
        description="Find a synthetic role by place and service. No real official, phone number, or email is invented."
        status="SYNTHETIC DIRECTORY"
        statusTone="synthetic"
        backTo="/help"
        backLabel="Help"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="Choose place and service" eyebrow="Search contacts">
          <div className="contact-filters">
            <label>
              State
              <select value={state} onChange={(event) => setState(event.target.value)}>
                {states.map((item) => (
                  <option key={item} value={item}>
                    {item === "ALL" ? "All synthetic States" : item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Service
              <select value={service} onChange={(event) => setService(event.target.value)}>
                <option value="ALL">All services</option>
                <option value="PAYMENT_STATUS">Payment</option>
                <option value="REGISTRATION">Registration</option>
                <option value="EKYC">eKYC</option>
                <option value="STATE_TRANSFER">Land location</option>
                <option value="GRIEVANCE">Grievance</option>
              </select>
            </label>
          </div>
        </ServicePanel>
        <ServicePanel
          title="Contact roles"
          eyebrow="No real officials"
          action={<LabelChip tone="neutral">{filtered.length} RESULTS</LabelChip>}
        >
          <div className="contact-results">
            {filtered.map((contact) => (
              <article key={contact.contactId}>
                <span>
                  <Landmark size={21} aria-hidden="true" />
                </span>
                <div>
                  <small>
                    {contact.state}
                    {contact.district ? ` · ${contact.district}` : ""}
                  </small>
                  <h2>{contact.role}</h2>
                  <p>{contact.office}</p>
                </div>
                <dl>
                  <div>
                    <dt>Contact</dt>
                    <dd>{contact.contactAlias}</dd>
                  </div>
                  <div>
                    <dt>Hours</dt>
                    <dd>{contact.hours}</dd>
                  </div>
                </dl>
                <LabelChip tone="synthetic">SYNTHETIC</LabelChip>
              </article>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="service-no-results" role="status">
              <HelpCircle size={23} aria-hidden="true" />
              <h2>No matching help role</h2>
              <p>Choose all services or another fictional State to see available roles.</p>
            </div>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

export function ResourcesPage() {
  const { resources, resourceStatus, error, refreshCitizen } = useCitizen();
  const [category, setCategory] = useState("ALL");
  const categories = ["ALL", ...new Set(resources.map((resource) => resource.category))];
  const filtered = resources.filter(
    (resource) => category === "ALL" || resource.category === category,
  );
  if (resourceStatus === "loading" && resources.length === 0) {
    return (
      <CatalogState title="Preparing resources" description="Loading source details and links…" />
    );
  }
  if (resourceStatus === "error" && resources.length === 0) {
    return (
      <CatalogState
        title="We could not load resources"
        description={error || "The resource library is unavailable."}
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading resources again
          </ActionButton>
        }
      />
    );
  }
  return (
    <div className="resources-page">
      <ServicePageHeader
        eyebrow="Resources"
        title="Guidelines, forms, app information, and outreach"
        description="Understand what each resource is for before opening the public official source."
        status="NO COPIED GOVERNMENT ASSETS"
        statusTone="synthetic"
        backTo="/help"
        backLabel="Help"
      />
      <section className="resource-category-tabs" aria-label="Resource categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={category === item ? "is-active" : ""}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
          >
            {item === "ALL" ? "All resources" : item.replaceAll("_", " ")}
          </button>
        ))}
      </section>
      <div className="resource-grid">
        {filtered.map((resource) => (
          <article key={resource.resourceId}>
            <header>
              <span>
                <FileText size={20} aria-hidden="true" />
              </span>
              <div>
                <LabelChip
                  tone={
                    resource.status === "HISTORICAL"
                      ? "warning"
                      : resource.status === "BROKEN_SOURCE"
                        ? "danger"
                        : "neutral"
                  }
                >
                  {resource.status.replaceAll("_", " ")}
                </LabelChip>
                <LabelChip tone="neutral">{resource.format}</LabelChip>
              </div>
            </header>
            <h2>{resource.title}</h2>
            <p>{resource.description}</p>
            <small>Source date: {resource.sourceDate}</small>
            {resource.status !== "BROKEN_SOURCE" ? (
              <ExternalResourceLink href={resource.sourceUrl}>
                Open official source
              </ExternalResourceLink>
            ) : (
              <span className="resource-unavailable">
                <ShieldCheck size={15} aria-hidden="true" /> Source unavailable during research
              </span>
            )}
          </article>
        ))}
        {category === "ALL" && (
          <Link className="resource-grid__scheme-card" to="/resources/pm-kmy">
            <span>
              <BookOpen size={21} />
            </span>
            <LabelChip tone="neutral">OTHER SCHEME</LabelChip>
            <h2>Understand PM-KMY</h2>
            <p>A compact sourced overview of the separate voluntary pension scheme.</p>
            <strong>
              Open overview <ArrowRight size={15} />
            </strong>
          </Link>
        )}
      </div>
      {filtered.length === 0 && (
        <div className="service-no-results" role="status">
          <FileText size={24} aria-hidden="true" />
          <h2>No resources in this category</h2>
          <p>Choose “All resources” to see every source-dated document and link.</p>
          <button
            className="button button--secondary"
            type="button"
            onClick={() => setCategory("ALL")}
          >
            Show all resources
          </button>
        </div>
      )}
    </div>
  );
}

export function PmKmyPage() {
  return (
    <div className="pmkmy-page">
      <ServicePageHeader
        eyebrow="Other scheme"
        title="PM-KMY in plain language"
        description="A compact, sourced overview of Pradhan Mantri Kisan Maan-Dhan Yojana—separate from PM-KISAN income support."
        status="INFORMATION ONLY"
        statusTone="neutral"
        backTo="/resources"
        backLabel="Resources"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        <ServicePanel title="What the public documents say" eyebrow="Overview">
          <div className="scheme-fact-grid">
            <article>
              <small>Type</small>
              <strong>Voluntary contributory pension</strong>
            </article>
            <article>
              <small>Entry age</small>
              <strong>18–40 years</strong>
            </article>
            <article>
              <small>Pension</small>
              <strong>₹3,000/month from age 60</strong>
            </article>
            <article>
              <small>Contribution</small>
              <strong>₹55–₹200/month by entry age</strong>
            </article>
          </div>
          <p className="service-panel-note">
            The contribution range is from the official public guidelines. Kisan Sahayak does not
            calculate enrollment eligibility or create a pension account.
          </p>
        </ServicePanel>
        <ServicePanel title="How the documented journey works" eyebrow="Not an enrollment flow">
          <ol className="scheme-journey">
            <li>
              <span>1</span>
              <div>
                <strong>Visit an authorized CSC</strong>
                <p>Official documents describe assisted enrollment.</p>
              </div>
            </li>
            <li>
              <span>2</span>
              <div>
                <strong>Provide required official details</strong>
                <p>Aadhaar, bank, spouse/nominee and mandate concepts are documented.</p>
              </div>
            </li>
            <li>
              <span>3</span>
              <div>
                <strong>Review contribution and consent</strong>
                <p>Contribution depends on entry age and is matched by government.</p>
              </div>
            </li>
            <li>
              <span>4</span>
              <div>
                <strong>Receive pension account/card</strong>
                <p>This only occurs on authorized official systems, not here.</p>
              </div>
            </li>
          </ol>
        </ServicePanel>
        <ServicePanel title="Official-source documents" eyebrow="Public links">
          <div className="pmkmy-source-links">
            <ExternalResourceLink href="https://pmkisan.gov.in/Documents/PM-KMY%20-%20Operational%20Guidelines.pdf">
              <Download size={16} /> Operational Guidelines{" "}
              <small>PDF · English · size not confirmed</small>
            </ExternalResourceLink>
            <ExternalResourceLink href="https://pmkisan.gov.in/Documents/PM-KMY%20-%20Salient%20Features.pdf">
              <Download size={16} /> Salient Features{" "}
              <small>PDF · English · size not confirmed</small>
            </ExternalResourceLink>
            <ExternalResourceLink href="https://pmkisan.gov.in/Documents/PM-KMY%20-%20FAQs.pdf">
              <Download size={16} /> FAQ <small>PDF · English · size not confirmed</small>
            </ExternalResourceLink>
          </div>
          <p className="source-warning">
            The linked PM-KMY service destination returned 503 during research, so this prototype
            presents documents and does not claim enrollment availability.
          </p>
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function CatalogState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="citizen-loading" role={action ? "alert" : "status"}>
      <h1>{title}</h1>
      <p>{description}</p>
      {action}
    </div>
  );
}

function servicePath(serviceId: string): string {
  const paths: Record<string, string> = {
    PAYMENT_STATUS: "/payments",
    PAYMENT_RECOVERY: "/recovery",
    REGISTRATION: "/registration",
    MOBILE_UPDATE: "/profile/mobile",
    NAME_CORRECTION: "/profile/name",
    EKYC: "/ekyc",
    GRIEVANCE: "/grievances",
    BENEFICIARY_LIST: "/beneficiaries",
  };
  return paths[serviceId] ?? "/services";
}
