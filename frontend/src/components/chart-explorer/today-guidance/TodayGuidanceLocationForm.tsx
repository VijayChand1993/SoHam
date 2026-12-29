import { ChangeEvent, useEffect, useState } from "react";
import { Crosshair, LoaderCircle, MapPin, Search } from "lucide-react";
import {
  LocationRequest,
  PlaceSearchResult,
  reversePlace,
  searchPlaces
} from "../../../api/kpClient";
import {
  dateTimeFromInputValue,
  formatDateTimeInputValue,
  currentDateTimeForTimezone
} from "./todayGuidanceUtils";
import { TodayGuidanceBasisFormValue } from "./types";

type TodayGuidanceLocationFormProps = {
  disabled?: boolean;
  error?: string;
  isGpsLoading?: boolean;
  onChange: (value: TodayGuidanceBasisFormValue) => void;
  onGpsLoadingChange?: (isLoading: boolean) => void;
  value: TodayGuidanceBasisFormValue;
};

function formatCoordinate(value: number, positive: string, negative: string) {
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(4)} ${direction}`;
}

function formatTimezone(timezone: number) {
  const sign = timezone >= 0 ? "+" : "-";
  return `UTC${sign}${Math.abs(timezone).toFixed(1)}`;
}

function locationFromPlace(place: PlaceSearchResult): Required<LocationRequest> {
  return {
    elevation: place.elevation,
    latitude: place.latitude,
    longitude: place.longitude,
    name: place.display_name,
    timezone: place.timezone
  };
}

export function TodayGuidanceLocationForm({
  disabled = false,
  error,
  isGpsLoading = false,
  onChange,
  onGpsLoadingChange,
  value
}: TodayGuidanceLocationFormProps) {
  const [query, setQuery] = useState(value.location.name);
  const [places, setPlaces] = useState<PlaceSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  useEffect(() => {
    setQuery(value.location.name);
  }, [value.location.name]);

  useEffect(() => {
    if (disabled) {
      setPlaces([]);
      setIsSearching(false);
      return;
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2 || trimmedQuery === value.location.name) {
      setPlaces([]);
      setSearchError("");
      return;
    }

    let isActive = true;
    setIsSearching(true);
    setSearchError("");

    searchPlaces(trimmedQuery, 6)
      .then((response) => {
        if (isActive) {
          setPlaces(response.results);
        }
      })
      .catch((reason) => {
        if (isActive) {
          setSearchError(
            reason instanceof Error ? reason.message : "Unable to search location."
          );
          setPlaces([]);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsSearching(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [disabled, query, value.location.name]);

  const handleDateTimeChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (disabled) {
      return;
    }

    const nextDateTime = dateTimeFromInputValue(event.target.value);
    if (!nextDateTime) {
      return;
    }

    onChange({
      ...value,
      calculatedDateTime: nextDateTime
    });
  };

  const handlePlaceSelect = (place: PlaceSearchResult) => {
    if (disabled) {
      return;
    }

    const nextLocation = locationFromPlace(place);
    setQuery(nextLocation.name);
    setPlaces([]);
    onChange({
      ...value,
      calculatedDateTime: currentDateTimeForTimezone(nextLocation.timezone),
      location: nextLocation
    });
  };

  const handleGpsClick = () => {
    if (disabled) {
      return;
    }

    if (!navigator.geolocation) {
      setSearchError("GPS is not available in this browser.");
      return;
    }

    onGpsLoadingChange?.(true);
    setSearchError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        reversePlace(position.coords.latitude, position.coords.longitude)
          .then((response) => {
            if (!response.result) {
              throw new Error("Unable to identify a nearby place.");
            }
            handlePlaceSelect(response.result);
          })
          .catch((reason) => {
            setSearchError(
              reason instanceof Error
                ? reason.message
                : "Unable to fetch current location."
            );
          })
          .finally(() => onGpsLoadingChange?.(false));
      },
      (reason) => {
        setSearchError(reason.message || "Unable to access GPS location.");
        onGpsLoadingChange?.(false);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  return (
    <div className="grid gap-4">
      <label className="block">
        <span className="mb-1.5 block text-[13px] font-extrabold text-[#171035]">
          Current date and time
        </span>
        <input
          className="min-h-10 w-full rounded-lg border border-[#d9d5e1] bg-white px-3 text-[13px] font-semibold text-[#171035] outline-none focus:border-[#6a39ba] disabled:cursor-not-allowed disabled:bg-[#f6f2fb] disabled:text-[#7a7089]"
          disabled={disabled}
          type="datetime-local"
          value={formatDateTimeInputValue(value.calculatedDateTime)}
          onChange={handleDateTimeChange}
        />
      </label>

      <div>
        <span className="mb-1.5 block text-[13px] font-extrabold text-[#171035]">
          Current place
        </span>
        <p className="mb-2 text-[12px] font-semibold leading-5 text-[#625673]">
          Using birth chart location by default. You can change it or use GPS.
        </p>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b6080]"
            />
            <input
              className="min-h-10 w-full rounded-lg border border-[#d9d5e1] bg-white pl-9 pr-3 text-[13px] font-semibold text-[#171035] outline-none focus:border-[#6a39ba] disabled:cursor-not-allowed disabled:bg-[#f6f2fb] disabled:text-[#7a7089]"
              disabled={disabled}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <button
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-purple-200 bg-white px-3 text-[13px] font-extrabold text-purple-700 transition hover:bg-purple-50 disabled:cursor-wait disabled:opacity-60"
            disabled={disabled || isGpsLoading}
            type="button"
            onClick={handleGpsClick}
          >
            {isGpsLoading ? (
              <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
            ) : (
              <Crosshair aria-hidden className="h-4 w-4" />
            )}
            GPS
          </button>
        </div>

        {places.length > 0 ? (
          <div className="mt-2 overflow-hidden rounded-lg border border-purple-100 bg-white shadow-lg">
            {places.map((place) => (
              <button
                className="block w-full border-b border-purple-50 px-3 py-2 text-left text-[12px] transition last:border-b-0 hover:bg-purple-50"
                key={`${place.display_name}-${place.latitude}-${place.longitude}`}
                type="button"
                onClick={() => handlePlaceSelect(place)}
              >
                <div className="font-extrabold text-[#171035]">
                  {place.display_name}
                </div>
                <div className="mt-1 font-semibold text-[#625673]">
                  Lat {formatCoordinate(place.latitude, "N", "S")} • Lon{" "}
                  {formatCoordinate(place.longitude, "E", "W")} •{" "}
                  {formatTimezone(place.timezone)}
                </div>
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-2 flex items-start gap-2 rounded-lg bg-purple-50/70 px-3 py-2 text-[12px] font-semibold text-[#51486a]">
          <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <span>
            {value.location.name} · Lat{" "}
            {formatCoordinate(value.location.latitude, "N", "S")} · Lon{" "}
            {formatCoordinate(value.location.longitude, "E", "W")} ·{" "}
            {formatTimezone(value.location.timezone)}
          </span>
        </div>

        {searchError || error ? (
          <div className="mt-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-[12px] font-bold text-rose-700">
            {searchError || error}
          </div>
        ) : null}
        {isSearching ? (
          <div className="mt-2 flex items-center gap-2 text-[12px] font-bold text-[#625673]">
            <LoaderCircle aria-hidden className="h-3.5 w-3.5 animate-spin" />
            Searching places
          </div>
        ) : null}
      </div>
    </div>
  );
}
