import type { DependencyNode } from "@ks/rules-engine";
import { ArrowDown, Check, Circle, Clock3, LockKeyhole } from "lucide-react";
import { LabelChip } from "./Shared";

function iconFor(status: DependencyNode["status"]) {
  if (status === "VERIFIED" || status === "COMPLETE") {
    return <Check size={17} aria-hidden="true" />;
  }
  if (status === "BLOCKED") {
    return <LockKeyhole size={17} aria-hidden="true" />;
  }
  if (status === "PENDING") {
    return <Clock3 size={17} aria-hidden="true" />;
  }
  return <Circle size={13} aria-hidden="true" />;
}

export function DependencyGraph({
  nodes,
  compact = false,
}: {
  nodes: DependencyNode[];
  compact?: boolean;
}) {
  const firstAttention = nodes.find(
    (node) => node.status === "BLOCKED" || node.status === "PENDING",
  );
  return (
    <section
      className={`dependency-card ${compact ? "dependency-card--compact" : ""}`}
      aria-labelledby="dependency-title"
    >
      <header className="card-header">
        <div>
          <span className="eyebrow">Dependency map</span>
          <h3 id="dependency-title">What is blocking the payment?</h3>
        </div>
        {firstAttention ? (
          <LabelChip tone="warning">
            {firstAttention.label}{" "}
            {firstAttention.status === "PENDING" ? "is waiting" : "needs action"}
          </LabelChip>
        ) : (
          <LabelChip tone="success">Visible prerequisites clear</LabelChip>
        )}
      </header>
      <div className="dependency-graph" aria-hidden="true">
        {nodes.map((node, index) => (
          <div className="dependency-graph__step" key={node.id}>
            <div
              className={`dependency-node dependency-node--${node.status.toLowerCase().replace("_", "-")}`}
            >
              <span className="dependency-node__icon">{iconFor(node.status)}</span>
              <span>
                <strong>{node.label}</strong>
                <small>{node.detail}</small>
              </span>
            </div>
            {index < nodes.length - 1 && <ArrowDown className="dependency-arrow" size={20} />}
          </div>
        ))}
      </div>
      <ol className="dependency-list sr-only">
        {nodes.map((node) => (
          <li key={node.id}>
            {node.label}: {node.status}. {node.detail}
          </li>
        ))}
      </ol>
      <footer className="dependency-legend">
        <span>
          <i className="legend-dot legend-dot--good" />
          Verified
        </span>
        <span>
          <i className="legend-dot legend-dot--blocked" />
          Needs action
        </span>
        <span>
          <i className="legend-dot legend-dot--pending" />
          Processing
        </span>
        <span>
          <i className="legend-dot legend-dot--idle" />
          Not started
        </span>
      </footer>
    </section>
  );
}
