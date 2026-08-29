import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, Person } from "./ScenePrimitives";

export function ActorReviewerSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="actor-reviewer"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <ActorCanvas tone={c.helpSoft}>
        <Person x={80} y={119} scale={0.94} shirt={c.help} skin={c.skinAlt}>
          <circle cx="-6" cy="-39" r="5" fill="none" stroke={c.ink} strokeWidth="1.8" />
          <circle cx="7" cy="-39" r="5" fill="none" stroke={c.ink} strokeWidth="1.8" />
          <path d="M-1-39h3" stroke={c.ink} strokeWidth="1.8" />
        </Person>
        <path
          d="M32 93h96l-9 35H41Z"
          fill={c.surfaceStrong}
          stroke={c.ink}
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        <circle cx="80" cy="109" r="6" fill={c.help} />
        <path d="M22 130h116" stroke={c.ink} strokeLinecap="round" strokeWidth="5" />
        <rect
          x="113"
          y="35"
          width="27"
          height="42"
          rx="5"
          fill={c.surface}
          stroke={c.help}
          strokeWidth="2"
        />
        <path
          d="M120 47h13M120 58h13M120 68h8"
          stroke={c.help}
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorReviewerSpot;
