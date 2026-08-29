import {
  ArrowLeft,
  CircleHelp,
  HandCoins,
  Home,
  LogOut,
  type LucideIcon,
  Menu,
  PanelsTopLeft,
  Route,
  ShieldCheck,
  Smartphone,
  UserRound,
  WalletCards,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useDemo } from "../context/DemoContext";
import { LanguageToggle, useLanguage } from "../context/LanguageContext";
import { matchRouteUi } from "../lib/uiManifest";
import { LiveSmsRouteBridge } from "./LiveSmsRouteBridge";
import { Brand, DisclosureBanner, LabelChip } from "./Shared";
import { ThemeToggle } from "./ThemeToggle";
import { Drawer } from "./ui";

interface NavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  accent: "home" | "payments" | "services" | "help" | "profile";
  end?: boolean;
}

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isWide, setIsWide] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia("(min-width: 64rem)").matches,
  );
  const [restoreDrawerFocus, setRestoreDrawerFocus] = useState(true);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { activeCase, logout } = useDemo();
  const { language, t } = useLanguage();
  const location = useLocation();
  const previousPathname = useRef(location.pathname);
  const routeUi = matchRouteUi(location.pathname);

  const primaryLinks: NavigationItem[] = [
    { to: "/app", label: t("nav.home"), icon: Home, end: true, accent: "home" },
    { to: "/payments", label: t("nav.payments"), icon: WalletCards, accent: "payments" },
    { to: "/services", label: t("nav.services"), icon: PanelsTopLeft, accent: "services" },
    { to: "/help", label: t("nav.help"), icon: CircleHelp, accent: "help" },
    { to: "/profile", label: t("nav.profile"), icon: UserRound, accent: "profile" },
  ];
  const secondaryLinks: NavigationItem[] = [
    ...(activeCase
      ? [
          {
            to: "/recovery",
            label: "Recovery plan",
            icon: Route,
            accent: "payments" as const,
          },
        ]
      : []),
    { to: "/manage", label: t("nav.manage"), icon: HandCoins, accent: "services" },
    { to: "/sms", label: t("nav.sms"), icon: Smartphone, accent: "help" },
    {
      to: "/about-safety",
      label: t("nav.safety"),
      icon: ShieldCheck,
      accent: "home",
    },
  ];

  useEffect(() => {
    const query = window.matchMedia("(min-width: 64rem)");
    const update = () => {
      setIsWide(query.matches);
      if (query.matches) {
        setRestoreDrawerFocus(false);
        setDrawerOpen(false);
      }
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const routeChanged = previousPathname.current !== location.pathname;
    previousPathname.current = location.pathname;
    if (routeChanged && drawerOpen) {
      setRestoreDrawerFocus(false);
      setDrawerOpen(false);
    }
  }, [drawerOpen, location.pathname]);

  const closeForNavigation = () => {
    setRestoreDrawerFocus(false);
    setDrawerOpen(false);
  };

  const openDrawer = () => {
    setRestoreDrawerFocus(true);
    setDrawerOpen(true);
  };

  const navigation = (
    <>
      <nav className="app-navigation" aria-label="Primary application navigation">
        <NavigationLinks items={primaryLinks} onNavigate={closeForNavigation} />
      </nav>
      <div className="app-sidebar__section-label">More</div>
      <nav className="app-navigation" aria-label="Secondary application navigation">
        <NavigationLinks items={secondaryLinks} onNavigate={closeForNavigation} />
      </nav>
      <section className="app-sidebar__status" aria-label="Demo status">
        <span>
          <i aria-hidden="true" /> Independent prototype
        </span>
        <span>
          <i aria-hidden="true" /> Synthetic case only
        </span>
      </section>
    </>
  );

  const accountActions = (
    <div className="app-sidebar__actions">
      <button
        className="app-sidebar__back"
        type="button"
        onClick={() => {
          closeForNavigation();
          logout();
        }}
      >
        <LogOut size={16} aria-hidden="true" /> Sign out
      </button>
      <Link className="app-sidebar__back" to="/" onClick={closeForNavigation}>
        <ArrowLeft size={16} aria-hidden="true" /> Project website
      </Link>
    </div>
  );

  return (
    <div className="app-shell">
      <LiveSmsRouteBridge />
      <a className="skip-link" href="#app-main-content">
        Skip to main content
      </a>

      {!isWide && (
        <>
          <button
            ref={toggleRef}
            className="app-shell__mobile-toggle"
            type="button"
            onClick={openDrawer}
            aria-expanded={drawerOpen}
            aria-controls="app-navigation-drawer"
            aria-label="Open application navigation"
          >
            <Menu size={21} aria-hidden="true" />
          </button>
          <Drawer
            open={drawerOpen}
            onOpenChange={(open) => {
              setRestoreDrawerFocus(true);
              setDrawerOpen(open);
            }}
            title="Application navigation"
            description="Choose a PM-KISAN task or account action."
            closeLabel="Close application navigation"
            returnFocusRef={toggleRef}
            restoreFocus={restoreDrawerFocus}
            className="app-navigation-drawer"
            footer={accountActions}
          >
            <div className="app-drawer" id="app-navigation-drawer">
              <div className="app-drawer__brand">
                <Brand to="/app" tagline="Your PM-KISAN guide" />
                <LabelChip tone="synthetic">Citizen demo</LabelChip>
              </div>
              {navigation}
            </div>
          </Drawer>
        </>
      )}

      {isWide && (
        <aside className="app-sidebar" aria-label="Application navigation and account actions">
          <header>
            <Brand to="/app" tagline="Your PM-KISAN guide" />
            <LabelChip tone="synthetic">Citizen demo</LabelChip>
          </header>
          {navigation}
          {accountActions}
        </aside>
      )}

      <div className="app-content">
        <header className="app-topbar">
          <div>
            <Route size={18} aria-hidden="true" />
            <span>{routeUi.topbarLabel}</span>
          </div>
          <div>
            <LanguageToggle compact />
            <ThemeToggle compact />
            <LabelChip tone="success" icon={<ShieldCheck size={13} />}>
              Synthetic demo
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

      {!isWide && (
        <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
          <NavigationLinks items={primaryLinks} />
        </nav>
      )}
    </div>
  );
}

function NavigationLinks({
  items,
  onNavigate,
}: {
  items: readonly NavigationItem[];
  onNavigate?: () => void;
}) {
  return items.map((item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        data-nav-accent={item.accent}
        className={({ isActive }) => (isActive ? "active" : undefined)}
        onClick={onNavigate}
      >
        <Icon size={19} aria-hidden="true" />
        <span>{item.label}</span>
      </NavLink>
    );
  });
}
