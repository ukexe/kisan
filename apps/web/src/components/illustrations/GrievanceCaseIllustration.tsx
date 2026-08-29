import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { Desk, Folder, Person, SceneCanvas } from "./ScenePrimitives";

export function GrievanceCaseIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="grievance-case"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.grievance} />
      <Person x={57} y={204} scale={0.9} shirt={c.grievance} />
      <Folder x={93} y={94} width={84} accent={c.grievance} />
      <g transform="translate(99 44)">
        <rect
          x="0"
          y="7"
          width="34"
          height="30"
          rx="5"
          fill={c.surface}
          stroke={c.grievance}
          strokeWidth="2"
        />
        <rect
          x="43"
          y="0"
          width="34"
          height="37"
          rx="5"
          fill={c.grievanceSoft}
          stroke={c.grievance}
          strokeWidth="2"
        />
        <path
          d="M8 18h18M8 27h13M51 13h18M51 23h13"
          stroke={c.grievance}
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </g>
      <path
        d="M179 126h35m-8-8 9 8-9 8"
        fill="none"
        stroke={c.grievance}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <Desk x={210} y={137} accent={c.grievance} />
      <Person x={255} y={135} scale={0.55} facing="left" shirt={c.help} skin={c.skinAlt} />
      <g transform="translate(178 51)">
        <path
          d="M12 8h39v42H12Zm-8 8v42h39"
          fill={c.surface}
          stroke={c.ink}
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <circle
          cx="51"
          cy="55"
          r="11"
          fill={c.grievanceSoft}
          stroke={c.grievance}
          strokeWidth="3"
        />
        <path d="m59 63 10 10" stroke={c.grievance} strokeLinecap="round" strokeWidth="4" />
      </g>
    </IllustrationFrame>
  );
}

export default GrievanceCaseIllustration;
