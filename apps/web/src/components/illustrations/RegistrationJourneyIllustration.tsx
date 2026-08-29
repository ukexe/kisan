import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { CheckMark, Folder, PaperCard, SceneCanvas } from "./ScenePrimitives";

export function RegistrationJourneyIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="registration-journey"
      viewBox="0 0 320 240"
      width={320}
      height={240}
    >
      <SceneCanvas tone={c.registration} />
      <Folder x={29} y={74} width={79} />
      <path
        d="M115 111h22c12 0 12-40 25-40h22c13 0 13 40 26 40h16c13 0 13 40 26 40h20"
        fill="none"
        stroke={c.registration}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <circle cx="127" cy="111" r="8" fill={c.surface} stroke={c.registration} strokeWidth="3" />
      <circle
        cx="162"
        cy="71"
        r="8"
        fill={c.registrationSoft}
        stroke={c.registration}
        strokeWidth="3"
      />
      <circle cx="197" cy="91" r="8" fill={c.surface} stroke={c.registration} strokeWidth="3" />
      <circle
        cx="225"
        cy="111"
        r="8"
        fill={c.registrationSoft}
        stroke={c.registration}
        strokeWidth="3"
      />
      <circle cx="252" cy="151" r="8" fill={c.surface} stroke={c.registration} strokeWidth="3" />
      <PaperCard x={214} y={39} width={74} height={123} accent={c.registration} folded>
        <path
          d="M16 42h42M16 58h34M16 74h42"
          stroke={c.border}
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle cx="38" cy="99" r="17" fill={c.primarySoft} />
        <CheckMark x={28} y={91} size={20} />
      </PaperCard>
      <path
        d="m273 144 9 7-9 7"
        fill="none"
        stroke={c.registration}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
    </IllustrationFrame>
  );
}

export default RegistrationJourneyIllustration;
