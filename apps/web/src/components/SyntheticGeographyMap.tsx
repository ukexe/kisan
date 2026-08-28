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
  const layouts = mapLayouts(visible.length);

  return (
    <div className="synthetic-geography-map">
      <svg viewBox="0 0 720 430" aria-labelledby="synthetic-map-title synthetic-map-description">
        <title id="synthetic-map-title">Synthetic beneficiary coverage map</title>
        <desc id="synthetic-map-description">
          A schematic, non-geographic set of selectable administrative areas. The same information
          is available in the adjacent list.
        </desc>
        <path
          className="map-country-silhouette"
          d="M364 24c22 13 39 33 36 55 27 9 41 31 31 52 27 18 30 42 11 62 12 29-3 54-26 69-2 32-17 55-37 76l-20 59-22-54c-22-18-38-42-33-71-27-15-39-39-25-65-19-23-14-51 10-68-9-25 5-48 31-57 2-27 18-48 44-58Z"
        />
        <path className="map-river-line" d="M70 323c92-57 153-48 233-2 81 47 179 52 348-33" />
        {visible.map((node, index) => {
          const layout = layouts[index] ?? layouts[layouts.length - 1];
          if (!layout) return null;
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
              <path
                className={`map-region-shape map-region-shape--${(index % 6) + 1}`}
                d={layout.path}
              />
              <circle className="map-region-pin-halo" cx={layout.pinX} cy={layout.pinY} r="17" />
              <circle className="map-region-pin" cx={layout.pinX} cy={layout.pinY} r="7" />
              <text x={layout.textX} y={layout.textY} className="map-area-name">
                {node.name}
              </text>
              <text x={layout.textX} y={layout.textY + 34} className="map-area-count">
                {safeCount(node.beneficiaryCount)}
              </text>
              <text x={layout.textX} y={layout.textY + 56} className="map-area-label">
                SYNTHETIC BENEFICIARIES
              </text>
              <text x={layout.textX} y={layout.textY + 78} className="map-area-trend">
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

interface MapLayout {
  path: string;
  textX: number;
  textY: number;
  pinX: number;
  pinY: number;
}

function mapLayouts(count: number): MapLayout[] {
  if (count === 1) {
    return [
      {
        path: "M75 82C130 42 570 40 641 91c41 30 33 188-22 222-84 50-466 48-548-3C22 280 22 119 75 82Z",
        textX: 102,
        textY: 150,
        pinX: 592,
        pinY: 116,
      },
    ];
  }
  if (count === 2) {
    return [
      {
        path: "M44 76C90 37 270 42 322 83c38 30 28 174-21 207-61 41-209 39-265-8C4 255 7 107 44 76Z",
        textX: 67,
        textY: 134,
        pinX: 285,
        pinY: 102,
      },
      {
        path: "M398 91c55-49 223-45 275 5 35 34 27 173-15 208-57 47-215 48-273 5-43-32-35-176 13-218Z",
        textX: 416,
        textY: 149,
        pinX: 638,
        pinY: 116,
      },
    ];
  }
  const cells = [
    { x: 31, y: 54 },
    { x: 257, y: 42 },
    { x: 483, y: 58 },
    { x: 31, y: 225 },
    { x: 257, y: 224 },
    { x: 483, y: 225 },
  ];
  return cells.slice(0, Math.min(count, cells.length)).map(({ x, y }) => ({
    path: `M${x + 16} ${y + 14}c32-26 158-23 187 8 23 24 16 116-12 140-34 28-147 28-181-2-24-22-20-121 6-146Z`,
    textX: x + 28,
    textY: y + 63,
    pinX: x + 180,
    pinY: y + 38,
  }));
}

function safeCount(value: number): string {
  return value < 20 ? "count suppressed" : formatDisplayNumber(value);
}
