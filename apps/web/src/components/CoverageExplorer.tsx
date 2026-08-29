import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { GeographyNode } from "../lib/citizenApi";
import { formatDisplayNumber } from "../lib/format";

type CoverageMetric = "beneficiaries" | "serviceRequests";
type CoverageSort = "name" | "metric";
type SortDirection = "asc" | "desc";

export interface CoverageExplorerProps {
  nodes: GeographyNode[];
  suppressionThreshold: number;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
}

const QUERY_LIMIT = 80;
const COMPARISON_LIMIT = 3;

export function CoverageExplorer({
  nodes,
  suppressionThreshold,
  loading = false,
  error,
  onRetry,
}: CoverageExplorerProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const reactId = useId();
  const instanceId = `coverage-${reactId.replaceAll(":", "")}`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusAfterNavigation = useRef(false);
  const rawPlace = searchParams.get("place");
  const selected = rawPlace ? nodes.find((node) => node.geographyId === rawPlace) : undefined;
  const selectedKey = selected?.geographyId ?? "coverage-home";
  const metric = parseMetric(searchParams.get("metric"));
  const sort = parseSort(searchParams.get("sort"));
  const direction = parseDirection(searchParams.get("direction"));
  const rawQuery = searchParams.get("q") ?? "";
  const boundedQuery = rawQuery.slice(0, QUERY_LIMIT);
  const unsafeQuery = looksLikePersonalData(rawQuery);
  const query = unsafeQuery ? "" : boundedQuery;
  const rawCompareIds = (searchParams.get("compare") ?? "").split(",").filter(Boolean);
  const comparison = normalizeComparison(nodes, rawCompareIds);
  const canonicalParams = useMemo(
    () =>
      canonicalizeParams({
        selected,
        rawPlace,
        metric,
        sort,
        direction,
        query,
        comparison,
        rawCompareIds,
      }),
    [comparison, direction, metric, query, rawCompareIds, rawPlace, selected, sort],
  );
  const urlIssue = describeUrlIssue({
    rawPlace,
    selected,
    rawMetric: searchParams.get("metric"),
    rawSort: searchParams.get("sort"),
    rawDirection: searchParams.get("direction"),
    rawQuery,
    rawCompareIds,
    comparison,
  });
  const [notice, setNotice] = useState(urlIssue);
  const [compareMode, setCompareMode] = useState(comparison.nodes.length > 0);
  const [copyResult, setCopyResult] = useState("");

  useEffect(() => {
    if (canonicalParams.toString() !== searchParams.toString()) {
      setSearchParams(canonicalParams, { replace: true });
    }
  }, [canonicalParams, searchParams, setSearchParams]);

  useEffect(() => {
    if (urlIssue) {
      setNotice(urlIssue);
    }
  }, [urlIssue]);

  useEffect(() => {
    if (comparison.nodes.length > 0) {
      setCompareMode(true);
    }
  }, [comparison.nodes.length]);

  useEffect(() => {
    if (focusAfterNavigation.current && selectedKey) {
      focusAfterNavigation.current = false;
      window.requestAnimationFrame(() => headingRef.current?.focus());
    }
  }, [selectedKey]);

  const path = useMemo(() => buildPath(nodes, selected), [nodes, selected]);
  const children = useMemo(
    () =>
      nodes.filter((node) =>
        selected ? node.parentId === selected.geographyId : node.level === "STATE",
      ),
    [nodes, selected],
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("en-IN");
  const filtered = children.filter((node) =>
    [node.name, ...(node.aliases ?? [])].some((value) =>
      value.toLocaleLowerCase("en-IN").includes(normalizedQuery),
    ),
  );
  const sorted = [...filtered].sort((left, right) => {
    const result =
      sort === "name"
        ? left.name.localeCompare(right.name, "en-IN")
        : metricValue(left, metric) - metricValue(right, metric);
    return direction === "asc" ? result : -result;
  });
  const active = Boolean(
    selected ||
      query ||
      metric !== "beneficiaries" ||
      sort !== "name" ||
      direction !== "asc" ||
      comparison.nodes.length,
  );
  const nextLevel = children[0]?.level;
  const listHeading = selected
    ? children.length > 0
      ? `Places inside ${selected.name}`
      : "End of the available hierarchy"
    : "Available fictional States";

  const updateParams = (
    updates: Record<string, string | null>,
    options: { replace?: boolean } = {},
  ) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    setSearchParams(next, { replace: options.replace });
  };

  const comparisonCompatibleWith = (node: GeographyNode) =>
    comparison.nodes.length === 0 ||
    (comparison.nodes[0]?.level === node.level && comparison.nodes[0]?.parentId === node.parentId);

  const addComparison = (node: GeographyNode) => {
    if (comparison.nodes.some((candidate) => candidate.geographyId === node.geographyId)) {
      return;
    }
    if (!comparisonCompatibleWith(node)) {
      setNotice("Clear the current comparison before comparing places from another level.");
      return;
    }
    if (comparison.nodes.length >= COMPARISON_LIMIT) {
      setNotice("You can compare up to three sibling places. Remove one before adding another.");
      return;
    }
    updateParams({
      compare: [
        ...comparison.nodes.map((candidate) => candidate.geographyId),
        node.geographyId,
      ].join(","),
    });
  };

  const removeComparison = (geographyId: string) => {
    const ids = comparison.nodes
      .filter((node) => node.geographyId !== geographyId)
      .map((node) => node.geographyId);
    updateParams({ compare: ids.length ? ids.join(",") : null });
  };

  const reset = () => {
    setNotice("");
    setCopyResult("");
    setCompareMode(false);
    setSearchParams({}, { replace: false });
    window.requestAnimationFrame(() => {
      const pageHeading = document.querySelector<HTMLElement>(".beneficiary-page h1");
      pageHeading?.setAttribute("tabindex", "-1");
      pageHeading?.focus();
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyResult("Comparison link copied.");
    } catch {
      setCopyResult("The link could not be copied. Copy it from the address bar.");
    }
  };

  if (loading) {
    return (
      <section
        className="coverage-explorer coverage-explorer--state"
        aria-labelledby={`${instanceId}-title`}
      >
        <h2 id={`${instanceId}-title`}>Preparing fictional coverage</h2>
        <p role="status">Loading the list-first hierarchy…</p>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="coverage-explorer coverage-explorer--state"
        aria-labelledby={`${instanceId}-title`}
      >
        <h2 id={`${instanceId}-title`}>Coverage data is unavailable</h2>
        <p>{error}</p>
        {onRetry && (
          <button className="button button--primary" type="button" onClick={onRetry}>
            Try loading coverage again
          </button>
        )}
      </section>
    );
  }

  if (nodes.length === 0) {
    return (
      <section
        className="coverage-explorer coverage-explorer--state"
        aria-labelledby={`${instanceId}-title`}
      >
        <h2 id={`${instanceId}-title`}>No fictional coverage areas are available</h2>
        <p>No real lookup will be attempted. Reload the synthetic catalog to try again.</p>
        {onRetry && (
          <button className="button button--primary" type="button" onClick={onRetry}>
            Retry data load
          </button>
        )}
      </section>
    );
  }

  return (
    <section
      className="coverage-explorer"
      aria-labelledby={`${instanceId}-title`}
      style={{ containerName: "coverage-region", containerType: "inline-size" }}
    >
      <header className="coverage-explorer__intro">
        <div>
          <span className="eyebrow">List-first explorer</span>
          <h2 id={`${instanceId}-title`}>Choose one fictional place at a time</h2>
          <p>
            Search the current level, follow ordinary links, and compare only direct aggregate
            counts. No map or real geography is used.
          </p>
        </div>
        <span className="coverage-explorer__truth">
          <ShieldCheck size={17} aria-hidden="true" />
          Aggregates only
        </span>
      </header>

      {notice && (
        <div className="coverage-recovery-notice" role="status">
          <div>
            <strong>Explorer state recovered</strong>
            <p>{notice}</p>
          </div>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss explorer notice">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="coverage-toolbar">
        <label className="coverage-search" htmlFor={`${instanceId}-search`}>
          <span>{searchLabel(selected, nextLevel)}</span>
          <span>
            <Search size={18} aria-hidden="true" />
            <input
              id={`${instanceId}-search`}
              type="search"
              value={query}
              maxLength={QUERY_LIMIT}
              onChange={(event) => {
                const nextQuery = event.target.value.slice(0, QUERY_LIMIT);
                if (looksLikePersonalData(nextQuery)) {
                  setNotice(
                    "Search was not changed because it looked like personal contact or identity data.",
                  );
                  updateParams({ q: null }, { replace: true });
                  return;
                }
                updateParams({ q: nextQuery || null }, { replace: true });
              }}
              placeholder="Search fictional names"
            />
          </span>
          <small>Do not enter a person’s name, phone number, or registration detail.</small>
        </label>

        <label>
          <span>Count to show</span>
          <select
            value={metric}
            onChange={(event) =>
              updateParams({
                metric: event.target.value === "beneficiaries" ? null : event.target.value,
              })
            }
          >
            <option value="beneficiaries">Synthetic beneficiary count</option>
            <option value="serviceRequests">Synthetic service-request count</option>
          </select>
        </label>

        <label>
          <span>Sort places</span>
          <select
            value={`${sort}-${direction}`}
            onChange={(event) => {
              const [nextSort, nextDirection] = event.target.value.split("-") as [
                CoverageSort,
                SortDirection,
              ];
              updateParams({
                sort: nextSort === "name" ? null : nextSort,
                direction: nextDirection === "asc" ? null : nextDirection,
              });
            }}
          >
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
            <option value="metric-desc">Count high to low</option>
            <option value="metric-asc">Count low to high</option>
          </select>
        </label>

        <label className="coverage-compare-toggle">
          <input
            type="checkbox"
            checked={compareMode}
            onChange={(event) => {
              setCompareMode(event.target.checked);
              if (!event.target.checked) {
                updateParams({ compare: null });
              }
            }}
          />
          <span>Compare sibling places</span>
        </label>

        {active && (
          <button className="button button--ghost" type="button" onClick={reset}>
            Reset explorer
          </button>
        )}
      </div>

      <nav className="coverage-breadcrumbs" aria-label="Selected fictional location">
        <ol>
          <li>
            {selected ? (
              <Link
                to={coverageHref(searchParams, {
                  place: null,
                  q: null,
                  compare: null,
                })}
                onClick={() => {
                  focusAfterNavigation.current = true;
                }}
              >
                Coverage home
              </Link>
            ) : (
              <span aria-current="page">Coverage home</span>
            )}
          </li>
          {path.map((node, index) => {
            const current = index === path.length - 1;
            return (
              <li key={node.geographyId}>
                <ArrowRight size={14} aria-hidden="true" />
                {current ? (
                  <span aria-current="page">{node.name}</span>
                ) : (
                  <Link
                    to={coverageHref(searchParams, {
                      place: node.geographyId,
                      q: null,
                      compare: null,
                    })}
                    onClick={() => {
                      focusAfterNavigation.current = true;
                    }}
                  >
                    {node.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="coverage-current-level">
        <header>
          <div>
            <span className="eyebrow">Where you are</span>
            <h3 ref={headingRef} tabIndex={-1}>
              {selected ? selected.name : "Coverage home"}
            </h3>
            <p>{selected ? levelLabel(selected.level) : "Fictional State choices"}</p>
          </div>
          {selected && (
            <Link
              className="button button--secondary"
              to={coverageHref(searchParams, {
                place: selected.parentId ?? null,
                q: null,
                compare: null,
              })}
              onClick={() => {
                focusAfterNavigation.current = true;
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Up one level
            </Link>
          )}
        </header>

        {selected && (
          <div className="coverage-summary">
            <article className="coverage-summary__primary">
              <span>
                <BarChart3 size={20} aria-hidden="true" />
              </span>
              <small>{metricLabel(metric)}</small>
              <strong>{safeCount(metricValue(selected, metric), suppressionThreshold)}</strong>
              <p>{privacyState(metricValue(selected, metric), suppressionThreshold)}</p>
            </article>
            <dl>
              <div>
                <dt>Synthetic beneficiary count</dt>
                <dd>{safeCount(selected.beneficiaryCount, suppressionThreshold)}</dd>
              </div>
              <div>
                <dt>Synthetic service-request count</dt>
                <dd>{safeCount(selected.pendingCount, suppressionThreshold)}</dd>
              </div>
              <div>
                <dt>Full fictional path</dt>
                <dd>{path.map((node) => node.name).join(" → ")}</dd>
              </div>
            </dl>
            {compareMode && comparisonCompatibleWith(selected) && (
              <button
                className="button button--secondary"
                type="button"
                onClick={() => addComparison(selected)}
                disabled={comparison.nodes.some(
                  (node) => node.geographyId === selected.geographyId,
                )}
              >
                {comparison.nodes.some((node) => node.geographyId === selected.geographyId)
                  ? "Added to comparison"
                  : `Add ${selected.name} to comparison`}
              </button>
            )}
          </div>
        )}
      </div>

      <section className="coverage-results" aria-labelledby={`${instanceId}-results-title`}>
        <header>
          <div>
            <span className="eyebrow">
              {nextLevel ? `Next: ${levelLabel(nextLevel)}` : "Most detailed level"}
            </span>
            <h3 id={`${instanceId}-results-title`}>{listHeading}</h3>
          </div>
          <output
            className="coverage-result-count"
            htmlFor={`${instanceId}-search`}
            aria-live="polite"
            aria-atomic="true"
          >
            {sorted.length} {sorted.length === 1 ? "place" : "places"}
          </output>
        </header>

        {sorted.length > 0 ? (
          <ul className="coverage-list">
            {sorted.map((node) => {
              const value = metricValue(node, metric);
              const compared = comparison.nodes.some(
                (candidate) => candidate.geographyId === node.geographyId,
              );
              return (
                <li key={node.geographyId}>
                  <article className={compared ? "is-compared" : undefined}>
                    <div className="coverage-list__copy">
                      <span className="eyebrow">{levelLabel(node.level)}</span>
                      <h4>{node.name}</h4>
                      <span className="coverage-list__privacy">
                        {privacyState(value, suppressionThreshold)}
                      </span>
                    </div>
                    <div className="coverage-list__value">
                      <small>{metricLabel(metric)}</small>
                      <strong>{safeCount(value, suppressionThreshold)}</strong>
                    </div>
                    <div className="coverage-list__actions">
                      <Link
                        className="button button--secondary"
                        to={coverageHref(searchParams, {
                          place: node.geographyId,
                          q: null,
                        })}
                        onClick={() => {
                          focusAfterNavigation.current = true;
                        }}
                        aria-label={`Explore ${node.name}`}
                      >
                        Explore
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                      {compareMode && (
                        <button
                          className="button button--ghost"
                          type="button"
                          onClick={() =>
                            compared ? removeComparison(node.geographyId) : addComparison(node)
                          }
                          disabled={!compared && !comparisonCompatibleWith(node)}
                          aria-label={
                            compared
                              ? `Remove ${node.name} from comparison`
                              : `Add ${node.name} to comparison`
                          }
                        >
                          {compared ? (
                            <>
                              <Check size={16} aria-hidden="true" /> Compared
                            </>
                          ) : (
                            "Compare"
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        ) : children.length === 0 ? (
          <div className="coverage-empty-state">
            <ShieldCheck size={24} aria-hidden="true" />
            <h4>This is the most detailed fictional level available</h4>
            <p>Only aggregate counts are shown. No person rows, names, IDs, or map pins exist.</p>
            <div>
              {selected && (
                <Link
                  className="button button--secondary"
                  to={coverageHref(searchParams, {
                    place: selected.parentId ?? null,
                    q: null,
                    compare: null,
                  })}
                >
                  Up one level
                </Link>
              )}
              <button className="button button--ghost" type="button" onClick={reset}>
                Open Coverage home
              </button>
            </div>
          </div>
        ) : (
          <div className="coverage-empty-state" role="status">
            <Search size={24} aria-hidden="true" />
            <h4>No place matches “{query}” at this level</h4>
            <p>Clear the search or go up one level. Metric, sort, and comparison are preserved.</p>
            <div>
              <button
                className="button button--secondary"
                type="button"
                onClick={() => updateParams({ q: null })}
              >
                Clear search
              </button>
              {selected && (
                <Link
                  className="button button--ghost"
                  to={coverageHref(searchParams, {
                    place: selected.parentId ?? null,
                    q: null,
                  })}
                >
                  Go up one level
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      {comparison.nodes.length > 0 && (
        <section className="coverage-comparison" aria-labelledby={`${instanceId}-comparison-title`}>
          <header>
            <div>
              <span className="eyebrow">Optional comparison</span>
              <h3 id={`${instanceId}-comparison-title`}>Sibling aggregate counts</h3>
              <p>
                Bar lengths repeat the printed direct source value from a common zero baseline.
                Suppressed cells are not scaled.
              </p>
            </div>
            <div>
              <button
                className="button button--secondary"
                type="button"
                onClick={() => void copyLink()}
              >
                <Copy size={16} aria-hidden="true" />
                Copy comparison link
              </button>
              <button
                className="button button--ghost"
                type="button"
                onClick={() => updateParams({ compare: null })}
              >
                Clear comparison
              </button>
            </div>
          </header>
          <p className="coverage-copy-result" role="status" aria-live="polite">
            {copyResult}
          </p>
          {comparison.nodes.length === 1 && (
            <div className="coverage-comparison__guidance" role="status">
              <strong>Add one more sibling area to compare</strong>
              <p>
                Keep comparison on, then choose Compare beside another sibling place in the results
                list. If sibling places are not visible, return to their shared level first.
              </p>
            </div>
          )}
          <ul>
            {comparison.nodes.map((node) => {
              const value = metricValue(node, metric);
              const suppressed = !Number.isFinite(value) || value < suppressionThreshold;
              const maximum = Math.max(
                0,
                ...comparison.nodes
                  .map((candidate) => metricValue(candidate, metric))
                  .filter(
                    (candidateValue) =>
                      Number.isFinite(candidateValue) && candidateValue >= suppressionThreshold,
                  ),
              );
              const width = suppressed || maximum === 0 ? 0 : (value / maximum) * 100;
              return (
                <li key={node.geographyId} className={suppressed ? "is-suppressed" : undefined}>
                  <div className="coverage-comparison__label">
                    <h4>{node.name}</h4>
                    <strong>
                      {suppressed
                        ? "Not comparable — aggregate suppressed"
                        : `${formatDisplayNumber(value)} ${metricUnit(metric)}`}
                    </strong>
                  </div>
                  <div className="coverage-comparison__track" aria-hidden="true">
                    <span
                      style={
                        {
                          "--coverage-bar-size": `${Math.max(0, Math.min(100, width))}%`,
                        } as CSSProperties
                      }
                    />
                  </div>
                  <button
                    className="button button--ghost"
                    type="button"
                    onClick={() => removeComparison(node.geographyId)}
                    aria-label={`Remove ${node.name} from comparison`}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <details className="coverage-provenance">
        <summary>Data provenance and privacy</summary>
        <div>
          <p>
            <strong>Synthetic fixture.</strong> These values are not official PM-KISAN data and do
            not represent real places or people.
          </p>
          <dl>
            <div>
              <dt>Synthetic beneficiary count</dt>
              <dd>The direct aggregate beneficiaryCount supplied by the current fixture.</dd>
            </div>
            <div>
              <dt>Synthetic service-request count</dt>
              <dd>The direct aggregate request count supplied through pendingCount.</dd>
            </div>
            <div>
              <dt>Suppression</dt>
              <dd>
                Values below {suppressionThreshold} show “Suppressed” and are excluded from bar
                scaling.
              </dd>
            </div>
          </dl>
        </div>
      </details>
    </section>
  );
}

function buildPath(nodes: GeographyNode[], selected?: GeographyNode): GeographyNode[] {
  if (!selected) {
    return [];
  }
  const byId = new Map(nodes.map((node) => [node.geographyId, node]));
  const path = [selected];
  const seen = new Set([selected.geographyId]);
  let current = selected;
  while (current.parentId) {
    const parent = byId.get(current.parentId);
    if (!parent || seen.has(parent.geographyId)) {
      break;
    }
    path.unshift(parent);
    seen.add(parent.geographyId);
    current = parent;
  }
  return path;
}

function parseMetric(value: string | null): CoverageMetric {
  return value === "serviceRequests" ? "serviceRequests" : "beneficiaries";
}

function parseSort(value: string | null): CoverageSort {
  return value === "metric" ? "metric" : "name";
}

function parseDirection(value: string | null): SortDirection {
  return value === "desc" ? "desc" : "asc";
}

function normalizeComparison(nodes: GeographyNode[], ids: string[]) {
  const byId = new Map(nodes.map((node) => [node.geographyId, node]));
  const unique = [...new Set(ids)]
    .map((id) => byId.get(id))
    .filter((node): node is GeographyNode => Boolean(node));
  const first = unique[0];
  const compatible = first
    ? unique.filter((node) => node.level === first.level && node.parentId === first.parentId)
    : [];
  return {
    nodes: compatible.slice(0, COMPARISON_LIMIT),
    changed:
      ids.length !== compatible.slice(0, COMPARISON_LIMIT).length ||
      ids.some((id, index) => id !== compatible[index]?.geographyId),
  };
}

function canonicalizeParams({
  selected,
  rawPlace,
  metric,
  sort,
  direction,
  query,
  comparison,
  rawCompareIds: _rawCompareIds,
}: {
  selected?: GeographyNode;
  rawPlace: string | null;
  metric: CoverageMetric;
  sort: CoverageSort;
  direction: SortDirection;
  query: string;
  comparison: ReturnType<typeof normalizeComparison>;
  rawCompareIds: string[];
}) {
  const params = new URLSearchParams();
  if (selected && rawPlace) params.set("place", selected.geographyId);
  if (metric !== "beneficiaries") params.set("metric", metric);
  if (sort !== "name") params.set("sort", sort);
  if (direction !== "asc") params.set("direction", direction);
  if (query) params.set("q", query);
  if (comparison.nodes.length) {
    params.set("compare", comparison.nodes.map((node) => node.geographyId).join(","));
  }
  return params;
}

function describeUrlIssue({
  rawPlace,
  selected,
  rawMetric,
  rawSort,
  rawDirection,
  rawQuery,
  rawCompareIds,
  comparison,
}: {
  rawPlace: string | null;
  selected?: GeographyNode;
  rawMetric: string | null;
  rawSort: string | null;
  rawDirection: string | null;
  rawQuery: string | null;
  rawCompareIds: string[];
  comparison: ReturnType<typeof normalizeComparison>;
}): string {
  if (rawPlace && !selected) {
    return "That fictional place is not in this dataset. The explorer returned to Coverage home.";
  }
  if (
    (rawMetric && !["beneficiaries", "serviceRequests"].includes(rawMetric)) ||
    (rawSort && !["name", "metric"].includes(rawSort)) ||
    (rawDirection && !["asc", "desc"].includes(rawDirection))
  ) {
    return "An unsupported metric or sort value was reset to a safe default.";
  }
  if (looksLikePersonalData(rawQuery ?? "")) {
    return "A search that looked like personal contact or identity data was removed from the URL.";
  }
  if ((rawQuery?.length ?? 0) > QUERY_LIMIT) {
    return `The search was shortened to ${QUERY_LIMIT} characters.`;
  }
  if (rawCompareIds.length > 0 && comparison.changed) {
    return "Invalid, duplicate, incompatible, or extra comparison places were removed.";
  }
  return "";
}

function coverageHref(current: URLSearchParams, updates: Record<string, string | null>): string {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(updates)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  const query = next.toString();
  return query ? `/beneficiaries?${query}` : "/beneficiaries";
}

function metricValue(node: GeographyNode, metric: CoverageMetric): number {
  return metric === "beneficiaries" ? node.beneficiaryCount : node.pendingCount;
}

function metricLabel(metric: CoverageMetric): string {
  return metric === "beneficiaries"
    ? "Synthetic beneficiary count"
    : "Synthetic service-request count";
}

function metricUnit(metric: CoverageMetric): string {
  return metric === "beneficiaries" ? "synthetic beneficiaries" : "synthetic service requests";
}

function safeCount(value: number, threshold: number): string {
  if (!Number.isFinite(value)) {
    return "Unavailable";
  }
  return value < threshold ? "Suppressed" : formatDisplayNumber(value);
}

function privacyState(value: number, threshold: number): string {
  if (!Number.isFinite(value)) {
    return "Source count unavailable";
  }
  return value < threshold
    ? "Suppressed — this demo hides small aggregate cells"
    : "Aggregate shown · no person records";
}

function levelLabel(level: GeographyNode["level"]): string {
  const labels: Record<GeographyNode["level"], string> = {
    COUNTRY: "Country level",
    STATE: "Fictional State",
    DISTRICT: "District",
    SUB_DISTRICT: "Sub-District",
    BLOCK: "Block",
    VILLAGE: "Village",
  };
  return labels[level];
}

function searchLabel(
  selected: GeographyNode | undefined,
  nextLevel: GeographyNode["level"] | undefined,
): string {
  if (!selected) {
    return "Find an available fictional State";
  }
  if (!nextLevel) {
    return `Search inside ${selected.name}`;
  }
  return `Find a ${levelLabel(nextLevel)} in ${selected.name}`;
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
