import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { SceneCanvas } from "./ScenePrimitives";

export function ServiceTaskBoardIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="service-task-board"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.discovery} />
      <path d="M47 202V45m226 157V45" stroke={c.ink} strokeLinecap="round" strokeWidth="6" />
      <rect
        x="38"
        y="36"
        width="244"
        height="158"
        rx="14"
        fill={c.surface}
        stroke={c.ink}
        strokeWidth="3"
      />
      <rect
        x="54"
        y="52"
        width="72"
        height="54"
        rx="8"
        fill={c.paymentsSoft}
        stroke={c.payments}
        strokeWidth="2.5"
      />
      <path
        d="M67 80h46M74 70h32v20"
        fill="none"
        stroke={c.payments}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <rect
        x="134"
        y="52"
        width="72"
        height="54"
        rx="8"
        fill={c.profileSoft}
        stroke={c.profile}
        strokeWidth="2.5"
      />
      <circle cx="170" cy="73" r="8" fill="none" stroke={c.profile} strokeWidth="3" />
      <path
        d="M155 94c2-10 8-15 15-15s13 5 15 15"
        fill="none"
        stroke={c.profile}
        strokeLinecap="round"
        strokeWidth="3"
      />
      <rect
        x="214"
        y="52"
        width="52"
        height="54"
        rx="8"
        fill={c.registrationSoft}
        stroke={c.registration}
        strokeWidth="2.5"
      />
      <path
        d="M224 70h12l5-6h14v28h-31Z"
        fill="none"
        stroke={c.registration}
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <rect
        x="54"
        y="116"
        width="96"
        height="59"
        rx="8"
        fill={c.grievanceSoft}
        stroke={c.grievance}
        strokeWidth="2.5"
      />
      <path
        d="M68 130h66v25H96l-11 9 2-9H68Z"
        fill="none"
        stroke={c.grievance}
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <rect
        x="158"
        y="116"
        width="108"
        height="59"
        rx="8"
        fill={c.helpSoft}
        stroke={c.help}
        strokeWidth="2.5"
      />
      <path
        d="M177 132c13-4 24-1 35 7v24c-11-8-22-11-35-7Zm70 0c-13-4-24-1-35 7v24c11-8 22-11 35-7Z"
        fill="none"
        stroke={c.help}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <circle cx="282" cy="31" r="9" fill={c.warm} />
    </IllustrationFrame>
  );
}

export default ServiceTaskBoardIllustration;
