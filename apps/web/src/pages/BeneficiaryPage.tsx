import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  List,
  Map as MapIcon,
  Search,
  ShieldCheck,
} from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import {
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton, LabelChip } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";
import { useLanguage } from "../context/LanguageContext";
import type { GeographyNode } from "../lib/citizenApi";
import { formatDisplayNumber } from "../lib/format";

const SyntheticGeographyMap = lazy(() => import("../components/SyntheticGeographyMap"));

export function BeneficiaryPage() {
  const { geography, resourceStatus, error, refreshCitizen } = useCitizen();
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState<string>();
  const [view, setView] = useState<"MAP" | "LIST">("LIST");
  const [query, setQuery] = useState("");
  const selected = geography.find((node) => node.geographyId === selectedId);
  const children = geography.filter((node) =>
    selected ? node.parentId === selected.geographyId : node.level === "STATE",
  );

  const path = useMemo(() => {
    if (!selected) {
      return [] as GeographyNode[];
    }
    const result: GeographyNode[] = [selected];
    let current = selected;
    while (current.parentId) {
      const parent = geography.find((node) => node.geographyId === current.parentId);
      if (!parent) {
        break;
      }
      result.unshift(parent);
      current = parent;
    }
    return result;
  }, [geography, selected]);

  const filteredChildren = children.filter((node) =>
    node.name.toLocaleLowerCase("en-IN").includes(query.toLocaleLowerCase("en-IN")),
  );

  const selectNode = (node: GeographyNode) => {
    setSelectedId(node.geographyId);
    setQuery("");
  };

  const goUp = () => {
    setSelectedId(selected?.parentId);
    setQuery("");
  };

  if (resourceStatus === "loading" && geography.length === 0) {
    return (
      <div className="citizen-loading" role="status">
        <h1>Preparing the fictional location hierarchy</h1>
        <p>Loading the lightweight list and schematic map…</p>
      </div>
    );
  }

  if (resourceStatus === "error" && geography.length === 0) {
    return (
      <div className="citizen-loading" role="alert">
        <h1>We could not load beneficiary discovery</h1>
        <p>{error || "The fictional location data is unavailable."}</p>
        <ActionButton onClick={() => void refreshCitizen()}>
          Try loading locations again
        </ActionButton>
      </div>
    );
  }

  return (
    <div className="beneficiary-page">
      <ServicePageHeader
        eyebrow="Beneficiary discovery"
        title={t("beneficiary.title")}
        description={t("beneficiary.description")}
        status="FICTIONAL GEOGRAPHY"
        statusTone="synthetic"
        backTo="/services"
      />
      <ServicePageLayout
        aside={
          <>
            <ServicePanel title="Privacy by design" eyebrow="What is different">
              <ul className="plain-check-list">
                <li>
                  <ShieldCheck size={16} /> No real person or beneficiary record
                </li>
                <li>
                  <ShieldCheck size={16} /> Counts below 20 are suppressed
                </li>
                <li>
                  <ShieldCheck size={16} /> Aggregate summaries only—no person rows
                </li>
                <li>
                  <ShieldCheck size={16} /> Complete map/list equivalence
                </li>
              </ul>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        <ServicePanel
          title="Choose a location"
          eyebrow="State → District → Sub-District → Block → Village"
        >
          <nav className="geography-breadcrumbs" aria-label="Selected synthetic location">
            <button type="button" onClick={() => setSelectedId(undefined)}>
              India demo
            </button>
            {path.map((node, index) => (
              <span key={node.geographyId}>
                <ArrowRight size={13} aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => selectNode(node)}
                  aria-current={index === path.length - 1 ? "location" : undefined}
                >
                  {node.name}
                </button>
              </span>
            ))}
          </nav>
          <div className="beneficiary-toolbar">
            <label>
              <span className="sr-only">Search current administrative level</span>
              <Search size={17} aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${children[0]?.level.toLowerCase().replace("_", "-") ?? "state"}`}
              />
            </label>
            <fieldset className="beneficiary-view-toggle">
              <legend className="sr-only">Beneficiary view</legend>
              <button
                type="button"
                className={view === "LIST" ? "is-active" : ""}
                aria-pressed={view === "LIST"}
                onClick={() => setView("LIST")}
              >
                <List size={16} /> List
              </button>
              <button
                type="button"
                className={view === "MAP" ? "is-active" : ""}
                aria-pressed={view === "MAP"}
                onClick={() => setView("MAP")}
              >
                <MapIcon size={16} /> Map
              </button>
            </fieldset>
          </div>
        </ServicePanel>

        {selected && (
          <section className="geography-summary" aria-label={`${selected.name} summary`}>
            <header>
              <div>
                <span className="eyebrow">{selected.level.replace("_", " ")}</span>
                <h2>{selected.name}</h2>
              </div>
              {selected.parentId && (
                <button type="button" onClick={goUp}>
                  <ArrowLeft size={15} /> Up one level
                </button>
              )}
            </header>
            <div>
              <article>
                <span>
                  <BarChart3 size={18} />
                </span>
                <small>Synthetic beneficiaries</small>
                <strong>{safeCount(selected.beneficiaryCount)}</strong>
              </article>
              <article>
                <small>Paid this cycle</small>
                <strong>{safeCount(selected.paidCurrentCount)}</strong>
              </article>
              <article>
                <small>Pending verification</small>
                <strong>{safeCount(selected.pendingCount)}</strong>
              </article>
              <article>
                <small>eKYC complete</small>
                <strong>{safeCount(selected.eKycCompleteCount)}</strong>
              </article>
            </div>
          </section>
        )}

        {view === "MAP" ? (
          <ServicePanel title="Coverage map" eyebrow="Optional visual view">
            <Suspense
              fallback={
                <div className="map-loading" role="status">
                  Loading lightweight synthetic map…
                </div>
              }
            >
              <SyntheticGeographyMap
                nodes={geography}
                parentId={selected?.geographyId}
                selectedId={selectedId}
                onSelect={selectNode}
              />
              <section className="map-list-alternative" aria-label="Map choices as a list">
                <strong>Choose from the same places in a list</strong>
                <div>
                  {filteredChildren.map((node) => (
                    <button type="button" key={node.geographyId} onClick={() => selectNode(node)}>
                      <span>{node.name}</span>
                      <small>{safeCount(node.beneficiaryCount)} synthetic beneficiaries</small>
                    </button>
                  ))}
                </div>
              </section>
            </Suspense>
          </ServicePanel>
        ) : (
          <ServicePanel
            title={selected ? `Places inside ${selected.name}` : "Synthetic states"}
            eyebrow="Low-bandwidth list"
            action={<LabelChip tone="neutral">{filteredChildren.length} RESULTS</LabelChip>}
          >
            <div className="geography-list">
              {filteredChildren.map((node) => (
                <button type="button" key={node.geographyId} onClick={() => selectNode(node)}>
                  <div>
                    <span className="eyebrow">{node.level.replace("_", " ")}</span>
                    <strong>{node.name}</strong>
                  </div>
                  <span>
                    <strong>{safeCount(node.beneficiaryCount)}</strong>
                    <small>synthetic beneficiaries</small>
                  </span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
            {filteredChildren.length === 0 && (
              <div className="service-no-results" role="status">
                <Search size={22} aria-hidden="true" />
                <h2>No place matches this search</h2>
                <p>Clear the search or go up one level to choose another fictional area.</p>
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => setQuery("")}
                >
                  Clear location search
                </button>
              </div>
            )}
          </ServicePanel>
        )}

        {selected?.level === "VILLAGE" && (
          <ServicePanel title="Village coverage summary" eyebrow="Fictional aggregate data">
            {selected.beneficiaryCount < 20 ? (
              <div className="privacy-suppression">
                <ShieldCheck size={22} aria-hidden="true" />
                <div>
                  <strong>List suppressed for privacy</strong>
                  <p>
                    This fictional cell is below the demo threshold of 20. Only the fact of
                    suppression is shown.
                  </p>
                </div>
              </div>
            ) : (
              <div className="village-aggregate-list">
                <article>
                  <span>All synthetic records</span>
                  <strong>{safeCount(selected.beneficiaryCount)}</strong>
                  <small>Fictional count only</small>
                </article>
                <article>
                  <span>Included this cycle</span>
                  <strong>{safeCount(selected.paidCurrentCount)}</strong>
                  <small>No names or identifiers</small>
                </article>
                <article>
                  <span>Waiting for review</span>
                  <strong>{safeCount(selected.pendingCount)}</strong>
                  <small>Synthetic status</small>
                </article>
              </div>
            )}
          </ServicePanel>
        )}
      </ServicePageLayout>
    </div>
  );
}

function safeCount(value: number): string {
  return value < 20 ? "Suppressed" : formatDisplayNumber(value);
}
