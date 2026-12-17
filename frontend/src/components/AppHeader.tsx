import { Bell, LogOut, Search, UserRound } from "lucide-react";

import { useAuth } from "../auth/AuthContext";

export function AppHeader({
  subtitle,
  title
}: {
  subtitle?: string;
  title: string;
}) {
  const { isAuthenticated, logout, user } = useAuth();
  const displayInitial = user?.display_name?.charAt(0).toUpperCase() ?? "S";

  return (
    <header
      className="relative min-h-36 overflow-hidden px-6 pt-7 lg:min-h-40 lg:px-9 lg:pt-9 xl:min-h-44"
      style={{
        backgroundImage: "url('/dashboard-sunrise-background.png')",
        backgroundPosition: "center -70px",
        backgroundSize: "cover"
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent via-[#fbf8f8]/55 to-[#fbf8f8]" />
      <div className="absolute right-4 top-3 flex h-10 items-center gap-3 rounded-xl bg-[#fff1df]/90 px-4 text-[#0f084b] shadow-[0_10px_28px_rgba(93,57,90,0.12)] lg:h-11 lg:gap-4 lg:px-5">
        <Search aria-hidden="true" className="h-5 w-5 stroke-[2.5] lg:h-5 lg:w-5" />
        <Bell aria-hidden="true" className="h-5 w-5 stroke-[2.5] lg:h-5 lg:w-5" />
        {isAuthenticated ? (
          <button
            aria-label="Logout"
            className="grid h-8 w-8 place-items-center rounded-md hover:bg-white/60"
            title={user?.email}
            type="button"
            onClick={() => void logout()}
          >
            <LogOut aria-hidden="true" className="h-5 w-5" />
          </button>
        ) : (
          <UserRound aria-hidden="true" className="h-5 w-5 stroke-[2.5]" />
        )}
        <div className="grid h-8 w-8 place-items-center rounded-full bg-[#38148a] text-[17px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)] lg:h-9 lg:w-9 lg:text-[18px]">
          {displayInitial}
        </div>
      </div>

      <div className="relative z-10">
        <h1 className="text-[clamp(24px,2.4vw,34px)] font-extrabold leading-tight tracking-[-0.01em] text-[#0d0750]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 max-w-[min(560px,58vw)] text-[clamp(14px,1.25vw,18px)] font-medium text-[#17105e]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
}
