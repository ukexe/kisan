import type { ReactNode } from "react";

export type ServiceIllustrationKind = "welcome" | "payment" | "documents" | "location" | "help";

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
      viewBox="0 0 240 180"
      role={labelled ? "img" : undefined}
      aria-label={title}
      aria-hidden={labelled ? undefined : "true"}
      focusable="false"
    >
      <rect className="service-illustration__sky" x="5" y="5" width="230" height="165" rx="24" />
      <circle
        className="service-illustration__sun service-illustration__motion-float"
        cx="202"
        cy="32"
        r="15"
      />
      <path
        className="service-illustration__field"
        d="M5 125c42-21 74-17 111 1 38 19 72 13 119-10v54H5Z"
      />
      <path className="service-illustration__ground" d="M24 150h192" />
      {illustrationFor(kind)}
    </svg>
  );
}

function illustrationFor(kind: ServiceIllustrationKind): ReactNode {
  if (kind === "payment") {
    return (
      <>
        <rect
          className="service-illustration__surface"
          x="44"
          y="42"
          width="152"
          height="96"
          rx="18"
        />
        <path className="service-illustration__accent" d="M44 72h152" />
        <circle className="service-illustration__primary" cx="78" cy="105" r="20" />
        <path
          className="service-illustration__inverse"
          d="M71 98h15m-15 7h15m-11-14c9 0 9 14 0 14l12 12"
        />
        <path className="service-illustration__ink" d="M119 96h48m-48 18h35" />
        <path className="service-illustration__success" d="m166 50 8 8 15-17" />
      </>
    );
  }
  if (kind === "documents") {
    return (
      <>
        <path className="service-illustration__surface" d="M62 28h83l31 31v88H62z" />
        <path className="service-illustration__accent" d="M145 28v32h31" />
        <path className="service-illustration__ink" d="M84 82h66m-66 20h66m-66 20h40" />
        <circle className="service-illustration__primary" cx="171" cy="125" r="27" />
        <path className="service-illustration__inverse" d="m159 125 8 8 17-19" />
      </>
    );
  }
  if (kind === "location") {
    return (
      <>
        <path
          className="service-illustration__surface"
          d="m35 55 50-18 70 18 50-18v101l-50 18-70-18-50 18z"
        />
        <path className="service-illustration__accent" d="M85 37v101m70-83v101" />
        <path className="service-illustration__ink" d="m35 104 50-18 70 18 50-18" />
        <path
          className="service-illustration__primary"
          d="M121 35c-20 0-35 15-35 34 0 27 35 57 35 57s35-30 35-57c0-19-15-34-35-34Z"
        />
        <circle className="service-illustration__inverse-fill" cx="121" cy="69" r="12" />
      </>
    );
  }
  if (kind === "help") {
    return (
      <>
        <path className="service-illustration__surface" d="M38 46h164v88H99l-30 24 5-24H38z" />
        <circle className="service-illustration__primary" cx="94" cy="89" r="26" />
        <path
          className="service-illustration__inverse"
          d="M84 81c1-10 20-12 20 1 0 10-10 9-10 18m0 11h.1"
        />
        <path className="service-illustration__ink" d="M132 74h43m-43 20h32m-32 20h24" />
      </>
    );
  }
  return (
    <>
      <rect
        className="service-illustration__surface"
        x="112"
        y="25"
        width="82"
        height="126"
        rx="18"
      />
      <path className="service-illustration__ink" d="M136 40h34m-45 88h56" />
      <circle className="service-illustration__accent-fill" cx="153" cy="139" r="5" />
      <circle className="service-illustration__primary" cx="77" cy="67" r="28" />
      <path
        className="service-illustration__primary-fill"
        d="M37 147c2-37 18-58 40-58s38 21 40 58z"
      />
      <path
        className="service-illustration__inverse"
        d="M62 68c10 8 21 8 31 0m-9-29c13 3 21 13 21 26"
      />
      <path
        className="service-illustration__accent"
        d="M115 92c13 0 16-19 29-19 12 0 15 14 25 14"
      />
      <path className="service-illustration__success" d="m162 82 8 8 15-18" />
    </>
  );
}
