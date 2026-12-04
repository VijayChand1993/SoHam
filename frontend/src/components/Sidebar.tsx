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
  { label: "Create Chart", icon: Sparkles, hasChevron: true, href: "/create-chart" },
  { label: "Chart Explorer", icon: Boxes, href: "/chart-explorer" },
  { label: "Today's Prediction", icon: CalendarDays },
  { label: "Saved Charts", icon: Bookmark },
  { label: "Tools", icon: Wrench },
  { label: "Settings", icon: Settings }
];

export function Sidebar({ activeLabel = "Home" }: { activeLabel?: string }) {
  return (
    <aside
      className="sticky top-0 flex h-screen w-55 shrink-0 flex-col overflow-hidden border-r-2 bg-[#251568] px-3 py-6 text-white shadow-[10px_0_28px_rgba(39,24,91,0.18)] lg:w-[258px] lg:px-4 lg:py-8"
      style={{
        backgroundImage:
          "linear-gradient(180deg, rgba(30,18,91,0.94), rgba(44,23,105,0.88) 10%, rgba(41,22,96,0.72)), url('/sidebar-mountain-background.png')",
        backgroundPosition: "center",
        backgroundSize: "cover"
      }}
    >
      <div className="relative z-10 text-center drop-shadow-[0_2px_2px_rgba(0,0,0,0.55)]">
        <img
          alt="SoHam lotus emblem"
          className="mx-auto h-14 w-20 object-contain lg:h-16 lg:w-24"
          src="/Gradient Lotus Emblem on Purple.png"
        />
        <div className="mt-1 text-[27px] font-extrabold leading-none tracking-[-0.01em] lg:text-[31px]">
          SoHam
        </div>
        <div className="mt-2 text-[14px] font-bold text-white/95 lg:text-[17px]">
          Vedic • KP • Predictions
        </div>
      </div>

      <nav className="relative z-10 mt-6 space-y-2.5 lg:mt-8 lg:space-y-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-[16px] font-extrabold text-white drop-shadow-[0_2px_1px_rgba(0,0,0,0.55)] transition lg:h-[50px] lg:gap-4 lg:px-4 lg:text-[19px] ${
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
              <Icon aria-hidden="true" className="h-5 w-5 fill-white/15 stroke-[3] lg:h-6 lg:w-6" />
              <span className="flex-1">{item.label}</span>
              {item.hasChevron ? (
                <ChevronRight aria-hidden="true" className="h-5 w-5 stroke-[3] lg:h-6 lg:w-6" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
