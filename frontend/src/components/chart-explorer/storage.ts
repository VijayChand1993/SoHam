import {
  BhavaChalitChartResponse,
  BirthDateTimeRequest,
  D1ChartResponse,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PrashnaOverviewResponse,
  PrashnaPredictionResponse
} from "../../api/kpClient";
import { SavedChart, SavedChartCreatePayload } from "../../api/savedChartClient";
import {
  GeneratedBirthChart,
  GeneratedChartMode,
  OpenSavedChartMetadata
} from "./types";
import { stableJson } from "./utils";

export const generatedBirthChartStorageKey = "soham.generatedBirthChart";
export const openSavedChartStorageKey = "soham.openSavedChart";

export function loadGeneratedBirthChart(): GeneratedBirthChart | null {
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

export function loadOpenSavedChartMetadata(): OpenSavedChartMetadata | null {
  const storedMetadata = window.sessionStorage.getItem(openSavedChartStorageKey);

  if (!storedMetadata) {
    return null;
  }

  try {
    const metadata = JSON.parse(storedMetadata) as OpenSavedChartMetadata;
    if (!metadata.savedChartId || !metadata.title) {
      throw new Error("Invalid saved chart metadata.");
    }
    return metadata;
  } catch {
    window.sessionStorage.removeItem(openSavedChartStorageKey);
    return null;
  }
}

export function isGeneratedChartValid(
  chart: GeneratedBirthChart | null
): chart is GeneratedBirthChart {
  return Boolean(chart?.d1Chart && chart.bhavaChalitChart);
}

export function generatedChartMode(chart: GeneratedBirthChart): GeneratedChartMode {
  return chart.kpChart?.name === "Instant Prashna"
    ? "instant_prashna"
    : "birth_chart";
}

function formatDateForTitle(dateTime: BirthDateTimeRequest) {
  const month = String(dateTime.month).padStart(2, "0");
  const day = String(dateTime.day).padStart(2, "0");

  return `${dateTime.year}-${month}-${day}`;
}

export function defaultSavedChartTitle(chart: GeneratedBirthChart) {
  const kpChart = chart.kpChart;
  const dateTime = kpChart?.birth_datetime ?? chart.d1Chart.birth_datetime;
  const mode = generatedChartMode(chart);

  if (mode === "instant_prashna") {
    return `Instant Prashna - ${formatDateForTitle(dateTime)}`;
  }

  const personName = kpChart?.name?.trim() || chart.d1Chart.name?.trim();
  if (personName) {
    return `${personName} - Birth Chart`;
  }

  return `Birth Chart - ${formatDateForTitle(dateTime)}`;
}

export function chartHeaderTitle(
  chart: GeneratedBirthChart,
  savedMetadata: OpenSavedChartMetadata | null
) {
  return savedMetadata?.title ?? defaultSavedChartTitle(chart);
}

export function generatedChartIdentity(chart: GeneratedBirthChart) {
  const sourceChart = chart.kpChart ?? chart.d1Chart;

  return stableJson({
    mode: generatedChartMode(chart),
    birth_datetime: sourceChart.birth_datetime,
    location: sourceChart.location,
    settings: sourceChart.settings
  });
}

export function savedChartIdentity(chart: SavedChart) {
  return stableJson({
    mode: chart.computed_snapshot?.mode ?? "birth_chart",
    birth_datetime: chart.birth_datetime,
    location: chart.location,
    settings: chart.settings
  });
}

export function restoreGeneratedChartFromSaved(chart: SavedChart): GeneratedBirthChart | null {
  const snapshot = chart.computed_snapshot as Record<string, unknown> | null;
  if (!snapshot || typeof snapshot !== "object") {
    return null;
  }

  const instantPrashnaDateTime =
    snapshot.instantPrashnaDateTime ?? snapshot.instant_prashna_datetime;
  const prashnaOverview = snapshot.prashnaOverview ?? snapshot.prashna_overview;
  const prashnaPrediction =
    snapshot.prashnaPrediction ?? snapshot.prashna_prediction;

  const d1Chart = snapshot.d1Chart;
  const bhavaChalitChart = snapshot.bhavaChalitChart;
  if (!d1Chart || !bhavaChalitChart) {
    return null;
  }

  return {
    d1Chart: d1Chart as D1ChartResponse,
    bhavaChalitChart: bhavaChalitChart as BhavaChalitChartResponse,
    houseSignificators: snapshot.houseSignificators
      ? (snapshot.houseSignificators as HouseSignificatorsChartResponse)
      : undefined,
    instantPrashnaDateTime: instantPrashnaDateTime
      ? (instantPrashnaDateTime as BirthDateTimeRequest)
      : undefined,
    kpChart: snapshot.kpChart ? (snapshot.kpChart as KpChartResponse) : undefined,
    prashnaOverview: prashnaOverview
      ? (prashnaOverview as PrashnaOverviewResponse)
      : null,
    prashnaPrediction: prashnaPrediction
      ? (prashnaPrediction as PrashnaPredictionResponse)
      : null,
    question: typeof snapshot.question === "string" ? snapshot.question : undefined
  };
}

export function saveOpenSavedChartMetadata(chart: SavedChart) {
  const metadata = {
    savedChartId: chart.id,
    title: chart.title,
    openedAt: new Date().toISOString()
  };
  window.sessionStorage.setItem(openSavedChartStorageKey, JSON.stringify(metadata));
  return metadata;
}

export function buildSavedChartPayload(
  chart: GeneratedBirthChart,
  title: string
): SavedChartCreatePayload {
  const kpChart = chart.kpChart;
  const sourceChart = kpChart ?? chart.d1Chart;
  const mode = generatedChartMode(chart);

  return {
    title,
    person_name: mode === "birth_chart" ? sourceChart.name || null : null,
    birth_datetime: sourceChart.birth_datetime,
    location: sourceChart.location,
    settings: sourceChart.settings,
    computed_snapshot: {
      mode,
      kpChart: chart.kpChart ?? null,
      d1Chart: chart.d1Chart,
      bhavaChalitChart: chart.bhavaChalitChart,
      houseSignificators: chart.houseSignificators ?? null,
      instantPrashnaDateTime: chart.instantPrashnaDateTime ?? null,
      instant_prashna_datetime: chart.instantPrashnaDateTime ?? null,
      prashnaOverview: chart.prashnaOverview ?? null,
      prashna_overview: chart.prashnaOverview ?? null,
      prashnaPrediction: chart.prashnaPrediction ?? null,
      prashna_prediction: chart.prashnaPrediction ?? null,
      question: chart.question ?? null
    },
    notes: null
  };
}
