import { lazy, Suspense } from "react";
import type { IllustrationKey } from "../lib/uiManifest";
import { IllustrationFrame } from "./illustrations/IllustrationFrame";

export type ServiceIllustrationKind = IllustrationKey | "success";

const serviceScenes = {
  "service-guide": {
    Scene: lazy(() => import("./illustrations/ServiceGuideIllustration")),
    height: 220,
    viewBox: "0 0 320 220",
    width: 320,
  },
  "payment-status": {
    Scene: lazy(() => import("./illustrations/PaymentStatusIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "recovery-route": {
    Scene: lazy(() => import("./illustrations/RecoveryRouteIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "service-task-board": {
    Scene: lazy(() => import("./illustrations/ServiceTaskBoardIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "profile-correction": {
    Scene: lazy(() => import("./illustrations/ProfileCorrectionIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "registration-journey": {
    Scene: lazy(() => import("./illustrations/RegistrationJourneyIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "grievance-case": {
    Scene: lazy(() => import("./illustrations/GrievanceCaseIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "coverage-hierarchy": {
    Scene: lazy(() => import("./illustrations/CoverageHierarchyIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "help-source-guide": {
    Scene: lazy(() => import("./illustrations/HelpSourceGuideIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "sms-bridge": {
    Scene: lazy(() => import("./illustrations/SmsBridgeIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "ekyc-channels": {
    Scene: lazy(() => import("./illustrations/EkycChannelsIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "manage-benefits": {
    Scene: lazy(() => import("./illustrations/ManageBenefitsIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "document-check": {
    Scene: lazy(() => import("./illustrations/DocumentCheckSpot")),
    height: 160,
    viewBox: "0 0 160 160",
    width: 160,
  },
  "success-receipt": {
    Scene: lazy(() => import("./illustrations/SuccessReceiptSpot")),
    height: 160,
    viewBox: "0 0 160 160",
    width: 160,
  },
  "empty-search": {
    Scene: lazy(() => import("./illustrations/EmptySearchSpot")),
    height: 160,
    viewBox: "0 0 160 160",
    width: 160,
  },
  "safety-boundary": {
    Scene: lazy(() => import("./illustrations/SafetyBoundaryIllustration")),
    height: 240,
    viewBox: "0 0 320 240",
    width: 320,
  },
  "source-route-gap": {
    Scene: lazy(() => import("./illustrations/SourceRouteGapSpot")),
    height: 160,
    viewBox: "0 0 160 160",
    width: 160,
  },
  success: {
    Scene: lazy(() => import("./illustrations/SuccessReceiptSpot")),
    height: 160,
    viewBox: "0 0 160 160",
    width: 160,
  },
} satisfies Record<
  ServiceIllustrationKind,
  {
    Scene: ReturnType<typeof lazy>;
    height: number;
    viewBox: string;
    width: number;
  }
>;

export function ServiceIllustration({
  kind,
  title,
  className = "",
}: {
  kind: ServiceIllustrationKind;
  title?: string;
  className?: string;
}) {
  const { Scene, height, viewBox, width } = serviceScenes[kind];
  const compatibilityClass = `service-illustration--${kind} ${className}`.trim();

  return (
    <Suspense
      fallback={
        <IllustrationFrame
          className={compatibilityClass}
          height={height}
          name={`${kind}-placeholder`}
          viewBox={viewBox}
          width={width}
        />
      }
    >
      <Scene className={compatibilityClass} title={title} />
    </Suspense>
  );
}
