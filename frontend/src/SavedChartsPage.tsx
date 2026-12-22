import { useEffect, useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Check,
  Edit3,
  LoaderCircle,
  LogIn,
  MapPin,
  X,
  Trash2
} from "lucide-react";

import {
  BhavaChalitChartResponse,
  D1ChartResponse,
  HouseSignificatorsChartResponse,
  KpChartResponse
} from "./api/kpClient";
import {
  deleteSavedChart,
  listSavedCharts,
  SavedChart,
  updateSavedChart
} from "./api/savedChartClient";
import { useAuth } from "./auth/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { AppLayout } from "./layouts/AppLayout";

type GeneratedBirthChart = {
  d1Chart: D1ChartResponse;
  bhavaChalitChart: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
};

const generatedBirthChartStorageKey = "soham.generatedBirthChart";
const openSavedChartStorageKey = "soham.openSavedChart";

function chartModeLabel(chart: SavedChart) {
  const mode = chart.computed_snapshot?.mode;

  if (mode === "instant_prashna") {
    return "Instant Prashna";
  }
  if (mode === "birth_chart") {
    return "Birth Chart";
  }

  return "Saved Chart";
}

function formatChartDate(chart: SavedChart) {
  const value = chart.birth_datetime;
  const year = Number(value.year);
  const month = Number(value.month);
  const day = Number(value.day);
  const hour = Number(value.hour ?? 0);
  const minute = Number(value.minute ?? 0);

  if (!year || !month || !day) {
    return "Date unavailable";
  }

  const date = new Date(Date.UTC(year, month - 1, day, hour, minute));
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC"
  }).format(date);
}

function snapshotRecord(chart: SavedChart) {
  return chart.computed_snapshot as Record<string, unknown> | null;
}

function restoreGeneratedChart(chart: SavedChart): GeneratedBirthChart | null {
  const snapshot = snapshotRecord(chart);
  if (!snapshot || typeof snapshot !== "object") {
    return null;
  }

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
    kpChart: snapshot.kpChart ? (snapshot.kpChart as KpChartResponse) : undefined
  };
}

export default function SavedChartsPage() {
  const { isAuthenticated, refreshUser, token } = useAuth();
  const [charts, setCharts] = useState<SavedChart[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [openErrorByChartId, setOpenErrorByChartId] = useState<Record<string, string>>({});
  const [deleteErrorByChartId, setDeleteErrorByChartId] = useState<Record<string, string>>({});
  const [deletingChartId, setDeletingChartId] = useState<string | null>(null);
  const [editingChartId, setEditingChartId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editErrorByChartId, setEditErrorByChartId] = useState<Record<string, string>>({});
  const [savingEditChartId, setSavingEditChartId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setCharts([]);
      return;
    }

    setIsLoading(true);
    setError("");
    listSavedCharts(token)
      .then(setCharts)
      .catch((caughtError) => {
        const message =
          caughtError instanceof Error ? caughtError.message : "Could not load saved charts.";
        setError(message);
        if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
          void refreshUser();
          setIsAuthOpen(true);
        }
      })
      .finally(() => setIsLoading(false));
  }, [isAuthenticated, refreshUser, token]);

  const handleOpenChart = (chart: SavedChart) => {
    const generatedChart = restoreGeneratedChart(chart);
    if (!generatedChart) {
      setOpenErrorByChartId((current) => ({
        ...current,
        [chart.id]: "This saved chart does not have enough chart data to open."
      }));
      return;
    }

    setOpenErrorByChartId((current) => {
      const next = { ...current };
      delete next[chart.id];
      return next;
    });
    window.sessionStorage.setItem(
      generatedBirthChartStorageKey,
      JSON.stringify(generatedChart)
    );
    window.sessionStorage.setItem(
      openSavedChartStorageKey,
      JSON.stringify({
        savedChartId: chart.id,
        title: chart.title,
        openedAt: new Date().toISOString()
      })
    );
    window.location.href = "/chart-explorer#overview";
  };

  const handleDeleteChart = async (chart: SavedChart) => {
    if (!token || deletingChartId || savingEditChartId) {
      return;
    }

    const shouldDelete = window.confirm(`Delete "${chart.title}"?`);
    if (!shouldDelete) {
      return;
    }

    setDeletingChartId(chart.id);
    setDeleteErrorByChartId((current) => {
      const next = { ...current };
      delete next[chart.id];
      return next;
    });

    try {
      await deleteSavedChart(token, chart.id);
      setCharts((current) => current.filter((item) => item.id !== chart.id));
      setOpenErrorByChartId((current) => {
        const next = { ...current };
        delete next[chart.id];
        return next;
      });
      const openSavedChart = window.sessionStorage.getItem(openSavedChartStorageKey);
      if (openSavedChart?.includes(chart.id)) {
        window.sessionStorage.removeItem(openSavedChartStorageKey);
      }
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Could not delete saved chart.";
      setDeleteErrorByChartId((current) => ({
        ...current,
        [chart.id]: message
      }));
      if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
        void refreshUser();
        setIsAuthOpen(true);
      }
    } finally {
      setDeletingChartId(null);
    }
  };

  const startEditingChart = (chart: SavedChart) => {
    setEditingChartId(chart.id);
    setEditingTitle(chart.title);
    setEditErrorByChartId((current) => {
      const next = { ...current };
      delete next[chart.id];
      return next;
    });
  };

  const cancelEditingChart = () => {
    setEditingChartId(null);
    setEditingTitle("");
  };

  const handleUpdateChartTitle = async (chart: SavedChart) => {
    if (!token || savingEditChartId) {
      return;
    }

    const nextTitle = editingTitle.trim();
    if (!nextTitle) {
      setEditErrorByChartId((current) => ({
        ...current,
        [chart.id]: "Title cannot be blank."
      }));
      return;
    }

    if (nextTitle === chart.title) {
      cancelEditingChart();
      return;
    }

    setSavingEditChartId(chart.id);
    setEditErrorByChartId((current) => {
      const next = { ...current };
      delete next[chart.id];
      return next;
    });

    try {
      const updatedChart = await updateSavedChart(token, chart.id, {
        title: nextTitle
      });
      setCharts((current) =>
        current.map((item) => (item.id === chart.id ? updatedChart : item))
      );
      const openSavedChart = window.sessionStorage.getItem(openSavedChartStorageKey);
      if (openSavedChart?.includes(chart.id)) {
        window.sessionStorage.setItem(
          openSavedChartStorageKey,
          JSON.stringify({
            savedChartId: updatedChart.id,
            title: updatedChart.title,
            openedAt: new Date().toISOString()
          })
        );
      }
      cancelEditingChart();
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Could not update title.";
      setEditErrorByChartId((current) => ({
        ...current,
        [chart.id]: message
      }));
      if (message.includes("401") || message.toLowerCase().includes("not authenticated")) {
        void refreshUser();
        setIsAuthOpen(true);
      }
    } finally {
      setSavingEditChartId(null);
    }
  };

  return (
    <AppLayout
      activeNav="Saved Charts"
      headerOverlap
      subtitle="Return to charts you have saved"
      title="Saved Charts"
    >
      <div className="px-5 pb-6 lg:px-6">
        {!isAuthenticated ? (
          <section className="rounded-xl border border-[#ded9e4] bg-white/92 px-4 py-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[16px] font-extrabold text-[#171035]">
                  Login to view Saved Charts
                </div>
                <p className="mt-1 text-[14px] font-semibold text-[#51486a]">
                  Your saved birth and prashna charts will appear here after login.
                </p>
              </div>
              <button
                className="flex min-h-10 items-center gap-2 rounded-xl bg-[#3510cb] px-4 text-[14px] font-extrabold text-white"
                type="button"
                onClick={() => setIsAuthOpen(true)}
              >
                <LogIn aria-hidden="true" className="h-4 w-4" />
                Login
              </button>
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-[#ded9e4] bg-white p-5 shadow-[0_6px_18px_rgba(52,38,75,0.1)]">
            <div className="mb-4 flex items-center gap-3">
              <Bookmark aria-hidden="true" className="h-5 w-5 text-[#3510cb]" />
              <h2 className="text-xl font-extrabold">Your Saved Charts</h2>
              {isLoading ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : null}
            </div>

            {error ? <div className="text-sm font-semibold text-[#b42318]">{error}</div> : null}

            <div className="grid gap-3">
              {charts.map((chart) => (
                <article
                  className="rounded-lg border border-[#ded9e4] bg-[#fbf8fb] p-4 shadow-[0_4px_14px_rgba(52,38,75,0.06)]"
                  key={chart.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {editingChartId === chart.id ? (
                        <div>
                          <div className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                            {chartModeLabel(chart)}
                          </div>
                          <input
                            aria-label="Saved chart title"
                            className="mt-1 min-h-10 w-full rounded-md border border-[#c8bfd4] bg-white px-3 text-lg font-extrabold text-[#100943] outline-none focus:border-[#3510cb]"
                            disabled={savingEditChartId === chart.id}
                            maxLength={160}
                            value={editingTitle}
                            onChange={(event) => setEditingTitle(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void handleUpdateChartTitle(chart);
                              }
                              if (event.key === "Escape") {
                                event.preventDefault();
                                cancelEditingChart();
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <button
                          className="block w-full cursor-pointer text-left"
                          type="button"
                          onClick={() => handleOpenChart(chart)}
                        >
                        <div className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
                          {chartModeLabel(chart)}
                        </div>
                        <h3 className="mt-1 text-lg font-extrabold">{chart.title}</h3>
                        </button>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#51486a]">
                        Saved {new Date(chart.created_at).toLocaleDateString()}
                      </div>
                      {editingChartId === chart.id ? (
                        <>
                          <button
                            aria-label={`Save title for ${chart.title}`}
                            className="grid h-9 w-9 place-items-center rounded-md border border-[#d5e7da] bg-white text-[#157347] hover:bg-[#e9f8ef] disabled:cursor-wait disabled:opacity-65"
                            disabled={savingEditChartId !== null}
                            title="Save title"
                            type="button"
                            onClick={() => void handleUpdateChartTitle(chart)}
                          >
                            {savingEditChartId === chart.id ? (
                              <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                            ) : (
                              <Check aria-hidden="true" className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            aria-label={`Cancel editing ${chart.title}`}
                            className="grid h-9 w-9 place-items-center rounded-md border border-[#e3d7df] bg-white text-[#51486a] hover:bg-[#f4eef5] disabled:opacity-65"
                            disabled={savingEditChartId !== null}
                            title="Cancel edit"
                            type="button"
                            onClick={cancelEditingChart}
                          >
                            <X aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          aria-label={`Edit ${chart.title}`}
                          className="grid h-9 w-9 place-items-center rounded-md border border-[#ded9e4] bg-white text-[#3510cb] hover:bg-[#f5f1fa] disabled:opacity-65"
                          disabled={deletingChartId !== null || savingEditChartId !== null}
                          title="Edit title"
                          type="button"
                          onClick={() => startEditingChart(chart)}
                        >
                          <Edit3 aria-hidden="true" className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        aria-label={`Delete ${chart.title}`}
                        className="grid h-9 w-9 place-items-center rounded-md border border-[#e3d7df] bg-white text-[#b42318] hover:bg-[#fff3f0] disabled:cursor-wait disabled:opacity-65"
                        disabled={deletingChartId !== null || savingEditChartId !== null}
                        title="Delete saved chart"
                        type="button"
                        onClick={() => void handleDeleteChart(chart)}
                      >
                        {deletingChartId === chart.id ? (
                          <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 aria-hidden="true" className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    className="mt-3 block w-full cursor-pointer text-left"
                    type="button"
                    onClick={() => handleOpenChart(chart)}
                  >
                  <div className="grid gap-2 text-sm font-semibold text-[#51486a] md:grid-cols-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <CalendarDays aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3510cb]" />
                      <span>{formatChartDate(chart)}</span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#3510cb]" />
                      <span className="truncate">{chart.location.name}</span>
                    </div>
                  </div>

                  {chart.person_name ? (
                    <div className="mt-2 text-sm font-bold text-[#726884]">
                      {chart.person_name}
                    </div>
                  ) : null}
                  <div className="mt-1 text-xs font-bold text-[#726884]">
                    Updated {new Date(chart.updated_at).toLocaleString()}
                  </div>
                  </button>
                  {openErrorByChartId[chart.id] ? (
                    <div className="mt-3 rounded-md border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2 text-sm font-semibold text-[#b42318]">
                      {openErrorByChartId[chart.id]}
                    </div>
                  ) : null}
                  {deleteErrorByChartId[chart.id] ? (
                    <div className="mt-3 rounded-md border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2 text-sm font-semibold text-[#b42318]">
                      {deleteErrorByChartId[chart.id]}
                    </div>
                  ) : null}
                  {editErrorByChartId[chart.id] ? (
                    <div className="mt-3 rounded-md border border-[#f0c9c2] bg-[#fff3f0] px-3 py-2 text-sm font-semibold text-[#b42318]">
                      {editErrorByChartId[chart.id]}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>

            {!isLoading && charts.length === 0 ? (
              <div className="text-sm font-semibold text-[#51486a]">
                No saved charts yet.
              </div>
            ) : null}
          </section>
        )}
      </div>

      {isAuthOpen ? <AuthModal onClose={() => setIsAuthOpen(false)} /> : null}
    </AppLayout>
  );
}
