import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleHelp,
  Clock3,
  LocateFixed,
  LoaderCircle,
  MapPin,
  NotebookTabs
} from "lucide-react";
import { useEffect, useState } from "react";

import {
  BhavaChalitChartResponse,
  BirthDateTimeRequest,
  BirthOverviewResponse,
  calculateBhavaChalitChart,
  calculateBirthOverview,
  calculateD1Chart,
  calculateHouseSignificators,
  calculateInstantPrashna,
  calculateKpChart,
  D1ChartResponse,
  HouseSignificatorsChartResponse,
  InstantPrashnaRequest,
  KpChartResponse,
  KpChartRequest,
  PlaceSearchResult,
  PrashnaOverviewResponse,
  PrashnaPredictionResponse,
  reversePlace,
  searchPlaces
} from "./api/kpClient";
import { MobilePageShell } from "./components/MobileChrome";
import { AppLayout } from "./layouts/AppLayout";

type Panel = "birth" | "prashna";
type GeneratedBirthChart = {
  birthOverview?: BirthOverviewResponse | null;
  d1Chart: D1ChartResponse;
  bhavaChalitChart: BhavaChalitChartResponse;
  houseSignificators: HouseSignificatorsChartResponse;
  instantPrashnaDateTime?: BirthDateTimeRequest;
  kpChart: KpChartResponse;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaPrediction?: PrashnaPredictionResponse | null;
  question?: string;
};

const generatedBirthChartStorageKey = "soham.generatedBirthChart";
const openSavedChartStorageKey = "soham.openSavedChart";

function panelFromHash(hash: string): Panel {
  return hash === "#ip" ? "prashna" : "birth";
}

function FieldShell({
  children,
  icon: Icon
}: {
  children: React.ReactNode;
  icon: typeof CalendarDays;
}) {
  return (
    <div className="flex min-h-11 items-center gap-3 rounded-lg border border-[#d9d5e1] bg-white px-3 shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus-within:border-[#6a39ba]">
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-[#140947]" />
      {children}
    </div>
  );
}

const defaultBirthPlace: PlaceSearchResult = {
  display_name: "Pithoragarh, Uttarakhand, India",
  city: "Pithoragarh",
  state: "Uttarakhand",
  country: "India",
  latitude: 29.565303,
  longitude: 80.375261,
  timezone: 5.5,
  elevation: 0,
  source: "default"
};

function formatTimezone(timezone: number) {
  const sign = timezone >= 0 ? "+" : "-";
  const absoluteTimezone = Math.abs(timezone);
  const hours = Math.floor(absoluteTimezone);
  const minutes = Math.round((absoluteTimezone - hours) * 60);

  return `UTC${sign}${hours}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}`;
}

function formatCoordinate(value: number, positive: string, negative: string) {
  return `${Math.abs(value).toFixed(4)}° ${value >= 0 ? positive : negative}`;
}

function LocationMeta({ place }: { place: PlaceSearchResult }) {
  return (
    <div className="mt-2 grid gap-2 px-2 text-[13px] font-bold text-[#5b21b6] sm:grid-cols-3 sm:text-[14px]">
      <div>Lat: {formatCoordinate(place.latitude, "N", "S")}</div>
      <div>Lon: {formatCoordinate(place.longitude, "E", "W")}</div>
      <div>TZ: {formatTimezone(place.timezone)}</div>
    </div>
  );
}

function PlacePicker({
  defaultPlace,
  label,
  onPlaceChange,
  onQueryChange
}: {
  defaultPlace: PlaceSearchResult;
  label: string;
  onPlaceChange?: (place: PlaceSearchResult) => void;
  onQueryChange?: (query: string) => void;
}) {
  const [placeQuery, setPlaceQuery] = useState(defaultPlace.display_name);
  const [selectedPlace, setSelectedPlace] = useState(defaultPlace);
  const [placeResults, setPlaceResults] = useState<PlaceSearchResult[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [showPlaceSuggestions, setShowPlaceSuggestions] = useState(false);

  useEffect(() => {
    const query = placeQuery.trim();

    if (query.length < 3 || query === selectedPlace.display_name) {
      setPlaceResults([]);
      setIsSearchingPlaces(false);
      setPlaceSearchError("");
      return;
    }

    let isCurrent = true;
    setIsSearchingPlaces(true);
    setPlaceSearchError("");

    const timeoutId = window.setTimeout(() => {
      searchPlaces(query, 8)
        .then((response) => {
          if (!isCurrent) {
            return;
          }

          setPlaceResults(response.results);
          setShowPlaceSuggestions(true);
        })
        .catch((error: unknown) => {
          if (!isCurrent) {
            return;
          }

          setPlaceResults([]);
          setPlaceSearchError(error instanceof Error ? error.message : "Unable to search places.");
        })
        .finally(() => {
          if (isCurrent) {
            setIsSearchingPlaces(false);
          }
        });
    }, 250);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [placeQuery, selectedPlace.display_name]);

  const selectPlace = (place: PlaceSearchResult) => {
    setSelectedPlace(place);
    onPlaceChange?.(place);
    onQueryChange?.(place.display_name);
    setPlaceQuery(place.display_name);
    setPlaceResults([]);
    setPlaceSearchError("");
    setLocationError("");
    setShowPlaceSuggestions(false);
  };

  const useCurrentLocation = () => {
    setLocationError("");
    setPlaceSearchError("");

    if (!navigator.geolocation) {
      setLocationError("Current location is not supported in this browser.");
      return;
    }

    setIsDetectingLocation(true);
    setShowPlaceSuggestions(false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        reversePlace(latitude, longitude)
          .then((response) => {
            if (response.result) {
              selectPlace(response.result);
              return;
            }

            setLocationError("No nearby place was found for your current coordinates.");
          })
          .catch((error: unknown) => {
            setLocationError(error instanceof Error ? error.message : "Unable to find nearest place.");
          })
          .finally(() => {
            setIsDetectingLocation(false);
          });
      },
      (error) => {
        setIsDetectingLocation(false);
        setLocationError(error.message || "Unable to access current location.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 300000,
        timeout: 10000
      }
    );
  };

  return (
    <label className="relative block">
      <span className="mb-1.5 block text-[14px] font-semibold text-[#130d31]">
        {label}
      </span>
      <div className="flex min-h-11 items-center gap-3 rounded-lg border border-[#d9d5e1] bg-white px-3 shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus-within:border-[#6a39ba]">
        <MapPin aria-hidden="true" className="h-5 w-5 shrink-0 text-[#140947]" />
        <input
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[#171035] outline-none"
          value={placeQuery}
          type="text"
          onBlur={() => {
            window.setTimeout(() => setShowPlaceSuggestions(false), 120);
          }}
          onChange={(event) => {
            setPlaceQuery(event.target.value);
            onQueryChange?.(event.target.value);
            setShowPlaceSuggestions(true);
          }}
          onFocus={() => {
            if (placeResults.length > 0) {
              setShowPlaceSuggestions(true);
            }
          }}
        />
        <button
          aria-label={isDetectingLocation ? "Detecting current location" : "Use current location"}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#5a18c8] hover:bg-[#f0e8ff] disabled:cursor-wait disabled:opacity-60"
          disabled={isDetectingLocation}
          type="button"
          onClick={useCurrentLocation}
        >
          <LocateFixed
            aria-hidden="true"
            className={`h-5 w-5 stroke-[2.4] ${isDetectingLocation ? "animate-pulse" : ""}`}
          />
        </button>
      </div>
      {showPlaceSuggestions && (placeQuery.trim().length >= 3 || isSearchingPlaces) ? (
        <div className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-lg border border-[#ded8e7] bg-white py-1.5 shadow-[0_14px_30px_rgba(42,30,68,0.16)]">
          {isSearchingPlaces ? (
            <div className="px-3 py-2.5 text-[12px] font-semibold text-[#5a4b75]">
              Searching places...
            </div>
          ) : placeSearchError ? (
            <div className="px-3 py-2.5 text-[12px] font-semibold text-[#b83a2b]">
              {placeSearchError}
            </div>
          ) : placeResults.length > 0 ? (
            placeResults.map((place) => (
              <button
                className="block w-full px-3 py-2.5 text-left hover:bg-[#f4effa]"
                key={`${place.display_name}-${place.latitude}-${place.longitude}`}
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectPlace(place);
                }}
              >
                <div className="text-[14px] font-extrabold text-[#130d31]">
                  {place.display_name}
                </div>
                <div className="mt-1 text-[12px] font-semibold text-[#5a4b75]">
                  Lat {formatCoordinate(place.latitude, "N", "S")} • Lon{" "}
                  {formatCoordinate(place.longitude, "E", "W")} • {formatTimezone(place.timezone)}
                </div>
              </button>
            ))
          ) : (
            <div className="px-3 py-2.5 text-[12px] font-semibold text-[#5a4b75]">
              No matching places found.
            </div>
          )}
        </div>
      ) : null}
      {locationError ? (
        <div className="mt-2 px-2 text-[13px] font-semibold text-[#b83a2b]">
          {locationError}
        </div>
      ) : null}
      <LocationMeta place={selectedPlace} />
    </label>
  );
}

function parseDateTime(dateValue: string, timeValue: string) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hour, minute, second = 0] = timeValue.split(":").map(Number);

  return { year, month, day, hour, minute, second };
}

function buildChartPayload({
  birthDate,
  birthPlace,
  birthTime
}: {
  birthDate: string;
  birthPlace: PlaceSearchResult;
  birthTime: string;
}): KpChartRequest {
  return {
    name: birthPlace.display_name,
    birth_datetime: parseDateTime(birthDate, birthTime),
    location: {
      name: birthPlace.display_name,
      latitude: birthPlace.latitude,
      longitude: birthPlace.longitude,
      timezone: birthPlace.timezone,
      elevation: birthPlace.elevation
    },
    settings: {
      ayanamsa_mode: "KP",
      house_cusp_method: 3,
      use_true_nodes: false,
      include_western_planets: false
    }
  };
}

function buildPrashnaChartPayload(
  place: PlaceSearchResult,
  question: string
): InstantPrashnaRequest {
  return {
    question,
    include_prediction: true,
    location: {
      name: place.display_name,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
      elevation: place.elevation
    },
    settings: {
      ayanamsa_mode: "KP",
      house_cusp_method: 3,
      use_true_nodes: false,
      include_western_planets: false
    }
  };
}

async function generateAndOpenChart(payload: KpChartRequest) {
  const [kpChart, d1Chart, bhavaChalitChart, houseSignificators] = await Promise.all([
    calculateKpChart(payload),
    calculateD1Chart(payload),
    calculateBhavaChalitChart(payload),
    calculateHouseSignificators(payload)
  ]);
  const birthOverview = await calculateBirthOverview({
    birth_datetime: payload.birth_datetime,
    location: payload.location,
    settings: payload.settings,
    kp_chart: kpChart,
    d1_chart: d1Chart,
    bhava_chalit_chart: bhavaChalitChart,
    house_significators: houseSignificators
  });

  const generatedChart: GeneratedBirthChart = {
    birthOverview,
    d1Chart,
    bhavaChalitChart,
    houseSignificators,
    kpChart
  };
  window.sessionStorage.setItem(
    generatedBirthChartStorageKey,
    JSON.stringify(generatedChart)
  );
  window.sessionStorage.removeItem(openSavedChartStorageKey);
  window.location.href = "/chart-explorer#overview";
}

async function generateAndOpenInstantPrashnaChart(payload: InstantPrashnaRequest) {
  const response = await calculateInstantPrashna(payload);
  const generatedChart: GeneratedBirthChart = {
    d1Chart: response.d1_chart,
    bhavaChalitChart: response.bhava_chalit_chart,
    houseSignificators: response.house_significators,
    instantPrashnaDateTime: response.calculated_datetime,
    kpChart: response.kp_chart,
    prashnaOverview: response.prashna_overview,
    prashnaPrediction: response.prashna_prediction,
    question: response.question
  };

  window.sessionStorage.setItem(
    generatedBirthChartStorageKey,
    JSON.stringify(generatedChart)
  );
  window.sessionStorage.removeItem(openSavedChartStorageKey);
  window.location.href = "/chart-explorer#overview";
}

function ChartModeTabs({
  openPanel,
  setOpenPanel
}: {
  openPanel: Panel;
  setOpenPanel: (panel: Panel) => void;
}) {
  return (
    <div className="mb-5 grid grid-cols-2 rounded-xl bg-[#f2f0f4] p-1.5 shadow-[0_5px_16px_rgba(41,28,69,0.07)]">
      <button
        className={`min-h-11 rounded-xl px-3 text-[18px] font-extrabold transition sm:text-[15px] ${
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
        className={`min-h-11 rounded-xl px-3 text-[18px] font-extrabold transition sm:text-[15px] ${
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
  const [birthDate, setBirthDate] = useState("1993-04-02");
  const [birthTime, setBirthTime] = useState("01:15");
  const [birthPlace, setBirthPlace] = useState(defaultBirthPlace);
  const [birthPlaceQuery, setBirthPlaceQuery] = useState(defaultBirthPlace.display_name);
  const [formError, setFormError] = useState("");
  const [isGeneratingChart, setIsGeneratingChart] = useState(false);

  const handleGenerateChart = async () => {
    setFormError("");

    if (!birthDate || !birthTime || !birthPlace) {
      setFormError("Date of birth, time of birth, and birth place are required.");
      return;
    }

    if (birthPlaceQuery.trim() !== birthPlace.display_name) {
      setFormError("Select a birth place from the suggestions before generating the chart.");
      return;
    }

    setIsGeneratingChart(true);

    try {
      const payload = buildChartPayload({ birthDate, birthPlace, birthTime });
      await generateAndOpenChart(payload);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to generate chart.");
    } finally {
      setIsGeneratingChart(false);
    }
  };

  return (
    <section className="rounded-xl border border-[#e2dde8] bg-white/88 p-3 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="px-2 py-4 sm:px-4">
          <div className="mb-5 flex items-center gap-3">
            <NotebookTabs aria-hidden="true" className="h-5 w-5 text-[#5a21b1]" />
            <h2 className="text-[21px] font-extrabold tracking-[-0.01em] text-[#100943]">
              Birth Details
            </h2>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold text-[#130d31]">
                Date of Birth
              </span>
              <FieldShell icon={CalendarDays}>
                <input
                  className="w-full bg-transparent text-[15px] font-medium text-[#171035] outline-none"
                  required
                  type="date"
                  value={birthDate}
                  onChange={(event) => setBirthDate(event.target.value)}
                />
              </FieldShell>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[14px] font-semibold text-[#130d31]">
                Time of Birth
              </span>
              <FieldShell icon={Clock3}>
                <input
                  className="w-full bg-transparent text-[15px] font-medium text-[#171035] outline-none"
                  required
                  type="time"
                  value={birthTime}
                  onChange={(event) => setBirthTime(event.target.value)}
                />
              </FieldShell>
            </label>

            <PlacePicker
              defaultPlace={defaultBirthPlace}
              label="Birth Place"
              onPlaceChange={setBirthPlace}
              onQueryChange={setBirthPlaceQuery}
            />
          </div>

          {formError ? (
            <div className="mt-4 rounded-lg border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2.5 text-[12px] font-semibold text-[#b83a2b]">
              {formError}
            </div>
          ) : null}

          {isGeneratingChart ? (
            <div className="mt-4 rounded-xl border border-[#dfd4f2] bg-[#faf7ff] px-3 py-3 text-[#201542]">
              <div className="flex items-center gap-2 text-[13px] font-extrabold">
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-[#6422d6]" />
                Preparing birth chart overview
              </div>
              <div className="mt-2 grid gap-1.5 text-[12px] font-semibold text-[#5a4b75]">
                <div>Calculating KP, D1, Bhava Chalit and house significators.</div>
                <div>Generating the Overview tab reading before opening Chart Explorer.</div>
                <div>This can take a little longer because the overview uses AI.</div>
              </div>
            </div>
          ) : null}

          <button
            className="mt-7 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[linear-gradient(135deg,#8a52d4_0%,#351190_100%)] px-5 text-[16px] font-extrabold text-white shadow-[0_5px_11px_rgba(61,22,139,0.28)] disabled:cursor-wait disabled:opacity-70"
            disabled={isGeneratingChart}
            type="button"
            onClick={handleGenerateChart}
          >
            {isGeneratingChart ? "Generating Overview..." : "Generate Chart"}
            <ArrowRight aria-hidden="true" className={`h-5 w-5 ${isGeneratingChart ? "animate-pulse" : ""}`} />
          </button>
        </div>
    </section>
  );
}

function PrashnaPanel() {
  const [question, setQuestion] = useState(
    "How will be my day today ?"
  );
  const [place, setPlace] = useState(defaultBirthPlace);
  const [placeQuery, setPlaceQuery] = useState(defaultBirthPlace.display_name);
  const [formError, setFormError] = useState("");
  const [isGeneratingChart, setIsGeneratingChart] = useState(false);

  const handleGeneratePrashnaChart = async () => {
    setFormError("");

    if (!place) {
      setFormError("Place is required.");
      return;
    }

    if (placeQuery.trim() !== place.display_name) {
      setFormError("Select a place from the suggestions before generating the chart.");
      return;
    }

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) {
      setFormError("Question is required.");
      return;
    }

    setIsGeneratingChart(true);

    try {
      await generateAndOpenInstantPrashnaChart(
        buildPrashnaChartPayload(place, trimmedQuestion)
      );
    } catch (error) {
      setFormError(
        error instanceof Error
          ? `Prashna chart generation failed. ${error.message}`
          : "Unable to generate Prashna chart and prediction."
      );
    } finally {
      setIsGeneratingChart(false);
    }
  };

  return (
    <section className="rounded-xl border border-[#e2dde8] bg-white/88 p-3 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="px-2 py-4 sm:px-4">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#efe7ff] text-[#2511b5]">
              <CircleHelp aria-hidden="true" className="h-7 w-7 stroke-[2.4]" />
            </div>
            <div>
              <h2 className="text-[21px] font-extrabold tracking-[-0.01em] text-[#100943]">
                Prashna / Horary
              </h2>
              <p className="mt-1 max-w-[520px] text-[14px] font-medium leading-snug text-[#4b416d]">
                Ask a specific question and get a KP chart with predictions.
              </p>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[14px] font-semibold text-[#130d31]">
              Question
            </span>
            <textarea
              className="min-h-24 w-full resize-none rounded-xl border border-[#d9d5e1] bg-white px-3 py-2.5 text-[13px] font-medium text-[#171035] outline-none shadow-[0_2px_8px_rgba(53,40,75,0.04)] focus:border-[#6a39ba]"
              maxLength={200}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />
            <div className="mt-1.5 text-right text-[13px] font-semibold text-[#4b416d]">
              {question.length}/200
            </div>
          </label>

          <div className="mt-4">
            <PlacePicker
              defaultPlace={defaultBirthPlace}
              label="Place"
              onPlaceChange={setPlace}
              onQueryChange={setPlaceQuery}
            />
          </div>

          {formError ? (
            <div className="mt-4 rounded-lg border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2.5 text-[12px] font-semibold text-[#b83a2b]">
              {formError}
            </div>
          ) : null}

          {isGeneratingChart ? (
            <div className="mt-4 rounded-xl border border-[#dfd4f2] bg-[#faf7ff] px-3 py-3 text-[#201542]">
              <div className="flex items-center gap-2 text-[13px] font-extrabold">
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-[#6422d6]" />
                Preparing Prashna chart and prediction
              </div>
              <div className="mt-2 grid gap-1.5 text-[12px] font-semibold text-[#5a4b75]">
                <div>Calculating KP, D1, Bhava Chalit and house significators.</div>
                <div>Generating the AI reading for your question.</div>
                <div>This can take a little longer than a normal chart.</div>
              </div>
            </div>
          ) : null}

          <button
            className="mt-7 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[linear-gradient(135deg,#8a52d4_0%,#351190_100%)] px-5 text-[16px] font-extrabold text-white shadow-[0_5px_11px_rgba(61,22,139,0.28)] disabled:cursor-wait disabled:opacity-70"
            disabled={isGeneratingChart}
            type="button"
            onClick={handleGeneratePrashnaChart}
          >
            {isGeneratingChart
              ? "Generating Prashna Reading..."
              : "Generate Prashna Reading"}
            <ArrowRight aria-hidden="true" className={`h-5 w-5 ${isGeneratingChart ? "animate-pulse" : ""}`} />
          </button>
        </div>
    </section>
  );
}

export default function CreateChartPage() {
  const [openPanel, setOpenPanel] = useState<Panel>(() => panelFromHash(window.location.hash));

  useEffect(() => {
    const syncPanelWithHash = () => {
      setOpenPanel(panelFromHash(window.location.hash));
    };

    syncPanelWithHash();
    window.addEventListener("hashchange", syncPanelWithHash);

    return () => {
      window.removeEventListener("hashchange", syncPanelWithHash);
    };
  }, []);

  const handlePanelChange = (panel: Panel) => {
    setOpenPanel(panel);
    window.history.replaceState(null, "", panel === "birth" ? "#birth-chart" : "#ip");
  };
  const pageContent = (
    <div className="mx-auto max-w-[680px]">
      <header className="mb-5 flex items-center gap-3 md:hidden">
        <button
          aria-label="Back to home"
          className="grid h-10 w-10 place-items-center rounded-full text-[#120843] hover:bg-[#f0eaf5]"
          type="button"
          onClick={() => {
            window.location.href = "/home";
          }}
        >
          <ArrowLeft aria-hidden="true" className="h-6 w-6 stroke-[2.4]" />
        </button>
        <h1 className="text-[clamp(24px,5vw,32px)] font-extrabold tracking-[-0.02em]">
          Create Chart
        </h1>
      </header>

      <ChartModeTabs openPanel={openPanel} setOpenPanel={handlePanelChange} />

      {openPanel === "birth" ? <BirthChartPanel /> : <PrashnaPanel />}
    </div>
  );

  return (
    <AppLayout
      activeNav="Create Chart"
      contentClassName="bg-[#fbf8fb]"
      headerOverlap
      mobileChildren={
        <MobilePageShell>
          <div className="p-3 sm:p-4">{pageContent}</div>
        </MobilePageShell>
      }
      subtitle="Create natal charts and instant KP prashna charts"
      title="Create Chart"
    >
      <div className="mt-5 px-5 pb-6 lg:px-6">
        {pageContent}
      </div>
    </AppLayout>
  );
}
