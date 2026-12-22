import {
  Bell,
  Bookmark,
  Boxes,
  CalendarDays,
  CircleUserRound,
  Home,
  LogOut,
  MoreHorizontal,
  Sparkles,
  X
} from "lucide-react";
import { ReactNode, useState } from "react";

import { useAuth } from "../auth/AuthContext";
import { AuthModal } from "./AuthModal";

const mobileNavItems = [
  { label: "Home", icon: Home, href: "/home" },
  { label: "Create", icon: Sparkles, href: "/create-chart" },
  { label: "Explorer", icon: Boxes, href: "/chart-explorer" },
  { label: "Saved", icon: Bookmark, href: "/saved-charts" },
  { label: "More", icon: MoreHorizontal, href: "/home" }
];

function activeLabelFromPath(pathname: string) {
  if (pathname.startsWith("/create-chart")) {
    return "Create";
  }
  if (pathname.startsWith("/chart-explorer")) {
    return "Explorer";
  }
  if (pathname.startsWith("/saved-charts")) {
    return "Saved";
  }
  return "Home";
}

export function MobileHeader() {
  const { isAuthenticated, logout, user } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const displayInitial = user?.display_name?.charAt(0).toUpperCase() ?? "S";

  return (
    <header className="relative z-30 px-[clamp(16px,5vw,22px)] pb-4 pt-3">
      <div className="mt-4 flex items-center justify-end gap-3">
        <button aria-label="Notifications" className="relative text-[#160852]" type="button">
          <Bell aria-hidden="true" className="h-6 w-6 stroke-[2.4]" />
          <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-[#ff4a32]" />
        </button>
        {isAuthenticated ? (
          <button
            aria-expanded={isProfileOpen}
            aria-label="Open profile menu"
            className="grid h-9 w-9 place-items-center rounded-full bg-[#3b168d] text-[16px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)]"
            type="button"
            onClick={() => setIsProfileOpen((current) => !current)}
          >
            {displayInitial}
          </button>
        ) : (
          <button
            aria-label="Login"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[#3b168d] shadow-[0_4px_12px_rgba(41,28,69,0.1)]"
            type="button"
            onClick={() => setIsAuthOpen(true)}
          >
            <CircleUserRound aria-hidden="true" className="h-6 w-6 stroke-[2.4]" />
          </button>
        )}
      </div>

      {isProfileOpen && isAuthenticated ? (
        <section className="absolute right-4 top-16 z-[999] w-[min(320px,calc(100vw-32px))] rounded-xl border border-[#ded9e4] bg-white p-4 text-[#100943] shadow-[0_18px_45px_rgba(20,12,54,0.2)]">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                Account
              </div>
              <div className="mt-1 truncate text-[16px] font-extrabold">
                {user?.display_name}
              </div>
              <div className="mt-0.5 truncate text-sm font-semibold text-[#51486a]">
                {user?.email}
              </div>
            </div>
            <button
              aria-label="Close profile menu"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-[#f5f1fa]"
              type="button"
              onClick={() => setIsProfileOpen(false)}
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <button
            className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-[#3510cb] px-4 text-sm font-extrabold text-white"
            type="button"
            onClick={() => {
              setIsProfileOpen(false);
              void logout();
            }}
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Logout
          </button>
        </section>
      ) : null}

      {isAuthOpen ? <AuthModal onClose={() => setIsAuthOpen(false)} /> : null}
    </header>
  );
}

export function MobileBottomNav() {
  const activeLabel = activeLabelFromPath(window.location.pathname);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto grid w-full max-w-[480px] grid-cols-5 border-t border-[#e4deea] bg-white/96 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-7px_22px_rgba(32,23,63,0.08)] min-[390px]:px-4 min-[390px]:pt-4 md:hidden">
      {mobileNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.label === activeLabel;

        return (
          <button
            className={`flex flex-col items-center gap-1.5 text-[11px] font-bold min-[390px]:text-[12px] ${
              isActive ? "text-[#5b16b1]" : "text-[#2d2552]"
            }`}
            key={item.label}
            type="button"
            onClick={() => {
              window.location.href = item.href;
            }}
          >
            <Icon
              aria-hidden="true"
              className={`h-5 w-5 stroke-[2.4] ${isActive ? "fill-[#5b16b1]/15" : ""}`}
            />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

export function MobilePageShell({
  children,
  withBackground = false
}: {
  children: ReactNode;
  withBackground?: boolean;
}) {
  return (
    <main className="min-h-screen bg-[#f5f0f8] font-sans text-[#100a45] md:hidden">
      <div
        className="mx-auto flex min-h-svh w-full max-w-[480px] flex-col overflow-hidden bg-[#fffdfb]"
        style={
          withBackground
            ? {
                backgroundImage: "url('/dashboard-sunrise-background.png')",
                backgroundPosition: "center -28px",
                backgroundRepeat: "no-repeat",
                backgroundSize: "auto 220px"
              }
            : undefined
        }
      >
        <MobileHeader />
        <div className="min-h-0 flex-1 pb-[calc(76px+env(safe-area-inset-bottom))]">
          {children}
        </div>
        <MobileBottomNav />
      </div>
    </main>
  );
}
