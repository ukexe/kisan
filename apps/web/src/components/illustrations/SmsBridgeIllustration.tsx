import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { BrowserPanel, FeaturePhone, SceneCanvas } from "./ScenePrimitives";

export function SmsBridgeIllustration(props: IllustrationProps) {
  return (
    <IllustrationFrame {...props} name="sms-bridge" viewBox="0 0 320 240" width={320} height={240}>
      <SceneCanvas tone={c.help} />
      <FeaturePhone x={34} y={74} accent={c.discovery} />
      <BrowserPanel x={173} y={77} width={112} accent={c.help} />
      <path
        d="M92 101h28c11 0 11-21 22-21h12m-62 55h28c11 0 11 21 22 21h12"
        fill="none"
        stroke={c.discovery}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <path
        d="m147 73 8 7-8 7m-2 62 8 7-8 7"
        fill="none"
        stroke={c.discovery}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="M158 59c22 7 28 19 28 37v24c0 25-12 39-28 50-16-11-28-25-28-50V96c0-18 6-30 28-37Z"
        fill={c.primarySoft}
        stroke={c.primary}
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <path
        d="M146 104h25v18h-17l-8 6 2-6h-2Z"
        fill={c.surface}
        stroke={c.primary}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path d="M151 111h15" stroke={c.primary} strokeLinecap="round" strokeWidth="3" />
      <path d="M164 80h40" stroke={c.help} strokeLinecap="round" strokeWidth="4" />
      <path
        d="m197 73 8 7-8 7"
        fill="none"
        stroke={c.help}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path d="M173 160h-9" stroke={c.warm} strokeLinecap="round" strokeWidth="4" />
    </IllustrationFrame>
  );
}

export default SmsBridgeIllustration;
