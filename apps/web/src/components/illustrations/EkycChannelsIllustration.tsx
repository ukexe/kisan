import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { Person, SceneCanvas } from "./ScenePrimitives";

export function EkycChannelsIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="ekyc-channels"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.profile} />
      <rect
        x="24"
        y="48"
        width="80"
        height="128"
        rx="14"
        fill={c.surface}
        stroke={c.profile}
        strokeWidth="2.5"
      />
      <rect
        x="45"
        y="67"
        width="38"
        height="70"
        rx="8"
        fill={c.surfaceStrong}
        stroke={c.ink}
        strokeWidth="2"
      />
      <rect x="50" y="76" width="28" height="35" rx="4" fill={c.profileSoft} />
      <circle cx="57" cy="94" r="3" fill={c.profile} />
      <circle cx="64" cy="94" r="3" fill={c.profile} />
      <circle cx="71" cy="94" r="3" fill={c.profile} />
      <circle cx="64" cy="124" r="4" fill={c.warm} />
      <rect
        x="120"
        y="48"
        width="80"
        height="128"
        rx="14"
        fill={c.surface}
        stroke={c.discovery}
        strokeWidth="2.5"
      />
      <path
        d="M132 129h56m-49 0v24m42-24v24"
        stroke={c.ink}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <Person x={160} y={127} scale={0.7} shirt={c.discovery} skin={c.skinAlt} />
      <rect
        x="216"
        y="48"
        width="80"
        height="128"
        rx="14"
        fill={c.surface}
        stroke={c.help}
        strokeWidth="2.5"
      />
      <rect
        x="237"
        y="64"
        width="38"
        height="78"
        rx="9"
        fill={c.surfaceStrong}
        stroke={c.ink}
        strokeWidth="2"
      />
      <circle cx="256" cy="75" r="3" fill={c.help} />
      <path
        d="M246 92v-7h7m13 0h7v7m0 27v7h-7m-13 0h-7v-7"
        fill="none"
        stroke={c.help}
        strokeLinecap="round"
        strokeWidth="2.5"
      />
      <circle cx="260" cy="103" r="7" fill={c.skin} />
      <path
        d="M249 119c2-9 6-13 11-13s9 4 11 13"
        fill={c.profileSoft}
        stroke={c.profile}
        strokeWidth="2"
      />
      <path
        d="M64 191h66m24 0h106"
        stroke={c.profile}
        strokeDasharray="7 7"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <circle cx="142" cy="191" r="13" fill={c.warningSoft} stroke={c.warning} strokeWidth="3" />
      <path d="m136 197 12-12" stroke={c.warning} strokeLinecap="round" strokeWidth="3.5" />
    </IllustrationFrame>
  );
}

export default EkycChannelsIllustration;
