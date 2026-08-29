import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { PaperCard, Person, SceneCanvas } from "./ScenePrimitives";

export function SafetyBoundaryIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="safety-boundary"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.primary} />
      <rect
        x="78"
        y="34"
        width="164"
        height="171"
        rx="30"
        fill={c.primarySoft}
        stroke={c.primary}
        strokeDasharray="8 7"
        strokeWidth="3"
      />
      <Person x={118} y={186} scale={0.9} shirt={c.primary} skin={c.skinAlt} />
      <PaperCard x={150} y={72} width={67} height={91} accent={c.primary}>
        <circle cx="21" cy="43" r="8" fill={c.warmSoft} stroke={c.warm} strokeWidth="2" />
        <path
          d="M36 39h18M36 49h13M15 66h39"
          stroke={c.primary}
          strokeLinecap="round"
          strokeWidth="3"
        />
      </PaperCard>
      <path d="M137 137h13" stroke={c.primary} strokeLinecap="round" strokeWidth="4" />
      <g transform="translate(22 51)">
        <rect width="40" height="34" rx="7" fill={c.surface} stroke={c.border} strokeWidth="2.5" />
        <path d="M10 12h20M10 22h13" stroke={c.muted} strokeLinecap="round" strokeWidth="3" />
      </g>
      <g transform="translate(257 47)">
        <path
          d="M2 17 21 6l19 11M7 17h28M11 18v20m10-20v20m10-20v20M6 40h30"
          fill="none"
          stroke={c.border}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
      </g>
      <g transform="translate(257 150)">
        <rect width="42" height="40" rx="8" fill={c.surface} stroke={c.border} strokeWidth="2.5" />
        <circle cx="21" cy="15" r="6" fill={c.surfaceMuted} stroke={c.muted} strokeWidth="2" />
        <path
          d="M10 32c2-8 6-12 11-12s9 4 11 12"
          fill="none"
          stroke={c.muted}
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </g>
      <path
        d="M63 68h15m164-1h15m-15 103h15"
        stroke={c.border}
        strokeDasharray="4 5"
        strokeLinecap="round"
        strokeWidth="2.5"
      />
    </IllustrationFrame>
  );
}

export default SafetyBoundaryIllustration;
