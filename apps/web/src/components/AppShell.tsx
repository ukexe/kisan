import {
  ArrowLeft,
  FileText,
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

export function AppShell() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const { activeCase, reviewer, logout, resetDemo } = useDemo();
  const navigate = useNavigate();
  const links = [
    { to: "/app", label: "Start / SMS", icon: MessageSquareText, end: true },
    ...(activeCase
      ? [
          { to: `/case/${activeCase.caseAlias}`, label: "Recovery plan", icon: Route },
          {
            to: `/case/${activeCase.caseAlias}/sms`,
            label: "SMS conversation",
            icon: MessageSquareText,
          },
          ...(activeCase.packet
            ? [
                {
                  to: `/case/${activeCase.caseAlias}/packet`,
                  label: "Draft packet",
                  icon: FileText,
                },
              ]
            : []),
        ]
      : []),
    { to: "/demo", label: "Reviewer mode", icon: RotateCcw },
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
            <i /> Signed synthetic run
          </span>
          <span>
            <i /> {reviewer?.runId ?? "No reviewer run"}
          </span>
          <span>
            <i /> Live gov adapters off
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
        <Link className="app-sidebar__back" to="/">
          <ArrowLeft size={15} /> Project website
        </Link>
      </aside>

      <div className="app-content" inert={isMobile && open ? true : undefined}>
        <header className="app-topbar">
          <div>
            <Route size={18} />
            <span>
              {activeCase
                ? `${activeCase.caseAlias} · ${activeCase.fixture.title}`
                : "Kisan Sahayak prototype"}
            </span>
          </div>
          <div>
            <LabelChip tone="mocked">ALL GOV SYSTEMS MOCKED</LabelChip>
            <LabelChip tone="success" icon={<ShieldCheck size={13} />}>
              SYNTHETIC ONLY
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
