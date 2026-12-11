import { useMemo, useState } from "react";

type HouseAssignmentMode = "rashi" | "bhava";

type NatalHouse = {
  houseNumber: number;
  label?: string;
  sign?: string;
  planets: string[];
};

type TransitPlanet = {
  name: string;
  shortName: string;
  sign: string;
  longitude: number;
  natalHouse: number;
  retrograde?: boolean;
  starLord?: string;
  subLord?: string;
};

const houseLabels: Record<number, string> = {
  1: "Identity",
  2: "Wealth",
  3: "Effort",
  4: "Home",
  5: "Creativity",
  6: "Service",
  7: "Partnership",
  8: "Transformation",
  9: "Fortune",
  10: "Career",
  11: "Gains",
  12: "Foreign"
};

const planetSeed = [
  ["Sun", "Su", 238.5, 0.99, "Saturn", "Mercury"],
  ["Moon", "Mo", 76.2, 13.18, "Venus", "Jupiter"],
  ["Mars", "Ma", 92.4, 0.52, "Rahu", "Venus"],
  ["Mercury", "Me", 225.2, 1.18, "Jupiter", "Moon"],
  ["Jupiter", "Ju", 65.3, 0.08, "Mercury", "Venus"],
  ["Venus", "Ve", 190.7, 1.1, "Saturn", "Jupiter"],
  ["Saturn", "Sa", 348.2, 0.03, "Moon", "Rahu"],
  ["Rahu", "Ra", 335.4, -0.05, "Mars", "Saturn"],
  ["Ketu", "Ke", 155.4, -0.05, "Venus", "Mercury"]
] as const;

const signs = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces"
];

function addDays(dateString: string, days: number) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days, 12));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(
    date.getUTCDate()
  ).padStart(2, "0")}`;
}

function shortDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC"
  });
}

function weekday(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-GB", {
    weekday: "short",
    timeZone: "UTC"
  });
}

function formatLongitude(longitude: number) {
  const degree = ((longitude % 30) + 30) % 30;
  const whole = Math.floor(degree);
  const minutes = Math.round((degree - whole) * 60);
  return `${String(minutes === 60 ? whole + 1 : whole).padStart(2, "0")}° ${String(
    minutes === 60 ? 0 : minutes
  ).padStart(2, "0")}′`;
}

function makeDemoSnapshot(localDate: string, localTime: string, mode: HouseAssignmentMode) {
  const [year, month, day] = localDate.split("-").map(Number);
  const [hour, minute] = localTime.split(":").map(Number);
  const days =
    (Date.UTC(year, month - 1, day, hour, minute) - Date.UTC(2026, 11, 1, 12)) /
    86_400_000;

  return planetSeed.map(([name, shortName, baseLongitude, rate, starLord, subLord]) => {
    let longitude = baseLongitude + rate * days;
    if (name === "Mercury") longitude += 1.15 * Math.sin(days / 28);
    if (name === "Venus") longitude += 0.75 * Math.sin(days / 43);
    longitude = ((longitude % 360) + 360) % 360;
    const signIndex = Math.floor(longitude / 30);
    const natalHouse =
      mode === "rashi"
        ? signIndex + 1
        : (Math.floor(((longitude - 6 + 360) % 360) / 30) % 12) + 1;

    return {
      name,
      shortName,
      sign: signs[signIndex],
      longitude,
      natalHouse,
      retrograde:
        name === "Rahu" ||
        name === "Ketu" ||
        (name === "Mercury" && Math.cos(days / 28) < -0.3),
      starLord,
      subLord
    };
  });
}

const natalHouses: NatalHouse[] = [
  { houseNumber: 1, label: "Self", sign: "Aries", planets: ["Asc", "Mo"] },
  { houseNumber: 2, label: "Wealth", sign: "Taurus", planets: ["Ra"] },
  { houseNumber: 3, label: "Effort", sign: "Gemini", planets: ["Ju"] },
  { houseNumber: 4, label: "Home", sign: "Cancer", planets: [] },
  { houseNumber: 5, label: "Creativity", sign: "Leo", planets: ["Ve", "Me"] },
  { houseNumber: 6, label: "Service", sign: "Virgo", planets: ["Ke"] },
  { houseNumber: 7, label: "Partnership", sign: "Libra", planets: [] },
  { houseNumber: 8, label: "Transformation", sign: "Scorpio", planets: ["Su", "Ma"] },
  { houseNumber: 9, label: "Fortune", sign: "Sagittarius", planets: [] },
  { houseNumber: 10, label: "Career", sign: "Capricorn", planets: ["Sa"] },
  { houseNumber: 11, label: "Gains", sign: "Aquarius", planets: [] },
  { houseNumber: 12, label: "Foreign", sign: "Pisces", planets: [] }
];

export function TransitHouseTimeline() {
  const [startDate, setStartDate] = useState("2026-12-01");
  const [snapshotTime, setSnapshotTime] = useState("12:00");
  const [daysVisible, setDaysVisible] = useState(5);
  const [houseAssignment, setHouseAssignment] = useState<HouseAssignmentMode>("rashi");
  const [showNatal, setShowNatal] = useState(true);
  const [showEmpty, setShowEmpty] = useState(true);
  const [selected, setSelected] = useState<{ date: string; planet: string } | null>(null);

  const dates = useMemo(
    () => Array.from({ length: daysVisible }, (_, index) => addDays(startDate, index)),
    [daysVisible, startDate]
  );
  const snapshots = useMemo(
    () =>
      Object.fromEntries(
        dates.map((date) => [date, makeDemoSnapshot(date, snapshotTime, houseAssignment)])
      ) as Record<string, TransitPlanet[]>,
    [dates, houseAssignment, snapshotTime]
  );
  const selectedPlanet = selected
    ? snapshots[selected.date]?.find((planet) => planet.name === selected.planet)
    : snapshots[dates[0]]?.[0];

  return (
    <section className="space-y-5 rounded-2xl border border-[#e4dfea] bg-[#f8f5fb] p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8e0f2] bg-white px-4 py-3">
        <div>
          <h2 className="text-[24px] font-extrabold tracking-[-0.01em] text-[#100943]">
            Transit House Timeline
          </h2>
          <p className="mt-1 text-[13px] font-semibold text-[#66577d]">
            My Birth Chart · Bengaluru, Karnataka, India · IST
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-[#eee8ff] px-3 py-1 text-[11px] font-extrabold text-[#4b229d]">
            NATAL CHART FIXED
          </span>
          <span className="rounded-full bg-[#fff4d8] px-3 py-1 text-[11px] font-extrabold text-[#986400]">
            DEMO DATA
          </span>
        </div>
      </header>

      <div className="rounded-xl border border-[#e8e0f2] bg-white p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 text-[11px] font-extrabold uppercase tracking-wide text-[#5b21b6]">
              First visible date
              <input
                className="rounded-lg border border-[#ded6e8] px-3 py-2 text-[13px] font-semibold normal-case text-[#171035] outline-none focus:border-[#6a39ba]"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-[11px] font-extrabold uppercase tracking-wide text-[#5b21b6]">
              Snapshot time
              <input
                className="rounded-lg border border-[#ded6e8] px-3 py-2 text-[13px] font-semibold normal-case text-[#171035] outline-none focus:border-[#6a39ba]"
                type="time"
                value={snapshotTime}
                onChange={(event) => setSnapshotTime(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-[11px] font-extrabold uppercase tracking-wide text-[#5b21b6]">
              House assignment
              <select
                className="rounded-lg border border-[#ded6e8] bg-white px-3 py-2 text-[13px] font-semibold normal-case text-[#171035] outline-none focus:border-[#6a39ba]"
                value={houseAssignment}
                onChange={(event) => setHouseAssignment(event.target.value as HouseAssignmentMode)}
              >
                <option value="rashi">Rashi houses</option>
                <option value="bhava">Bhava Chalit houses</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-lg border border-[#d8c9ec] bg-white px-4 py-2 text-[13px] font-extrabold text-[#5b21b6]"
              type="button"
              onClick={() => setStartDate(addDays(startDate, -1))}
            >
              Earlier day
            </button>
            <button
              className="rounded-lg bg-[#5b21b6] px-4 py-2 text-[13px] font-extrabold text-white"
              type="button"
              onClick={() => setStartDate("2026-12-01")}
            >
              Today
            </button>
            <button
              className="rounded-lg border border-[#d8c9ec] bg-white px-4 py-2 text-[13px] font-extrabold text-[#5b21b6]"
              type="button"
              onClick={() => setStartDate(addDays(startDate, 1))}
            >
              Later day
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[19px] font-extrabold text-[#100943]">House x Date Matrix</h3>
            <p className="text-[13px] font-medium text-[#66577d]">
              Fixed natal house rows with daily transit markers.
            </p>
          </div>
          <div className="flex gap-3 text-[12px] font-semibold text-[#66577d]">
            <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#d7c5ff]" />Natal</span>
            <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#f6b63b]" />Transit</span>
            <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-[#5b21b6]" />Selected</span>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#e8e0f2] bg-white p-2">
          <div className="overflow-auto rounded-lg border border-[#eee8f3]">
            <table className="w-full min-w-[780px] table-fixed border-collapse text-center text-[12px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-20 w-[118px] border-b border-r border-[#e8e0f2] bg-[#f3eff8] px-3 py-4 text-left font-extrabold text-[#4b229d]">
                    HOUSE
                  </th>
                  {showNatal ? (
                    <th className="w-[110px] border-b border-r border-[#e8e0f2] bg-[#eee8ff] px-3 py-4 font-extrabold text-[#4b229d]">
                      NATAL
                    </th>
                  ) : null}
                  {dates.map((date) => (
                    <th className="border-b border-r border-[#e8e0f2] bg-[#f3eff8] px-3 py-3" key={date}>
                      <span className="block text-[14px] font-extrabold text-[#171035]">
                        {shortDate(date)}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold text-[#6c5f80]">
                        {weekday(date)} · {date.slice(0, 4)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {natalHouses.map((house) => (
                  <tr key={house.houseNumber}>
                    <td className="sticky left-0 z-10 border-b border-r border-[#e8e0f2] bg-[#fbf9fd] px-3 py-4 text-left">
                      <span className="block font-extrabold text-[#171035]">
                        House {house.houseNumber}
                      </span>
                      <span className="mt-1 block text-[11px] font-semibold text-[#6c5f80]">
                        {house.label ?? houseLabels[house.houseNumber]}
                      </span>
                    </td>
                    {showNatal ? (
                      <td className="border-b border-r border-[#e8e0f2] bg-[#faf7fd] px-2 py-2">
                        <div className="flex min-h-11 flex-wrap items-center justify-center gap-1">
                          {house.planets.length ? (
                            house.planets.map((planet) => (
                              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-[#cdb8f0] bg-[#eee8ff] px-1.5 text-[11px] font-extrabold text-[#5b21b6]" key={planet}>
                                {planet}
                              </span>
                            ))
                          ) : (
                            <span className="text-[#c8bed4]">-</span>
                          )}
                        </div>
                      </td>
                    ) : null}
                    {dates.map((date) => {
                      const planets = snapshots[date].filter(
                        (planet) => planet.natalHouse === house.houseNumber
                      );
                      return (
                        <td className="h-[68px] border-b border-r border-[#e8e0f2] px-1 py-1" key={date}>
                          <div className="flex min-h-13 flex-wrap items-center justify-center gap-1">
                            {planets.length ? (
                              planets.map((planet) => {
                                const active =
                                  selected?.date === date && selected.planet === planet.name;
                                return (
                                  <button
                                    className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-1.5 text-[11px] font-extrabold transition ${
                                      active
                                        ? "border-[#5b21b6] bg-[#5b21b6] text-white ring-2 ring-[#d9c8ff]"
                                        : "border-[#f0c56d] bg-[#fff5da] text-[#9a6400] hover:border-[#8b5bd6]"
                                    }`}
                                    key={planet.name}
                                    title={`${planet.name} · ${planet.sign} · ${formatLongitude(planet.longitude)}`}
                                    type="button"
                                    onClick={() => setSelected({ date, planet: planet.name })}
                                  >
                                    {planet.shortName}
                                    {planet.retrograde ? " R" : ""}
                                  </button>
                                );
                              })
                            ) : showEmpty ? (
                              <span className="text-[#d8d1df]">-</span>
                            ) : null}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#e8e0f2] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[12px] font-extrabold uppercase tracking-wide text-[#5b21b6]">
                Selected Transit
              </div>
              <h3 className="mt-1 text-[21px] font-extrabold text-[#100943]">
                {selectedPlanet?.name ?? "Select a planet"}
              </h3>
            </div>
            {selectedPlanet ? (
              <span className="rounded-full bg-[#fff5da] px-3 py-1 text-[12px] font-extrabold text-[#9a6400]">
                Natal House {selectedPlanet.natalHouse}
              </span>
            ) : null}
          </div>
          {selectedPlanet ? (
            <div className="mt-4 grid grid-cols-2 gap-x-5">
              {[
                ["Sign", selectedPlanet.sign],
                ["Longitude", formatLongitude(selectedPlanet.longitude)],
                ["Motion", selectedPlanet.retrograde ? "Retrograde" : "Direct"],
                ["Star Lord", selectedPlanet.starLord ?? "-"],
                ["Sub Lord", selectedPlanet.subLord ?? "-"],
                ["Snapshot", snapshotTime]
              ].map(([label, value]) => (
                <div className="flex justify-between gap-3 border-b border-[#eee8f3] py-3 text-[13px]" key={label}>
                  <span className="font-semibold text-[#66577d]">{label}</span>
                  <strong className="text-right text-[#171035]">{value}</strong>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-[#e8e0f2] bg-white p-5">
          <h3 className="text-[19px] font-extrabold text-[#100943]">Display Options</h3>
          <div className="mt-4 space-y-3 text-[14px] font-semibold text-[#21163d]">
            <label className="flex items-center gap-2">
              <input
                checked={showNatal}
                className="accent-[#5b21b6]"
                type="checkbox"
                onChange={(event) => setShowNatal(event.target.checked)}
              />
              Show natal placements
            </label>
            <label className="flex items-center gap-2">
              <input
                checked={showEmpty}
                className="accent-[#5b21b6]"
                type="checkbox"
                onChange={(event) => setShowEmpty(event.target.checked)}
              />
              Show empty cells
            </label>
            <label className="flex items-center gap-3">
              Visible dates
              <select
                className="ml-auto rounded-lg border border-[#ded6e8] bg-white px-3 py-2"
                value={daysVisible}
                onChange={(event) => setDaysVisible(Number(event.target.value))}
              >
                <option value={5}>5 days</option>
                <option value={7}>7 days</option>
                <option value={10}>10 days</option>
              </select>
            </label>
          </div>
          <p className="mt-4 text-[12px] font-medium leading-relaxed text-[#746781]">
            Demo values are synthetic and intended only to preview the transit timeline UI.
          </p>
        </section>
      </div>
    </section>
  );
}
