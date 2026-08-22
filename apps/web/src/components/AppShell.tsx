import {
  ArrowLeft,
  LogOut,
  Menu,
  MessageSquareText,
  RotateCcw,
  Route,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDemo } from "../context/DemoContext";
import { Brand, DisclosureBanner, LabelChip } from "./Shared";
import { ThemeToggle } from "./ThemeToggle";

export function AppShell() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const { activeCase, logout, resetDemo } = useDemo();
  const navigate = useNavigate();
  const links = [
    { to: "/app", label: "Conversation", icon: MessageSquareText, end: true },
    ...(activeCase ? [{ to: "/recovery", label: "Recovery plan", icon: Route }] : []),
    { to: "/about-safety", label: "Safety and limits", icon: ShieldCheck },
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
    sidebarRef.current?.querySelector<HTMLElement>("nav a")?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobile, open]);

  const closeNavigation = () => {
    setOpen(false);
    if (isMobile) {
      window.requestAnimationFrame(() => toggleRef.current?.focus());
    }
  };

  return (
    <div className="app-shell">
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
        aria-hidden={isMobile && !open}
        inert={isMobile && !open ? true : undefined}
      >
        <header>
          <Brand inverse />
          <LabelChip tone="synthetic">DEMO MODE</LabelChip>
        </header>
        <nav aria-label="Application">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={"end" in item ? item.end : false}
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
        <button
          className="app-sidebar__back"
          type="button"
          onClick={() =>
            void resetDemo().then(() => {
              closeNavigation();
              navigate("/app");
            })
          }
        >
          <RotateCcw size={15} /> Fresh demo run
        </button>
        <button className="app-sidebar__back" type="button" onClick={logout}>
          <LogOut size={15} /> Sign out
        </button>
        <Link className="app-sidebar__back" to="/reviewer" onClick={closeNavigation}>
          <RotateCcw size={15} /> Reviewer tools
        </Link>
        <Link className="app-sidebar__back" to="/" onClick={closeNavigation}>
          <ArrowLeft size={15} /> Project website
        </Link>
      </aside>

      <div className="app-content" inert={isMobile && open ? true : undefined}>
        <header className="app-topbar">
          <div>
            <Route size={18} />
            <span>{activeCase ? "Your recovery case" : "Kisan Sahayak"}</span>
          </div>
          <div>
            <ThemeToggle />
            <LabelChip tone="success" icon={<ShieldCheck size={13} />}>
              SYNTHETIC DEMO
            </LabelChip>
          </div>
        </header>
        <DisclosureBanner compact />
        <main id="app-main-content" className="app-main" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
