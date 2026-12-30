import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  RotateCcw,
  X
} from "lucide-react";

type TimelinePeriod = "Today" | "Monthly" | "Yearly";

type PlanetDefinition = {
  name: string;
  shortName: string;
  signDays: number;
  startingSign: number;
  startingProgress: number;
  direction?: 1 | -1;
};

type TransitSegment = {
  id: string;
  planet: string;
  sign: string;
  signIndex: number;
  house: number;
  start: number;
  end: number;
  motion: "Direct" | "Retrograde";
};

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
] as const;

/** Shared sign colours: colour identifies the occupied Rashi, row label identifies the planet. */
const SIGN_COLOURS = [
  "#D77B62", "#45A6AE", "#9473C7", "#D6AD3D",
  "#48A58E", "#6E91C8", "#B49D82", "#C96F75",
  "#9A79B9", "#D5A747", "#4D9B9B", "#829F79"
];

const PLANETS: PlanetDefinition[] = [
  { name: "Sun", shortName: "Su", signDays: 30.44, startingSign: 8, startingProgress: 0.12 },
  { name: "Moon", shortName: "Mo", signDays: 2.30, startingSign: 9, startingProgress: 0.28 },
  { name: "Mars", shortName: "Ma", signDays: 57.20, startingSign: 3, startingProgress: 0.18 },
  { name: "Mercury", shortName: "Me", signDays: 27.00, startingSign: 8, startingProgress: 0.46 },
  { name: "Jupiter", shortName: "Ju", signDays: 365.00, startingSign: 1, startingProgress: 0.35 },
  { name: "Venus", shortName: "Ve", signDays: 29.50, startingSign: 7, startingProgress: 0.62 },
  { name: "Saturn", shortName: "Sa", signDays: 913.00, startingSign: 11, startingProgress: 0.22 },
  { name: "Rahu", shortName: "Ra", signDays: 548.00, startingSign: 10, startingProgress: 0.58, direction: -1 },
  { name: "Ketu", shortName: "Ke", signDays: 548.00, startingSign: 4, startingProgress: 0.58, direction: -1 }
];

/**
 * Preview-only interval builder.
 * Replace this with intervals derived from data/all_lahiri.csv and the active
 * chart's house mapping. The shape keeps that integration separate from rendering.
 */
function buildPreviewSegments(planet: PlanetDefinition, start: Date, end: Date): TransitSegment[] {
  const millisecondsPerDay = 86_400_000;
  const anchor = Date.UTC(2026, 0, 1);
  const direction = planet.direction ?? 1;
  const speed = direction / planet.signDays;
  const startProgress =
    planet.startingSign + planet.startingProgress +
    ((start.getTime() - anchor) / millisecondsPerDay) * speed;

  const segments: TransitSegment[] = [];
  let cursor = start.getTime();
  let progress = startProgress;
  let guard = 0;

  while (cursor < end.getTime() && guard < 1000) {
    const signIndex = ((Math.floor(progress) % 12) + 12) % 12;
    const nextBoundary = direction > 0 ? Math.floor(progress) + 1 : Math.ceil(progress) - 1;
    const daysToBoundary = (nextBoundary - progress) / speed;
    const boundaryTime = cursor + Math.max(0.0001, daysToBoundary) * millisecondsPerDay;
    const segmentEnd = Math.min(end.getTime(), boundaryTime);

    // Aries-rising placeholder solely to demonstrate the house field in the UI.
    // Production house placement must come from the selected natal chart.
    const previewHouse = signIndex + 1;

    segments.push({
      id: planet.name + "-" + cursor,
      planet: planet.name,
      sign: SIGNS[signIndex],
      signIndex,
      house: previewHouse,
      start: cursor,
      end: segmentEnd,
      motion: direction < 0 ? "Retrograde" : "Direct"
    });

    cursor = segmentEnd;
    progress = startProgress + ((cursor - start.getTime()) / millisecondsPerDay) * speed;
    guard += 1;
  }

  return segments;
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

function getRange(period: TimelinePeriod, selectedDate: string) {
  const selected = parseLocalDate(selectedDate);
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const day = selected.getDate();

  if (period === "Today") {
    return {
      start: new Date(year, month, day, 0, 0, 0, 0),
      end: new Date(year, month, day + 1, 0, 0, 0, 0)
    };
  }
  if (period === "Monthly") {
    return {
      start: new Date(year, month, 1, 0, 0, 0, 0),
      end: new Date(year, month + 1, 1, 0, 0, 0, 0)
    };
  }
  return {
    start: new Date(year, 0, 1, 0, 0, 0, 0),
    end: new Date(year + 1, 0, 1, 0, 0, 0, 0)
  };
}

function formatMoment(timestamp: number): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  }).format(new Date(timestamp));
}

function periodTitle(period: TimelinePeriod, selectedDate: string): string {
  const selected = parseLocalDate(selectedDate);
  if (period === "Today") {
    return selected.toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }
  if (period === "Monthly") {
    return selected.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  }
  return String(selected.getFullYear());
}

function defaultPlanets(period: TimelinePeriod): string[] {
  if (period === "Today") return ["Moon", "Sun"];
  if (period === "Monthly") return ["Moon", "Sun", "Jupiter"];
  return ["Sun", "Jupiter", "Saturn"];
}

function moveDate(value: string, period: TimelinePeriod, amount: number): string {
  const date = parseLocalDate(value);
  if (period === "Today") date.setDate(date.getDate() + amount);
  if (period === "Monthly") date.setMonth(date.getMonth() + amount, 1);
  if (period === "Yearly") date.setFullYear(date.getFullYear() + amount, 0, 1);
  return localDateString(date);
}

export function TransitHouseTimeline() {
  const [period, setPeriod] = useState<TimelinePeriod>("Today");
  const [selectedDate, setSelectedDate] = useState(() => localDateString(new Date()));
  const [selectedPlanets, setSelectedPlanets] = useState<string[]>(() => defaultPlanets("Today"));
  const [isPlanetPickerOpen, setIsPlanetPickerOpen] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<TransitSegment | null>(null);

  const range = useMemo(() => getRange(period, selectedDate), [period, selectedDate]);
  const visiblePlanets = useMemo(
    () => PLANETS.filter((planet) => selectedPlanets.includes(planet.name)),
    [selectedPlanets]
  );
  const timeline = useMemo(
    () => visiblePlanets.map((planet) => ({
      planet,
      segments: buildPreviewSegments(planet, range.start, range.end)
    })),
    [range.end, range.start, visiblePlanets]
  );

  const changePeriod = (nextPeriod: TimelinePeriod) => {
    setPeriod(nextPeriod);
    setSelectedPlanets(defaultPlanets(nextPeriod));
    setSelectedSegment(null);
    setIsPlanetPickerOpen(false);
  };

  const changeDate = (value: string) => {
    if (!value) return;
    setSelectedDate(value);
    setSelectedSegment(null);
  };

  const changeYear = (value: string) => {
    if (!/^\\d{4}$/.test(value)) return;
    changeDate(value + "-01-01");
  };

  const togglePlanet = (planetName: string) => {
    setSelectedPlanets((current) =>
      current.includes(planetName)
        ? current.filter((name) => name !== planetName)
        : [...current, planetName]
    );
    setSelectedSegment(null);
  };

  const selectedDateValue = parseLocalDate(selectedDate);
  const periodHeading =
    period === "Today"
      ? "Today's planetary movement"
      : period === "Monthly"
        ? "Monthly planetary movement"
        : "Yearly planetary movement";

  return (
    <section className="space-y-4 rounded-2xl border border-[#e4dfea] bg-[#f8f5fb] p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)] sm:p-5">
      <header className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#e8e0f2] bg-white px-4 py-4">
        <div>
          <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#100943] sm:text-[24px]">
            Planetary Timeline
          </h2>
          <p className="mt-1 text-[13px] font-medium text-[#66577d]">
            Track how planets move through the Rashis over time.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full bg-[#fff4d8] px-3 py-1 text-[11px] font-extrabold text-[#986400]">
          PREVIEW DATA
        </span>
      </header>

      <div className="grid grid-cols-3 rounded-xl bg-[#eeeaf3] p-1">
        {(["Today", "Monthly", "Yearly"] as TimelinePeriod[]).map((item) => (
          <button
            aria-pressed={period === item}
            className={"min-h-10 rounded-lg px-2 text-[13px] font-extrabold transition sm:text-[14px] " +
              (period === item
                ? "bg-white text-[#4b229d] shadow-[0_2px_8px_rgba(41,28,69,0.10)]"
                : "text-[#66577d] hover:bg-white/60")}
            key={item}
            type="button"
            onClick={() => changePeriod(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#e8e0f2] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[17px] font-extrabold text-[#100943]">{periodHeading}</h3>
            <p className="mt-1 text-[12px] font-medium text-[#746781]">
              {period === "Today"
                ? "View the planetary movement for a selected day."
                : period === "Monthly"
                  ? "View Rashi transitions across the selected month."
                  : "View the longer planetary cycles across the selected year."}
            </p>
          </div>
          <span className="rounded-full bg-[#f3eff8] px-3 py-1 text-[12px] font-bold text-[#5b21b6]">
            {selectedPlanets.length} {selectedPlanets.length === 1 ? "planet" : "planets"}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              aria-label="Previous period"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#ded6e8] text-[#5b21b6] transition hover:bg-[#f7f2fc]"
              type="button"
              onClick={() => changeDate(moveDate(selectedDate, period, -1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <label className="flex min-h-9 items-center gap-2 rounded-lg border border-[#ded6e8] px-3 text-[13px] font-bold text-[#24163d]">
              <CalendarDays className="h-4 w-4 text-[#7652ad]" />
              {period === "Today" ? (
                <input
                  aria-label="Select date"
                  className="w-[145px] bg-transparent outline-none"
                  type="date"
                  value={selectedDate}
                  onChange={(event) => changeDate(event.target.value)}
                />
              ) : period === "Monthly" ? (
                <input
                  aria-label="Select month"
                  className="w-[130px] bg-transparent outline-none"
                  type="month"
                  value={selectedDate.slice(0, 7)}
                  onChange={(event) => changeDate(event.target.value + "-01")}
                />
              ) : (
                <input
                  aria-label="Select year"
                  className="w-[76px] bg-transparent outline-none"
                  type="number"
                  min="1900"
                  max="2200"
                  value={selectedDateValue.getFullYear()}
                  onChange={(event) => changeYear(event.target.value)}
                />
              )}
            </label>

            <button
              aria-label="Next period"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[#ded6e8] text-[#5b21b6] transition hover:bg-[#f7f2fc]"
              type="button"
              onClick={() => changeDate(moveDate(selectedDate, period, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            className="rounded-lg px-3 py-2 text-[12px] font-extrabold text-[#5b21b6] transition hover:bg-[#f4eefb]"
            type="button"
            onClick={() => changeDate(localDateString(new Date()))}
          >
            Go to current {period === "Today" ? "day" : period === "Monthly" ? "month" : "year"}
          </button>
        </div>

        <p className="mt-2 text-[12px] font-semibold text-[#746781]">
          Showing {periodTitle(period, selectedDate)}
        </p>
      </div>

      <div className="rounded-xl border border-[#e8e0f2] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[17px] font-extrabold text-[#100943]">Planetary movement</h3>
            <p className="mt-1 text-[12px] font-medium text-[#746781]">
              Hover over a segment to inspect its transit details.
            </p>
          </div>
          <button
            aria-expanded={isPlanetPickerOpen}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#d8c9ec] bg-[#fbf9fd] px-3 text-[12px] font-extrabold text-[#5b21b6] transition hover:bg-[#f5effc]"
            type="button"
            onClick={() => setIsPlanetPickerOpen((open) => !open)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add planets
          </button>
        </div>

        {isPlanetPickerOpen ? (
          <div className="mt-3 rounded-lg border border-[#e8e0f2] bg-[#fbf9fd] p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[12px] font-extrabold text-[#4b229d]">Choose planets to display</span>
              <button
                aria-label="Close planet selector"
                className="rounded p-1 text-[#746781] hover:bg-white"
                type="button"
                onClick={() => setIsPlanetPickerOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PLANETS.map((planet) => {
                const checked = selectedPlanets.includes(planet.name);
                return (
                  <label
                    className={"flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-[12px] font-bold transition " +
                      (checked
                        ? "border-[#c8b4e6] bg-[#f1eafe] text-[#4b229d]"
                        : "border-[#e8e0f2] bg-white text-[#66577d] hover:border-[#c8b4e6]")}
                    key={planet.name}
                  >
                    <input
                      checked={checked}
                      className="h-3.5 w-3.5 accent-[#5b21b6]"
                      type="checkbox"
                      onChange={() => togglePlanet(planet.name)}
                    />
                    {planet.name}
                  </label>
                );
              })}
            </div>
            <div className="mt-3 flex justify-end">
              <button
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-extrabold text-[#5b21b6] hover:bg-white"
                type="button"
                onClick={() => {
                  setSelectedPlanets(defaultPlanets(period));
                  setSelectedSegment(null);
                }}
              >
                <RotateCcw className="h-3 w-3" />
                Reset defaults
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-5 space-y-4">
          {timeline.length ? (
            timeline.map(({ planet, segments }) => (
              <div
                className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-4"
                key={planet.name}
              >
                <div className="text-[13px] font-extrabold text-[#24163d] sm:text-[14px]">
                  {planet.name}
                </div>
                <div aria-label={planet.name + " transit segments"} className="flex min-w-0 items-center gap-[3px]">
                  {segments.map((segment) => {
                    const duration = Math.max(0.001, segment.end - segment.start);
                    const flexBasis = (duration / (range.end.getTime() - range.start.getTime())) * 100;
                    const isSelected = selectedSegment?.id === segment.id;

                    return (
                      <div
                        className="group relative min-w-0"
                        key={segment.id}
                        style={{ flex: flexBasis + " 1 0%" }}
                      >
                        <button
                          aria-label={planet.name + " in " + segment.sign + ", " +
                            formatMoment(segment.start) + " to " + formatMoment(segment.end)}
                          className={"block h-[14px] w-full rounded-full outline-none transition hover:brightness-95 focus-visible:ring-2 focus-visible:ring-[#5b21b6] focus-visible:ring-offset-2 " +
                            (isSelected ? "ring-2 ring-[#5b21b6] ring-offset-2" : "")}
                          style={{ backgroundColor: SIGN_COLOURS[segment.signIndex] }}
                          type="button"
                          onClick={() => setSelectedSegment(segment)}
                        />
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 hidden w-[220px] -translate-x-1/2 rounded-xl border border-[#ded6e8] bg-white p-3 text-left shadow-[0_12px_30px_rgba(41,28,69,0.18)] group-hover:block group-focus-within:block">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#746781]">
                              {planet.name} transit
                            </span>
                            <span className="rounded-full bg-[#fff4d8] px-2 py-0.5 text-[9px] font-extrabold text-[#986400]">
                              PREVIEW
                            </span>
                          </div>
                          <div className="mt-1 text-[16px] font-extrabold text-[#24163d]">{segment.sign}</div>
                          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                            <div>
                              <span className="block text-[#877b94]">House*</span>
                              <strong className="text-[#24163d]">{segment.house}</strong>
                            </div>
                            <div>
                              <span className="block text-[#877b94]">Motion</span>
                              <strong className="text-[#24163d]">{segment.motion}</strong>
                            </div>
                            <div className="col-span-2">
                              <span className="block text-[#877b94]">In</span>
                              <strong className="text-[#24163d]">{formatMoment(segment.start)}</strong>
                            </div>
                            <div className="col-span-2">
                              <span className="block text-[#877b94]">Out</span>
                              <strong className="text-[#24163d]">{formatMoment(segment.end)}</strong>
                            </div>
                          </div>
                          <p className="mt-2 border-t border-[#eee8f3] pt-2 text-[10px] leading-relaxed text-[#877b94]">
                            *House is illustrative until linked to the selected birth chart.
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-[#d9cde8] bg-[#fbf9fd] px-4 py-8 text-center">
              <p className="text-[13px] font-bold text-[#4b229d]">No planets selected</p>
              <p className="mt-1 text-[12px] text-[#746781]">
                Add one or more planets to display their transit timeline.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-start gap-2 border-t border-[#eee8f3] pt-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8065a6]" />
          <p className="text-[11px] leading-relaxed text-[#746781]">
            Colour changes indicate Rashi transitions. Segment widths represent time spent in each Rashi. This screen currently uses illustrative preview intervals; live Lahiri transit events and natal-house placement still need to be connected.
          </p>
        </div>
      </div>

      {selectedSegment ? (
        <div className="rounded-xl border border-[#d9c9ef] bg-white p-4 shadow-[0_4px_12px_rgba(41,28,69,0.05)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-[#7652ad]">
                Selected transit · Preview
              </p>
              <h3 className="mt-1 text-[18px] font-extrabold text-[#100943]">
                {selectedSegment.planet} in {selectedSegment.sign}
              </h3>
            </div>
            <button
              aria-label="Close selected transit details"
              className="rounded-lg p-1.5 text-[#746781] hover:bg-[#f4eff9]"
              type="button"
              onClick={() => setSelectedSegment(null)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#877b94]">House*</span>
              <strong className="text-[13px] text-[#24163d]">{selectedSegment.house}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#877b94]">Motion</span>
              <strong className="text-[13px] text-[#24163d]">{selectedSegment.motion}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#877b94]">Entered</span>
              <strong className="text-[13px] text-[#24163d]">{formatMoment(selectedSegment.start)}</strong>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase text-[#877b94]">Exits</span>
              <strong className="text-[13px] text-[#24163d]">{formatMoment(selectedSegment.end)}</strong>
            </div>
          </div>
          <p className="mt-3 text-[10px] text-[#877b94]">
            *The displayed house is a placeholder and will be calculated from the active natal chart.
          </p>
        </div>
      ) : null}
    </section>
  );
}
