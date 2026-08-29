import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, FeaturePhone, Person } from "./ScenePrimitives";

export function ActorCitizenSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="actor-citizen"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <ActorCanvas tone={c.primarySoft}>
        <Person x={67} y={132} scale={1.12} shirt={c.discovery} />
        <g transform="translate(103 67) scale(.62)">
          <FeaturePhone x={0} y={0} accent={c.primary} />
        </g>
        <path
          d="M85 112c15-2 22-10 27-23"
          fill="none"
          stroke={c.skin}
          strokeLinecap="round"
          strokeWidth="7"
        />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorCitizenSpot;
