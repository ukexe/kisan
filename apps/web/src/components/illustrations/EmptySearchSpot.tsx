import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";

export function EmptySearchSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="empty-search"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <rect x="6" y="6" width="148" height="148" rx="34" fill={c.surfaceMuted} />
      <rect
        x="26"
        y="34"
        width="77"
        height="25"
        rx="7"
        fill={c.surface}
        stroke={c.border}
        strokeWidth="2.5"
      />
      <rect
        x="26"
        y="68"
        width="62"
        height="25"
        rx="7"
        fill={c.surface}
        stroke={c.border}
        strokeWidth="2.5"
      />
      <circle cx="98" cy="81" r="28" fill={c.helpSoft} stroke={c.help} strokeWidth="4" />
      <path d="m117 102 20 20" stroke={c.help} strokeLinecap="round" strokeWidth="7" />
      <path
        d="M49 124h43m-34-10-10 10 10 10"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    </IllustrationFrame>
  );
}

export default EmptySearchSpot;
