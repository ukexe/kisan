import type { ReactNode } from "react";
import { illustrationColor as c } from "./IllustrationFrame";

const line = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function SceneCanvas({ tone = c.primarySoft }: { tone?: string }) {
  return (
    <>
      <rect x="8" y="8" width="304" height="224" rx="28" fill={c.surfaceMuted} />
      <path d="M31 205H289" stroke={c.border} strokeWidth="2" opacity=".55" {...line} />
      <path d="M272 27h17v17" stroke={tone} strokeWidth="7" {...line} />
    </>
  );
}

export function Person({
  x,
  y,
  scale = 1,
  shirt = c.primary,
  skin = c.skin,
  facing = "right",
  children,
}: {
  x: number;
  y: number;
  scale?: number;
  shirt?: string;
  skin?: string;
  facing?: "left" | "right";
  children?: ReactNode;
}) {
  const horizontalScale = facing === "left" ? -scale : scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${horizontalScale} ${scale})`}>
      <path
        d="M-27 24c2-31 12-47 28-47 17 0 27 16 29 47Z"
        {...line}
        fill={shirt}
        stroke={c.ink}
        strokeWidth="2.5"
      />
      <circle cx="0" cy="-39" r="15" fill={skin} stroke={c.ink} strokeWidth="2.5" />
      <path
        d="M-14-43c4-15 24-17 30-2-9-1-16-5-21-11-2 7-8 11-15 12"
        {...line}
        fill={c.ink}
        stroke={c.ink}
        strokeWidth="2"
      />
      <path d="M-6-34c5 3 10 3 14 0" stroke={c.ink} strokeWidth="2" {...line} />
      <path d="M-21-7 1 6 25-10" stroke={skin} strokeWidth="9" {...line} />
      <path d="M-15-18c7 8 18 11 31 8" stroke={c.warm} strokeWidth="3" {...line} />
      {children}
    </g>
  );
}

export function FeaturePhone({
  x,
  y,
  accent = c.primary,
}: {
  x: number;
  y: number;
  accent?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width="54"
        height="88"
        rx="10"
        fill={c.surfaceStrong}
        stroke={c.ink}
        strokeWidth="2.5"
      />
      <rect x="7" y="11" width="40" height="38" rx="4" fill={c.surface} />
      <path d="M14 22h26M14 32h18" stroke={accent} strokeWidth="3" {...line} />
      <circle cx="27" cy="65" r="7" fill={c.warm} />
      <path d="M13 78h28" stroke={c.onStrong} strokeWidth="3" {...line} />
    </g>
  );
}

export function BrowserPanel({
  x,
  y,
  width = 112,
  accent = c.primary,
}: {
  x: number;
  y: number;
  width?: number;
  accent?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={width} height="82" rx="10" fill={c.surface} stroke={c.ink} strokeWidth="2.5" />
      <path d={`M0 18h${width}`} stroke={c.border} strokeWidth="2" />
      <circle cx="10" cy="9" r="2.5" fill={accent} />
      <circle cx="19" cy="9" r="2.5" fill={c.warm} />
      <rect x="12" y="31" width={width - 24} height="14" rx="5" fill={c.surfaceMuted} />
      <path
        d={`M18 57h${width - 36}M18 68h${Math.max(24, width - 58)}`}
        stroke={accent}
        strokeWidth="3"
        {...line}
      />
    </g>
  );
}

export function PaperCard({
  x,
  y,
  width,
  height,
  accent = c.primary,
  folded = false,
  children,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  accent?: string;
  folded?: boolean;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx="9"
        fill={c.surface}
        stroke={c.ink}
        strokeWidth="2.5"
      />
      <path d={`M12 15h${Math.max(16, width - 32)}`} stroke={accent} strokeWidth="5" {...line} />
      {folded && (
        <path
          d={`M${width - 22} 0v22h22`}
          {...line}
          fill={c.surfaceMuted}
          stroke={c.ink}
          strokeWidth="2"
        />
      )}
      {children}
    </g>
  );
}

export function Folder({
  x,
  y,
  width = 92,
  accent = c.registration,
}: {
  x: number;
  y: number;
  width?: number;
  accent?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M0 16h${Math.round(width * 0.36)}l9-11h${Math.round(width * 0.32)}l9 11h${Math.round(width * 0.22)}v58H0Z`}
        {...line}
        fill={c.surface}
        stroke={c.ink}
        strokeWidth="2.5"
      />
      <path
        d={`M12 34h${width - 24}M12 47h${Math.round(width * 0.56)}`}
        stroke={accent}
        strokeWidth="4"
        {...line}
      />
    </g>
  );
}

export function CheckMark({
  x,
  y,
  size = 18,
  color = c.success,
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <path
      d={`M${x} ${y + size * 0.52}l${size * 0.32} ${size * 0.32}L${x + size} ${y}`}
      stroke={color}
      strokeWidth="4"
      {...line}
    />
  );
}

export function Desk({ x, y, accent = c.help }: { x: number; y: number; accent?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="90" height="14" rx="5" fill={accent} stroke={c.ink} strokeWidth="2.5" />
      <path d="M10 14v54m70-54v54" stroke={c.ink} strokeWidth="5" {...line} />
      <rect
        x="20"
        y="-34"
        width="50"
        height="31"
        rx="5"
        fill={c.surface}
        stroke={c.ink}
        strokeWidth="2"
      />
      <path d="M29-23h31M29-13h20" stroke={accent} strokeWidth="3" {...line} />
    </g>
  );
}

export function ActorCanvas({
  children,
  tone = c.primarySoft,
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <>
      <rect x="6" y="6" width="148" height="148" rx="34" fill={tone} />
      <path d="M24 132h112" stroke={c.border} strokeWidth="2" opacity=".6" {...line} />
      {children}
    </>
  );
}
