import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, Person } from "./ScenePrimitives";

export function ActorGrievanceDeskSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="actor-grievance-desk"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <ActorCanvas tone={c.grievanceSoft}>
        <Person x={84} y={116} scale={0.9} facing="left" shirt={c.grievance} />
        <rect
          x="23"
          y="111"
          width="114"
          height="14"
          rx="5"
          fill={c.grievance}
          stroke={c.ink}
          strokeWidth="2.5"
        />
        <path d="M34 125v18m92-18v18" stroke={c.ink} strokeLinecap="round" strokeWidth="4" />
        <path
          d="M24 63h52v34H49l-12 9 2-9H24Z"
          fill={c.surface}
          stroke={c.grievance}
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <path d="M34 76h31M34 87h21" stroke={c.grievance} strokeLinecap="round" strokeWidth="3" />
        <path
          d="M100 91h25v20h-25Z"
          fill={c.surface}
          stroke={c.ink}
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorGrievanceDeskSpot;
