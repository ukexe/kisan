import type { ReactNode } from "react";

export type ServiceIllustrationKind =
  | "welcome"
  | "payment"
  | "registration"
  | "profile"
  | "grievance"
  | "documents"
  | "location"
  | "help"
  | "sms"
  | "success";

export function ServiceIllustration({
  kind,
  title,
  className = "",
}: {
  kind: ServiceIllustrationKind;
  title?: string;
  className?: string;
}) {
  const labelled = Boolean(title);
  return (
    <svg
      className={`service-illustration service-illustration--${kind} ${className}`}
      viewBox="0 0 320 230"
      role={labelled ? "img" : undefined}
      aria-label={title}
      aria-hidden={labelled ? undefined : "true"}
      focusable="false"
    >
      <rect className="service-illustration__sky" x="4" y="4" width="312" height="222" rx="30" />
      <circle
        className="service-illustration__sun service-illustration__motion-float"
        cx="271"
        cy="42"
        r="18"
      />
      <path
        className="service-illustration__cloud"
        d="M38 47c6-16 29-16 35 0 13-7 27 3 25 16H25c-1-11 6-19 13-16Z"
      />
      <path
        className="service-illustration__field"
        d="M4 165c58-30 104-26 151 2 49 29 95 18 161-18v77H4Z"
      />
      <path
        className="service-illustration__field-deep"
        d="M4 198c56-22 103-19 146 3 55 28 105 19 166-13v38H4Z"
      />
      <path className="service-illustration__ground" d="M28 202h264" />
      {illustrationFor(kind)}
    </svg>
  );
}

function illustrationFor(kind: ServiceIllustrationKind): ReactNode {
  if (kind === "payment") {
    return (
      <>
        <circle className="service-illustration__skin" cx="76" cy="94" r="22" />
        <path
          className="service-illustration__primary-fill"
          d="M39 185c3-45 17-70 38-70s36 25 40 70Z"
        />
        <path
          className="service-illustration__ink"
          d="M55 93c12 8 27 8 39-1M61 67c17-7 33 1 39 19"
        />
        <rect
          className="service-illustration__phone"
          x="111"
          y="42"
          width="116"
          height="142"
          rx="22"
        />
        <rect
          className="service-illustration__surface"
          x="127"
          y="64"
          width="84"
          height="84"
          rx="14"
        />
        <path className="service-illustration__accent" d="M127 87h84" />
        <circle className="service-illustration__primary" cx="151" cy="118" r="18" />
        <path
          className="service-illustration__inverse"
          d="M144 111h14m-14 6h14m-10-12c8 0 8 12 0 12l11 10"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M178 112h20m-20 12h15"
        />
        <path className="service-illustration__success" d="m185 70 7 7 13-16" />
        <circle
          className="service-illustration__warm-fill service-illustration__motion-coin"
          cx="248"
          cy="129"
          r="18"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M242 124h13m-13 6h13m-10-12c8 0 8 12 0 12l10 9"
        />
        <path className="service-illustration__skin" d="M94 128c28-2 35 21 57 24" />
      </>
    );
  }
  if (kind === "registration") {
    return (
      <>
        <circle className="service-illustration__skin" cx="81" cy="91" r="23" />
        <path
          className="service-illustration__secondary-fill"
          d="M42 188c2-49 18-75 40-75s38 26 42 75Z"
        />
        <path
          className="service-illustration__ink"
          d="M59 90c12 9 28 8 40-2M61 65c18-8 36 1 42 20"
        />
        <path className="service-illustration__surface" d="M126 38h91l32 32v117H126Z" />
        <path
          className="service-illustration__secondary-stroke"
          d="M217 38v33h32M150 94h70m-70 22h70m-70 22h46"
        />
        <path className="service-illustration__skin" d="M100 130c22-12 35-10 53 3" />
        <circle
          className="service-illustration__success-fill service-illustration__motion-pop"
          cx="232"
          cy="157"
          r="30"
        />
        <path
          className="service-illustration__inverse service-illustration__inverse--bold"
          d="m218 157 10 10 20-24"
        />
      </>
    );
  }
  if (kind === "profile") {
    return (
      <>
        <rect
          className="service-illustration__surface"
          x="42"
          y="35"
          width="194"
          height="153"
          rx="24"
        />
        <circle className="service-illustration__profile-halo" cx="102" cy="98" r="44" />
        <circle className="service-illustration__skin" cx="102" cy="83" r="22" />
        <path
          className="service-illustration__profile-shirt"
          d="M64 137c4-31 18-45 38-45s34 14 38 45Z"
        />
        <path className="service-illustration__ink" d="M82 81c12 8 27 8 39-1" />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M164 74h46m-46 24h35m-35 24h46m-46 24h28"
        />
        <path
          className="service-illustration__warm-stroke service-illustration__motion-pencil"
          d="m205 168 53-53 14 14-53 53-22 8Z"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="m258 115 14-13 14 14-14 13"
        />
      </>
    );
  }
  if (kind === "grievance") {
    return (
      <>
        <circle className="service-illustration__skin" cx="73" cy="92" r="22" />
        <path
          className="service-illustration__grievance-fill"
          d="M37 187c3-48 17-72 37-72s36 24 39 72Z"
        />
        <path
          className="service-illustration__ink"
          d="M52 90c11 8 26 8 38-1M55 67c17-8 33 0 39 17"
        />
        <path className="service-illustration__surface" d="M112 45h139v108h-68l-27 24 4-24h-48Z" />
        <path
          className="service-illustration__grievance-stroke"
          d="M137 79h89m-89 24h70m-70 24h52"
        />
        <circle
          className="service-illustration__grievance-fill service-illustration__motion-pop"
          cx="243"
          cy="65"
          r="24"
        />
        <path
          className="service-illustration__inverse service-illustration__inverse--bold"
          d="M243 52v17m0 10h.1"
        />
        <path className="service-illustration__skin" d="M94 128c23-5 36 3 52 18" />
      </>
    );
  }
  if (kind === "documents") {
    return (
      <>
        <path className="service-illustration__surface" d="M79 24h112l40 40v137H79Z" />
        <path className="service-illustration__accent" d="M191 24v42h40" />
        <path className="service-illustration__ink" d="M108 96h90m-90 27h90m-90 27h55" />
        <circle
          className="service-illustration__primary service-illustration__motion-pop"
          cx="225"
          cy="166"
          r="34"
        />
        <path
          className="service-illustration__inverse service-illustration__inverse--bold"
          d="m210 166 10 10 21-25"
        />
      </>
    );
  }
  if (kind === "location") {
    return (
      <>
        <path
          className="service-illustration__surface"
          d="m33 66 63-24 87 23 70-25v129l-70 25-87-23-63 23Z"
        />
        <path className="service-illustration__accent" d="M96 42v129m87-106v129" />
        <path
          className="service-illustration__map-river"
          d="M39 126c34-26 64-21 94 0 37 26 70 19 113-9"
        />
        <path
          className="service-illustration__map-field"
          d="m45 76 43-17v44L45 118Zm146 4 52-19v43l-52 19Z"
        />
        <path
          className="service-illustration__primary service-illustration__motion-pin"
          d="M148 35c-23 0-41 18-41 40 0 31 41 67 41 67s41-36 41-67c0-22-18-40-41-40Z"
        />
        <circle className="service-illustration__inverse-fill" cx="148" cy="76" r="14" />
      </>
    );
  }
  if (kind === "help") {
    return (
      <>
        <circle className="service-illustration__skin" cx="69" cy="105" r="21" />
        <path
          className="service-illustration__help-fill"
          d="M36 188c2-42 15-64 34-64s33 22 36 64Z"
        />
        <circle
          className="service-illustration__skin service-illustration__skin--alt"
          cx="246"
          cy="105"
          r="21"
        />
        <path
          className="service-illustration__secondary-fill"
          d="M211 188c3-42 16-64 36-64 19 0 32 22 35 64Z"
        />
        <path className="service-illustration__surface" d="M93 38h143v91h-68l-27 22 4-22H93Z" />
        <circle className="service-illustration__primary" cx="139" cy="83" r="26" />
        <path
          className="service-illustration__inverse"
          d="M129 76c1-11 21-13 21 1 0 10-11 10-11 19m0 11h.1"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M179 70h35m-35 20h25m-25 20h18"
        />
        <path
          className="service-illustration__skin"
          d="M91 142c24-12 37-7 53 3m73-3c-22-11-35-6-49 4"
        />
      </>
    );
  }
  if (kind === "sms") {
    return (
      <>
        <rect
          className="service-illustration__phone"
          x="84"
          y="27"
          width="151"
          height="177"
          rx="28"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M138 44h43"
        />
        <path
          className="service-illustration__message-in service-illustration__motion-message-one"
          d="M104 69h75v39h-55l-12 10 2-10h-10Z"
        />
        <path
          className="service-illustration__message-out service-illustration__motion-message-two"
          d="M139 122h76v42h-11l2 10-13-10h-54Z"
        />
        <path
          className="service-illustration__ink service-illustration__ink--thin"
          d="M118 86h46m-9 53h45m-45 10h31"
        />
        <circle className="service-illustration__warm-fill" cx="160" cy="187" r="6" />
      </>
    );
  }
  if (kind === "success") {
    return (
      <>
        <circle className="service-illustration__skin" cx="78" cy="91" r="23" />
        <path
          className="service-illustration__primary-fill"
          d="M38 188c3-48 18-74 41-74s39 26 42 74Z"
        />
        <path
          className="service-illustration__ink"
          d="M56 89c13 10 29 9 42-2M60 64c18-8 36 1 42 20"
        />
        <circle
          className="service-illustration__success-fill service-illustration__motion-pop"
          cx="202"
          cy="102"
          r="57"
        />
        <path
          className="service-illustration__inverse service-illustration__inverse--bold"
          d="m174 103 20 20 38-46"
        />
        <path
          className="service-illustration__plant"
          d="M263 193v-44m0 20c-20-1-29-13-31-27 19 0 31 8 31 27Zm0-8c18-1 27-12 29-25-17 0-29 8-29 25Z"
        />
      </>
    );
  }
  return (
    <>
      <rect
        className="service-illustration__phone"
        x="164"
        y="36"
        width="100"
        height="153"
        rx="24"
      />
      <path
        className="service-illustration__ink service-illustration__ink--thin"
        d="M195 53h38m-52 108h66"
      />
      <circle className="service-illustration__accent-fill" cx="214" cy="176" r="6" />
      <circle className="service-illustration__skin" cx="91" cy="85" r="27" />
      <path
        className="service-illustration__primary-fill"
        d="M46 196c3-55 21-84 46-84s44 29 48 84Z"
      />
      <path
        className="service-illustration__ink"
        d="M67 83c13 10 30 9 43-2M69 55c20-8 39 2 45 22"
      />
      <path className="service-illustration__skin" d="M120 135c23-4 39-15 61-26" />
      <path
        className="service-illustration__message-in service-illustration__motion-message-one"
        d="M181 72h66v45h-43l-13 11 2-11h-12Z"
      />
      <path
        className="service-illustration__ink service-illustration__ink--thin"
        d="M196 88h36m-36 12h26"
      />
      <path className="service-illustration__success" d="m220 135 9 9 18-22" />
    </>
  );
}
