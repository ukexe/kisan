import { ShieldCheck } from "lucide-react";
import { CoverageExplorer } from "../components/CoverageExplorer";
import {
  PrototypeBoundaryCard,
  ServicePageHeader,
  ServicePageLayout,
  ServicePanel,
} from "../components/PortalShared";
import { ActionButton } from "../components/Shared";
import { useCitizen } from "../context/CitizenContext";

export function BeneficiaryPage() {
  const { geography, resourceStatus, error, refreshCitizen } = useCitizen();

  if ((resourceStatus === "idle" || resourceStatus === "loading") && geography.length === 0) {
    return (
      <div className="citizen-loading" role="status">
        <h1>Preparing the fictional location hierarchy</h1>
        <p>Loading the lightweight, list-first Coverage Explorer…</p>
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
        eyebrow="Fictional coverage explorer"
        title="Explore synthetic beneficiary coverage"
        description="Choose a fictional place, move one level at a time, and compare aggregate counts. No person records or real geography are used."
        status="FICTIONAL HIERARCHY · AGGREGATES ONLY"
        statusTone="synthetic"
        backTo="/services"
        backLabel="All services"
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
                  <ShieldCheck size={16} /> List links work with keyboard, browser history, and
                  reload
                </li>
              </ul>
            </ServicePanel>
            <ServicePanel title="Metric truth" eyebrow="Direct fixture fields only">
              <dl className="coverage-metric-key">
                <div>
                  <dt>Synthetic beneficiary count</dt>
                  <dd>The source-provided beneficiaryCount aggregate.</dd>
                </div>
                <div>
                  <dt>Synthetic service-request count</dt>
                  <dd>The source-provided request count carried by pendingCount.</dd>
                </div>
              </dl>
            </ServicePanel>
            <PrototypeBoundaryCard />
          </>
        }
      >
        {resourceStatus === "error" && geography.length > 0 && (
          <div className="support-partial-state" role="status">
            <strong>Showing the last available fictional hierarchy</strong>
            <p>{error || "A refresh failed. Existing aggregate data remains visible."}</p>
            <ActionButton variant="secondary" onClick={() => void refreshCitizen()}>
              Try refreshing coverage
            </ActionButton>
          </div>
        )}
        <CoverageExplorer
          nodes={geography}
          suppressionThreshold={20}
          onRetry={() => void refreshCitizen()}
        />
      </ServicePageLayout>
    </div>
  );
}
