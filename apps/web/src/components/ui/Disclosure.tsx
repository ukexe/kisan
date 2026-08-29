import { X } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./Actions";

function classes(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

function stableId(prefix: string, reactId: string) {
  return `${prefix}-${reactId.replace(/:/g, "")}`;
}

export interface DisclosureProps {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  tone?: "default" | "info" | "warning";
  id?: string;
  className?: string;
}

export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  tone = "default",
  id,
  className,
}: DisclosureProps) {
  const generatedId = useId();
  const contentId = id ?? stableId("disclosure", generatedId);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  return (
    <details
      className={classes("ui-disclosure", `ui-disclosure--${tone}`, isOpen && "is-open", className)}
      open={isOpen}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        if (!isControlled) setInternalOpen(next);
        if (next !== isOpen) onOpenChange?.(next);
      }}
    >
      <summary aria-controls={contentId}>{summary}</summary>
      <div className="ui-disclosure__content" id={contentId}>
        {children}
      </div>
    </details>
  );
}

export interface DialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  initialFocusRef?: RefObject<HTMLElement | null>;
  returnFocusRef?: RefObject<HTMLElement | null>;
  restoreFocus?: boolean;
  closeLabel?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  variant?: "dialog" | "drawer";
  side?: "inline-start";
  footer?: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  initialFocusRef,
  returnFocusRef,
  restoreFocus = true,
  closeLabel = "Close dialog",
  size = "md",
  className,
  variant = "dialog",
  side,
  footer,
}: DialogProps) {
  const reactId = useId();
  const titleId = stableId("dialog-title", reactId);
  const descriptionId = description ? stableId("dialog-description", reactId) : undefined;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  const restoreFocusRef = useRef(restoreFocus);

  onOpenChangeRef.current = onOpenChange;
  restoreFocusRef.current = restoreFocus;

  useLayoutEffect(() => {
    if (!open) return;

    const appRoot = document.getElementById("root");
    const hadInert = appRoot?.hasAttribute("inert") ?? false;
    const previousAriaHidden = appRoot?.getAttribute("aria-hidden");
    const bodyOverflow = document.body.style.overflow;
    const bodyPaddingInlineEnd = document.body.style.paddingInlineEnd;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTarget = initialFocusRef?.current ?? closeRef.current ?? panelRef.current;
    focusTarget?.focus({ preventScroll: true });

    if (appRoot) {
      appRoot.inert = true;
      appRoot.setAttribute("aria-hidden", "true");
    }
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingInlineEnd = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChangeRef.current(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          !element.hasAttribute("disabled") &&
          element.getAttribute("aria-hidden") !== "true" &&
          element.getClientRects().length > 0,
      );
      const first = focusable[0];
      const last = focusable.at(-1);

      if (!first || !last) {
        event.preventDefault();
        panelRef.current.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.body.style.overflow = bodyOverflow;
      document.body.style.paddingInlineEnd = bodyPaddingInlineEnd;

      if (appRoot) {
        if (!hadInert) {
          appRoot.inert = false;
          appRoot.removeAttribute("inert");
        }
        if (previousAriaHidden == null) appRoot.removeAttribute("aria-hidden");
        else appRoot.setAttribute("aria-hidden", previousAriaHidden);
      }

      if (restoreFocusRef.current) {
        const target = returnFocusRef?.current ?? previousFocusRef.current;
        if (target?.isConnected) {
          window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
        }
      }
    };
  }, [initialFocusRef, open, returnFocusRef]);

  useEffect(() => {
    if (!open) return;
    const keepFocusInside = (event: FocusEvent) => {
      if (
        panelRef.current &&
        event.target instanceof Node &&
        !panelRef.current.contains(event.target)
      ) {
        closeRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("focusin", keepFocusInside);
    return () => document.removeEventListener("focusin", keepFocusInside);
  }, [open]);

  if (!open) return null;

  const dialog = (
    <div
      className={classes(
        "ui-dialog",
        `ui-dialog--${variant}`,
        `ui-dialog--${size}`,
        side && `ui-dialog--${side}`,
        className,
      )}
      data-state="open"
    >
      <button
        type="button"
        className="ui-dialog__backdrop"
        aria-hidden="true"
        tabIndex={-1}
        onClick={() => onOpenChange(false)}
      />
      <div
        ref={panelRef}
        className="ui-dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={(event: ReactKeyboardEvent) => event.stopPropagation()}
      >
        <header className="ui-dialog__header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p id={descriptionId}>{description}</p>}
          </div>
          <IconButton
            ref={closeRef}
            label={closeLabel}
            icon={<X />}
            variant="outline"
            onClick={() => onOpenChange(false)}
          />
        </header>
        <div className="ui-dialog__body">{children}</div>
        {footer && <footer className="ui-dialog__footer">{footer}</footer>}
      </div>
    </div>
  );

  return createPortal(dialog, document.body);
}

export interface DrawerProps extends Omit<DialogProps, "variant" | "side" | "size"> {
  side?: "inline-start";
}

export function Drawer({ side = "inline-start", ...props }: DrawerProps) {
  return <Dialog {...props} variant="drawer" side={side} size="lg" />;
}
