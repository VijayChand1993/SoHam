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
      className="group min-w-0 rounded-2xl bg-white/88 p-2.5 text-left shadow-[0_11px_25px_rgba(63,45,94,0.13)] ring-1 ring-[#efeaf7] lg:p-3"
      type="button"
      onClick={() => {
        if (card.href) {
          window.location.href = card.href;
        }
      }}
    >
      <div
        className={`flex min-h-[178px] flex-col rounded-xl px-5 py-5 lg:min-h-[202px] lg:px-7 lg:py-6 ${
          isViolet
            ? "bg-[linear-gradient(135deg,#f4efff_0%,#eee6ff_100%)] text-[#3011c4]"
            : "bg-[linear-gradient(135deg,#fff8ea_0%,#ffecc6_100%)] text-[#96320b]"
        }`}
      >
        <Icon aria-hidden="true" className="h-10 w-10 stroke-[2.2] lg:h-12 lg:w-12" />
        <div className="mt-4 text-[clamp(20px,2.2vw,26px)] font-extrabold leading-tight tracking-[-0.01em] text-[#0c073f] lg:mt-5">
          {card.title}
        </div>
        <div className="mt-3 max-w-[225px] text-[clamp(15px,1.55vw,19px)] font-medium leading-snug text-[#27204f] lg:mt-4">
          {card.description}
        </div>
        <ChevronRight
          aria-hidden="true"
          className="ml-auto mt-auto h-7 w-7 transition group-hover:translate-x-1"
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
      className={`grid aspect-[1.16] min-h-[128px] place-items-center rounded-2xl border border-[#e9dfec] px-3 text-center shadow-[0_4px_10px_rgba(37,20,76,0.08)] ${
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
        <Icon aria-hidden="true" className="mx-auto h-[clamp(34px,10vw,44px)] w-[clamp(34px,10vw,44px)] stroke-[2.3]" />
        <div className="mt-4 whitespace-pre-line text-[clamp(18px,6vw,24px)] font-extrabold leading-[1.04] tracking-[-0.01em] text-[#11083f]">
          {card.title.replace(" ", "\n")}
        </div>
      </div>
    </button>
  );
}

function MobileHeader() {
  return (
    <header className="px-[clamp(18px,6vw,28px)] pb-6 pt-4">
      <div className="flex h-7 items-center justify-between text-[#100844]">
        <div className="text-[19px] font-extrabold">10:20</div>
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

      <div className="mt-5 flex items-center justify-between gap-3">
        <button aria-label="Open menu" className="text-[#281074]" type="button">
          <Menu aria-hidden="true" className="h-7 w-7 stroke-[2.4] min-[390px]:h-8 min-[390px]:w-8" />
        </button>
        <div className="flex items-center gap-2">
          <img
            alt="SoHam lotus emblem"
            className="h-9 w-11 object-contain"
            src="/Gradient Lotus Emblem on Purple.png"
          />
          <div className="text-[clamp(22px,7vw,28px)] font-extrabold tracking-[-0.02em] text-[#0f083d]">
            SoHam
          </div>
        </div>
        <div className="flex items-center gap-2 min-[390px]:gap-4">
          <button aria-label="Notifications" className="relative text-[#160852]" type="button">
            <Bell aria-hidden="true" className="h-7 w-7 stroke-[2.4] min-[390px]:h-8 min-[390px]:w-8" />
            <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-[#ff4a32]" />
          </button>
          <div className="grid h-9 w-9 place-items-center rounded-full bg-[#3b168d] text-[20px] font-extrabold text-white shadow-[inset_0_0_0_2px_rgba(255,255,255,0.25)] min-[390px]:h-10 min-[390px]:w-10 min-[390px]:text-[22px]">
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
        className="mx-auto flex min-h-[100svh] w-full max-w-[480px] flex-col overflow-hidden bg-[#fffdfb]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.76) 34%, rgba(255,255,255,0.98) 53%), url('/dashboard-sunrise-background.png')",
          backgroundPosition: "top center",
          backgroundRepeat: "no-repeat",
          backgroundSize: "auto 270px"
        }}
      >
        <MobileHeader />

        <section className="px-[clamp(20px,6.2vw,28px)]">
          <h1 className="text-[clamp(25px,7.3vw,30px)] font-extrabold leading-tight tracking-[-0.01em]">
            Namaste 🙏
          </h1>
          <p className="mt-1 text-[clamp(18px,5.2vw,22px)] font-medium leading-snug text-[#171050]">
            Your Vedic & KP astrology companion
          </p>
        </section>

        <section className="mt-7 grid grid-cols-2 gap-[clamp(12px,4.2vw,20px)] px-[clamp(16px,5.6vw,24px)]">
          {actionCards.map((card) => (
            <MobileActionTile card={card} key={card.title} />
          ))}
        </section>

        <section className="mx-[clamp(16px,5.6vw,24px)] mt-7 rounded-2xl bg-white/95 px-[clamp(18px,5.6vw,24px)] py-6 shadow-[0_5px_16px_rgba(38,25,69,0.12)] ring-1 ring-[#eee8ef]">
          <div className="text-[clamp(22px,6.2vw,25px)] font-extrabold tracking-[-0.01em]">
            Today's Outlook
          </div>
          <div className="mt-5 flex items-center justify-between gap-3">
            <div className="inline-flex h-13 items-center gap-3 rounded-full bg-[#c9fac0] px-[clamp(18px,6vw,28px)] text-[clamp(22px,6.8vw,27px)] font-extrabold text-[#10103f]">
              <ThumbsUp aria-hidden="true" className="h-6 w-6 text-[#13942c] stroke-[2.7] min-[390px]:h-7 min-[390px]:w-7" />
              Favourable
            </div>
            <ChevronRight aria-hidden="true" className="h-9 w-9 stroke-[2.5] text-[#140a48]" />
          </div>
        </section>

        <nav className="mt-auto grid grid-cols-5 border-t border-[#e4deea] bg-white/96 px-2 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-7px_22px_rgba(32,23,63,0.08)] min-[390px]:px-4 min-[390px]:pt-4">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                className={`flex flex-col items-center gap-1.5 text-[13px] font-bold min-[390px]:text-[15px] ${
                  tab.active ? "text-[#5b16b1]" : "text-[#2d2552]"
                }`}
                key={tab.label}
                type="button"
              >
                <Icon
                  aria-hidden="true"
                  className={`h-6 w-6 stroke-[2.4] min-[390px]:h-7 min-[390px]:w-7 ${tab.active ? "fill-[#5b16b1]/15" : ""}`}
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
        <div className="flex-1 px-5 pb-6 lg:px-8 lg:pb-8">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {actionCards.map((card) => (
              <ActionCard card={card} key={card.title} />
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.25fr_1fr] xl:gap-6">
            <section className="rounded-2xl bg-white/92 p-4 shadow-[0_6px_18px_rgba(52,38,75,0.1)] ring-1 ring-[#e6e0e8]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[clamp(22px,2vw,25px)] font-extrabold tracking-[-0.01em]">
                  Recent Charts
                </h2>
                <button
                  className="flex items-center gap-2 text-[17px] font-bold text-[#2e1686]"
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
                      className="flex min-h-[74px] w-full items-center rounded-xl border border-[#ded9e4] bg-white px-4 py-3 text-left shadow-[0_2px_7px_rgba(65,51,84,0.06)]"
                      type="button"
                    >
                      <div className="grid h-[52px] w-[52px] place-items-center rounded-full bg-[#efe5ff] text-[#3510cb]">
                        <Icon aria-hidden="true" className="h-8 w-8 stroke-[2.4]" />
                      </div>
                      <div className="ml-5 min-w-0 flex-1">
                        <div className="text-[17px] font-extrabold text-[#120b4b] lg:text-[18px]">
                          {chart.title}
                        </div>
                        <div className="mt-1 text-[14px] font-medium text-[#27204f] lg:text-[16px]">
                          {chart.meta}
                        </div>
                      </div>
                      <MoreHorizontal
                        aria-hidden="true"
                        className="h-7 w-7 text-[#0f0a42]"
                      />
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl bg-white/92 px-5 py-5 shadow-[0_6px_18px_rgba(52,38,75,0.1)] ring-1 ring-[#e6e0e8] lg:px-7">
              <div className="mb-4 flex items-center gap-3">
                <BookOpen aria-hidden="true" className="h-7 w-7 text-[#3510cb]" />
                <h2 className="text-[clamp(22px,2vw,25px)] font-extrabold tracking-[-0.01em]">
                  Quick Insights
                </h2>
              </div>
              <div className="space-y-4">
                {insights.map((insight) => {
                  const Icon = insight.icon;
                  return (
                    <div
                      className="flex items-center gap-4 text-[16px] font-semibold text-[#17114d] lg:text-[17px]"
                      key={insight.text}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`h-6 w-6 shrink-0 stroke-[2.8] ${insight.color}`}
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
