import {
  CalendarDays,
  CircleHelp,
  Link,
  MapPin,
  Settings,
  Sun
} from "lucide-react";

import { KpChartResponse } from "../../../../../api/kpClient";
import { ChartExplorerMode } from "../../../types";
import { KpChartContextItem, KpLordHierarchyItem } from "../../types";

export type BhavaCuspRow = {
  house: number;
  cusp: string;
  sign: string;
  starLord: string;
  subLord: string;
  meaning: string;
  signSymbol: string;
  hierarchy: KpLordHierarchyItem[];
};

const houseMeanings = [
  "Self, body, confidence and direction.",
  "Money, speech, family resources and stored value.",
  "Courage, skills, effort, siblings and communication.",
  "Home, property, mother, inner peace and fixed assets.",
  "Children, learning, creativity and intelligent choices.",
  "Health routines, debts, disputes and daily service.",
  "Marriage, partnerships, agreements and public dealings.",
  "Longevity, sudden changes, secrets and shared resources.",
  "Fortune, teachers, belief, travel and higher learning.",
  "Career, status, responsibilities and visible work.",
  "Gains, networks, ambitions and fulfilment of desires.",
  "Losses, expenses, isolation, sleep and foreign matters."
];

const dummyCuspRows: BhavaCuspRow[] = [
  ["Aries", "♈", "12° 14'", "Ketu", "Venus", "Mars", "Jupiter", "Mercury", "Rahu", "Sun"],
  ["Taurus", "♉", "18° 32'", "Moon", "Moon", "Venus", "Saturn", "Jupiter", "Mercury", "Venus"],
  ["Gemini", "♊", "20° 10'", "Rahu", "Rahu", "Mercury", "Mars", "Saturn", "Ketu", "Moon"],
  ["Cancer", "♋", "16° 45'", "Pushya", "Saturn", "Moon", "Jupiter", "Mercury", "Venus", "Ketu"],
  ["Leo", "♌", "09° 18'", "Ketu", "Mercury", "Sun", "Venus", "Saturn", "Moon", "Mars"],
  ["Virgo", "♍", "04° 55'", "Moon", "Rahu", "Mercury", "Sun", "Jupiter", "Saturn", "Venus"],
  ["Libra", "♎", "12° 14'", "Jupiter", "Venus", "Venus", "Mercury", "Rahu", "Sun", "Ketu"],
  ["Scorpio", "♏", "18° 32'", "Saturn", "Moon", "Mars", "Ketu", "Venus", "Jupiter", "Mercury"],
  ["Sagittarius", "♐", "20° 10'", "Mercury", "Rahu", "Jupiter", "Saturn", "Moon", "Mars", "Venus"],
  ["Capricorn", "♑", "16° 45'", "Mars", "Saturn", "Saturn", "Rahu", "Mercury", "Venus", "Sun"],
  ["Aquarius", "♒", "09° 18'", "Jupiter", "Mercury", "Saturn", "Moon", "Ketu", "Rahu", "Mars"],
  ["Pisces", "♓", "04° 55'", "Saturn", "Ketu", "Jupiter", "Venus", "Sun", "Mercury", "Moon"]
].map(
  ([
    sign,
    signSymbol,
    cusp,
    starLord,
    subLord,
    rashiLord,
    subSubLord,
    sookshmaLord,
    praanaLord,
    dehaLord
  ], index) => ({
    cusp,
    hierarchy: [
      { label: "Rashi Lord", value: rashiLord },
      { label: "Star Lord", value: starLord },
      { label: "Sub Lord", value: subLord },
      { label: "Sub-sub Lord", value: subSubLord },
      { label: "Sookshma Lord", value: sookshmaLord },
      { label: "Praana Lord", value: praanaLord },
      { label: "Deha Lord", value: dehaLord }
    ],
    house: index + 1,
    meaning: houseMeanings[index],
    sign,
    signSymbol,
    starLord,
    subLord
  })
);

export function getBhavaCuspRows() {
  return dummyCuspRows;
}

export function formatChartDateTime(chart?: KpChartResponse) {
  if (!chart) {
    return "Not available";
  }

  const value = chart.birth_datetime;
  const date = `${String(value.day).padStart(2, "0")} ${monthName(value.month)} ${value.year}`;
  const time = `${String(value.hour).padStart(2, "0")}:${String(value.minute).padStart(2, "0")}`;
  return `${date}, ${time}`;
}

export function formatChartLocation(chart?: KpChartResponse) {
  if (!chart) {
    return "Not available";
  }

  return `${chart.location.name} (${formatCoordinate(chart.location.latitude, "N", "S")}, ${formatCoordinate(
    chart.location.longitude,
    "E",
    "W"
  )})`;
}

export function getChartContextItems({
  chart,
  mode
}: {
  chart?: KpChartResponse;
  mode?: ChartExplorerMode;
}): KpChartContextItem[] {
  const isPrashna = mode === "instant_prashna";

  return [
    {
      icon: CircleHelp,
      label: "Chart Type",
      value: isPrashna ? "Instant Prashna" : "Birth Chart"
    },
    {
      icon: CalendarDays,
      label: isPrashna ? "Question Time" : "Birth Time",
      value: formatChartDateTime(chart)
    },
    {
      icon: MapPin,
      label: "Location",
      value: formatChartLocation(chart)
    },
    {
      icon: Settings,
      label: "Calculation",
      value: `${chart?.settings.ayanamsa_mode ?? "KP"} / ${formatHouseSystem(
        chart?.settings.house_cusp_method
      )}`
    },
    {
      icon: Link,
      label: "Nodes",
      value: chart?.settings.use_true_nodes ? "True" : "Mean"
    },
    {
      icon: Sun,
      label: "Ayanamsa",
      tone: "sun",
      value: `${chart?.settings.ayanamsa_mode ?? "KP"} Ayanamsa`
    }
  ];
}

function monthName(month: number) {
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ];
  return names[month - 1] ?? "Jan";
}

function formatCoordinate(value: number, positive: string, negative: string) {
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(4)}° ${direction}`;
}

function formatHouseSystem(value?: number | string) {
  if (value === 3 || value === "3") {
    return "Placidus";
  }

  return value ? String(value) : "Placidus";
}
