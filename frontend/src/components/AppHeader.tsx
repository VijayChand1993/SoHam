import { Bell, CircleUserRound, LogOut, Search, X } from "lucide-react";
import { ReactNode, useState } from "react";

import { useAuth } from "../auth/AuthContext";
import { AuthModal } from "./AuthModal";

export function AppHeader({
  headerContent,
  subtitle,
  title
}: {
  headerContent?: ReactNode;
  subtitle?: string;
  title: string;
}) {
  const { isAuthenticated, logout, user } = useAuth();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const displayInitial = user?.display_name?.charAt(0).toUpperCase() ?? "S";

  return (
    <header
      className="relative z-40 min-h-36 px-6 pt-7 lg:min-h-40 lg:px-9 lg:pt-9 xl:min-h-44"
      style={{
        backgroundImage: "url('/dashboard-sunrise-background.png')",
        backgroundPosition: "center -70px",
        backgroundSize: "cover"
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent via-[#fbf8f8]/55 to-[#fbf8f8]" />
      <div className="absolute right-4 top-3 z-50 flex h-10 items-center gap-3 rounded-xl bg-[#fff1df]/90 px-4 text-[#0f084b] shadow-[0_10px_28px_rgba(93,57,90,0.12)] lg:h-11 lg:gap-4 lg:px-5">
        <Search aria-hidden="true" className="h-5 w-5 stroke-[2.5] lg:h-5 lg:w-5" />
        <Bell aria-hidden="true" className="h-5 w-5 stroke-[2.5] lg:h-5 lg:w-5" />
        {isAuthenticated ? (
          <button
            aria-expanded={isProfileOpen}
            aria-label="Open profile menu"
            className="grid h-8 w-8 place-items-center rounded-full bg-[#38148a] text-[17px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)] hover:bg-[#2f1175] lg:h-9 lg:w-9 lg:text-[18px]"
            type="button"
            onClick={() => setIsProfileOpen((current) => !current)}
          >
            {displayInitial}
          </button>
        ) : (
          <button
            aria-label="Login"
            className="grid h-8 w-8 place-items-center rounded-full bg-white/70 text-[#38148a] hover:bg-white lg:h-9 lg:w-9"
            title="Login"
            type="button"
            onClick={() => setIsAuthOpen(true)}
          >
            <CircleUserRound aria-hidden="true" className="h-5 w-5 stroke-[2.5]" />
          </button>
        )}

        {isProfileOpen && isAuthenticated ? (
          <section className="absolute right-0 top-12 z-999 w-72 rounded-xl border border-[#ded9e4] bg-white p-4 text-[#100943] shadow-[0_18px_45px_rgba(20,12,54,0.18)]">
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
      </div>

      <div className="relative z-10 pr-40">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[clamp(24px,2.4vw,34px)] font-extrabold leading-tight tracking-[-0.01em] text-[#0d0750]">
            {title}
          </h1>
          {headerContent}
        </div>
        {subtitle ? (
          <p className="mt-1 max-w-[min(560px,58vw)] text-[clamp(14px,1.25vw,18px)] font-medium text-[#17105e]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {isAuthOpen ? <AuthModal onClose={() => setIsAuthOpen(false)} /> : null}
    </header>
  );
}
