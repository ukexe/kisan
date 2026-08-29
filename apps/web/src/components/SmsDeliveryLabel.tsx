import type { SmsDeliveryState } from "@ks/domain";
import { CheckCheck, Clock3, ShieldAlert, TriangleAlert } from "lucide-react";

export type CitizenDeliveryTone = "sending" | "delivered" | "failed" | "restricted";

export interface CitizenDeliveryPresentation {
  label: string;
  tone: CitizenDeliveryTone;
}

const DELIVERY_PRESENTATION: Record<SmsDeliveryState, CitizenDeliveryPresentation> = {
  QUEUED: { label: "Queued", tone: "sending" },
  SUBMITTED: { label: "Sending", tone: "sending" },
  SENT_TO_CARRIER: { label: "Sent", tone: "sending" },
  DELIVERED: { label: "Delivered", tone: "delivered" },
  FAILED: { label: "Could not send", tone: "failed" },
  UNDELIVERED: { label: "Not delivered", tone: "failed" },
  BLOCKED_DLT: {
    label: "Delivery blocked by messaging registration",
    tone: "restricted",
  },
  BLOCKED_DND: {
    label: "Delivery blocked by recipient preferences",
    tone: "restricted",
  },
  EXPIRED: { label: "Delivery expired", tone: "failed" },
};

export function isSmsDeliveryState(value: string): value is SmsDeliveryState {
  return Object.hasOwn(DELIVERY_PRESENTATION, value);
}

export function citizenDeliveryPresentation(state: string): CitizenDeliveryPresentation {
  return isSmsDeliveryState(state)
    ? DELIVERY_PRESENTATION[state]
    : { label: "Delivery status unavailable", tone: "failed" };
}

export function SmsDeliveryLabel({ state }: { state: string }) {
  const presentation = citizenDeliveryPresentation(state);
  const icon =
    presentation.tone === "delivered" ? (
      <CheckCheck size={14} aria-hidden="true" />
    ) : presentation.tone === "sending" ? (
      <Clock3 size={14} aria-hidden="true" />
    ) : presentation.tone === "restricted" ? (
      <ShieldAlert size={14} aria-hidden="true" />
    ) : (
      <TriangleAlert size={14} aria-hidden="true" />
    );

  return (
    <span className={`sms-delivery-label sms-delivery-label--${presentation.tone}`}>
      {icon}
      <span>{presentation.label}</span>
    </span>
  );
}
