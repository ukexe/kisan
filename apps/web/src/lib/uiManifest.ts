import type { PortalServiceId } from "./portalCatalog";

export type UiServiceFamily =
  | "payments"
  | "registration"
  | "profile"
  | "grievance"
  | "discovery"
  | "help";

export type IllustrationKey =
  | "service-guide"
  | "payment-status"
  | "recovery-route"
  | "service-task-board"
  | "profile-correction"
  | "registration-journey"
  | "grievance-case"
  | "coverage-hierarchy"
  | "help-source-guide"
  | "sms-bridge"
  | "ekyc-channels"
  | "manage-benefits"
  | "document-check"
  | "success-receipt"
  | "empty-search"
  | "safety-boundary"
  | "source-route-gap";

export interface RouteUiEntry {
  id: string;
  pattern: string;
  access: "public" | "protected";
  documentTitle: string;
  topbarLabel: string;
  family?: UiServiceFamily;
  headerIllustration: IllustrationKey;
  indexable: boolean;
  focusTarget: string;
  regressionLabel: string;
}

const route = (
  entry: Omit<RouteUiEntry, "focusTarget"> & { focusTarget?: string },
): RouteUiEntry => ({
  focusTarget: "[data-route-focus], main h1",
  ...entry,
});

const NOT_FOUND_ROUTE = route({
  id: "not-found",
  pattern: "*",
  access: "public",
  documentTitle: "Page not found — Kisan Sahayak",
  topbarLabel: "Page not found",
  headerIllustration: "empty-search",
  indexable: false,
  regressionLabel: "not-found",
});

export const ROUTE_UI: readonly RouteUiEntry[] = [
  route({
    id: "public-home",
    pattern: "/",
    access: "public",
    documentTitle: "Kisan Sahayak — PM-KISAN help, made clearer",
    topbarLabel: "Kisan Sahayak",
    headerIllustration: "service-guide",
    indexable: true,
    regressionLabel: "public-home",
  }),
  route({
    id: "about-safety",
    pattern: "/about-safety",
    access: "public",
    documentTitle: "Safety and boundaries — Kisan Sahayak",
    topbarLabel: "Safety and boundaries",
    headerIllustration: "safety-boundary",
    indexable: true,
    regressionLabel: "about-safety",
  }),
  route({
    id: "reviewer-login",
    pattern: "/login",
    access: "public",
    documentTitle: "Reviewer access — Kisan Sahayak",
    topbarLabel: "Reviewer access",
    headerIllustration: "service-guide",
    indexable: false,
    regressionLabel: "reviewer-login",
  }),
  route({
    id: "citizen-home",
    pattern: "/app",
    access: "protected",
    documentTitle: "My PM-KISAN — Kisan Sahayak",
    topbarLabel: "My PM-KISAN",
    headerIllustration: "payment-status",
    indexable: false,
    regressionLabel: "citizen-home",
  }),
  route({
    id: "payments",
    pattern: "/payments",
    access: "protected",
    documentTitle: "Payments — Kisan Sahayak",
    topbarLabel: "Payment Centre",
    family: "payments",
    headerIllustration: "payment-status",
    indexable: false,
    regressionLabel: "payments",
  }),
  route({
    id: "services",
    pattern: "/services",
    access: "protected",
    documentTitle: "Services — Kisan Sahayak",
    topbarLabel: "All services",
    headerIllustration: "service-task-board",
    indexable: false,
    regressionLabel: "services",
  }),
  route({
    id: "profile",
    pattern: "/profile",
    access: "protected",
    documentTitle: "Profile and corrections — Kisan Sahayak",
    topbarLabel: "Profile and corrections",
    family: "profile",
    headerIllustration: "profile-correction",
    indexable: false,
    regressionLabel: "profile",
  }),
  route({
    id: "profile-correction",
    pattern: "/profile/:kind",
    access: "protected",
    documentTitle: "Fix your details — Kisan Sahayak",
    topbarLabel: "Profile and corrections",
    family: "profile",
    headerIllustration: "profile-correction",
    indexable: false,
    regressionLabel: "profile-correction",
  }),
  route({
    id: "grievances",
    pattern: "/grievances",
    access: "protected",
    documentTitle: "Grievance Centre — Kisan Sahayak",
    topbarLabel: "Grievance Centre",
    family: "grievance",
    headerIllustration: "grievance-case",
    indexable: false,
    regressionLabel: "grievances",
  }),
  route({
    id: "registration-status",
    pattern: "/registration/status",
    access: "protected",
    documentTitle: "Registration status — Kisan Sahayak",
    topbarLabel: "Registration",
    family: "registration",
    headerIllustration: "registration-journey",
    indexable: false,
    regressionLabel: "registration-status",
  }),
  route({
    id: "registration",
    pattern: "/registration",
    access: "protected",
    documentTitle: "Synthetic registration — Kisan Sahayak",
    topbarLabel: "Registration",
    family: "registration",
    headerIllustration: "registration-journey",
    indexable: false,
    regressionLabel: "registration",
  }),
  route({
    id: "beneficiaries",
    pattern: "/beneficiaries",
    access: "protected",
    documentTitle: "Coverage Explorer — Kisan Sahayak",
    topbarLabel: "Coverage Explorer",
    family: "discovery",
    headerIllustration: "coverage-hierarchy",
    indexable: false,
    regressionLabel: "beneficiaries",
  }),
  route({
    id: "ekyc",
    pattern: "/ekyc",
    access: "protected",
    documentTitle: "eKYC Centre — Kisan Sahayak",
    topbarLabel: "eKYC Centre",
    family: "profile",
    headerIllustration: "ekyc-channels",
    indexable: false,
    regressionLabel: "ekyc",
  }),
  route({
    id: "help-contacts",
    pattern: "/help/contacts",
    access: "protected",
    documentTitle: "Help contacts — Kisan Sahayak",
    topbarLabel: "Help and resources",
    family: "help",
    headerIllustration: "help-source-guide",
    indexable: false,
    regressionLabel: "help-contacts",
  }),
  route({
    id: "help",
    pattern: "/help",
    access: "protected",
    documentTitle: "Help and guidance — Kisan Sahayak",
    topbarLabel: "Help and resources",
    family: "help",
    headerIllustration: "help-source-guide",
    indexable: false,
    regressionLabel: "help",
  }),
  route({
    id: "pm-kmy",
    pattern: "/resources/pm-kmy",
    access: "protected",
    documentTitle: "PM-KMY information — Kisan Sahayak",
    topbarLabel: "Help and resources",
    family: "help",
    headerIllustration: "document-check",
    indexable: false,
    regressionLabel: "pm-kmy",
  }),
  route({
    id: "resources",
    pattern: "/resources",
    access: "protected",
    documentTitle: "Resources — Kisan Sahayak",
    topbarLabel: "Help and resources",
    family: "help",
    headerIllustration: "help-source-guide",
    indexable: false,
    regressionLabel: "resources",
  }),
  route({
    id: "revocation-status",
    pattern: "/manage/revocation-status",
    access: "protected",
    documentTitle: "Revocation status — Kisan Sahayak",
    topbarLabel: "Manage benefits",
    family: "profile",
    headerIllustration: "manage-benefits",
    indexable: false,
    regressionLabel: "revocation-status",
  }),
  route({
    id: "manage-action",
    pattern: "/manage/:action",
    access: "protected",
    documentTitle: "Manage benefits request — Kisan Sahayak",
    topbarLabel: "Manage benefits",
    family: "profile",
    headerIllustration: "manage-benefits",
    indexable: false,
    regressionLabel: "manage-action",
  }),
  route({
    id: "manage",
    pattern: "/manage",
    access: "protected",
    documentTitle: "Manage benefits — Kisan Sahayak",
    topbarLabel: "Manage benefits",
    family: "profile",
    headerIllustration: "manage-benefits",
    indexable: false,
    regressionLabel: "manage",
  }),
  route({
    id: "sms",
    pattern: "/sms",
    access: "protected",
    documentTitle: "SMS access — Kisan Sahayak",
    topbarLabel: "SMS access",
    family: "help",
    headerIllustration: "sms-bridge",
    indexable: false,
    regressionLabel: "sms",
  }),
  route({
    id: "conversation",
    pattern: "/conversation",
    access: "protected",
    documentTitle: "Diagnosed SMS conversation — Kisan Sahayak",
    topbarLabel: "SMS recovery",
    family: "help",
    headerIllustration: "recovery-route",
    indexable: false,
    regressionLabel: "conversation",
  }),
  route({
    id: "internal-reviewer",
    pattern: "/internal/reviewer",
    access: "protected",
    documentTitle: "Internal reviewer tools — Kisan Sahayak",
    topbarLabel: "Internal prototype tools",
    headerIllustration: "service-task-board",
    indexable: false,
    regressionLabel: "internal-reviewer",
  }),
  route({
    id: "demo-redirect",
    pattern: "/demo",
    access: "protected",
    documentTitle: "Internal reviewer tools — Kisan Sahayak",
    topbarLabel: "Internal prototype tools",
    headerIllustration: "service-task-board",
    indexable: false,
    regressionLabel: "demo-redirect",
  }),
  route({
    id: "reviewer-redirect",
    pattern: "/reviewer",
    access: "protected",
    documentTitle: "Internal reviewer tools — Kisan Sahayak",
    topbarLabel: "Internal prototype tools",
    headerIllustration: "service-task-board",
    indexable: false,
    regressionLabel: "reviewer-redirect",
  }),
  route({
    id: "recovery",
    pattern: "/recovery",
    access: "protected",
    documentTitle: "Payment recovery — Kisan Sahayak",
    topbarLabel: "Payment recovery",
    family: "payments",
    headerIllustration: "recovery-route",
    indexable: false,
    regressionLabel: "recovery",
  }),
  route({
    id: "case-sms",
    pattern: "/case/:caseAlias/sms",
    access: "protected",
    documentTitle: "Recovery SMS conversation — Kisan Sahayak",
    topbarLabel: "Recovery SMS",
    family: "payments",
    headerIllustration: "sms-bridge",
    indexable: false,
    regressionLabel: "case-sms",
  }),
  route({
    id: "case-packet",
    pattern: "/case/:caseAlias/packet",
    access: "protected",
    documentTitle: "Recovery packet — Kisan Sahayak",
    topbarLabel: "Recovery packet",
    family: "payments",
    headerIllustration: "document-check",
    indexable: false,
    regressionLabel: "case-packet",
  }),
  route({
    id: "case",
    pattern: "/case/:caseAlias",
    access: "protected",
    documentTitle: "Payment recovery case — Kisan Sahayak",
    topbarLabel: "Payment recovery",
    family: "payments",
    headerIllustration: "recovery-route",
    indexable: false,
    regressionLabel: "case",
  }),
  NOT_FOUND_ROUTE,
] as const;

export interface ServiceUiEntry {
  family: UiServiceFamily;
  iconKey: string;
  cardIllustration: IllustrationKey;
  headerIllustration: IllustrationKey;
  accentToken: `--service-${UiServiceFamily}-fg`;
}

export const SERVICE_UI = {
  PAYMENT_STATUS: {
    family: "payments",
    iconKey: "wallet",
    cardIllustration: "payment-status",
    headerIllustration: "payment-status",
    accentToken: "--service-payments-fg",
  },
  PAYMENT_RECOVERY: {
    family: "payments",
    iconKey: "route",
    cardIllustration: "recovery-route",
    headerIllustration: "recovery-route",
    accentToken: "--service-payments-fg",
  },
  REGISTRATION: {
    family: "registration",
    iconKey: "clipboard",
    cardIllustration: "registration-journey",
    headerIllustration: "registration-journey",
    accentToken: "--service-registration-fg",
  },
  SELF_REGISTRATION_STATUS: {
    family: "registration",
    iconKey: "list-checks",
    cardIllustration: "registration-journey",
    headerIllustration: "registration-journey",
    accentToken: "--service-registration-fg",
  },
  MOBILE_UPDATE: {
    family: "profile",
    iconKey: "smartphone",
    cardIllustration: "profile-correction",
    headerIllustration: "profile-correction",
    accentToken: "--service-profile-fg",
  },
  NAME_CORRECTION: {
    family: "profile",
    iconKey: "user-round",
    cardIllustration: "profile-correction",
    headerIllustration: "profile-correction",
    accentToken: "--service-profile-fg",
  },
  MISSING_INFORMATION: {
    family: "profile",
    iconKey: "file-warning",
    cardIllustration: "document-check",
    headerIllustration: "profile-correction",
    accentToken: "--service-profile-fg",
  },
  EKYC: {
    family: "profile",
    iconKey: "scan-face",
    cardIllustration: "ekyc-channels",
    headerIllustration: "ekyc-channels",
    accentToken: "--service-profile-fg",
  },
  GRIEVANCE: {
    family: "grievance",
    iconKey: "messages-square",
    cardIllustration: "grievance-case",
    headerIllustration: "grievance-case",
    accentToken: "--service-grievance-fg",
  },
  BENEFICIARY_LIST: {
    family: "discovery",
    iconKey: "list-tree",
    cardIllustration: "coverage-hierarchy",
    headerIllustration: "coverage-hierarchy",
    accentToken: "--service-discovery-fg",
  },
  REFUND: {
    family: "payments",
    iconKey: "hand-coins",
    cardIllustration: "manage-benefits",
    headerIllustration: "manage-benefits",
    accentToken: "--service-payments-fg",
  },
  SURRENDER: {
    family: "profile",
    iconKey: "shield-off",
    cardIllustration: "manage-benefits",
    headerIllustration: "manage-benefits",
    accentToken: "--service-profile-fg",
  },
  SURRENDER_REVOCATION: {
    family: "profile",
    iconKey: "undo-2",
    cardIllustration: "manage-benefits",
    headerIllustration: "manage-benefits",
    accentToken: "--service-profile-fg",
  },
  REVOCATION_STATUS: {
    family: "profile",
    iconKey: "route",
    cardIllustration: "manage-benefits",
    headerIllustration: "manage-benefits",
    accentToken: "--service-profile-fg",
  },
  STATE_TRANSFER: {
    family: "profile",
    iconKey: "map-pinned",
    cardIllustration: "manage-benefits",
    headerIllustration: "manage-benefits",
    accentToken: "--service-profile-fg",
  },
  POINT_OF_CONTACT: {
    family: "help",
    iconKey: "contact-round",
    cardIllustration: "help-source-guide",
    headerIllustration: "help-source-guide",
    accentToken: "--service-help-fg",
  },
  FAQ: {
    family: "help",
    iconKey: "circle-help",
    cardIllustration: "help-source-guide",
    headerIllustration: "help-source-guide",
    accentToken: "--service-help-fg",
  },
  RESOURCES: {
    family: "help",
    iconKey: "library",
    cardIllustration: "help-source-guide",
    headerIllustration: "help-source-guide",
    accentToken: "--service-help-fg",
  },
  PM_KMY: {
    family: "help",
    iconKey: "book-open",
    cardIllustration: "document-check",
    headerIllustration: "document-check",
    accentToken: "--service-help-fg",
  },
  SMS_ACCESS: {
    family: "help",
    iconKey: "message-square-text",
    cardIllustration: "sms-bridge",
    headerIllustration: "sms-bridge",
    accentToken: "--service-help-fg",
  },
} as const satisfies Record<PortalServiceId, ServiceUiEntry>;

function normalizePathname(pathname: string) {
  const withoutQuery = pathname.split(/[?#]/, 1)[0] || "/";
  return withoutQuery !== "/" ? withoutQuery.replace(/\/+$/, "") : "/";
}

function matchesPattern(pattern: string, pathname: string) {
  if (pattern === "*") return true;
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return false;
  return patternParts.every(
    (part, index) =>
      part.startsWith(":") ||
      part.toLocaleLowerCase("en-US") === pathParts[index]?.toLocaleLowerCase("en-US"),
  );
}

export function matchRouteUi(pathname: string): RouteUiEntry {
  const normalized = normalizePathname(pathname);
  return (
    ROUTE_UI.find((entry) => entry.pattern !== "*" && matchesPattern(entry.pattern, normalized)) ??
    NOT_FOUND_ROUTE
  );
}

export function serviceUi(serviceId: PortalServiceId): ServiceUiEntry {
  return SERVICE_UI[serviceId];
}
