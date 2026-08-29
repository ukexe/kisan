import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, Person } from "./ScenePrimitives";

export function ActorLocalOfficeSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="actor-local-office"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <ActorCanvas tone={c.registrationSoft}>
        <rect
          x="98"
          y="30"
          width="42"
          height="55"
          rx="7"
          fill={c.surface}
          stroke={c.registration}
          strokeWidth="2.5"
        />
        <path
          d="M107 44h24M107 56h18M107 68h24"
          stroke={c.registration}
          strokeLinecap="round"
          strokeWidth="3"
        />
        <Person x={65} y={132} scale={1.08} shirt={c.registration} skin={c.skinAlt} />
        <path
          d="M87 111c12 6 18 16 18 30"
          fill="none"
          stroke={c.ink}
          strokeLinecap="round"
          strokeWidth="4"
        />
        <path d="M99 141h12" stroke={c.ink} strokeLinecap="round" strokeWidth="4" />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorLocalOfficeSpot;
