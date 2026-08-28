import type { GeographyNode } from "../lib/citizenApi";
import { formatDisplayNumber } from "../lib/format";

export default function SyntheticGeographyMap({
  nodes,
  parentId,
  selectedId,
  onSelect,
}: {
  nodes: GeographyNode[];
  parentId?: string;
  selectedId?: string;
  onSelect: (node: GeographyNode) => void;
}) {
  const visible = nodes.filter((node) =>
    parentId ? node.parentId === parentId : node.level === "STATE",
  );

  if (visible.length === 0) {
    return (
      <div className="synthetic-map-empty" role="status">
        No lower-level synthetic map is available here. Use the list summary.
      </div>
    );
  }
  const compact = visible.length <= 2;

  return (
    <div className="synthetic-geography-map">
      <svg
        viewBox={compact ? "0 0 720 240" : "0 0 720 420"}
        aria-labelledby="synthetic-map-title synthetic-map-description"
      >
        <title id="synthetic-map-title">Synthetic beneficiary coverage map</title>
        <desc id="synthetic-map-description">
          A schematic, non-geographic set of selectable administrative areas. The same information
          is available in the adjacent list.
        </desc>
        {visible.map((node, index) => {
          const columns = visible.length === 1 ? 1 : visible.length <= 4 ? 2 : 3;
          const column = index % columns;
          const row = Math.floor(index / columns);
          const width = columns === 1 ? 670 : columns === 2 ? 310 : 205;
          const x = 25 + column * (width + (columns === 1 ? 0 : 20));
          const y = (compact ? 42 : 28) + row * 175;
          const selected = node.geographyId === selectedId;
          return (
            <a
              key={node.geographyId}
              href={`#${node.geographyId}`}
              aria-label={`${node.name}, ${safeCount(node.beneficiaryCount)} synthetic beneficiaries`}
              className={selected ? "is-selected" : ""}
              onClick={(event) => {
                event.preventDefault();
                onSelect(node);
              }}
            >
              <rect x={x} y={y} width={width} height="145" rx="24" />
              <text x={x + 20} y={y + 38} className="map-area-name">
                {node.name}
              </text>
              <text x={x + 20} y={y + 78} className="map-area-count">
                {safeCount(node.beneficiaryCount)}
              </text>
              <text x={x + 20} y={y + 106} className="map-area-label">
                SYNTHETIC BENEFICIARIES
              </text>
              <text x={x + 20} y={y + 130} className="map-area-trend">
                {node.trendPercent >= 0 ? "+" : ""}
                {node.trendPercent}% demo trend
              </text>
            </a>
          );
        })}
      </svg>
      <p>
        Schematic only — shapes do not represent political or administrative boundaries. All names
        and counts are fictional.
      </p>
    </div>
  );
}

function safeCount(value: number): string {
  return value < 20 ? "count suppressed" : formatDisplayNumber(value);
}
