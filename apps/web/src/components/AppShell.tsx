import {
  Activity,
  ArrowLeft,
  BriefcaseBusiness,
  FileClock,
  Gauge,
  HeartPulse,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Network,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useDemo } from "../context/DemoContext";
import { Brand, DisclosureBanner, LabelChip } from "./Shared";

const links = [
  { to: "/app", label: "SMS workspace", icon: MessageSquareText, end: true },
  { to: "/dashboard", label: "Overview", icon: Gauge, end: true },
  { to: "/dashboard/cases", label: "Active cases", icon: BriefcaseBusiness },
  { to: "/dashboard/workflows", label: "Workflows", icon: Activity },
  { to: "/dashboard/integrations", label: "Mock integrations", icon: Network },
  { to: "/dashboard/audit", label: "Audit events", icon: FileClock },
  { to: "/dashboard/health", label: "System health", icon: HeartPulse },
  { to: "/dashboard/demo-controls", label: "Demo controls", icon: RotateCcw },
] as const;

export function AppShell() {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const { activeCase, dashboard } = useDemo();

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
            <i />{" "}
            {dashboard?.repository.ready
              ? "API connected"
              : dashboard
                ? "API unavailable"
                : "API connecting"}
          </span>
          <span>
            <i /> {dashboard?.repository.storage.replaceAll("_", " ") ?? "Synthetic storage"}
          </span>
          <span>
            <i /> Live gov adapters off
          </span>
        </div>
        <Link className="app-sidebar__back" to="/">
          <ArrowLeft size={15} /> Project website
        </Link>
      </aside>

      <div className="app-content" inert={isMobile && open ? true : undefined}>
        <header className="app-topbar">
          <div>
            <LayoutDashboard size={18} />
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
