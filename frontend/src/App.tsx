import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, Check, Clipboard, Info, LoaderCircle, LocateFixed, Mail, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

import {
  BhavaChalitChartResponse,
  calculateBhavaChalitChart,
  calculateD1Chart,
  calculateHousePrediction,
  calculateHouseSignificators,
  calculateInstantPrashna,
  calculateKpChart,
  calculateTodayPrediction,
  calculateTransitChart,
  BirthDateTimeRequest,
  D1ChartPlanet,
  D1ChartResponse,
  D1House,
  DirectRulingPlanetItem,
  HouseSignificator,
  HousePredictionResponse,
  HousePredictionRequest,
  HouseSignificatorsChartResponse,
  KpChartRequest,
  KpChartResponse,
  PlaceSearchResult,
  PositionRow,
  RulingPlanetPlacementRequest,
  reversePlace,
  SignificatorPlanet,
  searchPlaces,
  TodayPredictionRequest
} from "./api/kpClient";
import { createSavedChart, SavedChartCreatePayload } from "./api/savedChartClient";
import { useAuth } from "./auth/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { NorthIndianChart } from "./components/NorthIndianChart";
import ChartExplorerPage from "./ChartExplorerPage";
import CreateChartPage from "./CreateChartPage";
import HomePage from "./HomePage";
import SavedChartsPage from "./SavedChartsPage";

const defaultDate = "1993-04-02";
const defaultTime = "01:15:00";

type LocationMode = "place" | "coordinates";
type ChartMode = "birth_chart" | "instant_prashna";
type ChartResult = {
  chart: KpChartResponse;
  d1Chart: D1ChartResponse;
  bhavaChalitChart: BhavaChalitChartResponse;
  houseSignificators: HouseSignificatorsChartResponse;
  instantPrashnaDateTime: BirthDateTimeRequest | null;
};

function CurrentLocationButton({
  isLoading,
  onClick
}: {
  isLoading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-label="Use current location"
      className="inline-grid min-h-10 min-w-10 cursor-pointer place-items-center rounded-md border border-[#214668] bg-white text-[#214668] disabled:cursor-wait disabled:opacity-65"
      disabled={isLoading}
      title={isLoading ? "Detecting current location" : "Use current location"}
      type="button"
      onClick={onClick}
    >
      {isLoading ? (
        <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
      ) : (
        <LocateFixed aria-hidden="true" className="h-4 w-4" />
      )}
    </button>
  );
}

const defaultPlaces: PlaceSearchResult[] = [
  {
    display_name: "Delhi, India",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 5.5,
    elevation: 0,
    source: "default"
  },
  {
    display_name: "Mumbai, Maharashtra, India",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 5.5,
    elevation: 0,
    source: "default"
  },
  {
    display_name: "Bangalore, Karnataka, India",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 5.5,
    elevation: 0,
    source: "default"
  },
  {
    display_name: "Chennai, Tamil Nadu, India",
    city: "Chennai",
    state: "Tamil Nadu",
    country: "India",
    latitude: 13.0878,
    longitude: 80.2785,
    timezone: 5.5,
    elevation: 14,
    source: "default"
  },
  {
    display_name: "Kolkata, West Bengal, India",
    city: "Kolkata",
    state: "West Bengal",
    country: "India",
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 5.5,
    elevation: 0,
    source: "default"
  }
];

function parseDateTime(dateValue: string, timeValue: string) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hour, minute, second = 0] = timeValue.split(":").map(Number);

  return { year, month, day, hour, minute, second };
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

function formatCalculatedDateTime(
  dateTime: BirthDateTimeRequest,
  timezoneOffset: number
) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC"
  });
  const displayDate = new Date(
    Date.UTC(
      dateTime.year,
      dateTime.month - 1,
      dateTime.day,
      dateTime.hour,
      dateTime.minute,
      dateTime.second
    )
  );
  const timezoneLabel = `UTC${timezoneOffset >= 0 ? "+" : ""}${timezoneOffset}`;

  return `${formatter.format(displayDate)} ${timezoneLabel}`;
}

function parseCoordinate(value: string, label: string, min: number, max: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }

  return parsed;
}

function adaptBhavaChalitHouses(chart: BhavaChalitChartResponse): D1House[] {
  return chart.houses.map((house) => ({
    house_number: house.house_number,
    sign: house.cusp.sign,
    sign_index: house.cusp.sign_index,
    sign_number: house.display_number,
    planets: house.planets.map((planet) => ({
      name: planet.name,
      short_name: planet.short_name,
      sign: planet.rashi_sign,
      sign_index: planet.rashi_sign_index,
      sign_number: planet.rashi_sign_number,
      degree: planet.degree,
      degree_decimal: planet.degree_decimal,
      absolute_longitude: planet.absolute_longitude,
      state_flags: planet.state_flags
    }))
  }));
}

function formatHouseList(values: number[]) {
  return values.length ? values.join(", ") : "-";
}

function formatRole(value: string) {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatRulingPlanetName(item: DirectRulingPlanetItem) {
  return `${item.short_name}${item.state_flags.retrograde ? " *" : ""}`;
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

function buildRulingPlanetsClipboardText(
  items: DirectRulingPlanetItem[],
  prediction: string
) {
  const rows = items.map((item) =>
    [
      item.label,
      formatRulingPlanetName(item),
      formatRole(item.role),
      item.bhava_house_number ?? "-",
      item.rashi ?? "-"
    ].join("\t")
  );

  return [
    "Ruling Planets",
    "RP\tPlanet\tRole\tHouse\tRashi",
    ...rows,
    prediction ? `\nToday's Prediction\n${prediction}` : ""
  ]
    .filter(Boolean)
    .join("\n");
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
      <div className="font-semibold text-[#18202b]">
        {formatSignificatorText(item)}
      </div>
      {item.node_rashi_lord && (
        <div className="text-xs text-[#5d6876]">
          {item.node_rashi_lord.short_name} RL {formatHouseList(item.node_rashi_lord.rashi_lord_houses)}
        </div>
      )}
      {item.is_duplicate_replacement && item.original_short_name && (
        <div className="text-xs text-[#5d6876]">
          {item.original_short_name} replaced by {item.short_name}
        </div>
      )}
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
  const isPredictionDone = Boolean(prediction);

  return (
    <div
      className="fixed inset-0 z-[1000] grid place-items-center bg-[#18202b]/45 p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        aria-modal="true"
        className="max-h-[86vh] w-full max-w-215 overflow-auto rounded-lg border border-[#d8e0e8] bg-white p-5 shadow-xl"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="m-0 text-lg">House {house.house_number} Significators</h2>
            <div className="text-sm text-[#5d6876]">SL {house.source_sub_lord_short_name}</div>
          </div>
          <button
            aria-label="Close"
            className="min-h-8 min-w-8 rounded-md border border-[#b9c4cf] bg-white px-2 text-[#314154]"
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-130 border-collapse">
            <thead>
              <tr>
                <th className="w-24 border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs uppercase">Lord</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs uppercase">Planet</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs uppercase">STL</th>
              </tr>
            </thead>
            <tbody>
              {significatorRows(house).map((row, index) => (
                <tr key={`${row.label}-${index}`}>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top font-semibold whitespace-nowrap">
                    {row.label}
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top">
                    <SignificatorCell item={row.primary} />
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top">
                    <SignificatorCell item={row.secondary} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid gap-3">
          <button
            className="inline-flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-md border border-[#214668] bg-[#214668] px-4 py-2 text-sm font-semibold text-white disabled:cursor-default disabled:opacity-70"
            disabled={isPredictionLoading || isPredictionDone}
            type="button"
            onClick={onHousePrediction}
          >
            {isPredictionLoading ? (
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-4 w-4" />
            )}
            House Prediction
          </button>

          {predictionError && (
            <div className="rounded-md border border-[#f3b6b0] bg-[#fff4f2] px-3 py-2 text-sm text-[#b42318]">
              {predictionError}
            </div>
          )}

          {prediction && (
            <div className="grid gap-2 rounded-md border border-[#d8e0e8] bg-[#f8fafc] p-3">
              <h3 className="m-0 text-sm font-semibold text-[#18202b]">
                {prediction.title}
              </h3>
              <ReactMarkdown
                components={{
                  h1: ({ children }) => (
                    <h4 className="m-0 mt-3 text-base font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  h2: ({ children }) => (
                    <h4 className="m-0 mt-3 text-base font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  h3: ({ children }) => (
                    <h4 className="m-0 mt-3 text-sm font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  p: ({ children }) => (
                    <p className="m-0 mb-2 last:mb-0">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="m-0 mb-2 list-disc pl-5 last:mb-0">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="m-0 mb-2 list-decimal pl-5 last:mb-0">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[#18202b]">
                      {children}
                    </strong>
                  )
                }}
              >
                {formatHousePredictionMarkdown(prediction)}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RulingPlanetsModal({
  items,
  isPredictionLoading,
  onClose,
  onTodayPrediction,
  prediction,
  predictionError
}: {
  items: DirectRulingPlanetItem[];
  isPredictionLoading: boolean;
  onClose: () => void;
  onTodayPrediction: () => void;
  prediction: string;
  predictionError: string;
}) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const isPredictionDone = Boolean(prediction);

  async function handleCopyModalContent() {
    try {
      await navigator.clipboard.writeText(
        buildRulingPlanetsClipboardText(items, prediction)
      );
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 1600);
    } catch {
      setCopyStatus("error");
      window.setTimeout(() => setCopyStatus("idle"), 2200);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] grid place-items-center bg-[#18202b]/45 p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <div
        aria-modal="true"
        className="max-h-[86vh] w-full max-w-190 overflow-auto rounded-lg border border-[#d8e0e8] bg-white p-5 shadow-xl"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="m-0 text-lg">Ruling Planets</h2>
              <button
                aria-label="Copy ruling planets modal content"
                className="inline-grid h-8 w-8 cursor-pointer place-items-center rounded-md border border-[#b9c4cf] bg-white text-[#214668] hover:bg-[#eef3f7]"
                title={
                  copyStatus === "copied"
                    ? "Copied"
                    : copyStatus === "error"
                      ? "Copy failed"
                      : "Copy modal content"
                }
                type="button"
                onClick={handleCopyModalContent}
              >
                {copyStatus === "copied" ? (
                  <Check aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Clipboard aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="text-sm text-[#5d6876]">Retrograde planets are marked with *</div>
            {copyStatus === "error" && (
              <div className="text-xs text-[#b42318]">Copy failed.</div>
            )}
          </div>
          <button
            aria-label="Close"
            className="min-h-8 min-w-8 rounded-md border border-[#b9c4cf] bg-white px-2 text-[#314154]"
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-140 border-collapse">
            <thead>
              <tr>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">RP</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">Planet</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">Role</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">House</th>
                <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">Rashi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={`${item.label}-${item.role}-${item.short_name}-${index}`}>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top font-semibold whitespace-nowrap">
                    {item.label}
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top font-semibold whitespace-nowrap text-[#214668]">
                    {formatRulingPlanetName(item)}
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top whitespace-nowrap">
                    {formatRole(item.role)}
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top whitespace-nowrap">
                    {item.bhava_house_number ?? "-"}
                  </td>
                  <td className="border-b border-[#d8e0e8] px-2.5 py-2.75 align-top whitespace-nowrap">
                    {item.rashi ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid gap-3">
          <button
            className="inline-flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-md border border-[#214668] bg-[#214668] px-4 py-2 text-sm font-semibold text-white disabled:cursor-default disabled:opacity-70"
            disabled={isPredictionLoading || isPredictionDone}
            type="button"
            onClick={onTodayPrediction}
          >
            {isPredictionLoading ? (
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles aria-hidden="true" className="h-4 w-4" />
            )}
            Today's Predictions
          </button>

          {predictionError && (
            <div className="rounded-md border border-[#f3b6b0] bg-[#fff4f2] px-3 py-2 text-sm text-[#b42318]">
              {predictionError}
            </div>
          )}

          {prediction && (
            <div className="grid gap-2 rounded-md border border-[#d8e0e8] bg-[#f8fafc] p-3">
              <h3 className="m-0 text-sm font-semibold text-[#18202b]">
                Today's Prediction
              </h3>
              <ReactMarkdown
                components={{
                  h1: ({ children }) => (
                    <h4 className="m-0 mt-3 text-base font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  h2: ({ children }) => (
                    <h4 className="m-0 mt-3 text-base font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  h3: ({ children }) => (
                    <h4 className="m-0 mt-3 text-sm font-semibold text-[#18202b] first:mt-0">
                      {children}
                    </h4>
                  ),
                  p: ({ children }) => (
                    <p className="m-0 mb-2 last:mb-0">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="m-0 mb-2 list-disc pl-5 last:mb-0">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="m-0 mb-2 list-decimal pl-5 last:mb-0">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[#18202b]">
                      {children}
                    </strong>
                  )
                }}
              >
                {prediction}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultsTable({
  rows,
  onNameClick
}: {
  rows: PositionRow[];
  onNameClick?: (row: PositionRow, index: number) => void;
}) {
  return (
    <div className="w-full max-w-full overflow-x-auto">
      <table className="w-full min-w-205 border-collapse">
        <thead>
          <tr>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">Name</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">Sign</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">D-M-S</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">RL</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">STL</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">SL</th>
            <th className="border-b border-[#d8e0e8] bg-[#f0f4f8] px-2.5 py-2.25 text-left text-xs whitespace-nowrap uppercase">SSL</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.label}>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">
                {onNameClick ? (
                  <button
                    className="cursor-pointer font-semibold text-[#214668] underline-offset-2 hover:underline"
                    type="button"
                    onClick={() => onNameClick(row, index)}
                  >
                    {row.label}
                  </button>
                ) : (
                  row.label
                )}
              </td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.sign}</td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.dms}</td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.kp.rasi_lord}</td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.kp.star_lord}</td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.kp.sub_lord}</td>
              <td className="border-b border-[#d8e0e8] px-2.5 py-2.25 text-left whitespace-nowrap">{row.kp.sub_sub_lord}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KpCalculatorApp() {
  const { isAuthenticated, token } = useAuth();
  const [chartMode, setChartMode] = useState<ChartMode>("birth_chart");
  const [birthChartResult, setBirthChartResult] = useState<ChartResult | null>(
    null
  );
  const [instantPrashnaResult, setInstantPrashnaResult] =
    useState<ChartResult | null>(null);
  const [name, setName] = useState("VJ");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(defaultTime);
  const [locationMode, setLocationMode] = useState<LocationMode>("place");
  const [placeQuery, setPlaceQuery] = useState("");
  const [placeResults, setPlaceResults] = useState<PlaceSearchResult[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSearchResult | null>(null);
  const [manualLatitude, setManualLatitude] = useState("29.418");
  const [manualLongitude, setManualLongitude] = useState("80.207");
  const [manualTimezone, setManualTimezone] = useState("5.5");
  const [includeWesternPlanets, setIncludeWesternPlanets] = useState(false);
  const [selectedSignificatorHouse, setSelectedSignificatorHouse] =
    useState<HouseSignificator | null>(null);
  const [isRulingPlanetsOpen, setIsRulingPlanetsOpen] = useState(false);
  const [isTransitEnabled, setIsTransitEnabled] = useState(false);
  const [isTransitLoading, setIsTransitLoading] = useState(false);
  const [transitChart, setTransitChart] = useState<D1ChartResponse | null>(null);
  const [transitError, setTransitError] = useState("");
  const [todayPrediction, setTodayPrediction] = useState("");
  const [todayPredictionError, setTodayPredictionError] = useState("");
  const [isTodayPredictionLoading, setIsTodayPredictionLoading] = useState(false);
  const [housePredictionByHouse, setHousePredictionByHouse] = useState<
    Record<number, HousePredictionResponse>
  >({});
  const [housePredictionError, setHousePredictionError] = useState("");
  const [isHousePredictionLoading, setIsHousePredictionLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [pendingSavePayload, setPendingSavePayload] =
    useState<SavedChartCreatePayload | null>(null);
  const [isSavingChart, setIsSavingChart] = useState(false);
  const latestPlaceSearchId = useRef(0);
  const latestTransitRequestId = useRef(0);
  const activeResult =
    chartMode === "instant_prashna" ? instantPrashnaResult : birthChartResult;
  const chart = activeResult?.chart ?? null;
  const d1Chart = activeResult?.d1Chart ?? null;
  const bhavaChalitChart = activeResult?.bhavaChalitChart ?? null;
  const houseSignificators = activeResult?.houseSignificators ?? null;
  const instantPrashnaDateTime =
    activeResult?.instantPrashnaDateTime ?? null;
  const selectedHousePrediction = selectedSignificatorHouse
    ? housePredictionByHouse[selectedSignificatorHouse.house_number] ?? null
    : null;

  function buildSavedChartPayload(): SavedChartCreatePayload | null {
    if (!chart) {
      return null;
    }

    return {
      title:
        chartMode === "instant_prashna"
          ? `Instant Prashna - ${chart.location.name}`
          : `${chart.name || "Birth Chart"} - ${chart.location.name}`,
      person_name: chartMode === "instant_prashna" ? null : chart.name || null,
      birth_datetime: chart.birth_datetime,
      location: chart.location,
      settings: chart.settings,
      computed_snapshot: activeResult as unknown as Record<string, unknown>,
      notes: null
    };
  }

  async function saveChartPayload(payload: SavedChartCreatePayload) {
    if (!token) {
      setPendingSavePayload(payload);
      setIsAuthOpen(true);
      return;
    }

    setIsSavingChart(true);
    setStatus("");
    try {
      await createSavedChart(token, payload);
      setPendingSavePayload(null);
      setStatus("Chart saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save chart.");
    } finally {
      setIsSavingChart(false);
    }
  }

  async function handleSaveChart() {
    const payload = buildSavedChartPayload();
    if (!payload) {
      return;
    }

    if (!isAuthenticated) {
      setPendingSavePayload(payload);
      setIsAuthOpen(true);
      return;
    }

    await saveChartPayload(payload);
  }

  useEffect(() => {
    if (
      pendingSavePayload &&
      isAuthenticated &&
      token &&
      !isSavingChart
    ) {
      void saveChartPayload(pendingSavePayload);
    }
  }, [isAuthenticated, isSavingChart, pendingSavePayload, token]);

  const selectedPlaceLabel = useMemo(() => {
    if (!selectedPlace) {
      return "No place selected";
    }

    return `${selectedPlace.display_name} (${selectedPlace.latitude}, ${selectedPlace.longitude}, UTC${selectedPlace.timezone >= 0 ? "+" : ""}${selectedPlace.timezone})`;
  }, [selectedPlace]);

  const visiblePlaces = useMemo(() => {
    const queryLength = placeQuery.trim().length;
    if (queryLength === 0) {
      return defaultPlaces;
    }

    if (queryLength < 3) {
      return [];
    }

    return placeResults.slice(0, 8);
  }, [placeQuery, placeResults]);

  useEffect(() => {
    const query = placeQuery.trim();
    latestPlaceSearchId.current += 1;
    const searchId = latestPlaceSearchId.current;

    if (locationMode !== "place") {
      setIsSearchingPlaces(false);
      return;
    }

    if (query.length < 3) {
      setPlaceResults([]);
      setIsSearchingPlaces(false);
      return;
    }

    setIsSearchingPlaces(true);

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await searchPlaces(query, 8);
        if (latestPlaceSearchId.current !== searchId) {
          return;
        }

        setPlaceResults(response.results);
        if (!response.count) {
          setStatus("No matching places found.");
        }
      } catch (error) {
        if (latestPlaceSearchId.current !== searchId) {
          return;
        }

        setStatus(error instanceof Error ? error.message : "Place search failed.");
      } finally {
        if (latestPlaceSearchId.current === searchId) {
          setIsSearchingPlaces(false);
        }
      }
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [locationMode, placeQuery]);

  function getRequestLocation() {
    if (locationMode === "place") {
      if (!selectedPlace) {
        throw new Error("Select a place before calculating.");
      }

      return {
        name: selectedPlace.display_name,
        latitude: selectedPlace.latitude,
        longitude: selectedPlace.longitude,
        timezone: selectedPlace.timezone,
        elevation: selectedPlace.elevation
      };
    }

    return {
      name: "Manual coordinates",
      latitude: parseCoordinate(manualLatitude, "Latitude", -90, 90),
      longitude: parseCoordinate(manualLongitude, "Longitude", -180, 180),
      timezone: parseCoordinate(manualTimezone, "Timezone", -14, 14),
      elevation: 0
    };
  }

  function buildSettings() {
    return {
      ayanamsa_mode: "KP",
      house_cusp_method: 3,
      use_true_nodes: false,
      include_western_planets: includeWesternPlanets
    };
  }

  function buildChartPayload(): KpChartRequest {
    return {
      name,
      birth_datetime: parseDateTime(date, time),
      location: getRequestLocation(),
      settings: buildSettings()
    };
  }

  function buildTransitPayload(): KpChartRequest {
    const location = getRequestLocation();

    return {
      name: "Today's Transit",
      birth_datetime: currentDateTimeForTimezone(location.timezone),
      location,
      settings: buildSettings()
    };
  }

  function buildInstantPrashnaPayload() {
    return {
      question: "General Instant Prashna reading",
      include_prediction: true,
      location: getRequestLocation(),
      settings: buildSettings()
    };
  }

  function buildHousePredictionPayload(
    house: HouseSignificator
  ): HousePredictionRequest {
    if (!chart || !bhavaChalitChart || !houseSignificators) {
      throw new Error("Chart context is not available for house prediction.");
    }

    const bhavaHouse = bhavaChalitChart.houses.find(
      (item) => item.house_number === house.house_number
    );

    if (!bhavaHouse) {
      throw new Error(`House ${house.house_number} context is missing.`);
    }

    const significatorLookup = buildSignificatorLookup(houseSignificators.houses);

    return {
      house_number: house.house_number,
      chart_context: {
        birth_datetime: chart.birth_datetime,
        location: chart.location,
        settings: chart.settings,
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
  }

  function resetTransitOverlay() {
    latestTransitRequestId.current += 1;
    setIsTransitEnabled(false);
    setTransitChart(null);
    setTransitError("");
    setIsTransitLoading(false);
  }

  function resetTodayPrediction() {
    setTodayPrediction("");
    setTodayPredictionError("");
    setIsTodayPredictionLoading(false);
  }

  function resetHousePrediction() {
    setHousePredictionByHouse({});
    setHousePredictionError("");
    setIsHousePredictionLoading(false);
  }

  function handleChartModeChange(nextMode: ChartMode) {
    setChartMode(nextMode);
    setSelectedSignificatorHouse(null);
    setIsRulingPlanetsOpen(false);
    setStatus("");
    resetTodayPrediction();
    resetHousePrediction();
    resetTransitOverlay();
  }

  function geolocationErrorMessage(error: GeolocationPositionError) {
    if (error.code === error.PERMISSION_DENIED) {
      return "Location permission denied.";
    }

    if (error.code === error.TIMEOUT) {
      return "Unable to detect location before timeout.";
    }

    return "Unable to detect location.";
  }

  function fillManualCoordinates(
    latitude: number,
    longitude: number,
    timezone: number
  ) {
    setManualLatitude(latitude.toFixed(6));
    setManualLongitude(longitude.toFixed(6));
    setManualTimezone(String(timezone));
  }

  async function applyDetectedLocation(position: GeolocationPosition) {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;
    const browserTimezone = -new Date().getTimezoneOffset() / 60;

    fillManualCoordinates(latitude, longitude, browserTimezone);

    if (locationMode === "coordinates") {
      setStatus("Current location filled.");
      return;
    }

    try {
      const response = await reversePlace(latitude, longitude);
      if (!response.result) {
        setSelectedPlace(null);
        setPlaceResults([]);
        setStatus("Current coordinates detected, but no nearby place was found.");
        return;
      }

      setSelectedPlace(response.result);
      setPlaceQuery(response.result.display_name);
      setPlaceResults([]);

      const distanceText =
        response.distance_km === null
          ? ""
          : ` (${response.distance_km.toFixed(1)} km away)`;
      setStatus(`Nearest place selected: ${response.result.display_name}${distanceText}.`);
    } catch (error) {
      setSelectedPlace(null);
      setPlaceResults([]);
      setStatus(
        error instanceof Error
          ? `Current coordinates detected, but nearest place lookup failed: ${error.message}`
          : "Current coordinates detected, but nearest place lookup failed."
      );
    }
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setStatus("Browser location is not available.");
      return;
    }

    setIsDetectingLocation(true);
    setStatus("Detecting current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        void applyDetectedLocation(position).finally(() => {
          setIsDetectingLocation(false);
        });
      },
      (error) => {
        setStatus(geolocationErrorMessage(error));
        setIsDetectingLocation(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
      }
    );
  }

  async function loadTransitChart() {
    latestTransitRequestId.current += 1;
    const requestId = latestTransitRequestId.current;
    setIsTransitLoading(true);
    setTransitError("");

    try {
      const response = await calculateTransitChart(buildTransitPayload());
      if (latestTransitRequestId.current !== requestId) {
        return;
      }

      setTransitChart(response);
    } catch (error) {
      if (latestTransitRequestId.current !== requestId) {
        return;
      }

      setTransitChart(null);
      setIsTransitEnabled(false);
      setTransitError(error instanceof Error ? error.message : "Transit calculation failed.");
    } finally {
      if (latestTransitRequestId.current === requestId) {
        setIsTransitLoading(false);
      }
    }
  }

  function handleTransitToggle(checked: boolean) {
    setIsTransitEnabled(checked);

    if (!checked) {
      latestTransitRequestId.current += 1;
      setTransitChart(null);
      setTransitError("");
      setIsTransitLoading(false);
      return;
    }

    void loadTransitChart();
  }

  const transitPlanetsByHouse = useMemo(() => {
    if (!d1Chart || !transitChart) {
      return undefined;
    }

    const natalHouseBySign = new Map(
      d1Chart.houses.map((house) => [house.sign_number, house.house_number])
    );
    const byHouse: Record<number, D1ChartPlanet[]> = {};

    transitChart.houses.forEach((house) => {
      house.planets.forEach((planet) => {
        if (planet.short_name === "Asc") {
          return;
        }

        const natalHouseNumber = natalHouseBySign.get(planet.sign_number);
        if (!natalHouseNumber) {
          return;
        }

        byHouse[natalHouseNumber] = [
          ...(byHouse[natalHouseNumber] ?? []),
          planet
        ];
      });
    });

    return byHouse;
  }, [d1Chart, transitChart]);

  async function handleTodayPrediction() {
    if (!chart?.direct_ruling_planets.items.length || todayPrediction) {
      return;
    }

    setIsTodayPredictionLoading(true);
    setTodayPredictionError("");

    try {
      const response = await calculateTodayPrediction(
        buildTodayPredictionPayload(chart.direct_ruling_planets.items)
      );
      setTodayPrediction(response.prediction);
    } catch (error) {
      setTodayPredictionError(
        error instanceof Error ? error.message : "Today's prediction failed."
      );
    } finally {
      setIsTodayPredictionLoading(false);
    }
  }

  async function handleHousePrediction() {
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
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(
      chartMode === "instant_prashna"
        ? "Calculating Instant Prashna..."
        : "Calculating chart..."
    );
    setIsCalculating(true);
    resetTodayPrediction();
    resetHousePrediction();
    resetTransitOverlay();

    try {
      if (chartMode === "instant_prashna") {
        const instantPrashnaResponse = await calculateInstantPrashna(
          buildInstantPrashnaPayload()
        );

        setInstantPrashnaResult({
          chart: instantPrashnaResponse.kp_chart,
          d1Chart: instantPrashnaResponse.d1_chart,
          bhavaChalitChart: instantPrashnaResponse.bhava_chalit_chart,
          houseSignificators: instantPrashnaResponse.house_significators,
          instantPrashnaDateTime: instantPrashnaResponse.calculated_datetime
        });
        setSelectedSignificatorHouse(null);
        resetHousePrediction();
        setIsRulingPlanetsOpen(false);
        setStatus("Instant Prashna calculated.");
        return;
      }

      const payload = buildChartPayload();
      const [
        kpResponse,
        d1Response,
        bhavaChalitResponse,
        houseSignificatorsResponse
      ] = await Promise.all([
        calculateKpChart(payload),
        calculateD1Chart(payload),
        calculateBhavaChalitChart(payload),
        calculateHouseSignificators(payload)
      ]);

      setBirthChartResult({
        chart: kpResponse,
        d1Chart: d1Response,
        bhavaChalitChart: bhavaChalitResponse,
        houseSignificators: houseSignificatorsResponse,
        instantPrashnaDateTime: null
      });
      setSelectedSignificatorHouse(null);
      resetHousePrediction();
      setIsRulingPlanetsOpen(false);
      setStatus("Chart calculated.");
    } catch (error) {
      if (chartMode === "instant_prashna") {
        setInstantPrashnaResult(null);
      } else {
        setBirthChartResult(null);
      }
      setSelectedSignificatorHouse(null);
      setIsRulingPlanetsOpen(false);
      setTransitChart(null);
      resetTodayPrediction();
      resetHousePrediction();
      setStatus(error instanceof Error ? error.message : "Chart calculation failed.");
    } finally {
      setIsCalculating(false);
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7fa] px-4 py-4 font-sans text-[#18202b] sm:px-7 sm:py-7">
      <div className="mx-auto grid w-full min-w-0 max-w-295 gap-6">
      <section className="grid min-w-0 gap-4.5 rounded-lg border border-[#d8e0e8] bg-white p-5">
        <div className="flex items-start justify-between gap-4">
          <h1 className="m-0 text-[28px]">Vimarsha</h1>
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=delulu.vj@gmail.com"
            target="_blank"
            rel="noreferrer"
            title="delulu.vj@gmail.com"
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            {/* <span className="hidden sm:inline">delulu.vj@gmail.com</span> */}
          </a>
        </div>

        <form className="grid min-w-0 gap-3.5" onSubmit={handleSubmit}>
          <div
            className="inline-grid w-full grid-cols-2 rounded-lg border border-[#cbd5df] bg-[#eef3f7] p-0.75 sm:w-95"
            role="tablist"
            aria-label="Chart calculation mode"
          >
            <button
              aria-selected={chartMode === "birth_chart"}
              className={`min-h-8.5 cursor-pointer rounded-md px-3.5 text-[#314154] ${
                chartMode === "birth_chart"
                  ? "border border-[#b9c4cf] bg-white text-[#18202b]"
                  : "border border-transparent bg-transparent"
              }`}
              type="button"
              onClick={() => handleChartModeChange("birth_chart")}
            >
              Birth Chart
            </button>
            <button
              aria-selected={chartMode === "instant_prashna"}
              className={`min-h-8.5 cursor-pointer rounded-md px-3.5 text-[#314154] ${
                chartMode === "instant_prashna"
                  ? "border border-[#b9c4cf] bg-white text-[#18202b]"
                  : "border border-transparent bg-transparent"
              }`}
              type="button"
              onClick={() => handleChartModeChange("instant_prashna")}
            >
              Instant Prashna
            </button>
          </div>

          {chartMode === "birth_chart" && (
            <div className="grid min-w-0 gap-3.5 md:grid-cols-3">
              <label className="grid gap-1.5 text-[13px] font-semibold">
                Name
                <input
                  className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-[13px] font-semibold">
                Date
                <input
                  className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-[13px] font-semibold">
                Time
                <input
                  className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                  type="time"
                  step="1"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                />
              </label>
            </div>
          )}

          <div
            className="inline-grid w-full grid-cols-2 rounded-lg border border-[#cbd5df] bg-[#eef3f7] p-0.75 sm:w-85"
            role="tablist"
            aria-label="Location input mode"
          >
            <button
              aria-selected={locationMode === "place"}
              className={`min-h-8.5 cursor-pointer rounded-md px-3.5 text-[#314154] ${
                locationMode === "place"
                  ? "border border-[#b9c4cf] bg-white text-[#18202b]"
                  : "border border-transparent bg-transparent"
              }`}
              type="button"
              onClick={() => setLocationMode("place")}
            >
              Search Place
            </button>
            <button
              aria-selected={locationMode === "coordinates"}
              className={`min-h-8.5 cursor-pointer rounded-md px-3.5 text-[#314154] ${
                locationMode === "coordinates"
                  ? "border border-[#b9c4cf] bg-white text-[#18202b]"
                  : "border border-transparent bg-transparent"
              }`}
              type="button"
              onClick={() => setLocationMode("coordinates")}
            >
              Coordinates
            </button>
          </div>

          <div className="grid min-h-90 min-w-0 content-start gap-3.5 md:min-h-59.5">
            {locationMode === "place" ? (
              <>
                <label className="grid gap-1.5 text-[13px] font-semibold">
                  Place
                  <span className="flex gap-2">
                    <span className="relative grow">
                      <input
                        className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2 pr-9"
                        value={placeQuery}
                        onChange={(event) => {
                          setPlaceQuery(event.target.value);
                          setSelectedPlace(null);
                          setStatus("");
                        }}
                      />
                      {isSearchingPlaces && (
                        <span
                          aria-label="Searching places"
                          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-[#cbd5df] border-t-[#214668]"
                        />
                      )}
                    </span>
                    <CurrentLocationButton
                      isLoading={isDetectingLocation}
                      onClick={handleUseCurrentLocation}
                    />
                  </span>
                </label>

                {visiblePlaces.length > 0 && (
                  <div className="grid min-w-0 max-w-240 grid-cols-1 gap-1.5 md:grid-cols-4">
                    {visiblePlaces.map((place) => (
                      <button
                        className="min-h-11 cursor-pointer rounded-md border border-[#b9c4cf] bg-[#eef3f7] px-3.5 py-2 text-left wrap-break-word text-[#18202b]"
                        type="button"
                        key={`${place.display_name}-${place.latitude}-${place.longitude}`}
                        onClick={() => {
                          setSelectedPlace(place);
                          setPlaceResults([]);
                          setStatus("");
                        }}
                      >
                        {place.display_name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="rounded-md border border-[#d8e0e8] bg-[#f5f7fa] p-2.5 text-sm text-[#5d6876]">
                  {selectedPlaceLabel}
                </div>
              </>
            ) : (
              <div className="grid min-w-0 gap-3.5">
                <div className="grid min-w-0 gap-3.5 md:grid-cols-3">
                  <label className="grid gap-1.5 text-[13px] font-semibold">
                    Latitude
                    <input
                      className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                      inputMode="decimal"
                      max="90"
                      min="-90"
                      required
                      step="any"
                      type="number"
                      value={manualLatitude}
                      onChange={(event) => setManualLatitude(event.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5 text-[13px] font-semibold">
                    Longitude
                    <input
                      className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                      inputMode="decimal"
                      max="180"
                      min="-180"
                      required
                      step="any"
                      type="number"
                      value={manualLongitude}
                      onChange={(event) => setManualLongitude(event.target.value)}
                    />
                  </label>
                  <label className="grid gap-1.5 text-[13px] font-semibold">
                    Timezone
                    <span className="flex gap-2">
                      <input
                        className="min-h-10 w-full rounded-md border border-[#b9c4cf] px-2.5 py-2"
                        inputMode="decimal"
                        max="14"
                        min="-14"
                        required
                        step="any"
                        type="number"
                        value={manualTimezone}
                        onChange={(event) => setManualTimezone(event.target.value)}
                      />
                      <CurrentLocationButton
                        isLoading={isDetectingLocation}
                        onClick={handleUseCurrentLocation}
                      />
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-[13px] font-semibold">
            <input
              checked={includeWesternPlanets}
              className="h-4 w-4 accent-[#214668]"
              type="checkbox"
              onChange={(event) => setIncludeWesternPlanets(event.target.checked)}
            />
            Include Uranus, Neptune, Pluto
          </label>

          <button
            className="min-h-10 cursor-pointer rounded-md border border-[#214668] bg-[#214668] px-3.5 text-white disabled:cursor-wait disabled:opacity-65"
            type="submit"
            disabled={isCalculating}
          >
            {chartMode === "instant_prashna"
              ? "Calculate Instant Prashna"
              : "Calculate"}
          </button>
        </form>

        {status && <div className="text-sm text-[#5d6876]">{status}</div>}
      </section>

      {(chart || d1Chart || bhavaChalitChart) && (
        <section className="grid min-w-0 gap-6 rounded-lg border border-[#d8e0e8] bg-white p-5">
          {chart ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="m-0 text-lg">Chart Result</h2>
                <div className="text-sm text-[#5d6876]">
                  {chart.name || chart.location.name}
                </div>
              </div>
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#214668] bg-[#214668] px-3.5 font-bold text-white disabled:cursor-wait disabled:opacity-65"
                disabled={isSavingChart}
                type="button"
                onClick={() => void handleSaveChart()}
              >
                {isSavingChart ? (
                  <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : (
                  <Bookmark aria-hidden="true" className="h-4 w-4" />
                )}
                Save Chart
              </button>
            </div>
          ) : null}

          {chartMode === "instant_prashna" && instantPrashnaDateTime && chart && (
            <div className="rounded-md border border-[#d8e0e8] bg-[#f5f7fa] px-3 py-2 text-sm text-[#5d6876]">
              Instant Prashna calculated for:{" "}
              {formatCalculatedDateTime(
                instantPrashnaDateTime,
                chart.location.timezone
              )}
            </div>
          )}

          {(d1Chart || bhavaChalitChart) && (
            <div className="grid min-w-0 gap-6 lg:grid-cols-2">
              {d1Chart && (
                <div className="min-w-0">
                  <div className="mb-2.5 flex flex-wrap items-center gap-3">
                    <h2 className="m-0 text-lg">Rashi Chart</h2>
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-[#314154]">
                      <input
                        checked={isTransitEnabled}
                        className="h-4 w-4 accent-[#b42318]"
                        disabled={isTransitLoading}
                        type="checkbox"
                        onChange={(event) => handleTransitToggle(event.target.checked)}
                      />
                      Today's Transit
                      {isTransitLoading && (
                        <span
                          aria-label="Loading transit"
                          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#f3c2bd] border-t-[#b42318]"
                        />
                      )}
                    </label>
                  </div>
                  <NorthIndianChart
                    houses={d1Chart.houses}
                    transitPlanetsByHouse={
                      isTransitEnabled ? transitPlanetsByHouse : undefined
                    }
                  />
                  {transitError && (
                    <div className="mt-2 text-sm text-[#b42318]">{transitError}</div>
                  )}
                </div>
              )}

              {bhavaChalitChart && (
                <div className="min-w-0">
                  <div className="mb-2.5 flex items-center gap-2">
                    <h2 className="m-0 text-lg">Bhava Chalit</h2>
                    {chart?.direct_ruling_planets.items.length ? (
                      <button
                        aria-label="Direct RPs"
                        className="inline-grid h-8 w-8 cursor-pointer place-items-center rounded-md border border-[#b9c4cf] bg-white text-[#214668] hover:bg-[#eef3f7]"
                        title="Direct RPs"
                        type="button"
                        onClick={() => setIsRulingPlanetsOpen(true)}
                      >
                        <Info aria-hidden="true" className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                  <NorthIndianChart
                    houses={adaptBhavaChalitHouses(bhavaChalitChart)}
                    onHouseClick={(house) => {
                      const selectedHouse = houseSignificators?.houses.find(
                        (item) => item.house_number === house.house_number
                      );
                      if (selectedHouse) {
                        setHousePredictionError("");
                        setSelectedSignificatorHouse(selectedHouse);
                      }
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {chart && (
            <>
              <div className="min-w-0">
                <h2 className="mb-2.5 text-lg">Cuspal Positions</h2>
                <ResultsTable
                  rows={chart.cusps}
                  onNameClick={(_, index) => {
                    const house = houseSignificators?.houses[index];
                    if (house) {
                      setHousePredictionError("");
                      setSelectedSignificatorHouse(house);
                    }
                  }}
                />
              </div>

              <div className="min-w-0">
                <h2 className="mb-2.5 text-lg">Planetary Positions</h2>
                <ResultsTable rows={chart.planets} />
              </div>
            </>
          )}
        </section>
      )}
      {selectedSignificatorHouse && (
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
      )}
      {isRulingPlanetsOpen && chart?.direct_ruling_planets.items.length && (
        <RulingPlanetsModal
          items={chart.direct_ruling_planets.items}
          isPredictionLoading={isTodayPredictionLoading}
          onClose={() => setIsRulingPlanetsOpen(false)}
          onTodayPrediction={handleTodayPrediction}
          prediction={todayPrediction}
          predictionError={todayPredictionError}
        />
      )}
      {isAuthOpen ? (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
        />
      ) : null}
      </div>
    </main>
  );
}

export default function App() {
  if (window.location.pathname === "/chart-explorer") {
    return <ChartExplorerPage />;
  }

  if (window.location.pathname === "/create-chart") {
    return <CreateChartPage />;
  }

  if (window.location.pathname === "/home" || window.location.pathname === "/") {
    return <HomePage />;
  }

  if (window.location.pathname === "/saved-charts") {
    return <SavedChartsPage />;
  }

  if (window.location.pathname === "/v1") {
    return <KpCalculatorApp />;
  }

  return <HomePage />;
}
