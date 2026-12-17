import {
  Bookmark,
  Boxes,
  CalendarDays,
  ChevronRight,
  Home,
  Settings,
  Sparkles,
  Wrench
} from "lucide-react";

type NavItem = {
  label: string;
  icon: typeof Home;
  hasChevron?: boolean;
  href?: string;
};

const navItems: NavItem[] = [
  { label: "Home", icon: Home, href: "/home" },
  { label: "Create Chart", icon: Sparkles, href: "/create-chart" },
  { label: "Chart Explorer", icon: Boxes, href: "/chart-explorer" },
  { label: "Today's Prediction", icon: CalendarDays },
  { label: "Saved Charts", icon: Bookmark, href: "/saved-charts" },
  { label: "Tools", icon: Wrench },
  { label: "Settings", icon: Settings }
];

export function Sidebar({ activeLabel = "Home" }: { activeLabel?: string }) {
  return (
    <aside
      className="sticky top-0 flex h-screen w-48 shrink-0 flex-col overflow-hidden border-r-2 bg-[#251568] px-3 py-5 text-white shadow-[10px_0_28px_rgba(39,24,91,0.18)] lg:w-[218px] lg:px-3 lg:py-6"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(30,18,91,0.94), rgba(44,23,105,0.88) 10%, rgba(41,22,96,0.72)), url('/sidebar-mountain-background.png')",
        backgroundPosition: "center",
        backgroundSize: "cover"
      }}
    >
      <div className="relative z-10 text-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]">
        <img
          alt="Vimasha lotus emblem"
          className="mx-auto h-11 w-16 object-contain lg:h-12 lg:w-18"
          src="/Gradient Lotus Emblem on Purple.png"
        />
        <div className="mt-1 text-[23px] font-extrabold leading-none tracking-[-0.01em] lg:text-[25px]">
          Vimarsha
        </div>
        <div className="mt-1.5 text-[12px] font-bold text-white/95 lg:text-[13px]">
          Vedic • KP • Predictions
        </div>
      </div>

      <nav className="relative z-10 mt-5 space-y-2 lg:mt-6 lg:space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[14px] font-extrabold text-white drop-shadow-[0_2px_1px_rgba(0,0,0,0.55)] transition lg:h-10 lg:gap-3 lg:px-3 lg:text-[15px] ${
                item.label === activeLabel
                  ? "bg-white/22 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1),0_8px_18px_rgba(10,6,39,0.2)]"
                  : "hover:bg-white/12"
              }`}
              type="button"
              onClick={() => {
                if (item.href) {
                  window.location.href = item.href;
                }
              }}
            >
              <Icon aria-hidden="true" className="h-4.5 w-4.5 fill-white/15 stroke-[2.7] lg:h-5 lg:w-5" />
              <span className="flex-1">{item.label}</span>
              {item.hasChevron ? (
                <ChevronRight aria-hidden="true" className="h-4.5 w-4.5 stroke-[2.7] lg:h-5 lg:w-5" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
