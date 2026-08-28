import { useContext } from "react";
import { LiveSmsContext, type LiveSmsContextValue } from "../context/LiveSmsContext";
import type { LiveSmsFeed } from "../lib/api";

export function useLiveSmsFeed(_enabled = true): LiveSmsContextValue {
  const context = useContext(LiveSmsContext);
  if (!context) {
    throw new Error("useLiveSmsFeed must be used within a LiveSmsProvider.");
  }
  return context;
}

export function isLiveSmsTransport(feed: LiveSmsFeed): boolean {
  return feed.configured && feed.mode === "LIVE_SMS";
}

export function liveSmsProviderLabel(provider: string): string {
  switch (provider.trim().toLowerCase()) {
    case "httpsms":
      return "httpSMS";
    case "sinch":
      return "Sinch";
    case "simulator":
      return "Built-in simulator";
    default:
      return "Configured SMS provider";
  }
}
