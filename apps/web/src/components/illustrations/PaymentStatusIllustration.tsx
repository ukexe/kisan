import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { CheckMark, PaperCard, SceneCanvas } from "./ScenePrimitives";

export function PaymentStatusIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="payment-status"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.payments} />
      <PaperCard x={38} y={55} width={96} height={118} accent={c.payments} folded>
        <rect x="15" y="31" width="66" height="31" rx="6" fill={c.paymentsSoft} />
        <path d="M20 80h57M20 95h43" stroke={c.payments} strokeLinecap="round" strokeWidth="4" />
        <CheckMark x={57} y={37} size={15} />
      </PaperCard>
      <path
        d="M139 113h112"
        fill="none"
        stroke={c.payments}
        strokeDasharray="7 8"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <circle cx="159" cy="113" r="10" fill={c.surface} stroke={c.payments} strokeWidth="4" />
      <circle cx="199" cy="113" r="10" fill={c.paymentsSoft} stroke={c.payments} strokeWidth="4" />
      <circle cx="239" cy="113" r="10" fill={c.surface} stroke={c.payments} strokeWidth="4" />
      <g transform="translate(204 50)">
        <path
          d="M0 30 38 8l38 22M8 30h60M15 31v34m15-34v34m16-34v34m15-34v34M7 67h62"
          fill="none"
          stroke={c.ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        />
        <rect
          x="18"
          y="75"
          width="49"
          height="45"
          rx="6"
          fill={c.surface}
          stroke={c.ink}
          strokeWidth="2.5"
        />
        <path d="M27 88h31M27 101h20" stroke={c.payments} strokeLinecap="round" strokeWidth="3" />
      </g>
      <path
        d="M239 128v24h-16"
        fill="none"
        stroke={c.payments}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="m229 145-7 7 7 7"
        fill="none"
        stroke={c.payments}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    </IllustrationFrame>
  );
}

export default PaymentStatusIllustration;
