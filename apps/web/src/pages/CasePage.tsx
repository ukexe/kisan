import { CircleAlert, Clock3, MessageSquareText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CaseWorkspace } from "../components/CaseWorkspace";
import { derivePacketReadiness, RecoveryPacket } from "../components/RecoveryPacket";
import { SmsSimulator } from "../components/SmsSimulator";
import { useDemo } from "../context/DemoContext";
import { ApiClientError, type CaseDetail } from "../lib/api";

type AliasLoadState =
  | { alias: string; status: "loading" }
  | { alias: string; status: "ready"; caseDetail: CaseDetail }
  | {
      alias: string;
      status: "error";
      kind: "not-found" | "network" | "mismatch";
      message: string;
    };

export function CasePage({ mode = "plan" }: { mode?: "plan" | "sms" | "packet" }) {
  const { caseAlias: routeCaseAlias } = useParams();
  const { activeCase, selectCase, generatePacket, loading, error: operationError } = useDemo();
  const routeRootRef = useRef<HTMLDivElement>(null);
  const inFlightSelection = useRef<{ alias: string; generation: number } | undefined>(undefined);
  const selectionGeneration = useRef(0);
  const currentRouteAlias = useRef(routeCaseAlias);
  currentRouteAlias.current = routeCaseAlias;
  const [aliasLoad, setAliasLoad] = useState<AliasLoadState>();
  const [selectionAttempt, setSelectionAttempt] = useState(0);
  const matchingActiveCase =
    routeCaseAlias && activeCase?.caseAlias === routeCaseAlias ? activeCase : undefined;
  const selectedCase = routeCaseAlias ? matchingActiveCase : activeCase;
  const routeError =
    routeCaseAlias && aliasLoad?.alias === routeCaseAlias && aliasLoad.status === "error"
      ? aliasLoad
      : undefined;
  const routeLoading = Boolean(routeCaseAlias && !selectedCase && !routeError);
  const selectedCaseAlias = selectedCase?.caseAlias;

  useEffect(() => {
    if (!routeCaseAlias) {
      selectionGeneration.current += 1;
      inFlightSelection.current = undefined;
      setAliasLoad(undefined);
      return;
    }

    if (activeCase?.caseAlias === routeCaseAlias) {
      inFlightSelection.current = undefined;
      setAliasLoad({ alias: routeCaseAlias, status: "ready", caseDetail: activeCase });
      return;
    }

    if (inFlightSelection.current?.alias === routeCaseAlias) {
      return;
    }
    const generation = Math.max(selectionGeneration.current + 1, selectionAttempt + 1);
    selectionGeneration.current = generation;
    inFlightSelection.current = { alias: routeCaseAlias, generation };
    setAliasLoad({ alias: routeCaseAlias, status: "loading" });
    void selectCase(routeCaseAlias)
      .then((caseDetail) => {
        if (
          currentRouteAlias.current !== routeCaseAlias ||
          selectionGeneration.current !== generation
        ) {
          return;
        }
        if (caseDetail.caseAlias !== routeCaseAlias) {
          setAliasLoad({
            alias: routeCaseAlias,
            status: "error",
            kind: "mismatch",
            message:
              "The returned synthetic case did not match the requested case alias, so it was not shown.",
          });
          return;
        }
        setAliasLoad({ alias: routeCaseAlias, status: "ready", caseDetail });
      })
      .catch((caught: unknown) => {
        if (
          currentRouteAlias.current !== routeCaseAlias ||
          selectionGeneration.current !== generation
        ) {
          return;
        }
        if (caught instanceof Error && caught.name === "SupersededCaseOperationError") {
          setSelectionAttempt((current) => current + 1);
          return;
        }
        const notFound =
          caught instanceof ApiClientError &&
          (caught.code.toLocaleUpperCase().includes("NOT_FOUND") ||
            caught.code.toLocaleUpperCase().includes("CASE_NOT"));
        const mismatch = caught instanceof Error && caught.name === "CaseSelectionMismatchError";
        setAliasLoad({
          alias: routeCaseAlias,
          status: "error",
          kind: notFound ? "not-found" : mismatch ? "mismatch" : "network",
          message: mismatch
            ? "The returned synthetic case did not match the requested case alias, so it was not shown."
            : caught instanceof ApiClientError
              ? caught.safeUserMessage
              : "The synthetic case could not be loaded right now.",
        });
      })
      .finally(() => {
        if (
          inFlightSelection.current?.alias === routeCaseAlias &&
          inFlightSelection.current.generation === generation
        ) {
          inFlightSelection.current = undefined;
        }
      });
  }, [activeCase, routeCaseAlias, selectCase, selectionAttempt]);

  useEffect(() => {
    if (!selectedCaseAlias || (routeCaseAlias && selectedCaseAlias !== routeCaseAlias)) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      const target =
        mode === "packet"
          ? routeRootRef.current?.querySelector<HTMLElement>("#recovery-packet-title")
          : mode === "sms"
            ? routeRootRef.current?.querySelector<HTMLElement>("#case-sms-title")
            : routeRootRef.current?.querySelector<HTMLElement>("[data-recovery-heading]");
      target?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [mode, routeCaseAlias, selectedCaseAlias]);

  if (routeLoading) {
    return (
      <section className="case-route-state" role="status" aria-labelledby="case-loading-title">
        <Clock3 size={24} aria-hidden="true" />
        <div>
          <h1 id="case-loading-title">Loading recovery case {routeCaseAlias}</h1>
          <p>The previous case is hidden until this alias is verified.</p>
        </div>
      </section>
    );
  }

  if (routeError) {
    return (
      <section
        className="case-route-state case-route-state--error"
        aria-labelledby="case-load-error-title"
        role="alert"
      >
        <CircleAlert size={26} aria-hidden="true" />
        <div>
          <h1 id="case-load-error-title">
            {routeError.kind === "not-found"
              ? "No synthetic recovery case was found"
              : routeError.kind === "mismatch"
                ? "The recovery case alias did not match"
                : "The recovery case could not be loaded"}
          </h1>
          <p>{routeError.message}</p>
          <p>
            Requested alias: <strong>{routeError.alias}</strong>. No previous case is displayed
            under this address.
          </p>
          <div className="payment-recovery-summary__actions">
            <Link className="button button--primary" to="/payments">
              Open Payment Centre
            </Link>
            <Link className="button button--secondary" to="/recovery">
              Open current recovery
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (mode === "sms" && selectedCase) {
    return (
      <div ref={routeRootRef} className="case-page case-page--sms">
        <header className="page-intro">
          <div>
            <span className="eyebrow">SMS channel · Case {selectedCase.caseAlias}</span>
            <h1 id="case-sms-title" tabIndex={-1}>
              Continue the synthetic recovery conversation
            </h1>
            <p>
              DONE selects the current task, YES confirms only your self-report, and CHECK runs a
              separate synthetic recheck. No real SMS or official request is sent.
            </p>
          </div>
        </header>
        <section className="case-sms-summary" aria-label="Current recovery task">
          <CaseWorkspace variant="embedded" caseDetail={selectedCase} />
        </section>
        <SmsSimulator />
      </div>
    );
  }

  if (mode === "packet" && selectedCase) {
    return (
      <div ref={routeRootRef} className="case-page case-page--packet">
        <RecoveryPacket
          key={selectedCase.packet?.packetId ?? selectedCase.caseId}
          caseDetail={selectedCase}
          readiness={derivePacketReadiness(selectedCase)}
          focused
          loading={loading}
          operationError={operationError || undefined}
          onGenerate={generatePacket}
        />
      </div>
    );
  }

  return (
    <div ref={routeRootRef} className="case-page case-page--plan">
      <div className="case-page__layout">
        <CaseWorkspace caseDetail={selectedCase} />
        {selectedCase && (
          <aside className="case-page__sms" aria-label="Synthetic SMS conversation">
            <div className="recovery-conversation-guidance">
              <MessageSquareText size={18} aria-hidden="true" />
              <p>
                SMS preserves the same order: DONE chooses the step, YES self-reports it, and CHECK
                runs the separate synthetic recheck.
              </p>
            </div>
            <SmsSimulator />
          </aside>
        )}
      </div>
    </div>
  );
}
