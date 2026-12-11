import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ExternalLink,
  Home,
  Info,
  MoreHorizontal,
  Share2,
  Target
} from "lucide-react";
import { useState } from "react";

import { NorthIndianDiamondChart } from "./components/NorthIndianDiamondChart";
import { TransitHouseTimeline } from "./components/TransitHouseTimeline";
import { AppLayout } from "./layouts/AppLayout";

const tabs = [
  "Overview",
  "Vedic Details",
  "KP Details",
  "Predictions",
  "Dasha",
  "Transits"
];

const houses = [
  { house: 1, planets: ["Asc", "Mo"] },
  { house: 2, planets: ["Ra"] },
  { house: 3, planets: ["Ju"] },
  { house: 4, planets: [] },
  { house: 5, planets: ["Ve", "Me"] },
  { house: 6, planets: ["Ke"] },
  { house: 7, planets: [] },
  { house: 8, planets: ["Su", "Ma"] },
  { house: 9, planets: [] },
  { house: 10, planets: ["Sa"] },
  { house: 11, planets: [] },
  { house: 12, planets: [] }
];

const bhavaRows = [
  ["1", "12° 14'", "Aries", "Ketu", "Venus", "Mercury"],
  ["2", "18° 32'", "Taurus", "Rohini", "Moon", "Saturn"],
  ["3", "20° 10'", "Gemini", "Ardra", "Rahu", "Venus"],
  ["4", "16° 45'", "Cancer", "Pushya", "Saturn", "Jupiter"],
  ["5", "10° 21'", "Leo", "Magha", "Ketu", "Moon"],
  ["6", "8° 03'", "Virgo", "U. Phalg.", "Sun", "Mercury"]
];

function ChartExplorerTopBar() {
  return (
    <div className="mb-7 flex items-center gap-4">
      <button
        aria-label="Back to home"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#120843] hover:bg-[#f0eaf5]"
        type="button"
        onClick={() => {
          window.location.href = "/home";
        }}
      >
        <ArrowLeft aria-hidden="true" className="h-8 w-8 stroke-[2.4]" />
      </button>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
        <h1 className="text-[clamp(28px,4vw,38px)] font-extrabold tracking-[-0.02em]">
          Chart Explorer
        </h1>
        <ChevronDown aria-hidden="true" className="h-5 w-5 text-[#5d4880]" />
        <span className="text-[18px] font-semibold text-[#241a47]">My Birth Chart</span>
        <span className="rounded-xl bg-[#ede7f6] px-4 py-2 text-[16px] font-bold text-[#1d1247]">
          [Natal]
        </span>
      </div>
      <div className="hidden items-center gap-5 lg:flex">
        <button
          className="flex h-13 items-center gap-3 rounded-2xl bg-[#eee8ff] px-5 text-[18px] font-extrabold text-[#1d0c64]"
          type="button"
        >
          <Bookmark aria-hidden="true" className="h-6 w-6" />
          Saved
        </button>
        <button aria-label="Share" className="text-[#130842]" type="button">
          <Share2 aria-hidden="true" className="h-7 w-7 stroke-[2.5]" />
        </button>
        <button aria-label="More" className="text-[#130842]" type="button">
          <MoreHorizontal aria-hidden="true" className="h-8 w-8 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}

function TabBar({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  return (
    <div className="mb-7 grid grid-cols-2 overflow-hidden rounded-2xl bg-[#f0eef3] p-2 shadow-[0_5px_16px_rgba(41,28,69,0.07)] lg:grid-cols-6">
      {tabs.map((tab) => (
        <button
          className={`min-h-12 rounded-xl px-3 text-[16px] font-extrabold transition ${
            activeTab === tab
              ? "bg-[linear-gradient(135deg,#8750cf_0%,#4b229d_100%)] text-white shadow-[0_3px_9px_rgba(60,25,130,0.25)]"
              : "text-[#171035] hover:bg-white/55"
          }`}
          key={tab}
          type="button"
          onClick={() => onTabChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

function RashiChartCard({ selectedHouse, setSelectedHouse }: { selectedHouse: number; setSelectedHouse: (house: number) => void }) {
  return (
    <section className="rounded-2xl border border-[#e4dfea] bg-white/92 p-5 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-[26px] font-extrabold tracking-[-0.01em]">Rashi Chart (D1)</h2>
        <button
          aria-label="Expand chart"
          className="grid h-11 w-11 place-items-center rounded-xl bg-[#f1eef7] text-[#4b2a8a]"
          type="button"
        >
          <ExternalLink aria-hidden="true" className="h-6 w-6" />
        </button>
      </div>
      <NorthIndianDiamondChart
        houses={houses}
        selectedHouse={selectedHouse}
        onHouseSelect={setSelectedHouse}
      />
    </section>
  );
}

function BhavaTableCard() {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex items-center justify-between px-6 py-5">
        <h2 className="text-[26px] font-extrabold tracking-[-0.01em]">Bhava Chart (KP)</h2>
        <Info aria-hidden="true" className="h-7 w-7 text-[#70628b]" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              {["House", "Cusp (°)", "Sign", "Star Lord", "Sub Lord", "Sub-sub"].map((heading) => (
                <th className="px-4 py-4 text-[16px] font-extrabold text-[#201542]" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bhavaRows.map((row) => (
              <tr
                className={`border-b border-[#eee9f2] last:border-0 ${
                  row[0] === "4" ? "bg-[#e7d2ff]" : "bg-white"
                }`}
                key={row[0]}
              >
                {row.map((cell) => (
                  <td className="px-4 py-4 text-[16px] font-semibold text-[#171035]" key={cell}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function HouseDetails() {
  return (
    <section className="rounded-2xl border border-[#e4dfea] bg-white/92 p-5 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-5 flex items-center gap-4">
        <Home aria-hidden="true" className="h-8 w-8 text-[#5b21b6]" />
        <h2 className="text-[26px] font-extrabold tracking-[-0.01em]">House 4 - Details</h2>
      </div>
      <div className="grid gap-5 xl:grid-cols-[2.1fr_0.9fr]">
        <div className="overflow-hidden rounded-xl border border-[#e8e2ed] bg-white">
          <div className="grid grid-cols-5 bg-[#f2eff5] px-4 py-4 text-[16px] font-extrabold text-[#201542]">
            <div>Sign</div>
            <div>Cusp Degree</div>
            <div>Star Lord</div>
            <div>Sub Lord</div>
            <div>Sub-sub Lord</div>
          </div>
          <div className="grid grid-cols-5 px-4 py-5 text-[16px] font-semibold text-[#171035]">
            <div>Cancer</div>
            <div>16° 45' 12"</div>
            <div>Saturn (Pushya)</div>
            <div>Jupiter</div>
            <div>Moon</div>
          </div>
        </div>
        <div className="rounded-xl bg-[#ead7ff] px-5 py-4 text-[#2d145e]">
          <div className="mb-2 flex items-center gap-3 text-[18px] font-extrabold">
            <Target aria-hidden="true" className="h-6 w-6" />
            House Significations
          </div>
          <p className="text-[16px] font-semibold leading-snug">
            Home, mother, property, vehicles, education, emotional security, inner peace.
          </p>
        </div>
      </div>
    </section>
  );
}

function ChartExplorerContent() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [selectedHouse, setSelectedHouse] = useState(4);

  return (
    <div>
      <ChartExplorerTopBar />
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === "Overview" ? (
        <div className="space-y-7">
          <div className="grid gap-7 xl:grid-cols-[0.95fr_1.05fr]">
            <RashiChartCard selectedHouse={selectedHouse} setSelectedHouse={setSelectedHouse} />
            <BhavaTableCard />
          </div>
          <HouseDetails />
        </div>
      ) : activeTab === "Transits" ? (
        <TransitHouseTimeline />
      ) : (
        <section className="rounded-2xl border border-[#e4dfea] bg-white/92 p-8 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
          <h2 className="text-[26px] font-extrabold">{activeTab}</h2>
          <p className="mt-2 text-[17px] font-medium text-[#5a4b75]">
            Dummy {activeTab.toLowerCase()} content will appear here.
          </p>
        </section>
      )}
    </div>
  );
}

export default function ChartExplorerPage() {
  return (
    <AppLayout
      activeNav="Chart Explorer"
      contentClassName="bg-[#fbf8fb]"
      headerOverlap
      mobileChildren={
        <main className="min-h-screen bg-[#fbf8fb] p-4 font-sans text-[#100943] md:hidden">
          <ChartExplorerContent />
        </main>
      }
      subtitle="Explore charts, houses, planets, and KP details"
      title="Chart Explorer"
    >
      <div className="px-6 pb-8 lg:px-8">
        <ChartExplorerContent />
      </div>
    </AppLayout>
  );
}
