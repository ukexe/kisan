import {
  illustrationColor as c,
  IllustrationFrame,
  type IllustrationProps,
} from "./IllustrationFrame";
import { CheckMark } from "./ScenePrimitives";

export function DocumentCheckSpot(props: IllustrationProps) {
  return (
    <IllustrationFrame
      {...props}
      name="document-check"
      viewBox="0 0 160 160"
      width={160}
      height={160}
    >
      <rect x="6" y="6" width="148" height="148" rx="34" fill={c.primarySoft} />
      <path
        d="M35 43h69l22 22v65H35Z"
        fill={c.surfaceMuted}
        stroke={c.border}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M48 29h60l19 19v75H48Z"
        fill={c.surface}
        stroke={c.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M108 29v20h19"
        fill={c.surfaceMuted}
        stroke={c.ink}
        strokeLinejoin="round"
        strokeWidth="2.5"
      />
      <path
        d="M67 65h39M67 87h39M67 109h29"
        stroke={c.registration}
        strokeLinecap="round"
        strokeWidth="4"
      />
      <CheckMark x={54} y={58} size={10} />
      <CheckMark x={54} y={80} size={10} />
      <CheckMark x={54} y={102} size={10} />
    </IllustrationFrame>
  );
}

export default DocumentCheckSpot;
