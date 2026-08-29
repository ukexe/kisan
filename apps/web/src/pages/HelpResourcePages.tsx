import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  FileText,
  HelpCircle,
  Landmark,
  Search,
  ShieldCheck,
} from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
import type { KnowledgeArticle, PortalResource, SyntheticContact } from "../lib/citizenApi";
import {
  localized,
  PORTAL_SERVICES,
  type PortalServiceDefinition,
  type PortalServiceId,
} from "../lib/portalCatalog";

const SEARCH_LIMIT = 120;

export function HelpPage() {
  const { knowledge, resourceStatus, error, refreshCitizen } = useCitizen();
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const resultSummaryRef = useRef<HTMLParagraphElement>(null);
  const answerRefs = useRef(new Map<string, HTMLElement>());
  const rawQuery = searchParams.get("q") ?? "";
  const boundedQuery = rawQuery.slice(0, SEARCH_LIMIT);
  const unsafeQuery = looksLikePersonalData(rawQuery);
  const query = unsafeQuery ? "" : boundedQuery;
  const [searchSafety, setSearchSafety] = useState("");
  const requestedCategory = searchParams.get("category") ?? "ALL";
  const availableCategories = useMemo(
    () =>
      HELP_CATEGORY_ORDER.filter(
        (key) =>
          key === "ALL" || knowledge.some((article) => helpCategory(article.category) === key),
      ),
    [knowledge],
  );
  const category = availableCategories.includes(requestedCategory as HelpCategory)
    ? (requestedCategory as HelpCategory)
    : "ALL";
  const requestedOpen = searchParams.get("open");
  const openArticle = requestedOpen
    ? knowledge.find((article) => article.articleId === requestedOpen)
    : undefined;
  const normalizedQuery = normalizeSearch(query);
  const articles = knowledge.filter((article) => {
    if (category !== "ALL" && helpCategory(article.category) !== category) {
      return false;
    }
    return !normalizedQuery || articleSearchText(article, language).includes(normalizedQuery);
  });
  const openId =
    openArticle && articles.some((article) => article.articleId === openArticle.articleId)
      ? openArticle.articleId
      : undefined;
  const active = Boolean(query || category !== "ALL" || openId);
  const copy = HELP_PAGE_COPY[language];
  const catalogSettled = resourceStatus === "ready" || resourceStatus === "error";

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    let changed = false;
    if (unsafeQuery) {
      next.delete("q");
      setSearchSafety(
        "Search was cleared because it looked like personal contact or identity data.",
      );
      changed = true;
    } else if (catalogSettled && (searchParams.get("q")?.length ?? 0) > SEARCH_LIMIT) {
      next.set("q", query);
      changed = true;
    }
    if (catalogSettled && requestedCategory !== category) {
      if (category === "ALL") next.delete("category");
      else next.set("category", category);
      changed = true;
    }
    if (catalogSettled && requestedOpen && !openId) {
      next.delete("open");
      changed = true;
      window.requestAnimationFrame(() => resultSummaryRef.current?.focus());
    }
    if (changed) setSearchParams(next, { replace: true });
  }, [
    catalogSettled,
    category,
    openId,
    query,
    requestedCategory,
    requestedOpen,
    searchParams,
    setSearchParams,
    unsafeQuery,
  ]);

  useEffect(() => {
    if (!openId) return;
    const frame = window.requestAnimationFrame(() => {
      answerRefs.current.get(openId)?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [openId]);

  const updateSearch = (updates: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearchParams(next, { replace });
  };

  const reset = () => {
    setSearchSafety("");
    setSearchParams({}, { replace: false });
    window.requestAnimationFrame(() => document.getElementById("help-search-input")?.focus());
  };

  if ((resourceStatus === "idle" || resourceStatus === "loading") && knowledge.length === 0) {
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
        errorState
        action={
          <ActionButton onClick={() => void refreshCitizen()}>Try loading help again</ActionButton>
        }
      />
    );
  }
  if (resourceStatus === "ready" && knowledge.length === 0) {
    return (
      <CatalogState
        title="No help articles are available"
        description="The response contained no source-dated answers. No guidance has been invented."
        action={
          <ActionButton onClick={() => void refreshCitizen()}>Try loading help again</ActionButton>
        }
      />
    );
  }

  return (
    <div className="help-page">
      <ServicePageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        status="SOURCE-DATED GUIDANCE · NOT AN ELIGIBILITY DECISION"
        statusTone="synthetic"
        backTo="/app"
        backLabel={copy.back}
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
        {resourceStatus === "error" && knowledge.length > 0 && (
          <PartialCatalogNotice
            message={error || "The latest refresh failed. Showing the available answer catalog."}
            onRetry={() => void refreshCitizen()}
          />
        )}

        <section className="help-search" aria-labelledby="help-search-title">
          <header>
            <span className="eyebrow">Search help</span>
            <h2 id="help-search-title">What do you want to understand?</h2>
          </header>
          <label htmlFor="help-search-input">Search PM-KISAN guidance</label>
          <div className="support-search-field">
            <Search size={19} aria-hidden="true" />
            <input
              id="help-search-input"
              type="search"
              value={query}
              maxLength={SEARCH_LIMIT}
              onChange={(event) => {
                const nextQuery = event.target.value.slice(0, SEARCH_LIMIT);
                if (looksLikePersonalData(nextQuery)) {
                  setSearchSafety(
                    "Search was not changed because it looked like personal contact or identity data.",
                  );
                  updateSearch({ q: null }, true);
                  return;
                }
                setSearchSafety("");
                updateSearch({ q: nextQuery || null }, true);
              }}
              placeholder="eKYC, payment, eligibility, grievance…"
            />
          </div>
          <small>
            Use a topic only. Do not enter real personal, account, or registration details.
          </small>
          {searchSafety && (
            <p className="support-search-safety" role="alert">
              {searchSafety}
            </p>
          )}

          <fieldset className="help-category-filter">
            <legend>Choose a guidance category</legend>
            <div>
              {availableCategories.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() =>
                    updateSearch({
                      category: item === "ALL" ? null : item,
                      open: null,
                    })
                  }
                  className={category === item ? "is-active" : ""}
                  aria-pressed={category === item}
                >
                  {HELP_CATEGORY_LABELS[item]}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="support-filter-summary">
            <p>
              {active
                ? `Showing ${HELP_CATEGORY_LABELS[category].toLocaleLowerCase("en-IN")}${
                    query ? ` matching “${query}”` : ""
                  }.`
                : "Showing every available source-dated answer."}
            </p>
            {active && (
              <button className="button button--ghost" type="button" onClick={reset}>
                Clear search and filters
              </button>
            )}
          </div>
        </section>

        <ServicePanel
          title="Answers and related actions"
          eyebrow="Open one sourced answer at a time"
          action={<LabelChip tone="neutral">{articles.length} RESULTS</LabelChip>}
        >
          <p
            ref={resultSummaryRef}
            className="support-result-count"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            tabIndex={-1}
          >
            {articles.length} {articles.length === 1 ? "answer" : "answers"} shown
          </p>
          <div className="faq-list">
            {articles.map((article) => (
              <StructuredAnswer
                key={article.articleId}
                article={article}
                language={language}
                open={article.articleId === openId}
                headingRef={(node) => {
                  if (node) answerRefs.current.set(article.articleId, node);
                  else answerRefs.current.delete(article.articleId);
                }}
                onToggle={(nextOpen) => updateSearch({ open: nextOpen ? article.articleId : null })}
              />
            ))}
          </div>
          {articles.length === 0 && (
            <div className="service-no-results support-empty-state" role="status">
              <HelpCircle size={25} aria-hidden="true" />
              <h2>No sourced answer matches this search</h2>
              <p>Try a shorter topic, clear the filters, or open the fictional help-role finder.</p>
              <div>
                <button className="button button--secondary" type="button" onClick={reset}>
                  Clear search and filters
                </button>
                <Link className="button button--ghost" to="/help/contacts">
                  Find a kind of help
                </Link>
              </div>
            </div>
          )}
        </ServicePanel>

        <nav className="help-route-cards" aria-label="More help routes">
          <SupportRouteCard
            to="/help/contacts"
            icon={<Landmark size={21} aria-hidden="true" />}
            title="Find the right kind of help"
            description="See an invented help role by fictional place and service."
          />
          <SupportRouteCard
            to="/grievances"
            icon={<FileText size={21} aria-hidden="true" />}
            title="Check whether a grievance is next"
            description="Review appropriateness before preparing a demo-only grievance."
          />
          <SupportRouteCard
            to="/resources"
            icon={<BookOpen size={21} aria-hidden="true" />}
            title="Open the source library"
            description="See purpose, date, format, and status before leaving this prototype."
          />
        </nav>
      </ServicePageLayout>
    </div>
  );
}

function StructuredAnswer({
  article,
  language,
  open,
  onToggle,
  headingRef,
}: {
  article: KnowledgeArticle;
  language: "en" | "hi" | "hi-Latn";
  open: boolean;
  onToggle: (open: boolean) => void;
  headingRef: (node: HTMLElement | null) => void;
}) {
  const relatedService = findService(article.relatedServiceId);
  const sources = article.sources ?? [];
  const hasRawPresentation = Boolean(
    article.leadSummary || article.sections?.length || article.reviewedOn || sources.length,
  );
  const date = article.reviewedOn || article.sourceDate;

  return (
    <details
      open={open}
      onToggle={(event) => {
        if (event.currentTarget.open !== open) {
          onToggle(event.currentTarget.open);
        }
      }}
    >
      <summary ref={headingRef}>
        <span className="faq-summary__copy">
          <span className="eyebrow">{HELP_CATEGORY_LABELS[helpCategory(article.category)]}</span>
          <span className="faq-summary__title">{article.title}</span>
          <span className="faq-summary__description">{article.leadSummary || article.summary}</span>
          <span className="faq-summary__metadata">
            {article.status && (
              <LabelChip tone={knowledgeTone(article.status)}>
                {friendlyStatus(article.status)}
              </LabelChip>
            )}
            {date && (
              <span>
                Reviewed <time dateTime={date}>{formatDate(date)}</time>
              </span>
            )}
          </span>
        </span>
        <span className="faq-summary__action" aria-hidden="true">
          {open ? "Hide answer" : "Show answer"}
          <ChevronDown size={18} />
        </span>
      </summary>
      {open && (
        <div className="structured-answer">
          <section>
            <h4>Short answer</h4>
            <p>{article.leadSummary || article.summary}</p>
          </section>

          {article.sections && article.sections.length > 0 && (
            <section>
              <h4>Structured guidance</h4>
              <div className="structured-answer__sections">
                {article.sections.map((section) => (
                  <section key={`${article.articleId}-${section.heading}-${section.body}`}>
                    <h5>{section.heading}</h5>
                    <p>{section.body}</p>
                  </section>
                ))}
              </div>
            </section>
          )}

          {article.terms && article.terms.length > 0 && (
            <section>
              <h4>Terms in this answer</h4>
              <ul className="structured-answer__terms">
                {article.terms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h4>Sources</h4>
            {sources.length > 0 ? (
              <ul className="answer-source-list">
                {sources.map((source) => (
                  <li key={source.sourceId}>
                    <div>
                      <strong>{source.title}</strong>
                      <span>{source.publisher}</span>
                      <span>
                        Source dated{" "}
                        <time dateTime={source.sourceDate}>{formatDate(source.sourceDate)}</time>
                      </span>
                    </div>
                    {isSafeExternalUrl(source.url) && (
                      <ExternalResourceLink href={source.url}>
                        Open public source
                      </ExternalResourceLink>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="support-limited-metadata">
                <strong>Limited source metadata</strong>
                <p>
                  Structured source references were not included in this response. No publisher or
                  source status has been inferred.
                </p>
                {article.sourceUrl && isSafeExternalUrl(article.sourceUrl) && (
                  <ExternalResourceLink href={article.sourceUrl}>
                    Open compatibility source reference
                  </ExternalResourceLink>
                )}
              </div>
            )}
          </section>

          {relatedService && (
            <section className="structured-answer__related">
              <h4>Related action</h4>
              <p>{localized(relatedService.description, language)}</p>
              <Link className="button button--secondary" to={relatedService.path}>
                Open {localized(relatedService.title, language)}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}

          {!hasRawPresentation && (
            <p className="support-limited-metadata">
              This answer uses the compatible summary because richer response metadata is
              unavailable.
            </p>
          )}

          <p className="structured-answer__boundary">
            This source-dated explanation is not a real eligibility, payment, identity, or grievance
            decision.
          </p>
        </div>
      )}
    </details>
  );
}

export function ContactsPage() {
  const { contacts, resourceStatus, error, refreshCitizen } = useCitizen();
  const { language } = useLanguage();
  const [state, setState] = useState("ALL");
  const [service, setService] = useState("ALL");
  const states = ["ALL", ...new Set(contacts.map((contact) => contact.state))];
  const serviceIds = [
    "ALL",
    ...new Set(contacts.flatMap((contact) => contact.serviceIds)),
  ] as const;
  const filtered = contacts.filter(
    (contact) =>
      (state === "ALL" || contact.state === state) &&
      (service === "ALL" || contact.serviceIds.includes(service as PortalServiceId)),
  );
  const active = state !== "ALL" || service !== "ALL";

  if ((resourceStatus === "idle" || resourceStatus === "loading") && contacts.length === 0) {
    return (
      <CatalogState title="Preparing help roles" description="Loading the synthetic directory…" />
    );
  }
  if (resourceStatus === "error" && contacts.length === 0) {
    return (
      <CatalogState
        title="We could not load help roles"
        description={error || "The synthetic contact directory is unavailable."}
        errorState
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading help roles again
          </ActionButton>
        }
      />
    );
  }
  if (resourceStatus === "ready" && contacts.length === 0) {
    return (
      <CatalogState
        title="No fictional help roles are available"
        description="The response contained no contact-role records. No real contact is substituted."
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Retry the synthetic directory
          </ActionButton>
        }
      />
    );
  }

  const reset = () => {
    setState("ALL");
    setService("ALL");
    window.requestAnimationFrame(() => document.getElementById("contact-state-filter")?.focus());
  };

  return (
    <div className="contacts-page">
      <ServicePageHeader
        eyebrow="Fictional help-role finder"
        title="Find the right kind of help"
        description="Choose a fictional place and service to see an example help role. No real official or contact detail is provided."
        status="SYNTHETIC DIRECTORY"
        statusTone="synthetic"
        backTo="/help"
        backLabel="Help"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        {resourceStatus === "error" && contacts.length > 0 && (
          <PartialCatalogNotice
            message={error || "The latest directory refresh failed. Showing available roles."}
            onRetry={() => void refreshCitizen()}
          />
        )}
        <ServicePanel title="Choose place and service" eyebrow="Filter fictional roles">
          <div className="contact-filters">
            <label htmlFor="contact-state-filter">
              Fictional place
              <select
                id="contact-state-filter"
                value={state}
                onChange={(event) => setState(event.target.value)}
              >
                {states.map((item) => (
                  <option key={item} value={item}>
                    {item === "ALL" ? "All fictional States" : friendlyPlace(item)}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="contact-service-filter">
              Service
              <select
                id="contact-service-filter"
                value={service}
                onChange={(event) => setService(event.target.value)}
              >
                {serviceIds.map((item) => (
                  <option key={item} value={item}>
                    {item === "ALL"
                      ? "All services"
                      : serviceTitle(item as PortalServiceId, language)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="support-filter-summary">
            <p role="status" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? "fictional role" : "fictional roles"} shown
            </p>
            {active && (
              <button className="button button--ghost" type="button" onClick={reset}>
                Reset filters
              </button>
            )}
          </div>
        </ServicePanel>

        <ServicePanel
          title="Example help roles"
          eyebrow="No real officials or contact details"
          action={<LabelChip tone="synthetic">SYNTHETIC CONTACTS</LabelChip>}
        >
          <div className="contact-results">
            {filtered.map((contact) => (
              <ContactRoleCard key={contact.contactId} contact={contact} language={language} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="service-no-results support-empty-state" role="status">
              <HelpCircle size={24} aria-hidden="true" />
              <h2>No fictional role matches these filters</h2>
              <p>Reset the filters or open general Help. No real directory lookup is attempted.</p>
              <div>
                <button className="button button--secondary" type="button" onClick={reset}>
                  Reset filters
                </button>
                <Link className="button button--ghost" to="/help">
                  Open general Help
                </Link>
              </div>
            </div>
          )}
        </ServicePanel>
      </ServicePageLayout>
    </div>
  );
}

function ContactRoleCard({
  contact,
  language,
}: {
  contact: SyntheticContact;
  language: "en" | "hi" | "hi-Latn";
}) {
  const related = contact.serviceIds.map(findService).filter(isDefined);
  const firstRelated = related[0];
  return (
    <article>
      <header>
        <span aria-hidden="true">
          <Landmark size={21} />
        </span>
        <div>
          <LabelChip tone="synthetic">SYNTHETIC CONTACT</LabelChip>
          <small>
            {friendlyPlace(contact.state)}
            {contact.district ? ` · ${friendlyPlace(contact.district)}` : ""}
          </small>
          <h3>{friendlyRole(contact.role)}</h3>
          <p>{friendlyOffice(contact.office)}</p>
        </div>
      </header>
      <dl>
        <div>
          <dt>Directory reference</dt>
          <dd className="technical-id">{contact.contactAlias}</dd>
        </div>
        <div>
          <dt>Example availability</dt>
          <dd>{friendlyAvailability(contact.hours)}</dd>
        </div>
        <div>
          <dt>What this role could help explain</dt>
          <dd>
            {related.map((item) => localized(item.title, language)).join(", ") || "General help"}
          </dd>
        </div>
      </dl>
      {firstRelated && (
        <Link className="button button--secondary" to={firstRelated.path}>
          Open {localized(firstRelated.title, language)}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

export function ResourcesPage() {
  const { resources, resourceStatus, error, refreshCitizen } = useCitizen();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawQuery = searchParams.get("q") ?? "";
  const boundedQuery = rawQuery.slice(0, SEARCH_LIMIT);
  const unsafeQuery = looksLikePersonalData(rawQuery);
  const query = unsafeQuery ? "" : boundedQuery;
  const [searchSafety, setSearchSafety] = useState("");
  const categories = ["ALL", ...new Set(resources.map((resource) => resource.category))];
  const formats = ["ALL", ...new Set(resources.map((resource) => resource.format))];
  const statuses = ["ALL", ...new Set(resources.map((resource) => resource.status))];
  const category = categories.includes(searchParams.get("category") ?? "")
    ? (searchParams.get("category") as string)
    : "ALL";
  const format = formats.includes(searchParams.get("format") ?? "")
    ? (searchParams.get("format") as string)
    : "ALL";
  const status = statuses.includes(searchParams.get("status") ?? "")
    ? (searchParams.get("status") as string)
    : "ALL";
  const normalized = normalizeSearch(query);
  const filtered = resources.filter(
    (resource) =>
      (category === "ALL" || resource.category === category) &&
      (format === "ALL" || resource.format === format) &&
      (status === "ALL" || resource.status === status) &&
      (!normalized ||
        normalizeSearch(
          `${resource.title} ${resource.description} ${resource.category} ${resource.format} ${resource.status} ${safeHost(resource.sourceUrl)}`,
        ).includes(normalized)),
  );
  const active = Boolean(query || category !== "ALL" || format !== "ALL" || status !== "ALL");
  const catalogSettled = resourceStatus === "ready" || resourceStatus === "error";

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    let changed = false;
    if (unsafeQuery) {
      next.delete("q");
      setSearchSafety(
        "Search was cleared because it looked like personal contact or identity data.",
      );
      changed = true;
    } else if (catalogSettled && (searchParams.get("q")?.length ?? 0) > SEARCH_LIMIT) {
      next.set("q", query);
      changed = true;
    }
    if (catalogSettled) {
      for (const [key, value] of [
        ["category", category],
        ["format", format],
        ["status", status],
      ] as const) {
        if (searchParams.has(key) && value === "ALL") {
          next.delete(key);
          changed = true;
        }
      }
    }
    if (changed) setSearchParams(next, { replace: true });
  }, [catalogSettled, category, format, query, searchParams, setSearchParams, status, unsafeQuery]);

  const update = (updates: Record<string, string | null>, replace = false) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value && value !== "ALL") next.set(key, value);
      else next.delete(key);
    }
    setSearchParams(next, { replace });
  };
  const reset = () => {
    setSearchSafety("");
    setSearchParams({}, { replace: false });
    window.requestAnimationFrame(() => document.getElementById("resource-search")?.focus());
  };

  if ((resourceStatus === "idle" || resourceStatus === "loading") && resources.length === 0) {
    return (
      <CatalogState title="Preparing resources" description="Loading source details and links…" />
    );
  }
  if (resourceStatus === "error" && resources.length === 0) {
    return (
      <CatalogState
        title="We could not load resources"
        description={error || "The resource library is unavailable."}
        errorState
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading resources again
          </ActionButton>
        }
      />
    );
  }
  if (resourceStatus === "ready" && resources.length === 0) {
    return (
      <CatalogState
        title="No resource records are available"
        description="The response contained no source records, so no external document is inferred."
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
        eyebrow="Source-dated resource library"
        title="Official-source guides and documents"
        description="See what each source is for, when it was checked, and whether it is current before opening it."
        status="LINKS ONLY · NO COPIED GOVERNMENT ASSETS"
        statusTone="synthetic"
        backTo="/help"
        backLabel="Help"
      />
      {resourceStatus === "error" && resources.length > 0 && (
        <PartialCatalogNotice
          message={error || "The latest refresh failed. Showing available resource records."}
          onRetry={() => void refreshCitizen()}
        />
      )}
      <section className="resource-filters" aria-labelledby="resource-filter-title">
        <header>
          <span className="eyebrow">Find a source</span>
          <h2 id="resource-filter-title">Filter by topic, format, or status</h2>
        </header>
        <label htmlFor="resource-search">
          Search resources
          <span className="support-search-field">
            <Search size={18} aria-hidden="true" />
            <input
              id="resource-search"
              type="search"
              value={query}
              maxLength={SEARCH_LIMIT}
              onChange={(event) => {
                const nextQuery = event.target.value.slice(0, SEARCH_LIMIT);
                if (looksLikePersonalData(nextQuery)) {
                  setSearchSafety(
                    "Search was not changed because it looked like personal contact or identity data.",
                  );
                  update({ q: null }, true);
                  return;
                }
                setSearchSafety("");
                update({ q: nextQuery || null }, true);
              }}
              placeholder="Guidelines, eKYC, KCC, circular…"
            />
          </span>
        </label>
        {searchSafety && (
          <p className="support-search-safety" role="alert">
            {searchSafety}
          </p>
        )}
        <div className="resource-filter-grid">
          <label>
            Category
            <select value={category} onChange={(event) => update({ category: event.target.value })}>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "ALL" ? "All categories" : resourceCategoryLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Format
            <select value={format} onChange={(event) => update({ format: event.target.value })}>
              {formats.map((item) => (
                <option key={item} value={item}>
                  {item === "ALL" ? "All formats" : item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(event) => update({ status: event.target.value })}>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item === "ALL" ? "All source states" : friendlyStatus(item)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="support-filter-summary">
          <p role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "resource" : "resources"} shown
          </p>
          {active && (
            <button className="button button--ghost" type="button" onClick={reset}>
              Clear search and filters
            </button>
          )}
        </div>
      </section>

      <div className="resource-grid">
        {filtered.map((resource) => (
          <ResourceCard key={resource.resourceId} resource={resource} />
        ))}
        {!active && (
          <Link className="resource-grid__scheme-card" to="/resources/pm-kmy">
            <span className="resource-grid__scheme-card-icon" aria-hidden="true">
              <BookOpen size={21} />
            </span>
            <LabelChip tone="neutral">SEPARATE SCHEME</LabelChip>
            <h2>Understand PM-KMY</h2>
            <p>A sourced overview of the separate voluntary contributory pension scheme.</p>
            <strong>
              Open overview <ArrowRight size={15} aria-hidden="true" />
            </strong>
          </Link>
        )}
      </div>
      {filtered.length === 0 && (
        <div className="service-no-results support-empty-state" role="status">
          <FileText size={24} aria-hidden="true" />
          <h2>No resource matches the active filters</h2>
          <p>
            Try a broader topic or reset category, format, and status. Historical and unavailable
            records are never silently hidden as current.
          </p>
          <div>
            <button className="button button--secondary" type="button" onClick={reset}>
              Clear search and filters
            </button>
            <Link className="button button--ghost" to="/help">
              Open Help
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function ResourceCard({
  resource,
  headingLevel = 2,
}: {
  resource: PortalResource;
  headingLevel?: 2 | 3;
}) {
  return (
    <article className={`resource-card resource-card--${resource.status.toLowerCase()}`}>
      <header>
        <span className="resource-card__icon" aria-hidden="true">
          <FileText size={20} />
        </span>
        <div>
          <LabelChip tone={resourceTone(resource.status)}>
            {friendlyStatus(resource.status)}
          </LabelChip>
          <LabelChip tone="neutral">{resource.format}</LabelChip>
        </div>
      </header>
      <div className="resource-card__body">
        {headingLevel === 3 ? <h3>{resource.title}</h3> : <h2>{resource.title}</h2>}
        <p>{resource.description}</p>
        <dl>
          <div>
            <dt>Source host</dt>
            <dd>{safeHost(resource.sourceUrl) || "Not provided"}</dd>
          </div>
          <div>
            <dt>Source date</dt>
            <dd>
              <time dateTime={resource.sourceDate}>{formatDate(resource.sourceDate)}</time>
            </dd>
          </div>
          <div>
            <dt>Format</dt>
            <dd>{resource.format}</dd>
          </div>
        </dl>
      </div>
      <footer>
        {resource.status !== "BROKEN_SOURCE" && isSafeExternalUrl(resource.sourceUrl) ? (
          <ExternalResourceLink href={resource.sourceUrl}>
            Open external source
          </ExternalResourceLink>
        ) : (
          <span className="resource-unavailable">
            <ShieldCheck size={16} aria-hidden="true" />
            Source unavailable during research
          </span>
        )}
      </footer>
    </article>
  );
}

export function PmKmyPage() {
  const { resources, resourceStatus, error, refreshCitizen } = useCitizen();
  const source = resources.find(
    (resource) =>
      resource.resourceId === "SYNTH-RESOURCE-MAANDHAN" || resource.category === "PM_KMY",
  );

  if ((resourceStatus === "idle" || resourceStatus === "loading") && resources.length === 0) {
    return (
      <CatalogState
        title="Preparing PM-KMY information"
        description="Loading the source record before showing scheme facts…"
      />
    );
  }
  if (resourceStatus === "error" && !source) {
    return (
      <CatalogState
        title="PM-KMY source information is unavailable"
        description={
          error || "The source record could not be loaded, so no scheme facts are shown."
        }
        errorState
        action={
          <ActionButton onClick={() => void refreshCitizen()}>
            Try loading the source again
          </ActionButton>
        }
      />
    );
  }

  return (
    <div className="pmkmy-page">
      <ServicePageHeader
        eyebrow="Separate scheme"
        title="PM-KMY in plain language"
        description="PM-KMY is a voluntary contributory pension scheme; it is not the PM-KISAN income-support payment."
        status="INFORMATION ONLY · NO ENROLLMENT"
        statusTone="neutral"
        backTo="/resources"
        backLabel="Resources"
      />
      <ServicePageLayout aside={<PrototypeBoundaryCard />}>
        {resourceStatus === "error" && source && (
          <PartialCatalogNotice
            message={error || "The latest refresh failed. Showing the existing source record."}
            onRetry={() => void refreshCitizen()}
          />
        )}
        {!source ? (
          <div className="service-no-results support-empty-state" role="status">
            <BookOpen size={24} aria-hidden="true" />
            <h2>No PM-KMY source record is available</h2>
            <p>
              Scheme facts are withheld because this response did not include the supporting
              resource. No enrollment lookup is attempted.
            </p>
            <Link className="button button--secondary" to="/resources">
              Return to resources
            </Link>
          </div>
        ) : (
          <>
            <ServicePanel title="How PM-KMY differs from PM-KISAN" eyebrow="Separate purpose">
              <div className="scheme-comparison">
                <article>
                  <h3>PM-KISAN</h3>
                  <p>
                    Income-support context. This page does not change or check its payment state.
                  </p>
                </article>
                <article>
                  <h3>PM-KMY</h3>
                  <p>
                    Voluntary contributory pension context. This prototype provides information only
                    and does not enroll anyone.
                  </p>
                </article>
              </div>
            </ServicePanel>

            <ServicePanel title="What the public source describes" eyebrow="Facts tied to source">
              <p id="pmkmy-fact-source" className="scheme-source-citation">
                Source: <strong>{source.title}</strong> ·{" "}
                <time dateTime={source.sourceDate}>{formatDate(source.sourceDate)}</time> ·{" "}
                {friendlyStatus(source.status)}
              </p>
              <div className="scheme-fact-grid" aria-describedby="pmkmy-fact-source">
                <article>
                  <small>Type</small>
                  <strong>Voluntary contributory pension</strong>
                </article>
                <article>
                  <small>Entry age described</small>
                  <strong>18–40 years</strong>
                </article>
                <article>
                  <small>Pension described</small>
                  <strong>₹3,000/month from age 60</strong>
                </article>
                <article>
                  <small>Contribution described</small>
                  <strong>₹55–₹200/month by entry age</strong>
                </article>
              </div>
              <p className="service-panel-note">
                These retained facts are shown only with the response-provided source record. Kisan
                Sahayak does not calculate eligibility, contribution, or enrollment.
              </p>
            </ServicePanel>

            <ServicePanel title="Documented assisted journey" eyebrow="Not an enrollment flow">
              <ol className="scheme-journey">
                <SchemeStep
                  number={1}
                  title="Use an authorized assisted channel"
                  description="The public document describes assisted enrollment outside this prototype."
                />
                <SchemeStep
                  number={2}
                  title="Provide details only on the authorized system"
                  description="This page never asks for Aadhaar, bank, spouse, nominee, or mandate details."
                />
                <SchemeStep
                  number={3}
                  title="Review contribution and consent there"
                  description="Contribution depends on source-defined conditions; this prototype does not calculate it."
                />
                <SchemeStep
                  number={4}
                  title="Receive any official record there"
                  description="No pension account, card, approval, or enrollment is created here."
                />
              </ol>
            </ServicePanel>

            <ServicePanel title="Source document" eyebrow="Check status before opening">
              <ResourceCard resource={source} headingLevel={3} />
              <p className="source-warning">
                The linked PM-KMY service destination returned 503 during research. Document
                availability is not evidence that online enrollment is available.
              </p>
            </ServicePanel>
          </>
        )}
        <Link className="button button--secondary" to="/help">
          Return to PM-KISAN Help
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </ServicePageLayout>
    </div>
  );
}

function SchemeStep({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <li>
      <span aria-hidden="true">{number}</span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </li>
  );
}

function SupportRouteCard({
  to,
  icon,
  title,
  description,
}: {
  to: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link to={to}>
      {icon}
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

function PartialCatalogNotice({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="support-partial-state" role="status">
      <div>
        <strong>Some support data could not be refreshed</strong>
        <p>{message}</p>
      </div>
      <button className="button button--secondary" type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

function CatalogState({
  title,
  description,
  action,
  errorState = false,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  errorState?: boolean;
}) {
  return (
    <div className="citizen-loading" role={errorState ? "alert" : "status"}>
      <h1>{title}</h1>
      <p>{description}</p>
      {action}
    </div>
  );
}

type HelpCategory =
  | "ALL"
  | "PAYMENTS"
  | "REGISTRATION"
  | "PROFILE"
  | "ELIGIBILITY"
  | "GRIEVANCES"
  | "COVERAGE"
  | "OTHER_SCHEMES"
  | "OTHER";

const HELP_CATEGORY_ORDER: readonly HelpCategory[] = [
  "ALL",
  "PAYMENTS",
  "REGISTRATION",
  "PROFILE",
  "ELIGIBILITY",
  "GRIEVANCES",
  "COVERAGE",
  "OTHER_SCHEMES",
  "OTHER",
];

const HELP_CATEGORY_LABELS: Record<HelpCategory, string> = {
  ALL: "All topics",
  PAYMENTS: "Payments and recovery",
  REGISTRATION: "Registration",
  PROFILE: "Profile and eKYC",
  ELIGIBILITY: "Eligibility and verification",
  GRIEVANCES: "Grievances",
  COVERAGE: "Beneficiary coverage",
  OTHER_SCHEMES: "Other schemes",
  OTHER: "Other guidance",
};

function helpCategory(value: string): HelpCategory {
  if (["PAYMENT_STATUS", "PAYMENT_RECOVERY"].includes(value)) return "PAYMENTS";
  if (["REGISTRATION", "SELF_CSC_STATUS"].includes(value)) return "REGISTRATION";
  if (
    [
      "MOBILE_CORRECTION",
      "MOBILE_UPDATE",
      "NAME_CORRECTION",
      "MISSING_INFORMATION",
      "EKYC",
    ].includes(value)
  ) {
    return "PROFILE";
  }
  if (value === "FAQ") return "ELIGIBILITY";
  if (value === "GRIEVANCE") return "GRIEVANCES";
  if (["BENEFICIARY_DISCOVERY", "BENEFICIARY_LIST", "POC"].includes(value)) return "COVERAGE";
  if (value === "PM_KMY") return "OTHER_SCHEMES";
  return "OTHER";
}

function articleSearchText(article: KnowledgeArticle, language: "en" | "hi" | "hi-Latn"): string {
  const related = findService(article.relatedServiceId);
  const sources = article.sources ?? [];
  return normalizeSearch(
    [
      article.title,
      article.leadSummary,
      article.summary,
      ...(article.sections ?? []).flatMap((section) => [section.heading, section.body]),
      ...(article.terms ?? []),
      HELP_CATEGORY_LABELS[helpCategory(article.category)],
      related ? localized(related.title, language) : undefined,
      related ? localized(related.description, language) : undefined,
      ...sources.flatMap((source) => [source.title, source.publisher, safeHost(source.url)]),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function findService(serviceId?: PortalServiceId): PortalServiceDefinition | undefined {
  return serviceId ? PORTAL_SERVICES.find((service) => service.id === serviceId) : undefined;
}

function serviceTitle(serviceId: PortalServiceId, language: "en" | "hi" | "hi-Latn"): string {
  const service = findService(serviceId);
  return service ? localized(service.title, language) : friendlyStatus(serviceId);
}

function friendlyPlace(value: string): string {
  const words = value
    .replace(/^SYNTH-(?:STATE|DISTRICT|SUBDISTRICT|SUB-DISTRICT)-/u, "")
    .split("-")
    .filter(Boolean)
    .map((word) => `${word.charAt(0)}${word.slice(1).toLocaleLowerCase("en-IN")}`);
  return `${words.join(" ") || "Unknown place"} (fictional)`;
}

function friendlyRole(value: string): string {
  if (value.includes("CSC-ASSISTANT")) return "Assisted-service guide (fictional)";
  if (value.includes("STATE-HELP")) return "State help-desk guide (fictional)";
  return "Unknown fictional help role";
}

function friendlyOffice(value: string): string {
  if (value.includes("CSC")) return "Example assisted-service desk";
  if (value.includes("HELP")) return "Example State help desk";
  return "Unknown fictional office";
}

function friendlyAvailability(value: string): string {
  if (value.includes("WEEKDAY")) return "Example weekday window";
  if (value.includes("DEMO")) return "Available during this synthetic demo";
  return "Availability not described";
}

function resourceCategoryLabel(value: string): string {
  const labels: Record<string, string> = {
    SCHEME: "Scheme guidance",
    FAQ: "Frequently asked questions",
    EKYC: "eKYC guidance",
    KCC: "Kisan Credit Card",
    APP: "Mobile app",
    CIRCULARS: "Letters and circulars",
    OUTREACH: "Outreach and media",
    PM_KMY: "PM-KMY pension scheme",
    DEMO: "Prototype safety",
  };
  return labels[value] ?? friendlyStatus(value);
}

function friendlyStatus(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLocaleLowerCase("en-IN")
    .replace(/^\p{L}/u, (character) => character.toLocaleUpperCase("en-IN"));
}

function knowledgeTone(status: KnowledgeArticle["status"]): "neutral" | "warning" | "danger" {
  return status === "HISTORICAL" ? "warning" : status === "ROUTE_GAP" ? "danger" : "neutral";
}

function resourceTone(status: PortalResource["status"]): "neutral" | "warning" | "danger" {
  return status === "HISTORICAL" ? "warning" : status === "BROKEN_SOURCE" ? "danger" : "neutral";
}

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
}

function normalizeSearch(value: string): string {
  return value.trim().replace(/\s+/gu, " ").toLocaleLowerCase("en-IN");
}

function safeHost(value: string): string {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.hostname : "";
  } catch {
    return "";
  }
}

function isSafeExternalUrl(value: string): boolean {
  return Boolean(safeHost(value));
}

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

function looksLikePersonalData(value: string): boolean {
  const withoutNumberSeparators = value.replace(/[\s\p{Pd}]/gu, "");
  return (
    /\d{8,}/u.test(withoutNumberSeparators) ||
    /[A-Z]{5}\d{4}[A-Z]/iu.test(value) ||
    /\S+@\S+\.\S+/u.test(value) ||
    /\+\d{7,}/u.test(withoutNumberSeparators)
  );
}

const HELP_PAGE_COPY = {
  en: {
    eyebrow: "Help and guidance",
    title: "Find a clear, sourced answer",
    description: "Search PM-KISAN guidance, understand difficult terms, and open the related task.",
    back: "Home",
  },
  hi: {
    eyebrow: "मदद और मार्गदर्शन",
    title: "साफ़ और स्रोत वाला जवाब खोजें",
    description: "PM-KISAN मार्गदर्शन खोजें, कठिन शब्द समझें और संबंधित काम खोलें।",
    back: "होम",
  },
  "hi-Latn": {
    eyebrow: "Help aur guidance",
    title: "Seedha, source wala jawab dhoondhein",
    description:
      "PM-KISAN guidance search karein, mushkil terms samjhein aur related task kholein.",
    back: "Home",
  },
} as const;
