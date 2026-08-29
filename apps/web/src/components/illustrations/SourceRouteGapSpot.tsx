import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";

export function SourceRouteGapSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="source-route-gap"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <rect x="6" y="6" width="148" height="148" rx="34" fill={c.warningSoft} />
      <path
        d="M100 25h31l15 15v69h-46Z"
        fill={c.surface}
        stroke={c.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M131 25v16h15M112 58h22M112 72h16"
        fill="none"
        stroke={c.border}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path d="M18 62h34m18 0h24" stroke={c.warning} strokeLinecap="round" strokeWidth="5" />
      <path d="m55 53 12 18m0-18L55 71" stroke={c.warning} strokeLinecap="round" strokeWidth="4" />
      <path
        d="M34 82v24c0 14 9 22 23 22h42"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeWidth="5"
      />
      <path
        d="m91 119 10 9-10 9"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <circle cx="34" cy="62" r="8" fill={c.surface} stroke={c.warning} strokeWidth="3" />
    </IllustrationFrame>
  );
}

export default SourceRouteGapSpot;
