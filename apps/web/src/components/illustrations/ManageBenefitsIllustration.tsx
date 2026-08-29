import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { SceneCanvas } from "./ScenePrimitives";

export function ManageBenefitsIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="manage-benefits"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.warning} />
      <path
        d="M99 78 137 105m84-27-38 27M99 164l38-27m84 27-38-27"
        stroke={c.warning}
        strokeLinecap="round"
        strokeWidth="3.5"
      />
      <g transform="translate(35 38)">
        <rect
          width="74"
          height="64"
          rx="9"
          fill={c.paymentsSoft}
          stroke={c.payments}
          strokeWidth="2.5"
        />
        <path
          d="M15 19h43M15 33h30M15 47h38"
          stroke={c.payments}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
      <g transform="translate(211 38)">
        <rect
          width="74"
          height="64"
          rx="9"
          fill={c.warningSoft}
          stroke={c.warning}
          strokeWidth="2.5"
        />
        <path
          d="M15 19h43M15 33h30M15 47h38"
          stroke={c.warning}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
      <g transform="translate(35 140)">
        <rect
          width="74"
          height="64"
          rx="9"
          fill={c.grievanceSoft}
          stroke={c.grievance}
          strokeWidth="2.5"
        />
        <path
          d="M15 19h43M15 33h30M15 47h38"
          stroke={c.grievance}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
      <g transform="translate(211 140)">
        <rect
          width="74"
          height="64"
          rx="9"
          fill={c.registrationSoft}
          stroke={c.registration}
          strokeWidth="2.5"
        />
        <path
          d="M15 19h43M15 33h30M15 47h38"
          stroke={c.registration}
          strokeLinecap="round"
          strokeWidth="3.5"
        />
      </g>
      <circle cx="160" cy="121" r="42" fill={c.surface} stroke={c.warning} strokeWidth="3" />
      <path
        d="M136 103h22l7-8h19v42h-48Z"
        fill={c.warningSoft}
        stroke={c.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <circle cx="176" cy="129" r="11" fill={c.surface} stroke={c.warning} strokeWidth="3" />
      <path d="m184 137 10 10" stroke={c.warning} strokeLinecap="round" strokeWidth="4" />
    </IllustrationFrame>
  );
}

export default ManageBenefitsIllustration;
