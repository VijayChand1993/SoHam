import {
  Bell,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  CircleHelp,
  Grid2X2,
  Home,
  Menu,
  MoreHorizontal,
  Sparkles,
  ThumbsUp,
  UserRound,
  BookOpen,
  Bookmark
} from "lucide-react";

import { AppLayout } from "./layouts/AppLayout";

type ActionCard = {
  title: string;
  description: string;
  icon: typeof Home;
  tone: "violet" | "saffron";
  href?: string;
};

const actionCards: ActionCard[] = [
  {
    title: "Birth Chart",
    description: "Create your natal chart (Vedic + KP)",
    icon: UserRound,
    tone: "violet",
    href: "/create-chart#birth-chart"
  },
  {
    title: "Instant Prashna",
    description: "Ask a question and get a KP chart",
    icon: CircleHelp,
    tone: "saffron",
    href: "/create-chart#ip"
  },
  {
    title: "Chart Explorer",
    description: "Explore charts, houses, planets, and KP details",
    icon: Grid2X2,
    tone: "violet",
    href: "/chart-explorer"
  },
  {
    title: "Today's Prediction",
    description: "Personalized guidance for today",
    icon: CalendarDays,
    tone: "saffron"
  }
];

const recentCharts = [
  {
    title: "My Birth Chart",
    meta: "10 Jan 1993, 10:20 AM • Bengaluru",
    icon: UserRound
  },
  {
    title: "Career Prashna",
    meta: "23 Jan 2025, 11:05 AM • Bengaluru",
    icon: CircleHelp
  }
];

const insights = [
  { text: "Moon in Rohini (Vedic)", icon: Sparkles, color: "text-[#f5a400]" },
  { text: "Moon Star Lord: Moon (KP)", icon: CircleHelp, color: "text-[#a6ba18]" },
  {
    text: "Favourable today: Career, Communication",
    icon: ThumbsUp,
    color: "text-[#22aa3a]"
  },
  { text: "Be cautious: Expenses", icon: CircleAlert, color: "text-[#ef311d]" }
];

const bottomTabs = [
  { label: "Home", icon: Home, active: true },
  { label: "Charts", icon: Grid2X2 },
  { label: "Today", icon: CalendarDays },
  { label: "Saved", icon: Bookmark },
  { label: "More", icon: Sparkles }
];

function ActionCard({ card }: { card: ActionCard }) {
  const Icon = card.icon;
  const isViolet = card.tone === "violet";
  return (
    <button
      className="group min-w-0 rounded-xl bg-white/88 p-2 text-left shadow-[0_11px_25px_rgba(63,45,94,0.13)] ring-1 ring-[#efeaf7] lg:p-2.5"
      type="button"
      onClick={() => {
        if (card.href) {
          window.location.href = card.href;
        }
      }}
    >
      <div
        className={`flex min-h-[132px] flex-col rounded-xl px-4 py-4 lg:min-h-[150px] lg:px-5 lg:py-4 ${
          isViolet
            ? "bg-[linear-gradient(135deg,#f4efff_0%,#eee6ff_100%)] text-[#3011c4]"
            : "bg-[linear-gradient(135deg,#fff8ea_0%,#ffecc6_100%)] text-[#96320b]"
        }`}
      >
        <Icon aria-hidden="true" className="h-5 w-5 stroke-[2.2] lg:h-8 lg:w-8" />
        <div className="mt-3 text-[clamp(16px,1.5vw,20px)] font-extrabold leading-tight tracking-[-0.01em] text-[#0c073f] lg:mt-3">
          {card.title}
        </div>
        <div className="mt-2 max-w-[220px] text-[clamp(13px,1.1vw,15px)] font-medium leading-snug text-[#27204f] lg:mt-2">
          {card.description}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="ml-auto mt-auto h-5 w-5 transition group-hover:translate-x-1"
        />
      </div>
    </button>
  );
}

function MobileActionTile({ card }: { card: ActionCard }) {
  const Icon = card.icon;
  const isViolet = card.tone === "violet";

  return (
    <button
      className={`grid aspect-[1.16] min-h-[104px] place-items-center rounded-xl border border-[#e9dfec] px-2.5 text-center shadow-[0_4px_10px_rgba(37,20,76,0.08)] ${
        isViolet
          ? "bg-[linear-gradient(135deg,#fbf8ff_0%,#eee6ff_100%)] text-[#2c12ba]"
          : "bg-[linear-gradient(135deg,#fff8ee_0%,#ffe8d7_100%)] text-[#8e2b08]"
      }`}
      type="button"
      onClick={() => {
        if (card.href) {
          window.location.href = card.href;
        }
      }}
    >
      <div>
        <Icon aria-hidden="true" className="mx-auto h-[clamp(28px,8vw,36px)] w-[clamp(28px,8vw,36px)] stroke-[2.3]" />
        <div className="mt-3 whitespace-pre-line text-[clamp(15px,5vw,19px)] font-extrabold leading-[1.04] tracking-[-0.01em] text-[#11083f]">
          {card.title.replace(" ", "\n")}
        </div>
      </div>
    </button>
  );
}

function MobileHeader() {
  return (
    <header className="px-[clamp(16px,5vw,22px)] pb-4 pt-3">
      <div className="flex h-6 items-center justify-between text-[#100844]">
        <div className="text-[15px] font-extrabold">10:20</div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-4 items-end gap-0.5">
            <span className="h-1.5 w-1 rounded-sm bg-[#0b0735]" />
            <span className="h-2.5 w-1 rounded-sm bg-[#0b0735]" />
            <span className="h-3.5 w-1 rounded-sm bg-[#0b0735]" />
            <span className="h-4 w-1 rounded-sm bg-[#0b0735]" />
          </div>
          <div className="h-4 w-5 rounded-[7px_7px_3px_3px] border-[3px] border-[#0b0735] border-b-0" />
          <div className="h-3.5 w-7 rounded-[3px] border-2 border-[#0b0735] p-0.5">
            <div className="h-full w-5 rounded-[1px] bg-[#0b0735]" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button aria-label="Open menu" className="text-[#281074]" type="button">
          <Menu aria-hidden="true" className="h-5 w-5 stroke-[2.4] min-[390px]:h-6 min-[390px]:w-6" />
        </button>
        <div className="flex items-center gap-2">
          <img
            alt="Vimarsha lotus emblem"
            className="h-7 w-9 object-contain"
            src="/Gradient Lotus Emblem on Purple.png"
          />
          <div className="text-[clamp(18px,6vw,22px)] font-extrabold tracking-[-0.02em] text-[#0f083d]">
            Vimarsha
          </div>
        </div>
        <div className="flex items-center gap-2 min-[390px]:gap-4">
          <button aria-label="Notifications" className="relative text-[#160852]" type="button">
            <Bell aria-hidden="true" className="h-5 w-5 stroke-[2.4] min-[390px]:h-6 min-[390px]:w-6" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-[#ff4a32]" />
          </button>
          <div className="grid h-5 w-5 place-items-center rounded-full bg-[#3b168d] text-[16px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)] min-[390px]:h-8 min-[390px]:w-8 min-[390px]:text-[16px]">
            S
          </div>
        </div>
      </div>
    </header>
  );
}

function MobileHomePage() {
  return (
    <main className="min-h-screen bg-[#f5f0f8] font-sans text-[#100a45] md:hidden">
      <div
        className="mx-auto flex min-h-svh w-full max-w-120 flex-col overflow-hidden bg-[#fffdfb]"
        style={{
          backgroundImage: "url('/dashboard-sunrise-background.png')",
          backgroundPosition: "center -28px",
          backgroundRepeat: "no-repeat",
          backgroundSize: "auto 220px"
        }}
      >
        <MobileHeader />

        <section className="px-[clamp(16px,5vw,22px)]">
          <h1 className="text-[clamp(22px,6vw,26px)] font-extrabold leading-tight tracking-[-0.01em]">
            Namaste 🙏
          </h1>
          <p className="mt-1 text-[clamp(14px,4.5vw,17px)] font-medium leading-snug text-[#171050]">
            Your Vedic & KP astrology companion
          </p>
        </section>

        <section className="mt-5 grid grid-cols-2 gap-[clamp(10px,3vw,14px)] px-[clamp(14px,4.5vw,20px)]">
          {actionCards.map((card) => (
            <MobileActionTile card={card} key={card.title} />
          ))}
        </section>

        <section className="mx-[clamp(14px,4.5vw,20px)] mt-5 rounded-xl bg-white/95 px-[clamp(14px,4.5vw,20px)] py-4 shadow-[0_5px_16px_rgba(38,25,69,0.12)] ring-1 ring-[#eee8ef]">
          <div className="text-[clamp(18px,5vw,21px)] font-extrabold tracking-[-0.01em]">
            Today's Outlook
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="inline-flex h-10 items-center gap-3 rounded-full bg-[#c9fac0] px-[clamp(14px,4.5vw,20px)] text-[clamp(16px,5vw,20px)] font-extrabold text-[#10103f]">
              <ThumbsUp aria-hidden="true" className="h-5 w-5 text-[#13942c] stroke-[2.7] min-[390px]:h-5 min-[390px]:w-5" />
              Favourable
            </div>
            <ChevronRight aria-hidden="true" className="h-5 w-5 stroke-[2.5] text-[#140a48]" />
          </div>
        </section>

        <nav className="mt-auto grid grid-cols-5 border-t border-[#e4deea] bg-white/96 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-7px_22px_rgba(32,23,63,0.08)] min-[390px]:px-4 min-[390px]:pt-4">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                className={`flex flex-col items-center gap-1.5 text-[11px] font-bold min-[390px]:text-[12px] ${
                  tab.active ? "text-[#5b16b1]" : "text-[#2d2552]"
                }`}
                key={tab.label}
                type="button"
              >
                <Icon
                  aria-hidden="true"
                  className={`h-5 w-5 stroke-[2.4] min-[390px]:h-5 min-[390px]:w-5 ${tab.active ? "fill-[#5b16b1]/15" : ""}`}
                />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <AppLayout
      activeNav="Home"
      headerOverlap
      mobileChildren={<MobileHomePage />}
      subtitle="Your complete Vedic & KP astrology companion"
      title="Namaste 🙏"
    >
      <div className="flex min-h-0 flex-col bg-[#fbf8f8]">
        <div className="flex-1 px-5 pb-5 lg:px-6 lg:pb-6">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {actionCards.map((card) => (
              <ActionCard card={card} key={card.title} />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_1fr] xl:gap-4">
            <section className="rounded-xl bg-white/92 p-4 shadow-[0_6px_18px_rgba(52,38,75,0.1)] ring-1 ring-[#e6e0e8]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">
                  Recent Charts
                </h2>
                <button
                  className="flex items-center gap-2 text-[14px] font-bold text-[#2e1686]"
                  type="button"
                >
                  View All <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-2">
                {recentCharts.map((chart) => {
                  const Icon = chart.icon;
                  return (
                    <button
                      key={chart.title}
                      className="flex min-h-[58px] w-full items-center rounded-xl border border-[#ded9e4] bg-white px-3 py-2.5 text-left shadow-[0_2px_7px_rgba(65,51,84,0.06)]"
                      type="button"
                    >
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-[#efe5ff] text-[#3510cb]">
                        <Icon aria-hidden="true" className="h-5 w-5 stroke-[2.4]" />
                      </div>
                      <div className="ml-3 min-w-0 flex-1">
                        <div className="text-[15px] font-extrabold text-[#120b4b] lg:text-[15px]">
                          {chart.title}
                        </div>
                        <div className="mt-1 text-[12px] font-medium text-[#27204f] lg:text-[13px]">
                          {chart.meta}
                        </div>
                      </div>
                      <MoreHorizontal
                        aria-hidden="true"
                        className="h-5 w-5 text-[#0f0a42]"
                      />
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl bg-white/92 px-4 py-4 shadow-[0_6px_18px_rgba(52,38,75,0.1)] ring-1 ring-[#e6e0e8] lg:px-5">
              <div className="mb-3 flex items-center gap-3">
                <BookOpen aria-hidden="true" className="h-5 w-5 text-[#3510cb]" />
                <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">
                  Quick Insights
                </h2>
              </div>
              <div className="space-y-3">
                {insights.map((insight) => {
                  const Icon = insight.icon;
                  return (
                    <div
                      className="flex items-center gap-3 text-[14px] font-semibold text-[#17114d] lg:text-[14px]"
                      key={insight.text}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 stroke-[2.8] ${insight.color}`}
                      />
                      <span>{insight.text}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
