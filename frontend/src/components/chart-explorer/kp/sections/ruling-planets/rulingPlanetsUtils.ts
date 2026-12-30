import { KpChartResponse } from "../../../../../api/kpClient";
import { ChartExplorerMode } from "../../../types";
import { formatChartDateTime } from "../bhava-cusps/bhavaCuspUtils";

export type RulingPlanetDetail = {
  role: string;
  planet: string;
  symbol: string;
  symbolClassName: string;
  house: number;
  sign: string;
  influence: string;
};

export const rulingPlanetDetails: RulingPlanetDetail[] = [
  {
    house: 2,
    influence: "Influences finances, resources and immediate outcomes.",
    planet: "Moon",
    role: "RP1",
    sign: "Taurus",
    symbol: "☾",
    symbolClassName: "text-[#3512a5]"
  },
  {
    house: 10,
    influence: "Indicates career, work, responsibilities and results through sustained effort.",
    planet: "Saturn",
    role: "RP2",
    sign: "Aquarius",
    symbol: "♄",
    symbolClassName: "text-[#120b3f]"
  },
  {
    house: 7,
    influence: "Signifies partnerships, agreements and opportunities through others.",
    planet: "Venus",
    role: "RP3",
    sign: "Libra",
    symbol: "♀",
    symbolClassName: "text-[#2a155f]"
  }
];

export function getRulingPlanetContext({
  chart,
  mode
}: {
  chart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const isPrashna = mode === "instant_prashna";

  return {
    chartType: isPrashna ? "Instant Prashna" : "Birth Chart",
    dateTime: formatChartDateTime(chart),
    description: isPrashna ? "Question-time calculation" : "Birth-time calculation",
    location: chart?.location.name ?? "Bengaluru, India"
  };
}

export function buildRulingPlanetCopyText({
  chart,
  mode
}: {
  chart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const context = getRulingPlanetContext({ chart, mode });
  const lines = [
    "Ruling Planets",
    `Chart Type: ${context.chartType}`,
    `Calculated For: ${context.dateTime}`,
    `Location: ${context.location}`,
    "",
    ...rulingPlanetDetails.map(
      (item) =>
        `${item.role}: ${item.planet}, House ${item.house}, ${item.sign}. ${item.influence}`
    )
  ];

  return lines.join("\n");
}
