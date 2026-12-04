import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleHelp,
  Clock3,
  LocateFixed,
  MapPin,
  NotebookTabs
} from "lucide-react";
import { useState } from "react";

import { AppLayout } from "./layouts/AppLayout";

type Panel = "birth" | "prashna";

function FieldShell({
  children,
  icon: Icon
}: {
  children: React.ReactNode;
  icon: typeof CalendarDays;
}) {
  return (
    <div className="flex min-h-14 items-center gap-4 rounded-xl border border-[#d9d5e1] bg-white px-4 shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus-within:border-[#6a39ba]">
      <Icon aria-hidden="true" className="h-6 w-6 shrink-0 text-[#140947]" />
      {children}
    </div>
  );
}

function LocationMeta() {
  return (
    <div className="mt-4 grid gap-2 px-3 text-[15px] font-bold text-[#5b21b6] sm:grid-cols-3 sm:text-[17px]">
      <div>Lat: 12.9716° N</div>
      <div>Lon: 77.5946° E</div>
      <div>TZ: IST (UTC+5:30)</div>
    </div>
  );
}

function ChartModeTabs({
  openPanel,
  setOpenPanel
}: {
  openPanel: Panel;
  setOpenPanel: (panel: Panel) => void;
}) {
  return (
    <div className="mb-7 grid grid-cols-2 rounded-2xl bg-[#f2f0f4] p-2 shadow-[0_5px_16px_rgba(41,28,69,0.07)]">
      <button
        className={`min-h-14 rounded-xl px-3 text-[18px] font-extrabold transition sm:text-[20px] ${
          openPanel === "birth"
            ? "bg-[linear-gradient(135deg,#8750cf_0%,#4b229d_100%)] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25),0_3px_9px_rgba(60,25,130,0.25)]"
            : "text-[#171035]"
        }`}
        type="button"
        onClick={() => setOpenPanel("birth")}
      >
        Birth Chart (Natal)
      </button>
      <button
        className={`min-h-14 rounded-xl px-3 text-[18px] font-extrabold transition sm:text-[20px] ${
          openPanel === "prashna"
            ? "bg-[linear-gradient(135deg,#8750cf_0%,#4b229d_100%)] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25),0_3px_9px_rgba(60,25,130,0.25)]"
            : "text-[#171035]"
        }`}
        type="button"
        onClick={() => setOpenPanel("prashna")}
      >
        Instant Prashna
      </button>
    </div>
  );
}

function BirthChartPanel() {
  return (
    <section className="rounded-2xl border border-[#e2dde8] bg-white/88 p-3 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="px-2 py-5 sm:px-5">
          <div className="mb-7 flex items-center gap-4">
            <NotebookTabs aria-hidden="true" className="h-8 w-8 text-[#5a21b1]" />
            <h2 className="text-[26px] font-extrabold tracking-[-0.01em] text-[#100943]">
              Birth Details
            </h2>
          </div>

          <div className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-[17px] font-semibold text-[#130d31]">
                Date of Birth
              </span>
              <FieldShell icon={CalendarDays}>
                <input
                  className="w-full bg-transparent text-[19px] font-medium text-[#171035] outline-none"
                  defaultValue="1993-01-10"
                  type="date"
                />
              </FieldShell>
            </label>

            <label className="block">
              <span className="mb-2 block text-[17px] font-semibold text-[#130d31]">
                Time of Birth
              </span>
              <FieldShell icon={Clock3}>
                <input
                  className="w-full bg-transparent text-[19px] font-medium text-[#171035] outline-none"
                  defaultValue="10:20"
                  type="time"
                />
              </FieldShell>
            </label>

            <label className="block">
              <span className="mb-2 block text-[17px] font-semibold text-[#130d31]">
                Birth Place
              </span>
              <div className="flex min-h-14 items-center gap-4 rounded-xl border border-[#d9d5e1] bg-white px-4 shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus-within:border-[#6a39ba]">
                <MapPin aria-hidden="true" className="h-6 w-6 shrink-0 text-[#140947]" />
                <input
                  className="min-w-0 flex-1 bg-transparent text-[19px] font-medium text-[#171035] outline-none"
                  defaultValue="Bengaluru, Karnataka, India"
                  type="text"
                />
                <button
                  aria-label="Use current location"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#5a18c8] hover:bg-[#f0e8ff]"
                  type="button"
                >
                  <LocateFixed aria-hidden="true" className="h-6 w-6 stroke-[2.5]" />
                </button>
              </div>
              <LocationMeta />
            </label>
          </div>

          <button
            className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[linear-gradient(135deg,#8a52d4_0%,#351190_100%)] px-6 text-[22px] font-extrabold text-white shadow-[0_5px_11px_rgba(61,22,139,0.28)]"
            type="button"
          >
            Generate Chart
            <ArrowRight aria-hidden="true" className="h-7 w-7" />
          </button>
        </div>
    </section>
  );
}

function PrashnaPanel() {
  return (
    <section className="rounded-2xl border border-[#e2dde8] bg-white/88 p-3 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="px-2 py-5 sm:px-5">
          <div className="mb-7 flex items-center gap-5">
            <div className="grid h-18 w-18 shrink-0 place-items-center rounded-full bg-[#efe7ff] text-[#2511b5]">
              <CircleHelp aria-hidden="true" className="h-12 w-12 stroke-[2.4]" />
            </div>
            <div>
              <h2 className="text-[26px] font-extrabold tracking-[-0.01em] text-[#100943]">
                Prashna / Horary
              </h2>
              <p className="mt-1 max-w-[560px] text-[17px] font-medium leading-snug text-[#4b416d]">
                Ask a specific question and get a KP chart with predictions.
              </p>
            </div>
          </div>

          <label className="block">
            <span className="mb-2 block text-[17px] font-semibold text-[#130d31]">
              Question (Optional)
            </span>
            <textarea
              className="min-h-28 w-full resize-none rounded-xl border border-[#d9d5e1] bg-white px-4 py-3 text-[19px] font-medium text-[#171035] outline-none shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus:border-[#6a39ba]"
              defaultValue="Will I get a job change in the next 3 months?"
              maxLength={200}
            />
            <div className="mt-2 text-right text-[16px] font-semibold text-[#4b416d]">
              48/200
            </div>
          </label>

          <label className="mt-5 block">
            <span className="mb-2 block text-[17px] font-semibold text-[#130d31]">
              Place
            </span>
            <div className="flex min-h-14 items-center gap-4 rounded-xl border border-[#d9d5e1] bg-white px-4 shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus-within:border-[#6a39ba]">
              <MapPin aria-hidden="true" className="h-6 w-6 shrink-0 text-[#140947]" />
              <input
                className="min-w-0 flex-1 bg-transparent text-[19px] font-medium text-[#171035] outline-none"
                defaultValue="Bengaluru, Karnataka, India"
                type="text"
              />
              <button
                aria-label="Use current location"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#5a18c8] hover:bg-[#f0e8ff]"
                type="button"
              >
                <LocateFixed aria-hidden="true" className="h-6 w-6 stroke-[2.5]" />
              </button>
            </div>
            <LocationMeta />
          </label>

          <button
            className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[linear-gradient(135deg,#8a52d4_0%,#351190_100%)] px-6 text-[22px] font-extrabold text-white shadow-[0_5px_11px_rgba(61,22,139,0.28)]"
            type="button"
          >
            Generate Prashna Chart
            <ArrowRight aria-hidden="true" className="h-7 w-7" />
          </button>
        </div>
    </section>
  );
}

export default function CreateChartPage() {
  const [openPanel, setOpenPanel] = useState<Panel>("birth");
  const pageContent = (
    <div className="mx-auto max-w-[760px]">
      <header className="mb-7 flex items-center gap-4 md:hidden">
        <button
          aria-label="Back to home"
          className="grid h-12 w-12 place-items-center rounded-full text-[#120843] hover:bg-[#f0eaf5]"
          type="button"
          onClick={() => {
            window.location.href = "/home";
          }}
        >
          <ArrowLeft aria-hidden="true" className="h-8 w-8 stroke-[2.4]" />
        </button>
        <h1 className="text-[clamp(30px,6vw,40px)] font-extrabold tracking-[-0.02em]">
          Create Chart
        </h1>
      </header>

      <ChartModeTabs openPanel={openPanel} setOpenPanel={setOpenPanel} />

      {openPanel === "birth" ? <BirthChartPanel /> : <PrashnaPanel />}
    </div>
  );

  return (
    <AppLayout
      activeNav="Create Chart"
      contentClassName="bg-[#fbf8fb]"
      headerOverlap
      mobileChildren={
        <main className="min-h-screen bg-[#fbf8fb] p-4 font-sans text-[#100943] sm:p-6 md:hidden">
          {pageContent}
        </main>
      }
      subtitle="Create natal charts and instant KP prashna charts"
      title="Create Chart"
    >
      <div className="px-6 pb-8 lg:px-8">
        {pageContent}
      </div>
    </AppLayout>
  );
}
