import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  Clipboard,
  Crown,
  Home,
  Info,
  LoaderCircle,
  MoreHorizontal,
  Orbit,
  Share2,
  Sparkles,
  Target,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import {
  BhavaChalitChartResponse,
  calculateHousePrediction,
  calculateHouseSignificators,
  calculateTodayPrediction,
  calculateTransitChart,
  D1ChartResponse,
  D1House,
  DirectRulingPlanetItem,
  HousePredictionRequest,
  HousePredictionResponse,
  HouseSignificator,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PlanetStateFlags,
  PositionRow,
  SignificatorPlanet,
  RulingPlanetPlacementRequest,
  TodayPredictionRequest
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
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
};
type SelectedChartKind = "rashi" | "bhava";
type IconComponent = typeof Orbit;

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
}, isTransit = false): ChartPlanet {
  return {
    isTransit,
    label: planet.short_name,
    stateFlags: planet.state_flags
  };
}

function adaptD1Houses(
  chart: D1ChartResponse | null,
  transitChart: D1ChartResponse | null = null
): ChartHouse[] {
  if (!chart) {
    return houses;
  }

  const transitPlanetsBySign = new Map<number, ChartPlanet[]>();
  transitChart?.houses.forEach((house) => {
    house.planets.forEach((planet) => {
      if (planet.short_name === "Asc") {
        return;
      }

      transitPlanetsBySign.set(planet.sign_number, [
        ...(transitPlanetsBySign.get(planet.sign_number) ?? []),
        adaptPlanet(planet, true)
      ]);
    });
  });

  return chart.houses.map((house) => {
    const planets = [
      ...house.planets.map((planet) => adaptPlanet(planet)),
      ...(transitPlanetsBySign.get(house.sign_number) ?? [])
    ];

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
    planets: house.planets.map((planet) => adaptPlanet(planet))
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

function currentDateTimeForTimezone(timezone: number) {
  const now = new Date();
  const localTime = new Date(now.getTime() + timezone * 60 * 60 * 1000);

  return {
    year: localTime.getUTCFullYear(),
    month: localTime.getUTCMonth() + 1,
    day: localTime.getUTCDate(),
    hour: localTime.getUTCHours(),
    minute: localTime.getUTCMinutes(),
    second: localTime.getUTCSeconds()
  };
}

function formatHouseList(values: number[]) {
  return values.length ? values.join(", ") : "-";
}

function buildSignificatorLookup(houses: HouseSignificator[]) {
  const lookup = new Map<string, SignificatorPlanet>();

  houses.forEach((house) => {
    house.levels.forEach((level) => {
      level.items.forEach((item) => {
        lookup.set(item.short_name.toLowerCase(), item);
        lookup.set(item.planet.toLowerCase(), item);
        if (item.original_short_name) {
          lookup.set(item.original_short_name.toLowerCase(), item);
        }
        if (item.original_planet) {
          lookup.set(item.original_planet.toLowerCase(), item);
        }
      });
    });
  });

  return lookup;
}

function findLordSignifications(
  lookup: Map<string, SignificatorPlanet>,
  lord: string
) {
  return lookup.get(lord.toLowerCase())?.significations ?? [];
}

function formatHousePredictionMarkdown(prediction: HousePredictionResponse) {
  const sections = [
    prediction.summary,
    `### Main Prediction\n${prediction.prediction.main}`,
    `### Sub Lord\n${prediction.prediction.sub_lord}`,
    `### Star Lord\n${prediction.prediction.star_lord}`,
    `### Sign Lord\n${prediction.prediction.sign_lord}`
  ];

  if (prediction.prediction.occupants) {
    sections.push(`### Occupants\n${prediction.prediction.occupants}`);
  }
  if (prediction.opportunities.length) {
    sections.push(
      `### Opportunities\n${prediction.opportunities.map((item) => `- ${item}`).join("\n")}`
    );
  }
  if (prediction.cautions.length) {
    sections.push(
      `### Cautions\n${prediction.cautions.map((item) => `- ${item}`).join("\n")}`
    );
  }
  if (prediction.technical_reasoning.length) {
    sections.push(
      `### Reasoning\n${prediction.technical_reasoning.map((item) => `- ${item}`).join("\n")}`
    );
  }
  if (prediction.used_reference_notes.length) {
    sections.push(
      `### Reference Notes\n${prediction.used_reference_notes.map((item) => `- ${item}`).join("\n")}`
    );
  }
  if (prediction.limitations.length) {
    sections.push(
      `### Limitations\n${prediction.limitations.map((item) => `- ${item}`).join("\n")}`
    );
  }

  return sections.filter(Boolean).join("\n\n");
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
    icon: Orbit,
    label: "Transit Planets"
  },
  onHouseSelect,
  selectedHouse,
  title,
  houses
}: {
  action?: {
    icon: IconComponent;
    isActive?: boolean;
    isLoading?: boolean;
    label: string;
    onClick?: () => void;
  };
  onHouseSelect: (house: number) => void;
  selectedHouse: number | null;
  title: string;
  houses: ChartHouse[];
}) {
  const ActionIcon = action.icon;
  const [isActionEnabled, setIsActionEnabled] = useState(false);
  const isToggleAction = !action.onClick;
  const isActionActive = action.isActive ?? isActionEnabled;
  const handleHouseSelect = (house: number) => {
    onHouseSelect(house);
  };
  const handleActionClick = () => {
    if (action.onClick) {
      action.onClick();
      return;
    }

    setIsActionEnabled((current) => !current);
  };

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[21px] font-extrabold tracking-[-0.01em]">{title}</h2>
        <button
          aria-label={action.label}
          aria-pressed={isToggleAction || action.isActive !== undefined ? isActionActive : undefined}
          className={`grid h-9 w-9 place-items-center rounded-lg transition ${
            isActionActive
              ? "bg-[#5b21b6] text-white shadow-[0_8px_18px_rgba(91,33,182,0.25)]"
              : "bg-[#f1eef7] text-[#4b2a8a] hover:bg-[#e8ddf5]"
          }`}
          disabled={action.isLoading}
          title={
            isToggleAction || action.isActive !== undefined
              ? `${action.label}: ${isActionActive ? "enabled" : "disabled"}`
              : action.label
          }
          type="button"
          onClick={handleActionClick}
        >
          <ActionIcon
            aria-hidden="true"
            className={`h-5 w-5 ${action.isLoading ? "animate-spin" : ""}`}
          />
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

function sanitizeRashi(value: string) {
  return value.replace(/[^A-Za-z]/g, "");
}

function rulingPlanetPlacementFromItem(
  item: DirectRulingPlanetItem
): RulingPlanetPlacementRequest {
  if (!item.bhava_house_number || !item.rashi) {
    throw new Error(`${formatRole(item.role)} is missing house or rashi data.`);
  }

  return {
    planet: item.short_name,
    house: item.bhava_house_number,
    rashi: sanitizeRashi(item.rashi)
  };
}

function findRequiredRulingPlanet(
  items: DirectRulingPlanetItem[],
  role: string
): RulingPlanetPlacementRequest {
  const item = items.find((candidate) => candidate.role === role);
  if (!item) {
    throw new Error(`${formatRole(role)} is missing from ruling planets.`);
  }

  return rulingPlanetPlacementFromItem(item);
}

function findTransitNodeRulingPlanet(
  items: DirectRulingPlanetItem[],
  shortName: "Ke" | "Ra"
): RulingPlanetPlacementRequest | undefined {
  const item = items.find(
    (candidate) =>
      candidate.role === "transit_node_in_base_rp_sign" &&
      candidate.short_name === shortName
  );

  return item ? rulingPlanetPlacementFromItem(item) : undefined;
}

function buildTodayPredictionPayload(
  items: DirectRulingPlanetItem[]
): TodayPredictionRequest {
  const payload: TodayPredictionRequest = {
    asc_rashi_lord: findRequiredRulingPlanet(items, "asc_rashi_lord"),
    moon_placement: findRequiredRulingPlanet(items, "moon"),
    moon_star_lord: findRequiredRulingPlanet(items, "moon_star_lord"),
    moon_rashi_lord: findRequiredRulingPlanet(items, "moon_rashi_lord"),
    day_lord: findRequiredRulingPlanet(items, "day_lord")
  };

  const ketuTransit = findTransitNodeRulingPlanet(items, "Ke");
  const rahuTransit = findTransitNodeRulingPlanet(items, "Ra");
  if (ketuTransit) {
    payload.transit_node_ke_in_base_rp_sign = ketuTransit;
  }
  if (rahuTransit) {
    payload.transit_node_ra_in_base_rp_sign = rahuTransit;
  }

  return payload;
}

function padTableCell(value: string, width: number) {
  return value.padEnd(width, " ");
}

function formatTextTable(rows: string[][]) {
  const columnWidths = rows[0].map((_, columnIndex) =>
    Math.max(...rows.map((row) => row[columnIndex].length))
  );

  return rows
    .map((row, rowIndex) => {
      const line = row
        .map((cell, columnIndex) => padTableCell(cell, columnWidths[columnIndex]))
        .join(" | ");

      if (rowIndex !== 0) {
        return line;
      }

      const separator = columnWidths
        .map((width) => "-".repeat(width))
        .join("-|-");
      return `${line}\n${separator}`;
    })
    .join("\n");
}

function formatRulingPlanetText(
  items: DirectRulingPlanetItem[],
  prediction: string
) {
  const rows = [
    ["RP", "Planet", "Role", "House", "Rashi"],
    ...items.map((item, index) => [
      item.role.includes("node") ? "Node" : `RP${index + 1}`,
      `${item.short_name}${item.state_flags.retrograde ? " *" : ""}`,
      formatRole(item.role),
      String(item.bhava_house_number ?? "-"),
      item.rashi ?? "-"
    ])
  ];

  return [
    "Ruling Planets",
    formatTextTable(rows),
    prediction ? `Today's Prediction\n${prediction}` : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}

function RulingPlanetsModal({
  isPredictionLoading,
  items,
  onClose,
  onTodayPrediction,
  prediction,
  predictionError
}: {
  isPredictionLoading: boolean;
  items: DirectRulingPlanetItem[];
  onClose: () => void;
  onTodayPrediction: () => void;
  prediction: string;
  predictionError: string;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const copyStatusTimeoutRef = useRef<number | null>(null);
  const isPredictionDone = Boolean(prediction);

  useEffect(() => {
    return () => {
      if (copyStatusTimeoutRef.current !== null) {
        window.clearTimeout(copyStatusTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (copyStatusTimeoutRef.current !== null) {
      window.clearTimeout(copyStatusTimeoutRef.current);
    }

    try {
      await navigator.clipboard.writeText(formatRulingPlanetText(items, prediction));
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed");
    }

    copyStatusTimeoutRef.current = window.setTimeout(() => {
      setCopyStatus("");
      copyStatusTimeoutRef.current = null;
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#100943]/48 px-4 py-4 backdrop-blur-sm">
      <section className="flex max-h-[calc(100vh-32px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cfc6dc] bg-white shadow-[0_24px_70px_rgba(16,9,67,0.28)]">
        <div className="shrink-0 border-b border-[#eee8f4] px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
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
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">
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
            className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-[#274968] px-5 text-[16px] font-extrabold text-white shadow-[0_10px_24px_rgba(39,73,104,0.22)] disabled:cursor-default disabled:opacity-70"
            disabled={isPredictionLoading || isPredictionDone || !items.length}
            type="button"
            onClick={onTodayPrediction}
          >
            {isPredictionLoading ? (
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            )}
            Today's Prediction
          </button>

          {predictionError ? (
            <div className="mt-4 rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {predictionError}
            </div>
          ) : null}

          {prediction ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#ded6e8] bg-white shadow-[0_10px_28px_rgba(30,20,61,0.08)]">
              <div className="border-b border-[#eee8f4] bg-[#f7f2fc] px-5 py-4">
                <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                  <Sparkles aria-hidden="true" className="h-4 w-4" />
                  Daily Guidance
                </div>
                <h3 className="mt-1 text-[20px] font-extrabold leading-tight tracking-[-0.01em] text-[#171035]">
                  Today's Prediction
                </h3>
              </div>
              <div className="px-5 py-4">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    h2: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    h3: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[15px] font-extrabold uppercase tracking-[0.03em] text-[#4b2a8a] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="mb-3 text-[15px] font-medium leading-7 text-[#2f2942] last:mb-0">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-3 grid gap-2 pl-0 last:mb-0">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 list-decimal space-y-2 pl-5 text-[#2f2942] last:mb-0">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="rounded-xl border border-[#eee8f4] bg-[#fbf9fd] px-3 py-2 text-[14px] font-semibold leading-6 text-[#2f2942]">
                        {children}
                      </li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-extrabold text-[#171035]">
                        {children}
                      </strong>
                    )
                  }}
                >
                  {prediction}
                </ReactMarkdown>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function formatSignificatorText(item: SignificatorPlanet) {
  return `${item.short_name} ${formatHouseList(item.significations)}`;
}

function SignificatorCell({ item }: { item?: SignificatorPlanet }) {
  if (!item) {
    return <span className="text-[#9aa5b1]">-</span>;
  }

  return (
    <div className="grid gap-1">
      <div className="font-semibold text-[#171035]">
        {formatSignificatorText(item)}
      </div>
      {item.node_rashi_lord ? (
        <div className="text-xs font-semibold text-[#6a6078]">
          {item.node_rashi_lord.short_name} RL{" "}
          {formatHouseList(item.node_rashi_lord.rashi_lord_houses)}
        </div>
      ) : null}
      {item.is_duplicate_replacement && item.original_short_name ? (
        <div className="text-xs font-semibold text-[#6a6078]">
          {item.original_short_name} replaced by {item.short_name}
        </div>
      ) : null}
    </div>
  );
}

function significatorRows(house: HouseSignificator) {
  const level1 = house.levels.find((level) => level.level === 1)?.items ?? [];
  const level2 = house.levels.find((level) => level.level === 2)?.items ?? [];
  const level3 = house.levels.find((level) => level.level === 3)?.items ?? [];

  return [
    { label: "SL", primary: level1[0], secondary: undefined },
    { label: "STL", primary: level2[0], secondary: level3[0] },
    { label: "SL", primary: level2[1], secondary: level3[1] }
  ];
}

function formatHouseSignificatorText(
  house: HouseSignificator,
  prediction: HousePredictionResponse | null
) {
  const rows = [
    ["Lord", "Planet", "STL"],
    ...significatorRows(house).map((row) => [
      row.label,
      row.primary ? formatSignificatorText(row.primary) : "-",
      row.secondary ? formatSignificatorText(row.secondary) : "-"
    ])
  ];

  return [
    `House ${house.house_number} Significators`,
    `Source SL: ${house.source_sub_lord_short_name} (${house.source_sub_lord})`,
    formatTextTable(rows),
    prediction
      ? `House Prediction\n${prediction.title}\n\n${formatHousePredictionMarkdown(prediction)}`
      : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}

function HouseSignificatorModal({
  house,
  isPredictionLoading,
  onClose,
  onHousePrediction,
  prediction,
  predictionError
}: {
  house: HouseSignificator;
  isPredictionLoading: boolean;
  onClose: () => void;
  onHousePrediction: () => void;
  prediction: HousePredictionResponse | null;
  predictionError: string;
}) {
  const [copyStatus, setCopyStatus] = useState("");
  const copyStatusTimeoutRef = useRef<number | null>(null);
  const isPredictionDone = Boolean(prediction);

  useEffect(() => {
    return () => {
      if (copyStatusTimeoutRef.current !== null) {
        window.clearTimeout(copyStatusTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (copyStatusTimeoutRef.current !== null) {
      window.clearTimeout(copyStatusTimeoutRef.current);
    }

    try {
      await navigator.clipboard.writeText(
        formatHouseSignificatorText(house, prediction)
      );
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed");
    }

    copyStatusTimeoutRef.current = window.setTimeout(() => {
      setCopyStatus("");
      copyStatusTimeoutRef.current = null;
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#100943]/48 px-4 py-4 backdrop-blur-sm">
      <section className="flex max-h-[calc(100vh-32px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#cfc6dc] bg-white shadow-[0_24px_70px_rgba(16,9,67,0.28)]">
        <div className="shrink-0 border-b border-[#eee8f4] px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[24px] font-extrabold tracking-[-0.01em] text-[#171035]">
                  House {house.house_number} Significators
                </h2>
                <button
                  aria-label="Copy house significator modal content"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#274968] hover:bg-[#f5f1fa]"
                  title="Copy modal content"
                  type="button"
                  onClick={handleCopy}
                >
                  <Clipboard aria-hidden="true" className="h-5 w-5" />
                </button>
                {copyStatus ? (
                  <span className="text-[13px] font-bold text-[#4b2a8a]">
                    {copyStatus}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[15px] font-semibold text-[#6a6078]">
                SL {house.source_sub_lord_short_name} ({house.source_sub_lord})
              </p>
            </div>
            <button
              aria-label="Close house significators"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#c7bfd3] bg-white text-[#171035] hover:bg-[#f5f1fa]"
              type="button"
              onClick={onClose}
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5">
          <div className="overflow-x-auto rounded-xl border border-[#e1dbe8]">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f0eef6]">
                  {["Lord", "Planet", "STL"].map((heading) => (
                    <th className="px-4 py-3 text-[13px] font-extrabold uppercase tracking-[0.02em] text-[#201542]" key={heading}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {significatorRows(house).map((row, index) => (
                  <tr className="border-t border-[#e4deeb]" key={`${row.label}-${index}`}>
                    <td className="px-4 py-3 align-top text-[15px] font-extrabold text-[#171035]">
                      {row.label}
                    </td>
                    <td className="px-4 py-3 align-top text-[15px]">
                      <SignificatorCell item={row.primary} />
                    </td>
                    <td className="px-4 py-3 align-top text-[15px]">
                      <SignificatorCell item={row.secondary} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            className="mt-5 flex min-h-11 items-center gap-2 rounded-xl bg-[#274968] px-5 text-[16px] font-extrabold text-white shadow-[0_10px_24px_rgba(39,73,104,0.22)] disabled:cursor-default disabled:opacity-70"
            disabled={isPredictionLoading || isPredictionDone}
            type="button"
            onClick={onHousePrediction}
          >
            {isPredictionLoading ? (
              <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            )}
            House Prediction
          </button>

          {predictionError ? (
            <div className="mt-4 rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {predictionError}
            </div>
          ) : null}

          {prediction ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#ded6e8] bg-white shadow-[0_10px_28px_rgba(30,20,61,0.08)]">
              <div className="border-b border-[#eee8f4] bg-[#f7f2fc] px-5 py-4">
                <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                  <Sparkles aria-hidden="true" className="h-4 w-4" />
                  House Prediction
                </div>
                <h3 className="mt-1 text-[20px] font-extrabold leading-tight tracking-[-0.01em] text-[#171035]">
                  {prediction.title}
                </h3>
              </div>
              <div className="px-5 py-4">
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    h2: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[17px] font-extrabold text-[#171035] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    h3: ({ children }) => (
                      <h4 className="mb-2 mt-5 border-t border-[#eee8f4] pt-4 text-[15px] font-extrabold uppercase tracking-[0.03em] text-[#4b2a8a] first:mt-0 first:border-t-0 first:pt-0">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="mb-3 text-[15px] font-medium leading-7 text-[#2f2942] last:mb-0">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="mb-3 grid gap-2 pl-0 last:mb-0">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 list-decimal space-y-2 pl-5 text-[#2f2942] last:mb-0">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="rounded-xl border border-[#eee8f4] bg-[#fbf9fd] px-3 py-2 text-[14px] font-semibold leading-6 text-[#2f2942]">
                        {children}
                      </li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-extrabold text-[#171035]">
                        {children}
                      </strong>
                    )
                  }}
                >
                  {formatHousePredictionMarkdown(prediction)}
                </ReactMarkdown>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function HouseDetails({
  d1Chart,
  houseNumber,
  kpChart,
  onHouseSignificatorsOpen,
  selectedChartKind
}: {
  d1Chart: D1ChartResponse | null;
  houseNumber: number;
  kpChart: KpChartResponse | undefined;
  onHouseSignificatorsOpen: () => void;
  selectedChartKind: SelectedChartKind;
}) {
  const rashiHouse = d1Chart?.houses.find((house) => house.house_number === houseNumber);
  const bhavaCusp = cuspForHouse(kpChart, houseNumber);
  const significations = houseSignifications[houseNumber];

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-3 grid gap-4 xl:grid-cols-[2.1fr_0.9fr]">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Home aria-hidden="true" className="h-5 w-5 shrink-0 text-[#5b21b6]" />
            <h2 className="text-[21px] font-extrabold tracking-[-0.01em]">
              House {houseNumber} - Details
            </h2>
          </div>
          {selectedChartKind === "bhava" ? (
            <button
              aria-label={`Open house ${houseNumber} significators`}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f1eef7] text-[#5b21b6] hover:bg-[#e8ddf5]"
              title={`House ${houseNumber} significators`}
              type="button"
              onClick={onHouseSignificatorsOpen}
            >
              <Crown aria-hidden="true" className="h-5 w-5" />
            </button>
          ) : null}
        </div>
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
  const [todayPrediction, setTodayPrediction] = useState("");
  const [todayPredictionError, setTodayPredictionError] = useState("");
  const [isTodayPredictionLoading, setIsTodayPredictionLoading] = useState(false);
  const [selectedSignificatorHouse, setSelectedSignificatorHouse] =
    useState<HouseSignificator | null>(null);
  const [isHouseSignificatorsLoading, setIsHouseSignificatorsLoading] = useState(false);
  const [houseSignificatorsError, setHouseSignificatorsError] = useState("");
  const [housePredictionByHouse, setHousePredictionByHouse] = useState<
    Record<number, HousePredictionResponse>
  >({});
  const [housePredictionError, setHousePredictionError] = useState("");
  const [isHousePredictionLoading, setIsHousePredictionLoading] = useState(false);
  const [isTransitEnabled, setIsTransitEnabled] = useState(false);
  const [isTransitLoading, setIsTransitLoading] = useState(false);
  const [transitChart, setTransitChart] = useState<D1ChartResponse | null>(null);
  const [transitError, setTransitError] = useState("");
  const [generatedChart, setGeneratedChart] = useState<GeneratedBirthChart | null>(
    () => loadGeneratedBirthChart()
  );
  const selectedHousePrediction = selectedSignificatorHouse
    ? housePredictionByHouse[selectedSignificatorHouse.house_number] ?? null
    : null;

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

  const handleTransitToggle = async () => {
    if (isTransitEnabled) {
      setIsTransitEnabled(false);
      setTransitError("");
      return;
    }

    if (!generatedChart?.kpChart) {
      setTransitError("Generate a chart before loading transit planets.");
      return;
    }

    setIsTransitLoading(true);
    setTransitError("");

    try {
      const response = await calculateTransitChart({
        name: "Today's Transit",
        birth_datetime: currentDateTimeForTimezone(
          generatedChart.kpChart.location.timezone
        ),
        location: generatedChart.kpChart.location,
        settings: generatedChart.kpChart.settings
      });
      setTransitChart(response);
      setIsTransitEnabled(true);
    } catch (error) {
      setTransitChart(null);
      setIsTransitEnabled(false);
      setTransitError(
        error instanceof Error ? error.message : "Transit chart calculation failed."
      );
    } finally {
      setIsTransitLoading(false);
    }
  };

  const handleTodayPrediction = async () => {
    const items = generatedChart?.kpChart?.direct_ruling_planets.items ?? [];
    if (!items.length || todayPrediction) {
      return;
    }

    setIsTodayPredictionLoading(true);
    setTodayPredictionError("");

    try {
      const response = await calculateTodayPrediction(
        buildTodayPredictionPayload(items)
      );
      setTodayPrediction(response.prediction);
    } catch (error) {
      setTodayPredictionError(
        error instanceof Error ? error.message : "Today's prediction failed."
      );
    } finally {
      setIsTodayPredictionLoading(false);
    }
  };

  const ensureHouseSignificators = async () => {
    if (!generatedChart?.kpChart) {
      throw new Error("KP chart context is not available.");
    }

    if (generatedChart.houseSignificators) {
      return generatedChart.houseSignificators;
    }

    const response = await calculateHouseSignificators({
      name: generatedChart.kpChart.name,
      birth_datetime: generatedChart.kpChart.birth_datetime,
      location: generatedChart.kpChart.location,
      settings: generatedChart.kpChart.settings
    });
    const updatedChart = { ...generatedChart, houseSignificators: response };
    setGeneratedChart(updatedChart);
    window.sessionStorage.setItem(
      generatedBirthChartStorageKey,
      JSON.stringify(updatedChart)
    );
    return response;
  };

  const handleOpenHouseSignificators = async () => {
    const houseNumber = selectedBhavaHouse ?? 1;
    setHouseSignificatorsError("");
    setHousePredictionError("");
    setIsHouseSignificatorsLoading(true);

    try {
      const houseSignificators = await ensureHouseSignificators();
      const selectedHouse = houseSignificators.houses.find(
        (house) => house.house_number === houseNumber
      );
      if (!selectedHouse) {
        throw new Error(`House ${houseNumber} significators are not available.`);
      }
      setSelectedSignificatorHouse(selectedHouse);
    } catch (error) {
      setHouseSignificatorsError(
        error instanceof Error ? error.message : "Unable to load house significators."
      );
    } finally {
      setIsHouseSignificatorsLoading(false);
    }
  };

  const buildHousePredictionPayload = (
    house: HouseSignificator
  ): HousePredictionRequest => {
    if (!generatedChart?.kpChart || !generatedChart.bhavaChalitChart) {
      throw new Error("Chart context is not available for house prediction.");
    }

    const houseSignificators = generatedChart.houseSignificators;
    if (!houseSignificators) {
      throw new Error("House significator context is not loaded.");
    }

    const bhavaHouse = generatedChart.bhavaChalitChart.houses.find(
      (item) => item.house_number === house.house_number
    );
    if (!bhavaHouse) {
      throw new Error(`House ${house.house_number} context is missing.`);
    }

    const significatorLookup = buildSignificatorLookup(houseSignificators.houses);

    return {
      house_number: house.house_number,
      chart_context: {
        birth_datetime: generatedChart.kpChart.birth_datetime,
        location: generatedChart.kpChart.location,
        settings: generatedChart.kpChart.settings,
        selected_house: {
          house_number: house.house_number,
          house_significator: house,
          occupants: bhavaHouse.planets.map((planet) => ({
            name: planet.name,
            short_name: planet.short_name,
            rashi_sign: planet.rashi_sign,
            degree: planet.degree,
            bhava_house_number: planet.bhava_house_number,
            significations: findLordSignifications(
              significatorLookup,
              planet.short_name
            )
          }))
        }
      },
      options: {
        include_technical_reasoning: true,
        include_reference_notes: true,
        language: "en"
      }
    };
  };

  const handleHousePrediction = async () => {
    if (!selectedSignificatorHouse || selectedHousePrediction) {
      return;
    }

    const houseNumber = selectedSignificatorHouse.house_number;
    setIsHousePredictionLoading(true);
    setHousePredictionError("");

    try {
      const response = await calculateHousePrediction(
        buildHousePredictionPayload(selectedSignificatorHouse)
      );
      setHousePredictionByHouse((current) => ({
        ...current,
        [houseNumber]: response
      }));
    } catch (error) {
      setHousePredictionError(
        error instanceof Error ? error.message : "House prediction failed."
      );
    } finally {
      setIsHousePredictionLoading(false);
    }
  };

  const rashiHouses = adaptD1Houses(
    generatedChart?.d1Chart ?? null,
    isTransitEnabled ? transitChart : null
  );
  const bhavaHouses = adaptBhavaChalitHouses(generatedChart?.bhavaChalitChart ?? null);

  return (
    <div>
      {/* <ChartExplorerTopBar /> */}
      <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
      {activeTab === "Overview" ? (
        <div className="space-y-5">
          <div className="grid gap-5 xl:grid-cols-2">
            <DiamondChartCard
              action={{
                icon: Orbit,
                isActive: isTransitEnabled,
                isLoading: isTransitLoading,
                label: "Transit Planets",
                onClick: handleTransitToggle
              }}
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
          {transitError ? (
            <div className="rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {transitError}
            </div>
          ) : null}
          <HouseDetails
            d1Chart={generatedChart?.d1Chart ?? null}
            houseNumber={selectedChartKind === "rashi" ? selectedHouse ?? 1 : selectedBhavaHouse ?? 1}
            kpChart={generatedChart?.kpChart}
            onHouseSignificatorsOpen={handleOpenHouseSignificators}
            selectedChartKind={selectedChartKind}
          />
          {houseSignificatorsError ? (
            <div className="rounded-xl border border-[#f0c9c2] bg-[#fff3f0] px-4 py-3 text-[14px] font-semibold text-[#b83a2b]">
              {houseSignificatorsError}
            </div>
          ) : null}
          {isHouseSignificatorsLoading ? (
            <div className="rounded-xl border border-[#e1dbe8] bg-white/92 px-4 py-3 text-[14px] font-bold text-[#4b2a8a]">
              Loading house significators...
            </div>
          ) : null}
          {isRulingPlanetsOpen ? (
            <RulingPlanetsModal
              isPredictionLoading={isTodayPredictionLoading}
              items={generatedChart?.kpChart?.direct_ruling_planets.items ?? []}
              onClose={() => setIsRulingPlanetsOpen(false)}
              onTodayPrediction={handleTodayPrediction}
              prediction={todayPrediction}
              predictionError={todayPredictionError}
            />
          ) : null}
          {selectedSignificatorHouse ? (
            <HouseSignificatorModal
              house={selectedSignificatorHouse}
              isPredictionLoading={isHousePredictionLoading}
              onClose={() => {
                setSelectedSignificatorHouse(null);
                setHousePredictionError("");
              }}
              onHousePrediction={handleHousePrediction}
              prediction={selectedHousePrediction}
              predictionError={housePredictionError}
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
