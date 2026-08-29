import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { Person, SceneCanvas } from "./ScenePrimitives";

export function RecoveryRouteIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="recovery-route"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.warning} />
      <circle cx="52" cy="120" r="18" fill={c.warningSoft} stroke={c.warning} strokeWidth="3" />
      <path d="M52 108v13m0 8h.1" stroke={c.warning} strokeLinecap="round" strokeWidth="4" />
      <path
        d="M70 120h24c12 0 12-50 26-50h24m-50 50c12 0 12 50 26 50h24"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="m136 63 8 7-8 7m0 86 8 7-8 7"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <g transform="translate(146 42)">
        <rect width="78" height="58" rx="9" fill={c.surface} stroke={c.ink} strokeWidth="2.5" />
        <path d="M8 42h62M15 42v12m48-12v12" stroke={c.ink} strokeLinecap="round" strokeWidth="4" />
        <Person x={39} y={39} scale={0.52} shirt={c.discovery} skin={c.skinAlt} />
      </g>
      <g transform="translate(146 141)">
        <path
          d="M3 22 39 3l36 19M9 22h60M16 23v30m15-30v30m16-30v30m15-30v30M8 55h62"
          fill="none"
          stroke={c.ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <rect
          x="51"
          y="5"
          width="23"
          height="15"
          rx="4"
          fill={c.paymentsSoft}
          stroke={c.payments}
          strokeWidth="2"
        />
      </g>
      <path
        d="M226 71h14c13 0 13 49 26 49m-40 50h14c13 0 13-50 26-50"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <circle cx="273" cy="120" r="24" fill={c.primarySoft} stroke={c.primary} strokeWidth="3" />
      <path
        d="M261 120a12 12 0 0 1 20-9m0-5v8h-8m12 6a12 12 0 0 1-20 9m0 5v-8h8"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.5"
      />
    </IllustrationFrame>
  );
}

export default RecoveryRouteIllustration;
