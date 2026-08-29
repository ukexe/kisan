import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { FeaturePhone, PaperCard, Person } from "./ScenePrimitives";

export function ServiceGuideIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="service-guide"
      viewBox="0 0 320 220"
      width={320}
      height={220}
    >
      <rect x="8" y="8" width="304" height="204" rx="28" fill={c.surfaceMuted} />
      <path d="M30 188h260" stroke={c.border} strokeWidth="2" opacity=".55" />
      <Person x={72} y={191} scale={1.25} shirt={c.discovery} />
      <FeaturePhone x={105} y={77} accent={c.discovery} />
      <path
        d="M161 116h22c13 0 13-28 27-28h9m-36 28c13 0 13 39 27 39h9"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="m212 81 9 7-9 7m0 53 9 7-9 7"
        fill="none"
        stroke={c.primary}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <PaperCard x={222} y={52} width={68} height={70} accent={c.payments}>
        <circle cx="18" cy="37" r="8" fill={c.paymentsSoft} stroke={c.payments} strokeWidth="2" />
        <path d="M33 34h22M33 44h15" stroke={c.payments} strokeLinecap="round" strokeWidth="3" />
      </PaperCard>
      <PaperCard x={222} y={133} width={68} height={57} accent={c.profile}>
        <circle cx="20" cy="35" r="8" fill={c.profileSoft} stroke={c.profile} strokeWidth="2" />
        <path d="M35 32h20M35 42h13" stroke={c.profile} strokeLinecap="round" strokeWidth="3" />
      </PaperCard>
      <circle cx="286" cy="30" r="9" fill={c.warm} />
    </IllustrationFrame>
  );
}

export default ServiceGuideIllustration;
