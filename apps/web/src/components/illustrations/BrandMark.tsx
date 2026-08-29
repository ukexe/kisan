import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";

export function BrandMark(props: IllustrationProps) {
  return (
    <IllustrationFrame {...props} name="brand-mark" viewBox="0 0 64 64" width={64} height={64}>
      <rect x="4" y="4" width="56" height="56" rx="17" fill={c.primarySoft} />
      <path
        d="M17 46V31c0-11 7-18 18-18h11"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeWidth="7"
      />
      <path
        d="M25 48c2-12 10-19 23-22-1 12-8 21-21 23"
        fill={c.warmSoft}
        stroke={c.warm}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      />
      <path
        d="M45 13v12h12"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      />
    </IllustrationFrame>
  );
}

export default BrandMark;
