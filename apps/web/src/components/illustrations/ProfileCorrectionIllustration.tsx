import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { SceneCanvas } from "./ScenePrimitives";

export function ProfileCorrectionIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="profile-correction"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.profile} />
      <g transform="translate(35 53)">
        <rect width="99" height="130" rx="13" fill={c.surface} stroke={c.ink} strokeWidth="2.5" />
        <circle cx="49" cy="38" r="20" fill={c.profileSoft} />
        <circle cx="49" cy="33" r="9" fill={c.skin} stroke={c.ink} strokeWidth="2" />
        <path
          d="M33 54c3-12 8-18 16-18s14 6 17 18"
          fill={c.profile}
          stroke={c.ink}
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path
          d="M20 79h60M20 94h45M20 109h54"
          stroke={c.border}
          strokeLinecap="round"
          strokeWidth="4"
        />
      </g>
      <path
        d="M145 119h27m-8-9 9 9-9 9"
        fill="none"
        stroke={c.profile}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <g transform="translate(185 42)">
        <rect
          width="101"
          height="142"
          rx="13"
          fill={c.surface}
          stroke={c.profile}
          strokeWidth="3"
        />
        <circle cx="50" cy="40" r="21" fill={c.profileSoft} />
        <circle cx="50" cy="34" r="9" fill={c.skinAlt} stroke={c.ink} strokeWidth="2" />
        <path
          d="M34 56c3-12 8-18 16-18s14 6 17 18"
          fill={c.discovery}
          stroke={c.ink}
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <rect x="18" y="77" width="65" height="14" rx="5" fill={c.profileSoft} />
        <path
          d="M22 84h43M18 105h64M18 121h47"
          stroke={c.profile}
          strokeLinecap="round"
          strokeWidth="4"
        />
      </g>
      <path
        d="m238 202 39-39 12 12-39 39-18 5Z"
        fill={c.warmSoft}
        stroke={c.warm}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
    </IllustrationFrame>
  );
}

export default ProfileCorrectionIllustration;
