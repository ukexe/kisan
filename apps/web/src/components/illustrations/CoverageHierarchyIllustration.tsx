import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { SceneCanvas } from "./ScenePrimitives";

export function CoverageHierarchyIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="coverage-hierarchy"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.discovery} />
      <path
        d="M83 59v17m20 20v18m20 20v18m20 20v17"
        stroke={c.discovery}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <rect
        x="50"
        y="28"
        width="220"
        height="32"
        rx="10"
        fill={c.surface}
        stroke={c.discovery}
        strokeWidth="3"
      />
      <circle cx="68" cy="44" r="6" fill={c.discoverySoft} stroke={c.discovery} strokeWidth="2" />
      <path d="M83 44h157" stroke={c.border} strokeLinecap="round" strokeWidth="4" />
      <rect
        x="70"
        y="76"
        width="200"
        height="31"
        rx="10"
        fill={c.surface}
        stroke={c.discovery}
        strokeWidth="3"
      />
      <circle cx="88" cy="92" r="6" fill={c.discoverySoft} stroke={c.discovery} strokeWidth="2" />
      <path d="M103 92h137" stroke={c.border} strokeLinecap="round" strokeWidth="4" />
      <rect
        x="90"
        y="114"
        width="180"
        height="31"
        rx="10"
        fill={c.surface}
        stroke={c.discovery}
        strokeWidth="3"
      />
      <circle cx="108" cy="130" r="6" fill={c.discoverySoft} stroke={c.discovery} strokeWidth="2" />
      <path d="M123 130h117" stroke={c.border} strokeLinecap="round" strokeWidth="4" />
      <rect
        x="110"
        y="152"
        width="160"
        height="31"
        rx="10"
        fill={c.surface}
        stroke={c.discovery}
        strokeWidth="3"
      />
      <circle cx="128" cy="168" r="6" fill={c.discoverySoft} stroke={c.discovery} strokeWidth="2" />
      <path d="M143 168h97" stroke={c.border} strokeLinecap="round" strokeWidth="4" />
      <rect
        x="130"
        y="190"
        width="140"
        height="31"
        rx="10"
        fill={c.discoverySoft}
        stroke={c.discovery}
        strokeWidth="3"
      />
      <circle cx="148" cy="206" r="6" fill={c.discovery} />
      <path d="M163 206h77" stroke={c.discovery} strokeLinecap="round" strokeWidth="4" />
      <path
        d="M44 44h-9v162h78"
        fill="none"
        stroke={c.border}
        strokeDasharray="5 7"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </IllustrationFrame>
  );
}

export default CoverageHierarchyIllustration;
