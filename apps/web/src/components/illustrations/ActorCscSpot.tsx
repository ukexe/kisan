import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, Person } from "./ScenePrimitives";

export function ActorCscSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame {...props} name="actor-csc" viewBox="0 0 160 160" width={160} height={160}>
      <ActorCanvas tone={c.discoverySoft}>
        <Person x={78} y={119} scale={0.92} shirt={c.discovery} skin={c.skinAlt} />
        <rect
          x="31"
          y="112"
          width="99"
          height="13"
          rx="5"
          fill={c.discovery}
          stroke={c.ink}
          strokeWidth="2.5"
        />
        <path d="M40 125v18m81-18v18" stroke={c.ink} strokeLinecap="round" strokeWidth="4" />
        <rect
          x="93"
          y="68"
          width="43"
          height="33"
          rx="5"
          fill={c.surface}
          stroke={c.ink}
          strokeWidth="2"
        />
        <path d="M101 79h27M101 89h18" stroke={c.discovery} strokeLinecap="round" strokeWidth="3" />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorCscSpot;
