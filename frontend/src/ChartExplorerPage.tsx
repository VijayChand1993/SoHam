import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  Clipboard,
  Crown,
  ExternalLink,
  Home,
  Info,
  MoreHorizontal,
  Share2,
  Sparkles,
  Target,
  X
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  BhavaChalitChartResponse,
  D1ChartResponse,
  D1House,
  DirectRulingPlanetItem,
  KpChartResponse,
  PlanetStateFlags,
  PositionRow
} from "./api/kpClient";
import {
  ChartHouse,
  ChartPlanet,
  NorthIndianDiamondChart
} from "./components/NorthIndianDiamondChart";
import { TransitHouseTimeline } from "./components/TransitHouseTimeline";
import { AppLayout } from "./layouts/AppLayout";

type GeneratedBirthChart = {
  d1Chart: D1ChartResponse;
  bhavaChalitChart: BhavaChalitChartResponse;
  kpChart?: KpChartResponse;
};
type SelectedChartKind = "rashi" | "bhava";
type IconComponent = typeof ExternalLink;

const generatedBirthChartStorageKey = "soham.generatedBirthChart";

const tabs = [
  "Overview",
  "Vedic Details",
  "KP Details",
  "Predictions",
  "Dasha",
  "Transits"
];

const tabHashByName: Record<string, string> = {
  Overview: "#overview",
  "Vedic Details": "#vedic",
  "KP Details": "#kp",
  Predictions: "#predictions",
  Dasha: "#dasha",
  Transits: "#transit"
};

const tabByHash: Record<string, string> = Object.fromEntries(
  Object.entries(tabHashByName).map(([tab, hash]) => [hash, tab])
);

function tabFromHash(hash: string) {
  return tabByHash[hash] ?? "Overview";
}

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

const houseSignifications: Record<number, { title: string; description: string }> = {
  1: {
    title: "Lagna / Tanu Bhava",
    description:
      "Self, physical appearance, personality, complexion, head, health, vitality, longevity, general life path, and new beginnings."
  },
  2: {
    title: "Dhana Bhava",
    description:
      "Wealth, family, speech, fixed assets, face, right eye, food intake, throat, lineage, and immediate childhood environment."
  },
  3: {
    title: "Sahaja Bhava",
    description:
      "Courage, siblings (younger), communication, short travels, writing, hands and arms, willpower, mental strength, and hobbies."
  },
  4: {
    title: "Bandhu / Matru Bhava",
    description:
      "Home, mother, property, vehicles, formal education, emotional security, inner peace, and land."
  },
  5: {
    title: "Putra Bhava",
    description:
      "Children, creativity, intellect, romance, ancient wisdom (Purva Punya), speculation/lottery, mantras, and higher education."
  },
  6: {
    title: "Shatru Bhava",
    description:
      "Enemies, debts, diseases, daily routines, service, pets, obstacles, litigation, and small intestines."
  },
  7: {
    title: "Yuvati Bhava",
    description:
      "Marriage, spouse, partnerships, legal contracts, business relationships, foreign travel, and public image."
  },
  8: {
    title: "Randhra Bhava",
    description:
      "Longevity, transformation, hidden things, secrets, research, sudden ups and downs, occult sciences, inheritance, and joint finances."
  },
  9: {
    title: "Dharma Bhava",
    description:
      "Luck, higher learning, father, philosophy, long-distance travel, religion, righteousness, and gurus."
  },
  10: {
    title: "Karma Bhava",
    description:
      "Career, public status, reputation, profession, authority figures, government connections, and worldly achievements."
  },
  11: {
    title: "Labha Bhava",
    description:
      "Gains, elder siblings, network circles, income, desires fulfilled, friends, and large organizations."
  },
  12: {
    title: "Vyaya Bhava",
    description:
      "Losses, isolation, liberation (Moksha), foreign lands, hospitals, dreams, sleep, and subconscious mind."
  }
};

function adaptPlanet(planet: {
  short_name: string;
  state_flags: ChartPlanet["stateFlags"];
}): ChartPlanet {
  return {
    label: planet.short_name,
    stateFlags: planet.state_flags
  };
}

function adaptD1Houses(chart: D1ChartResponse | null): ChartHouse[] {
  if (!chart) {
    return houses;
  }

  return chart.houses.map((house) => {
    const planets = house.planets.map(adaptPlanet);

    return {
      house: house.house_number,
      displayNumber: house.sign_number,
      planets
    };
  });
}

function adaptBhavaChalitHouses(chart: BhavaChalitChartResponse | null): ChartHouse[] {
  if (!chart) {
    return houses;
  }

  return chart.houses.map((house) => ({
    house: house.house_number,
    displayNumber: house.display_number,
    planets: house.planets.map(adaptPlanet)
  }));
}

function loadGeneratedBirthChart(): GeneratedBirthChart | null {
  const storedChart = window.sessionStorage.getItem(generatedBirthChartStorageKey);

  if (!storedChart) {
    return null;
  }

  try {
    return JSON.parse(storedChart) as GeneratedBirthChart;
  } catch {
    window.sessionStorage.removeItem(generatedBirthChartStorageKey);
    return null;
  }
}

const bhavaRows = [
  ["1", "12° 14'", "Aries", "Ketu", "Venus", "Mercury"],
  ["2", "18° 32'", "Taurus", "Rohini", "Moon", "Saturn"],
  ["3", "20° 10'", "Gemini", "Ardra", "Rahu", "Venus"],
  ["4", "16° 45'", "Cancer", "Pushya", "Saturn", "Jupiter"],
  ["5", "10° 21'", "Leo", "Magha", "Ketu", "Moon"],
  ["6", "8° 03'", "Virgo", "U. Phalg.", "Sun", "Mercury"]
];

function TabBar({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  return (
    <div className="mb-4 grid grid-cols-2 overflow-hidden rounded-xl bg-[#f0eef3] p-1.5 shadow-[0_5px_16px_rgba(41,28,69,0.07)] lg:grid-cols-6">
      {tabs.map((tab) => (
        <button
          className={`min-h-10 rounded-lg px-2.5 text-[14px] font-extrabold transition ${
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

function DiamondChartCard({
  action = {
    icon: ExternalLink,
    label: "Expand chart"
  },
  onHouseSelect,
  selectedHouse,
  title,
  houses
}: {
  action?: {
    icon: IconComponent;
    label: string;
    onClick?: () => void;
  };
  onHouseSelect: (house: number) => void;
  selectedHouse: number | null;
  title: string;
  houses: ChartHouse[];
}) {
  const ActionIcon = action.icon;
  const handleHouseSelect = (house: number) => {
    onHouseSelect(house);
  };

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[21px] font-extrabold tracking-[-0.01em]">{title}</h2>
        <button
          aria-label={action.label}
          className="grid h-9 w-9 place-items-center rounded-lg bg-[#f1eef7] text-[#4b2a8a]"
          title={action.label}
          type="button"
          onClick={action.onClick}
        >
          <ActionIcon aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <div className="mx-auto aspect-square w-full max-w-[420px]">
        <NorthIndianDiamondChart
          houses={houses}
          selectedHouse={selectedHouse}
          onHouseSelect={handleHouseSelect}
        />
      </div>
    </section>
  );
}

function BhavaTableCard() {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-[21px] font-extrabold tracking-[-0.01em]">Bhava Chart (KP)</h2>
        <Info aria-hidden="true" className="h-5 w-5 text-[#70628b]" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              {["House", "Cusp (°)", "Sign", "Star Lord", "Sub Lord", "Sub-sub"].map((heading) => (
                <th className="px-3 py-3 text-[14px] font-extrabold text-[#201542]" key={heading}>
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
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]" key={cell}>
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

function planetStateText(stateFlags: PlanetStateFlags) {
  const states = [
    stateFlags.retrograde ? "Retrograde" : null,
    stateFlags.combust ? "Combust" : null,
    stateFlags.exalted ? "Exalted" : null,
    stateFlags.debilitated ? "Debilitated" : null
  ].filter(Boolean);

  return states.length ? states.join(", ") : "-";
}

function cuspForHouse(kpChart: KpChartResponse | undefined, houseNumber: number) {
  return kpChart?.cusps.find((cusp) => cusp.label === `House-${houseNumber}`);
}

function RashiHouseDetails({ house }: { house: D1House | undefined }) {
  const rows = house?.planets.length ? house.planets : [];

  return (
    <div className="overflow-x-auto rounded-xl border border-[#e8e2ed] bg-white">
      <table className="w-full min-w-[620px] border-collapse text-left">
        <thead>
          <tr className="bg-[#f2eff5]">
            {["Sign", "Planets", "Degree", "State"].map((heading) => (
              <th className="px-3 py-3 text-[14px] font-extrabold text-[#201542]" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((planet) => (
              <tr className="border-t border-[#eee9f2]" key={`${planet.short_name}-${planet.absolute_longitude}`}>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{planet.sign}</td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.name} ({planet.short_name})
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{planet.degree}</td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planetStateText(planet.state_flags)}
                </td>
              </tr>
            ))
          ) : (
            <tr className="border-t border-[#eee9f2]">
              <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{house?.sign ?? "-"}</td>
              <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">No planets</td>
              <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">-</td>
              <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">-</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function BhavaHouseDetails({ cusp }: { cusp: PositionRow | undefined }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#e8e2ed] bg-white">
      <table className="w-full min-w-[620px] border-collapse text-left">
        <thead>
          <tr className="bg-[#f2eff5]">
            {["Sign", "Cusp Degree", "Star Lord", "Sub Lord", "Sub-sub Lord"].map((heading) => (
              <th className="px-3 py-3 text-[14px] font-extrabold text-[#201542]" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[#eee9f2]">
            <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{cusp?.sign ?? "-"}</td>
            <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{cusp?.dms ?? "-"}</td>
            <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{cusp?.kp.star_lord ?? "-"}</td>
            <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{cusp?.kp.sub_lord ?? "-"}</td>
            <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">{cusp?.kp.sub_sub_lord ?? "-"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function formatRole(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatRulingPlanetText(items: DirectRulingPlanetItem[]) {
  const header = ["RP", "Planet", "Role", "House", "Rashi"].join("\t");
  const rows = items.map((item, index) =>
    [
      item.role.includes("node") ? "Node" : `RP${index + 1}`,
      `${item.short_name}${item.state_flags.retrograde ? " *" : ""}`,
      formatRole(item.role),
      item.bhava_house_number ?? "-",
      item.rashi ?? "-"
    ].join("\t")
  );

  return [header, ...rows].join("\n");
}

function RulingPlanetsModal({
  items,
  onClose
}: {
  items: DirectRulingPlanetItem[];
  onClose: () => void;
}) {
  const [copyStatus, setCopyStatus] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatRulingPlanetText(items));
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#100943]/48 px-4 py-4 backdrop-blur-sm">
      <section className="max-h-[calc(100vh-32px)] w-full max-w-5xl overflow-hidden rounded-2xl border border-[#cfc6dc] bg-white shadow-[0_24px_70px_rgba(16,9,67,0.28)]">
        <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[24px] font-extrabold tracking-[-0.01em] text-[#171035]">
                Ruling Planets
              </h2>
              <button
                aria-label="Copy ruling planets"
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#274968] hover:bg-[#f5f1fa]"
                title="Copy ruling planets"
                type="button"
                onClick={handleCopy}
              >
                <Clipboard aria-hidden="true" className="h-5 w-5" />
              </button>
              {copyStatus ? (
                <span className="text-[13px] font-bold text-[#4b2a8a]">{copyStatus}</span>
              ) : null}
            </div>
            <p className="mt-1 text-[15px] font-semibold text-[#6a6078]">
              Retrograde planets are marked with *
            </p>
          </div>
          <button
            aria-label="Close ruling planets"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#171035] hover:bg-[#f5f1fa]"
            type="button"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <div className="overflow-x-auto rounded-xl border border-[#e1dbe8]">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f0eef6]">
                  {["RP", "Planet", "Role", "House", "Rashi"].map((heading) => (
                    <th className="px-4 py-3 text-[13px] font-extrabold uppercase tracking-[0.02em] text-[#201542]" key={heading}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length ? (
                  items.map((item, index) => (
                    <tr className="border-t border-[#e4deeb]" key={`${item.role}-${item.short_name}-${index}`}>
                      <td className="px-4 py-3 text-[15px] font-extrabold text-[#171035]">
                        {item.role.includes("node") ? "Node" : `RP${index + 1}`}
                      </td>
                      <td className="px-4 py-3 text-[15px] font-extrabold text-[#274968]">
                        {item.short_name}
                        {item.state_flags.retrograde ? " *" : ""}
                      </td>
                      <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                        {formatRole(item.role)}
                      </td>
                      <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                        {item.bhava_house_number ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                        {item.rashi ?? "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="border-t border-[#e4deeb]">
                    <td className="px-4 py-3 text-[15px] font-semibold text-[#6a6078]" colSpan={5}>
                      Ruling planet details are not available for this chart.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <button
            className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-[#274968] px-5 text-[16px] font-extrabold text-white shadow-[0_10px_24px_rgba(39,73,104,0.22)]"
            type="button"
          >
            <Sparkles aria-hidden="true" className="h-5 w-5" />
            Today's Prediction
          </button>
        </div>
      </section>
    </div>
  );
}

function HouseDetails({
  d1Chart,
  houseNumber,
  kpChart,
  selectedChartKind
}: {
  d1Chart: D1ChartResponse | null;
  houseNumber: number;
  kpChart: KpChartResponse | undefined;
  selectedChartKind: SelectedChartKind;
}) {
  const rashiHouse = d1Chart?.houses.find((house) => house.house_number === houseNumber);
  const bhavaCusp = cuspForHouse(kpChart, houseNumber);
  const significations = houseSignifications[houseNumber];

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-3 flex items-center gap-3">
        <Home aria-hidden="true" className="h-5 w-5 text-[#5b21b6]" />
        <h2 className="text-[21px] font-extrabold tracking-[-0.01em]">
          House {houseNumber} - Details
        </h2>
      </div>
      <div className="grid gap-4 xl:grid-cols-[2.1fr_0.9fr]">
        {selectedChartKind === "rashi" ? (
          <RashiHouseDetails house={rashiHouse} />
        ) : (
          <BhavaHouseDetails cusp={bhavaCusp} />
        )}
        <div className="rounded-xl bg-[#ead7ff] px-4 py-3 text-[#2d145e]">
          <div className="mb-2 flex items-center gap-3 text-[15px] font-extrabold">
            <Target aria-hidden="true" className="h-5 w-5" />
            {significations.title}
          </div>
          <p className="text-[14px] font-semibold leading-snug">
            {significations.description}
          </p>
        </div>
      </div>
    </section>
  );
}

function ChartExplorerContent() {
  const [activeTab, setActiveTab] = useState(() => tabFromHash(window.location.hash));
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [selectedBhavaHouse, setSelectedBhavaHouse] = useState<number | null>(1);
  const [selectedChartKind, setSelectedChartKind] = useState<SelectedChartKind>("bhava");
  const [isRulingPlanetsOpen, setIsRulingPlanetsOpen] = useState(false);
  const [generatedChart, setGeneratedChart] = useState<GeneratedBirthChart | null>(
    () => loadGeneratedBirthChart()
  );

  useEffect(() => {
    const syncTabWithHash = () => {
      setActiveTab(tabFromHash(window.location.hash));
    };

    syncTabWithHash();
    window.addEventListener("hashchange", syncTabWithHash);
    setGeneratedChart(loadGeneratedBirthChart());

    return () => {
      window.removeEventListener("hashchange", syncTabWithHash);
    };
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.history.replaceState(null, "", tabHashByName[tab]);
  };

  const handleRashiHouseSelect = (house: number) => {
    setSelectedHouse(house);
    setSelectedBhavaHouse(null);
    setSelectedChartKind("rashi");
  };

  const handleBhavaHouseSelect = (house: number) => {
    setSelectedBhavaHouse(house);
    setSelectedHouse(null);
    setSelectedChartKind("bhava");
  };

  const rashiHouses = adaptD1Houses(generatedChart?.d1Chart ?? null);
  const bhavaHouses = adaptBhavaChalitHouses(generatedChart?.bhavaChalitChart ?? null);

  return (
    <div>
      {/* <ChartExplorerTopBar /> */}
      <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
      {activeTab === "Overview" ? (
        <div className="space-y-5">
          <div className="grid gap-5 xl:grid-cols-2">
            <DiamondChartCard
              houses={rashiHouses}
              onHouseSelect={handleRashiHouseSelect}
              selectedHouse={selectedHouse}
              title="Rashi Chart (D1)"
            />
            <DiamondChartCard
              houses={bhavaHouses}
              action={{
                icon: Crown,
                label: "Ruling Planets",
                onClick: () => setIsRulingPlanetsOpen(true)
              }}
              onHouseSelect={handleBhavaHouseSelect}
              selectedHouse={selectedBhavaHouse}
              title="Bhava Chart"
            />
          </div>
          <HouseDetails
            d1Chart={generatedChart?.d1Chart ?? null}
            houseNumber={selectedChartKind === "rashi" ? selectedHouse ?? 1 : selectedBhavaHouse ?? 1}
            kpChart={generatedChart?.kpChart}
            selectedChartKind={selectedChartKind}
          />
          {isRulingPlanetsOpen ? (
            <RulingPlanetsModal
              items={generatedChart?.kpChart?.direct_ruling_planets.items ?? []}
              onClose={() => setIsRulingPlanetsOpen(false)}
            />
          ) : null}
        </div>
      ) : activeTab === "KP Details" ? (
        <BhavaTableCard />
      ) : activeTab === "Transits" ? (
        <TransitHouseTimeline />
      ) : (
        <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
          <h2 className="text-[21px] font-extrabold">{activeTab}</h2>
          <p className="mt-2 text-[14px] font-medium text-[#5a4b75]">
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
      <div className="px-5 pb-6 lg:px-6">
        <ChartExplorerContent />
      </div>
    </AppLayout>
  );
}
