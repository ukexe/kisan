import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { Desk, Person, SceneCanvas } from "./ScenePrimitives";

export function HelpSourceGuideIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="help-source-guide"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.help} />
      <g transform="translate(35 58)">
        <path
          d="M0 18c31-8 52-4 70 10v105c-18-14-39-18-70-10Zm140 0c-31-8-52-4-70 10v105c18-14 39-18 70-10Z"
          fill={c.surface}
          stroke={c.ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <path
          d="M70 28v105M15 46c17-3 30-1 42 5M15 64c17-3 30-1 42 5m26-18c13-6 27-8 43-5M83 69c13-6 27-8 43-5"
          fill="none"
          stroke={c.help}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <rect
          x="14"
          y="0"
          width="29"
          height="24"
          rx="5"
          fill={c.helpSoft}
          stroke={c.help}
          strokeWidth="2"
        />
        <circle cx="28" cy="12" r="5" fill={c.help} />
        <rect
          x="97"
          y="2"
          width="29"
          height="22"
          rx="5"
          fill={c.warmSoft}
          stroke={c.warm}
          strokeWidth="2"
        />
        <path d="M104 13h15" stroke={c.warm} strokeLinecap="round" strokeWidth="3" />
      </g>
      <path
        d="M183 126h27m-8-8 9 8-9 8"
        fill="none"
        stroke={c.help}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <Desk x={211} y={146} accent={c.help} />
      <Person x={256} y={144} scale={0.58} facing="left" shirt={c.discovery} skin={c.skinAlt} />
    </IllustrationFrame>
  );
}

export default HelpSourceGuideIllustration;
