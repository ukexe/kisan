import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { CheckMark } from "./ScenePrimitives";

export function SuccessReceiptSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="success-receipt"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <rect x="6" y="6" width="148" height="148" rx="34" fill={c.primarySoft} />
      <path
        d="M59 24h58v86l-8-6-8 6-8-6-8 6-8-6-8 6-10-7Z"
        fill={c.surface}
        stroke={c.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path d="M73 47h31M73 61h24" stroke={c.border} strokeLinecap="round" strokeWidth="4" />
      <circle cx="88" cy="83" r="16" fill={c.primarySoft} />
      <CheckMark x={78} y={75} size={20} />
      <path
        d="M19 118c19-1 30-10 41-14 8-3 14 3 12 10l24-10c9-3 15 8 8 14l-25 20H47c-12 0-21-5-28-11Z"
        fill={c.skinAlt}
        stroke={c.ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
    </IllustrationFrame>
  );
}

export default SuccessReceiptSpot;
