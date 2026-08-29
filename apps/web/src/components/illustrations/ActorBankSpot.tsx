import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { ActorCanvas, Person } from "./ScenePrimitives";

export function ActorBankSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame {...props} name="actor-bank" viewBox="0 0 160 160" width={160} height={160}>
      <ActorCanvas tone={c.paymentsSoft}>
        <Person x={82} y={117} scale={0.92} facing="left" shirt={c.payments} />
        <rect
          x="25"
          y="111"
          width="110"
          height="14"
          rx="5"
          fill={c.payments}
          stroke={c.ink}
          strokeWidth="2.5"
        />
        <path d="M35 125v18m90-18v18" stroke={c.ink} strokeLinecap="round" strokeWidth="4" />
        <rect
          x="24"
          y="76"
          width="46"
          height="30"
          rx="5"
          fill={c.surface}
          stroke={c.ink}
          strokeWidth="2"
        />
        <path d="M32 86h30M32 96h20" stroke={c.payments} strokeLinecap="round" strokeWidth="3" />
        <path
          d="M64 97c11-3 18-1 27 6"
          fill="none"
          stroke={c.skin}
          strokeLinecap="round"
          strokeWidth="7"
        />
      </ActorCanvas>
    </IllustrationFrame>
  );
}

export default ActorBankSpot;
