import {
  ArrowLeft,
  CircleHelp,
  HandCoins,
  Home,
  LogOut,
  Menu,
  PanelsTopLeft,
  Route,
  ShieldCheck,
  Smartphone,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useDemo } from "../context/DemoContext";
import { LanguageToggle, useLanguage } from "../context/LanguageContext";
import { LiveSmsRouteBridge } from "./LiveSmsRouteBridge";
import { Brand, DisclosureBanner, LabelChip } from "./Shared";
import { ThemeToggle } from "./ThemeToggle";

export function AppShell() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const { activeCase, logout } = useDemo();
  const { language, t } = useLanguage();
  const location = useLocation();
  const primaryLinks = [
    { to: "/app", label: t("nav.home"), icon: Home, end: true, accent: "home" },
    { to: "/payments", label: t("nav.payments"), icon: WalletCards, accent: "payments" },
    { to: "/services", label: t("nav.services"), icon: PanelsTopLeft, accent: "services" },
    { to: "/help", label: t("nav.help"), icon: CircleHelp, accent: "help" },
    { to: "/profile", label: t("nav.profile"), icon: UserRound, accent: "profile" },
  ];
  const secondaryLinks = [
    ...(activeCase
      ? [{ to: "/recovery", label: "Recovery plan", icon: Route, accent: "payments" }]
      : []),
    { to: "/manage", label: t("nav.manage"), icon: HandCoins, accent: "services" },
    { to: "/sms", label: t("nav.sms"), icon: Smartphone, accent: "help" },
    { to: "/about-safety", label: t("nav.safety"), icon: ShieldCheck, accent: "home" },
  ];

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isMobile || !open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() =>
      sidebarRef.current?.querySelector<HTMLElement>("nav a, button")?.focus(),
    );
    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        window.requestAnimationFrame(() => toggleRef.current?.focus());
        return;
      }
      if (event.key !== "Tab" || !sidebarRef.current) return;
      const focusable = Array.from(
        sidebarRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((item) => item.offsetParent !== null);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) event.preventDefault();
      else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyboard);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyboard);
    };
  }, [isMobile, open]);

  const closeNavigation = () => {
    setOpen(false);
    if (isMobile) {
      window.requestAnimationFrame(() => toggleRef.current?.focus());
    }
  };

  return (
    <div className="app-shell">
      <LiveSmsRouteBridge />
      <a className="skip-link" href="#app-main-content">
        Skip to main content
      </a>
      <button
        ref={toggleRef}
        className="app-shell__mobile-toggle"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="app-sidebar"
        aria-label={open ? "Close application navigation" : "Open application navigation"}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {isMobile && open && (
        <button
          className="app-shell__backdrop"
          type="button"
          onClick={closeNavigation}
          aria-label="Close application navigation"
        />
      )}
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        className={`app-sidebar ${open ? "is-open" : ""}`}
        aria-label="Application navigation and account actions"
        aria-hidden={isMobile && !open}
        inert={isMobile && !open ? true : undefined}
        hidden={isMobile && !open}
        role={isMobile && open ? "dialog" : undefined}
      >
        <header>
          <Brand to="/app" tagline="Your PM-KISAN guide" />
          <LabelChip tone="synthetic">CITIZEN DEMO</LabelChip>
        </header>
        <nav aria-label="Primary application navigation">
          {primaryLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={"end" in item ? item.end : false}
                data-nav-accent={item.accent}
                onClick={closeNavigation}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="app-sidebar__section-label">More</div>
        <nav aria-label="Secondary application navigation">
          {secondaryLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                data-nav-accent={item.accent}
                onClick={closeNavigation}
              >
                <Icon size={18} aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="app-sidebar__status">
          <span>
            <i /> Independent prototype
          </span>
          <span>
            <i /> Synthetic case only
          </span>
        </div>
        <button className="app-sidebar__back" type="button" onClick={logout}>
          <LogOut size={15} /> Sign out
        </button>
        <Link className="app-sidebar__back" to="/" onClick={closeNavigation}>
          <ArrowLeft size={15} /> Project website
        </Link>
      </aside>

      <div className="app-content" inert={isMobile && open ? true : undefined}>
        <header className="app-topbar">
          <div>
            <Route size={18} />
            <span>{topbarLabel(location.pathname)}</span>
          </div>
          <div>
            <LanguageToggle compact />
            <ThemeToggle />
            <LabelChip tone="success" icon={<ShieldCheck size={13} />}>
              SYNTHETIC DEMO
            </LabelChip>
          </div>
        </header>
        <DisclosureBanner compact />
        {language !== "en" && (
          <div className="language-mode-note" role="status">
            {language === "hi"
              ? "हिन्दी सरल-भाषा मोड चालू है। आधिकारिक और तकनीकी लेबल सटीकता के लिए अंग्रेज़ी में भी दिख सकते हैं।"
              : "Hinglish simple-language mode on hai. Accuracy ke liye official aur technical labels English mein bhi dikh sakte hain."}
          </div>
        )}
        <main id="app-main-content" className="app-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <nav
        className="mobile-bottom-nav"
        aria-label="Primary mobile navigation"
        inert={isMobile && open ? true : undefined}
        aria-hidden={isMobile && open ? "true" : undefined}
      >
        {primaryLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={"end" in item ? item.end : false}
              data-nav-accent={item.accent}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

function topbarLabel(pathname: string): string {
  if (pathname.startsWith("/internal/")) {
    return "Internal prototype tools";
  }
  if (pathname.startsWith("/payments") || pathname === "/recovery") {
    return "Payment Centre";
  }
  if (pathname.startsWith("/registration")) {
    return "Registration";
  }
  if (pathname.startsWith("/profile")) {
    return "Profile and corrections";
  }
  if (pathname.startsWith("/grievances")) {
    return "Grievance Centre";
  }
  if (pathname.startsWith("/beneficiaries")) {
    return "Beneficiary discovery";
  }
  if (pathname.startsWith("/help") || pathname.startsWith("/resources")) {
    return "Help and resources";
  }
  if (pathname.startsWith("/manage")) {
    return "Manage benefits";
  }
  if (pathname.startsWith("/sms") || pathname.startsWith("/conversation")) {
    return "SMS access";
  }
  if (pathname.startsWith("/services")) {
    return "All services";
  }
  return "My PM-KISAN";
}
