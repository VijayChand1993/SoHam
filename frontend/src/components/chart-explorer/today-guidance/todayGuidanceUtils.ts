import {
  BirthDateTimeRequest,
  DirectRulingPlanetItem,
  KpChartRequest,
  LocationRequest,
  RulingPlanetPlacementRequest,
  RulingPlanetsAtTimeRequest,
  TodayPredictionRequest
} from "../../../api/kpClient";
import { TodayGuidanceBasisFormValue } from "./types";

export function currentDateTimeForTimezone(timezone: number): BirthDateTimeRequest {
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

function padNumber(value: number) {
  return String(value).padStart(2, "0");
}

function formatHour(value: BirthDateTimeRequest) {
  const normalizedHour = value.hour % 12 || 12;
  return `${normalizedHour}:${padNumber(value.minute)} ${value.hour >= 12 ? "PM" : "AM"}`;
}

export function formatDateTimeDisplay(value: BirthDateTimeRequest) {
  const date = new Date(value.year, value.month - 1, value.day);
  const dateLabel = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);

  return `${dateLabel}, ${formatHour(value)}`;
}

export function formatDateTimeInputValue(value: BirthDateTimeRequest) {
  return `${value.year}-${padNumber(value.month)}-${padNumber(value.day)}T${padNumber(
    value.hour
  )}:${padNumber(value.minute)}`;
}

export function dateTimeFromInputValue(value: string): BirthDateTimeRequest | null {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return {
    year: parsed.getFullYear(),
    month: parsed.getMonth() + 1,
    day: parsed.getDate(),
    hour: parsed.getHours(),
    minute: parsed.getMinutes(),
    second: 0
  };
}

export function buildTodayGuidanceInitialValue(
  location: LocationRequest,
  settings: KpChartRequest["settings"]
): TodayGuidanceBasisFormValue {
  const normalizedLocation: Required<LocationRequest> = {
    elevation: location.elevation ?? 0,
    latitude: location.latitude,
    longitude: location.longitude,
    name: location.name,
    timezone: location.timezone
  };

  return {
    calculatedDateTime: currentDateTimeForTimezone(normalizedLocation.timezone),
    location: normalizedLocation,
    settings
  };
}

export function buildRulingPlanetsAtTimePayload(
  value: TodayGuidanceBasisFormValue
): RulingPlanetsAtTimeRequest {
  return {
    calculated_datetime: value.calculatedDateTime,
    location: value.location,
    settings: value.settings
  };
}

function sanitizeRashi(value: string | null) {
  return (value ?? "").replace(/[^A-Za-z]/g, "");
}

function formatRole(role: string) {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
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

export function buildTodayPredictionPayload(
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
