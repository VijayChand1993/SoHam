import {
  ArrowLeft,
  Bookmark,
  ChartNoAxesCombined,
  Clipboard,
  Crown,
  Heart,
  Home,
  LoaderCircle,
  Orbit,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  UsersRound,
  WalletCards,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  BhavaChalitChartResponse,
  calculateHousePrediction,
  calculatePrashnaRulingPlanetInterpretation,
  calculateTodayPrediction,
  calculateTransitChart,
  D1ChartResponse,
  DirectRulingPlanetItem,
  HousePredictionResponse,
  PrashnaRulingPlanetInterpretationResponse,
  RulingPlanetPlacementRequest,
  TodayPredictionRequest
} from "../../api/kpClient";
import {
  createSavedChart,
  listSavedCharts,
  SavedChart
} from "../../api/savedChartClient";
import { useAuth } from "../../auth/AuthContext";
import { ChartExplorerTabContent } from "./ChartExplorerTabContent";
import { HouseSignificatorsModal } from "./house-significators/HouseSignificatorsModal";
import {
  buildHousePredictionRequest,
  getSelectedHouseSignificatorContext
} from "./house-significators/housePredictionUtils";
import { BirthOverviewReading } from "./overview/birth/types";
import {
  formatRulingPlanetInterpretationText,
  RulingPlanetInterpretationResult
} from "./ruling-planets/RulingPlanetInterpretationResult";
import { RulingPlanetsModal } from "./ruling-planets/RulingPlanetsModal";
import { formatRole } from "./ruling-planets/rulingPlanetUtils";
import { ChartExplorerTabs } from "./ChartExplorerTabs";
import {
  buildSavedChartPayload,
  chartHeaderTitle,
  defaultSavedChartTitle,
  generatedBirthChartStorageKey,
  generatedChartIdentity,
  generatedChartMode,
  isGeneratedChartValid,
  loadGeneratedBirthChart,
  loadOpenSavedChartMetadata,
  openSavedChartStorageKey,
  restoreGeneratedChartFromSaved,
  savedChartIdentity,
  saveOpenSavedChartMetadata
} from "./storage";
import {
  ChartExplorerHeaderState,
  ChartExplorerMode,
  GeneratedBirthChart,
  OpenSavedChartMetadata,
  SaveFlowStatus,
  SaveStatus,
  tabHashByName,
  tabFromHash
} from "./types";
import { AuthModal } from "../AuthModal";
import { ChartHouse, ChartPlanet } from "../NorthIndianDiamondChart";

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

const defaultBirthOverviewReading: BirthOverviewReading = {
  glance: {
    highlights: [
      {
        icon: Sparkles,
        label: "Key Strength",
        value: "Communication"
      },
      {
        icon: TrendingUp,
        label: "Opportunity",
        value: "Career growth"
      },
      {
        icon: Target,
        label: "Attention",
        value: "Relationships"
      }
    ],
    summary:
      "Your chart indicates a strong inclination towards learning, communication and professional growth. There may be periods requiring patience, particularly when dealing with long-term commitments.",
    title: "A naturally analytical and ambitious personality"
  },
  lifeAreas: [
    {
      description: "Growth opportunities with sustained effort.",
      icon: Clipboard,
      id: "career",
      score: 78,
      status: "supportive",
      title: "Career & Work"
    },
    {
      description: "Patience and understanding are important.",
      icon: Heart,
      id: "marriage",
      score: 62,
      status: "mixed",
      title: "Marriage & Relationships"
    },
    {
      description: "Potential for gradual financial growth.",
      icon: WalletCards,
      id: "wealth",
      score: 82,
      status: "supportive",
      title: "Wealth & Finances"
    },
    {
      description: "Some planning and patience may be needed.",
      icon: Home,
      id: "home",
      score: 65,
      status: "mixed",
      title: "Home & Property"
    },
    {
      description: "Positive indications for learning and development.",
      icon: UsersRound,
      id: "children",
      score: 75,
      status: "supportive",
      title: "Children & Education"
    },
    {
      description: "Maintain healthy routines and avoid neglecting wellbeing.",
      icon: Sparkles,
      id: "health",
      score: 55,
      status: "attention",
      title: "Health & Wellbeing"
    }
  ],
  planetaryPeriod: {
    antardasha: "Saturn",
    description:
      "This period may emphasize restructuring priorities, responsibilities and long-term decisions.",
    mahadasha: "Ketu"
  },
  todayGuidance: {
    basisLabel: "Based on today's ruling planets",
    dateLabel: "24 Dec 2026",
    summary:
      "The planetary influences indicate a useful day for communication and organizing your work. Be mindful of unnecessary expenses and avoid rushing important decisions.",
    title: "Focus on important professional priorities today."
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

function SaveChartModal({
  defaultTitle,
  error,
  isSaving,
  onClose,
  onSave
}: {
  defaultTitle: string;
  error: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (title: string) => void;
}) {
  const [title, setTitle] = useState(defaultTitle);
  const trimmedTitle = title.trim();

  return (
    <div className="fixed inset-0 z-1000 grid place-items-center bg-[#120843]/45 px-4">
      <section className="w-full max-w-md rounded-xl bg-white p-5 text-[#100943] shadow-[0_22px_60px_rgba(20,12,54,0.28)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">Save Chart</h2>
          <button
            aria-label="Close save chart"
            className="grid h-9 w-9 place-items-center rounded-md hover:bg-[#f0eaf5]"
            disabled={isSaving}
            type="button"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            if (trimmedTitle) {
              onSave(trimmedTitle);
            }
          }}
        >
          <label className="grid gap-1.5 text-sm font-bold">
            Chart name
            <input
              className="min-h-11 rounded-md border border-[#c8bfd4] px-3 text-[15px] font-semibold outline-none focus:border-[#5b21b6]"
              disabled={isSaving}
              maxLength={160}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>

          {!trimmedTitle ? (
            <div className="text-sm font-semibold text-[#b42318]">
              Chart name is required.
            </div>
          ) : null}
          {error ? (
            <div className="text-sm font-semibold text-[#b42318]">{error}</div>
          ) : null}

          <div className="mt-2 flex justify-end gap-3">
            <button
              className="min-h-10 rounded-md border border-[#c8bfd4] px-4 font-extrabold text-[#100943] disabled:opacity-65"
              disabled={isSaving}
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="flex min-h-10 items-center gap-2 rounded-md bg-[#3510cb] px-4 font-extrabold text-white disabled:opacity-65"
              disabled={isSaving || !trimmedTitle}
              type="submit"
            >
              {isSaving ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Bookmark aria-hidden="true" className="h-4 w-4" />
              )}
              Save Chart
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function DuplicateChartModal({
  chart,
  isBusy,
  onCancel,
  onOpenExisting,
  onSaveAsCopy
}: {
  chart: SavedChart;
  isBusy: boolean;
  onCancel: () => void;
  onOpenExisting: () => void;
  onSaveAsCopy: () => void;
}) {
  const canOpenExisting = Boolean(restoreGeneratedChartFromSaved(chart));

  return (
    <div className="fixed inset-0 z-1000 grid place-items-center bg-[#120843]/45 px-4">
      <section className="w-full max-w-lg rounded-xl bg-white p-5 text-[#100943] shadow-[0_22px_60px_rgba(20,12,54,0.28)]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">Chart Already Saved</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-[#51486a]">
              This chart is already saved as "{chart.title}".
            </p>
          </div>
          <button
            aria-label="Close duplicate chart prompt"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md hover:bg-[#f0eaf5]"
            disabled={isBusy}
            type="button"
            onClick={onCancel}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        {!canOpenExisting ? (
          <div className="mb-4 rounded-md border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2 text-sm font-semibold text-[#b42318]">
            The existing saved chart cannot be opened because its snapshot is incomplete.
          </div>
        ) : null}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            className="min-h-10 rounded-md border border-[#c8bfd4] px-4 font-extrabold text-[#100943] disabled:opacity-65"
            disabled={isBusy}
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="min-h-10 rounded-md border border-[#3510cb] px-4 font-extrabold text-[#3510cb] disabled:opacity-65"
            disabled={isBusy || !canOpenExisting}
            type="button"
            onClick={onOpenExisting}
          >
            Open Existing
          </button>
          <button
            className="min-h-10 rounded-md bg-[#3510cb] px-4 font-extrabold text-white disabled:opacity-65"
            disabled={isBusy}
            type="button"
            onClick={onSaveAsCopy}
          >
            Save As New Copy
          </button>
        </div>
      </section>
    </div>
  );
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

export function ChartExplorerContent({
  onHeaderStateChange
}: {
  onHeaderStateChange?: (state: ChartExplorerHeaderState) => void;
}) {
  const {
    isAuthenticated,
    isLoading: isAuthLoading,
    refreshUser,
    token
  } = useAuth();
  const [activeTab, setActiveTab] = useState(() => tabFromHash(window.location.hash));
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [selectedBhavaHouse, setSelectedBhavaHouse] = useState<number | null>(1);
  const [selectedPrashnaHouse, setSelectedPrashnaHouse] = useState<number | null>(null);
  const [housePredictionByHouse, setHousePredictionByHouse] = useState<
    Record<number, HousePredictionResponse>
  >({});
  const [housePredictionError, setHousePredictionError] = useState("");
  const [isHousePredictionLoading, setIsHousePredictionLoading] = useState(false);
  const [isRulingPlanetsOpen, setIsRulingPlanetsOpen] = useState(false);
  const [todayPrediction, setTodayPrediction] = useState("");
  const [todayPredictionError, setTodayPredictionError] = useState("");
  const [isTodayPredictionLoading, setIsTodayPredictionLoading] = useState(false);
  const [
    prashnaRulingPlanetInterpretation,
    setPrashnaRulingPlanetInterpretation
  ] = useState<PrashnaRulingPlanetInterpretationResponse | null>(null);
  const [prashnaRulingPlanetError, setPrashnaRulingPlanetError] = useState("");
  const [isPrashnaRulingPlanetLoading, setIsPrashnaRulingPlanetLoading] =
    useState(false);
  const [isTransitEnabled, setIsTransitEnabled] = useState(false);
  const [isTransitLoading, setIsTransitLoading] = useState(false);
  const [transitChart, setTransitChart] = useState<D1ChartResponse | null>(null);
  const [transitError, setTransitError] = useState("");
  const [generatedChart, setGeneratedChart] = useState<GeneratedBirthChart | null>(
    () => loadGeneratedBirthChart()
  );
  const [openSavedChartMetadata, setOpenSavedChartMetadata] =
    useState<OpenSavedChartMetadata | null>(() => loadOpenSavedChartMetadata());
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(() =>
    openSavedChartMetadata && loadGeneratedBirthChart() ? "saved" : "idle"
  );
  const [saveFlowStatus, setSaveFlowStatus] = useState<SaveFlowStatus>("idle");
  const [saveError, setSaveError] = useState("");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [duplicateChart, setDuplicateChart] = useState<SavedChart | null>(null);
  const [shouldOpenSaveAfterAuth, setShouldOpenSaveAfterAuth] = useState(false);
  const [isLatestSavedChartLoading, setIsLatestSavedChartLoading] = useState(false);
  const [latestSavedChartError, setLatestSavedChartError] = useState("");
  const [hasNoSavedCharts, setHasNoSavedCharts] = useState(false);
  const wasAuthenticatedRef = useRef(isAuthenticated);

  useEffect(() => {
    const syncTabWithHash = () => {
      setActiveTab(tabFromHash(window.location.hash));
    };

    syncTabWithHash();
    window.addEventListener("hashchange", syncTabWithHash);
    setGeneratedChart(loadGeneratedBirthChart());
    setOpenSavedChartMetadata(loadOpenSavedChartMetadata());

    return () => {
      window.removeEventListener("hashchange", syncTabWithHash);
    };
  }, []);

  useEffect(() => {
    if (shouldOpenSaveAfterAuth && isAuthenticated) {
      setShouldOpenSaveAfterAuth(false);
      void startSaveFlow();
    }
  }, [isAuthenticated, shouldOpenSaveAfterAuth]);

  useEffect(() => {
    setSaveStatus(openSavedChartMetadata && generatedChart ? "saved" : "idle");
    setSaveError("");
  }, [generatedChart, openSavedChartMetadata]);

  useEffect(() => {
    if (isAuthLoading || generatedChart || !isAuthenticated || !token) {
      return;
    }

    let isCurrent = true;
    setIsLatestSavedChartLoading(true);
    setLatestSavedChartError("");
    setHasNoSavedCharts(false);

    listSavedCharts(token)
      .then((savedCharts) => {
        if (!isCurrent) {
          return;
        }

        if (!savedCharts.length) {
          setHasNoSavedCharts(true);
          return;
        }

        const latestOpenableChart = savedCharts.find((chart) =>
          Boolean(restoreGeneratedChartFromSaved(chart))
        );
        if (!latestOpenableChart) {
          setLatestSavedChartError("Saved charts were found, but none have enough chart data to open.");
          return;
        }

        const restoredChart = restoreGeneratedChartFromSaved(latestOpenableChart);
        if (!restoredChart) {
          setLatestSavedChartError("Unable to open the latest saved chart.");
          return;
        }

        window.sessionStorage.setItem(
          generatedBirthChartStorageKey,
          JSON.stringify(restoredChart)
        );
        const savedMetadata = saveOpenSavedChartMetadata(latestOpenableChart);
        setGeneratedChart(restoredChart);
        setOpenSavedChartMetadata(savedMetadata);
      })
      .catch((error) => {
        if (!isCurrent) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Unable to load saved charts.";
        setLatestSavedChartError(message);
        if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
          void refreshUser();
          setIsAuthModalOpen(true);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLatestSavedChartLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [generatedChart, isAuthLoading, isAuthenticated, refreshUser, token]);

  useEffect(() => {
    if (isAuthLoading || isAuthenticated) {
      return;
    }

    window.sessionStorage.removeItem(openSavedChartStorageKey);
    setOpenSavedChartMetadata(null);
    setSaveStatus("idle");
    setSaveError("");
    setHasNoSavedCharts(false);
    setLatestSavedChartError("");
  }, [isAuthLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    const didLogout = wasAuthenticatedRef.current && !isAuthenticated;
    wasAuthenticatedRef.current = isAuthenticated;

    if (!didLogout) {
      return;
    }

    window.sessionStorage.removeItem(generatedBirthChartStorageKey);
    window.sessionStorage.removeItem(openSavedChartStorageKey);
    setGeneratedChart(null);
    setOpenSavedChartMetadata(null);
    setSaveStatus("idle");
    setSaveFlowStatus("idle");
    setSaveError("");
    setDuplicateChart(null);
    setIsSaveModalOpen(false);
    setSelectedHouse(null);
    setSelectedBhavaHouse(null);
    setTransitChart(null);
    setIsTransitEnabled(false);
    setTransitError("");
    setTodayPrediction("");
    setTodayPredictionError("");
    setPrashnaRulingPlanetInterpretation(null);
    setPrashnaRulingPlanetError("");
    setIsPrashnaRulingPlanetLoading(false);
    setActiveTab("Overview");
    window.history.replaceState(null, "", "/chart-explorer#overview");
  }, [isAuthLoading, isAuthenticated]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    window.history.replaceState(null, "", tabHashByName[tab]);
  };

  const startSaveFlow = async () => {
    if (!isGeneratedChartValid(generatedChart)) {
      setSaveStatus("error");
      setSaveError("Generate or open a valid chart before saving.");
      return;
    }

    if (isAuthLoading) {
      return;
    }

    if (saveFlowStatus !== "idle" || saveStatus === "saving") {
      return;
    }

    setSaveError("");
    if (!isAuthenticated || !token) {
      setShouldOpenSaveAfterAuth(true);
      setIsAuthModalOpen(true);
      return;
    }

    setSaveFlowStatus("checking");

    try {
      const savedCharts = await listSavedCharts(token);
      const currentIdentity = generatedChartIdentity(generatedChart);
      const matchingChart = savedCharts.find(
        (chart) => savedChartIdentity(chart) === currentIdentity
      );

      if (matchingChart) {
        setDuplicateChart(matchingChart);
      } else {
        setIsSaveModalOpen(true);
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to check saved charts.";
      setSaveStatus("error");
      setSaveError(message);
      if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
        await refreshUser();
        setShouldOpenSaveAfterAuth(true);
        setIsAuthModalOpen(true);
      }
    } finally {
      setSaveFlowStatus("idle");
    }
  };

  const handleSaveClick = () => {
    void startSaveFlow();
  };

  const handleConfirmSaveChart = async (title: string) => {
    if (saveFlowStatus !== "idle" || saveStatus === "saving") {
      return;
    }

    if (!isGeneratedChartValid(generatedChart)) {
      setSaveStatus("error");
      setSaveError("This chart is missing required data and cannot be saved.");
      return;
    }

    if (!token) {
      setSaveStatus("error");
      setSaveError("Please log in before saving this chart.");
      setIsSaveModalOpen(false);
      setShouldOpenSaveAfterAuth(true);
      setIsAuthModalOpen(true);
      return;
    }

    setSaveFlowStatus("saving");
    setSaveStatus("saving");
    setSaveError("");

    try {
      const savedChart = await createSavedChart(
        token,
        buildSavedChartPayload(generatedChart, title)
      );
      const savedMetadata = saveOpenSavedChartMetadata(savedChart);
      setOpenSavedChartMetadata(savedMetadata);
      setSaveStatus("saved");
      setIsSaveModalOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save chart.";
      setSaveStatus("error");
      setSaveError(message);
      if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
        await refreshUser();
        setIsSaveModalOpen(false);
        setShouldOpenSaveAfterAuth(true);
        setIsAuthModalOpen(true);
      }
    } finally {
      setSaveFlowStatus("idle");
    }
  };

  const handleOpenDuplicateChart = () => {
    if (!duplicateChart) {
      return;
    }

    const restoredChart = restoreGeneratedChartFromSaved(duplicateChart);
    if (!restoredChart) {
      setSaveStatus("error");
      setSaveError("This saved chart does not have enough chart data to open.");
      return;
    }

    window.sessionStorage.setItem(
      generatedBirthChartStorageKey,
      JSON.stringify(restoredChart)
    );
    const savedMetadata = saveOpenSavedChartMetadata(duplicateChart);
    setGeneratedChart(restoredChart);
    setOpenSavedChartMetadata(savedMetadata);
    setDuplicateChart(null);
    setSaveStatus("saved");
    setSaveError("");
    window.history.replaceState(null, "", "/chart-explorer#overview");
    setActiveTab("Overview");
  };

  const handleSaveDuplicateAsCopy = () => {
    setDuplicateChart(null);
    setSaveError("");
    setIsSaveModalOpen(true);
  };

  const handleRashiHouseSelect = (house: number) => {
    setSelectedHouse(house);
    setSelectedBhavaHouse(null);
  };

  const handleBhavaHouseSelect = (house: number) => {
    setSelectedBhavaHouse(house);
    setSelectedHouse(null);
  };

  const handlePrashnaHouseSelect = (house: number) => {
    setSelectedPrashnaHouse(house);
    setHousePredictionError("");
    setIsHousePredictionLoading(false);
  };

  const handlePrashnaHouseModalClose = () => {
    setSelectedPrashnaHouse(null);
    setHousePredictionError("");
    setIsHousePredictionLoading(false);
  };

  const handlePrashnaHousePrediction = async () => {
    if (!selectedPrashnaHouse || !generatedChart) {
      return;
    }

    setIsHousePredictionLoading(true);
    setHousePredictionError("");

    try {
      const payload = buildHousePredictionRequest({
        bhavaChalitChart: generatedChart.bhavaChalitChart,
        birthDateTime:
          generatedChart.instantPrashnaDateTime ??
          generatedChart.kpChart?.birth_datetime ??
          generatedChart.bhavaChalitChart.birth_datetime,
        houseNumber: selectedPrashnaHouse,
        houseSignificators: generatedChart.houseSignificators,
        kpChart: generatedChart.kpChart,
        location:
          generatedChart.kpChart?.location ??
          generatedChart.bhavaChalitChart.location,
        mode: "instant_prashna",
        question: generatedChart.question ?? null,
        settings:
          generatedChart.kpChart?.settings ??
          generatedChart.bhavaChalitChart.settings
      });
      const response = await calculateHousePrediction(payload);

      setHousePredictionByHouse((current) => ({
        ...current,
        [selectedPrashnaHouse]: response
      }));
    } catch (error) {
      setHousePredictionError(
        error instanceof Error ? error.message : "House prediction failed."
      );
    } finally {
      setIsHousePredictionLoading(false);
    }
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

  const handlePrashnaRulingPlanetInterpretation = async () => {
    if (prashnaRulingPlanetInterpretation) {
      return;
    }

    if (!generatedChart?.question || !generatedChart.kpChart) {
      setPrashnaRulingPlanetError(
        "Instant Prashna question or KP chart data is unavailable."
      );
      return;
    }

    setIsPrashnaRulingPlanetLoading(true);
    setPrashnaRulingPlanetError("");

    try {
      const response = await calculatePrashnaRulingPlanetInterpretation({
        calculated_datetime:
          generatedChart.instantPrashnaDateTime ??
          generatedChart.kpChart.birth_datetime,
        house_significators: generatedChart.houseSignificators ?? null,
        kp_chart: generatedChart.kpChart,
        location: generatedChart.kpChart.location,
        question: generatedChart.question,
        ruling_planets: generatedChart.kpChart.direct_ruling_planets,
        settings: generatedChart.kpChart.settings
      });
      setPrashnaRulingPlanetInterpretation(response);
    } catch (error) {
      setPrashnaRulingPlanetError(
        error instanceof Error
          ? error.message
          : "Ruling planet explanation failed."
      );
    } finally {
      setIsPrashnaRulingPlanetLoading(false);
    }
  };

  const rashiHouses = adaptD1Houses(
    generatedChart?.d1Chart ?? null,
    isTransitEnabled ? transitChart : null
  );
  const bhavaHouses = adaptBhavaChalitHouses(generatedChart?.bhavaChalitChart ?? null);
  const canShowExplorerTabs = Boolean(generatedChart);
  const chartMode: ChartExplorerMode = generatedChart
    ? generatedChartMode(generatedChart)
    : "birth_chart";
  const selectedPrashnaHouseContext = selectedPrashnaHouse
    ? getSelectedHouseSignificatorContext({
        bhavaChalitChart: generatedChart?.bhavaChalitChart,
        houseNumber: selectedPrashnaHouse,
        houseSignificators: generatedChart?.houseSignificators,
        kpChart: generatedChart?.kpChart
      })
    : null;
  const selectedPrashnaHousePrediction = selectedPrashnaHouse
    ? housePredictionByHouse[selectedPrashnaHouse] ?? null
    : null;
  const prashnaRulingPlanetResultText = formatRulingPlanetInterpretationText(
    prashnaRulingPlanetInterpretation
  );

  useEffect(() => {
    if (!generatedChart) {
      onHeaderStateChange?.(null);
      return;
    }

    onHeaderStateChange?.({
      chartMode,
      flowStatus: saveFlowStatus,
      isSaved: saveStatus === "saved",
      isAuthLoading,
      onSave: handleSaveClick,
      saveError,
      title: chartHeaderTitle(generatedChart, openSavedChartMetadata)
    });

    return () => {
      onHeaderStateChange?.(null);
    };
  }, [
    chartMode,
    generatedChart,
    isAuthLoading,
    onHeaderStateChange,
    openSavedChartMetadata,
    saveError,
    saveFlowStatus,
    saveStatus
  ]);

  return (
    <div>
      {/* <ChartExplorerTopBar /> */}
      {generatedChart ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4dfea] bg-white/92 px-4 py-3 shadow-[0_5px_16px_rgba(41,28,69,0.08)] md:hidden">
          <div className="min-w-0">
            <div className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
              {chartMode === "instant_prashna"
                ? "Instant Prashna"
                : "Birth Chart"}
            </div>
            <div className="truncate text-[17px] font-extrabold text-[#171035]">
              {chartHeaderTitle(generatedChart, openSavedChartMetadata)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {saveError ? (
              <span className="max-w-[320px] text-[13px] font-bold text-[#b83a2b]">
                {saveError}
              </span>
            ) : null}
            <button
              className={`flex min-h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-extrabold shadow-[0_8px_18px_rgba(91,33,182,0.18)] transition disabled:cursor-default disabled:opacity-75 ${
                saveStatus === "saved"
                  ? "bg-[#e9f8ef] text-[#157347]"
                  : "bg-[#5b21b6] text-white hover:bg-[#4b1d9c]"
              }`}
              disabled={saveFlowStatus !== "idle" || saveStatus === "saved"}
              type="button"
              onClick={handleSaveClick}
            >
              {saveFlowStatus !== "idle" ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Bookmark aria-hidden="true" className="h-4 w-4" />
              )}
              {saveFlowStatus === "checking"
                ? "Checking..."
                : saveFlowStatus === "saving"
                ? "Saving..."
                : saveStatus === "saved"
                  ? "Saved"
                  : "Save"}
            </button>
          </div>
        </div>
      ) : null}
      {!generatedChart ? (
        <div className="mb-4 rounded-xl border border-[#ded9e4] bg-white/92 px-4 py-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
          {isAuthLoading || isLatestSavedChartLoading ? (
            <div className="flex items-center gap-3 text-[14px] font-bold text-[#51486a]">
              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-[#3510cb]" />
              Loading chart explorer...
            </div>
          ) : !isAuthenticated ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[16px] font-extrabold text-[#171035]">
                  Login to view Chart Explorer
                </div>
                <p className="mt-1 text-[14px] font-semibold text-[#51486a]">
                  Your latest saved chart will open here after login.
                </p>
              </div>
              <button
                className="flex min-h-10 items-center gap-2 rounded-xl bg-[#3510cb] px-4 text-[14px] font-extrabold text-white"
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
              >
                <UserRound aria-hidden="true" className="h-4 w-4" />
                Login
              </button>
            </div>
          ) : hasNoSavedCharts ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[16px] font-extrabold text-[#171035]">
                  No saved charts yet
                </div>
                <p className="mt-1 text-[14px] font-semibold text-[#51486a]">
                  Create and save a chart before using Chart Explorer.
                </p>
              </div>
              <button
                className="flex min-h-10 items-center gap-2 rounded-xl bg-[#3510cb] px-4 text-[14px] font-extrabold text-white"
                type="button"
                onClick={() => {
                  window.location.href = "/create-chart";
                }}
              >
                <ChartNoAxesCombined aria-hidden="true" className="h-4 w-4" />
                Create Chart
              </button>
            </div>
          ) : (
            <div className="text-[14px] font-semibold text-[#51486a]">
              {latestSavedChartError || "No chart is available to display."}
            </div>
          )}
        </div>
      ) : null}
      {canShowExplorerTabs ? (
        <ChartExplorerTabs activeTab={activeTab} onTabChange={handleTabChange} />
      ) : null}
      {canShowExplorerTabs ? (
        <ChartExplorerTabContent
          activeTab={activeTab}
          bhavaChalitChart={generatedChart?.bhavaChalitChart}
          houseSignificators={generatedChart?.houseSignificators}
          kpChart={generatedChart?.kpChart}
          mode={chartMode}
          onNavigateTab={handleTabChange}
          onPrashnaHouseSelect={handlePrashnaHouseSelect}
          onViewBasis={() => setIsRulingPlanetsOpen(true)}
          prashnaBasisModal={
            isRulingPlanetsOpen ? (
              <RulingPlanetsModal
                actionLabel="Explain ruling planets"
                emptyHelper="Ruling planets show the supporting basis for this Prashna reading."
                isResultLoading={isPrashnaRulingPlanetLoading}
                items={generatedChart?.kpChart?.direct_ruling_planets.items ?? []}
                onClose={() => setIsRulingPlanetsOpen(false)}
                onAction={handlePrashnaRulingPlanetInterpretation}
                result={prashnaRulingPlanetResultText}
                resultContent={
                  prashnaRulingPlanetInterpretation ? (
                    <RulingPlanetInterpretationResult
                      interpretation={prashnaRulingPlanetInterpretation}
                    />
                  ) : undefined
                }
                resultError={prashnaRulingPlanetError}
                resultEyebrow="Prashna Basis"
                resultTitle="Ruling Planet Interpretation"
                title="Ruling Planets Basis"
              />
            ) : selectedPrashnaHouseContext ? (
              <HouseSignificatorsModal
                bhavaHouse={selectedPrashnaHouseContext.bhavaHouse}
                cusp={selectedPrashnaHouseContext.cusp}
                houseNumber={selectedPrashnaHouseContext.houseNumber}
                houseSignificator={selectedPrashnaHouseContext.houseSignificator}
                isPredictionLoading={isHousePredictionLoading}
                onClose={handlePrashnaHouseModalClose}
                onGeneratePrediction={handlePrashnaHousePrediction}
                prediction={selectedPrashnaHousePrediction}
                predictionError={housePredictionError}
              />
            ) : null
          }
          prashnaCalculatedDateTime={
            generatedChart?.instantPrashnaDateTime ??
            generatedChart?.kpChart?.birth_datetime
          }
          prashnaHouses={bhavaHouses}
          prashnaLocationName={
            generatedChart?.kpChart?.location.name ??
            generatedChart?.bhavaChalitChart.location.name
          }
          prashnaOverview={generatedChart?.prashnaOverview}
          prashnaPrediction={generatedChart?.prashnaPrediction}
          prashnaQuestion={generatedChart?.question}
          selectedPrashnaHouse={selectedPrashnaHouse}
          birthChartOverview={{
            bhavaChart: {
              actionIcon: Crown,
              actionLabel: "Ruling Planets",
              houses: bhavaHouses,
              onAction: () => setIsRulingPlanetsOpen(true),
              onHouseSelect: handleBhavaHouseSelect,
              selectedHouse: selectedBhavaHouse,
              title: "Bhava Chart"
            },
            onDetailedPredictions: () => handleTabChange("Predictions"),
            onExploreDasha: () => handleTabChange("Dasha"),
            onLifeAreaSelect: () => handleTabChange("Predictions"),
            onRulingPlanetsOpen: () => setIsRulingPlanetsOpen(true),
            rashiChart: {
              actionIcon: Orbit,
              actionLabel: "Transit Planets",
              houses: rashiHouses,
              isActionActive: isTransitEnabled,
              isActionLoading: isTransitLoading,
              onAction: handleTransitToggle,
              onHouseSelect: handleRashiHouseSelect,
              selectedHouse,
              title: "Rashi Chart (D1)"
            },
            reading: defaultBirthOverviewReading,
            rulingPlanetsModal: isRulingPlanetsOpen ? (
              <RulingPlanetsModal
                actionLabel="Today's Prediction"
                isResultLoading={isTodayPredictionLoading}
                items={generatedChart?.kpChart?.direct_ruling_planets.items ?? []}
                onClose={() => setIsRulingPlanetsOpen(false)}
                onAction={handleTodayPrediction}
                result={todayPrediction}
                resultError={todayPredictionError}
                resultEyebrow="Daily Guidance"
                resultTitle="Today's Prediction"
                title="Today's Ruling Planets Basis"
              />
            ) : null
          }}
        />
      ) : null}
      {isAuthModalOpen ? (
        <AuthModal
          onClose={() => {
            setIsAuthModalOpen(false);
            setShouldOpenSaveAfterAuth(false);
          }}
          onSuccess={() => {
            const shouldResumeSave = shouldOpenSaveAfterAuth;
            setIsAuthModalOpen(false);
            setShouldOpenSaveAfterAuth(false);
            if (shouldResumeSave) {
              window.setTimeout(() => {
                void startSaveFlow();
              }, 0);
            }
          }}
        />
      ) : null}
      {duplicateChart ? (
        <DuplicateChartModal
          chart={duplicateChart}
          isBusy={saveFlowStatus !== "idle"}
          onCancel={() => setDuplicateChart(null)}
          onOpenExisting={handleOpenDuplicateChart}
          onSaveAsCopy={handleSaveDuplicateAsCopy}
        />
      ) : null}
      {isSaveModalOpen && generatedChart ? (
        <SaveChartModal
          defaultTitle={defaultSavedChartTitle(generatedChart)}
          error={saveError}
          isSaving={saveFlowStatus === "saving"}
          onClose={() => {
            if (saveFlowStatus !== "saving") {
              setIsSaveModalOpen(false);
              setSaveError("");
            }
          }}
          onSave={handleConfirmSaveChart}
        />
      ) : null}
    </div>
  );
}

export function ChartExplorerHeaderContent({
  state
}: {
  state: ChartExplorerHeaderState;
}) {
  if (!state) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="max-w-[360px] truncate rounded-full bg-white/78 px-3 py-1 text-[13px] font-extrabold text-[#171035] shadow-[0_6px_18px_rgba(41,28,69,0.08)]">
        {state.title}
      </span>
      <button
        className={`flex min-h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-extrabold shadow-[0_6px_18px_rgba(91,33,182,0.16)] transition disabled:cursor-default disabled:opacity-75 ${
          state.isSaved
            ? "bg-[#e9f8ef] text-[#157347]"
            : "bg-[#5b21b6] text-white hover:bg-[#4b1d9c]"
        }`}
        disabled={state.isAuthLoading || state.flowStatus !== "idle" || state.isSaved}
        type="button"
        onClick={state.onSave}
      >
        {state.isAuthLoading || state.flowStatus !== "idle" ? (
          <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
        )}
        {state.isAuthLoading
          ? "Loading..."
          : state.flowStatus === "checking"
          ? "Checking..."
          : state.flowStatus === "saving"
            ? "Saving..."
            : state.isSaved
              ? "Saved"
              : "Save"}
      </button>
      {state.saveError ? (
        <span className="max-w-[260px] truncate text-[12px] font-bold text-[#b42318]">
          {state.saveError}
        </span>
      ) : null}
    </div>
  );
}
