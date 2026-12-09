#!/usr/bin/env python3
"""Generate planetary Rashi/Nakshatra transition events using PyJHora.

Example (run inside SoHam's backend virtual environment):

    backend/.venv/bin/python backend/app/util/scripts/generate_transit_events.py \
        --start-date 2026-01-01 \
        --end-date 2027-12-31 \
        --planets Jupiter \
        --ayanamsa LAHIRI \
        --output data/jupiter_lahiri.csv

The input dates are inclusive calendar dates in --timezone. Calculations and
CSV timestamps are UTC. One CSV row is written for each planet whenever its
sidereal Nakshatra or Rashi changes. Retrograde crossings are retained.
"""

from __future__ import annotations

import argparse
import csv
import math
import sys
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


SIGNS = (
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
)

NAKSHATRAS = (
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
    "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha",
    "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha",
    "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada",
    "Uttara Bhadrapada", "Revati",
)

NAKSHATRA_WIDTH = 360.0 / 27.0       # 13 degrees, 20 minutes
PADA_WIDTH = NAKSHATRA_WIDTH / 4.0   # 3 degrees, 20 minutes
SIGN_WIDTH = 30.0

# PyJHora constants are preferred over hard-coded Swiss Ephemeris IDs.
PLANET_CONSTANT_NAMES = {
    "Sun": ("_SUN", "SUN_ID"),
    "Moon": ("_MOON", "MOON_ID"),
    "Mars": ("_MARS", "MARS_ID"),
    "Mercury": ("_MERCURY", "MERCURY_ID"),
    "Jupiter": ("_JUPITER", "JUPITER_ID"),
    "Venus": ("_VENUS", "VENUS_ID"),
    "Saturn": ("_SATURN", "SATURN_ID"),
    "Rahu": ("_RAHU", "RAHU_ID"),
    "Ketu": ("_KETU", "KETU_ID"),
}

PLANET_ALIASES = {
    "sun": "Sun", "surya": "Sun", "ravi": "Sun",
    "moon": "Moon", "chandra": "Moon",
    "mars": "Mars", "mangal": "Mars", "mangala": "Mars", "kuja": "Mars",
    "mercury": "Mercury", "budha": "Mercury",
    "jupiter": "Jupiter", "guru": "Jupiter", "brihaspati": "Jupiter",
    "venus": "Venus", "shukra": "Venus",
    "saturn": "Saturn", "shani": "Saturn",
    "rahu": "Rahu", "ketu": "Ketu",
}


@dataclass(frozen=True)
class Planet:
    name: str
    planet_id: int


@dataclass(frozen=True)
class PlanetState:
    sign_index: int
    nakshatra_index: int
    pada: int


@dataclass(frozen=True)
class TransitEvent:
    datetime_utc: datetime
    planet: str
    current_nakshatra: str
    current_sign: str
    next_nakshatra: str
    next_sign: str
    current_pada: int
    next_pada: int
    motion: str
    event_type: str
    longitude_deg: float
    speed_degrees_per_day: float


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description=(
            "Generate Lahiri (or another PyJHora ayanamsa) planetary Rashi and "
            "Nakshatra transition events."
        )
    )
    parser.add_argument("--start-date", required=True, help="Inclusive start date: YYYY-MM-DD")
    parser.add_argument("--end-date", required=True, help="Inclusive end date: YYYY-MM-DD")
    parser.add_argument(
        "--planets", default="all",
        help="Comma-separated planet names or 'all'. Example: Moon,Jupiter,Saturn",
    )
    parser.add_argument(
        "--ayanamsa", default="LAHIRI",
        help="PyJHora ayanamsa mode. Default: LAHIRI. Example: KP, RAMAN, TRUE_LAHIRI.",
    )
    parser.add_argument(
        "--node-type", choices=("mean", "true"), default="mean",
        help="Rahu/Ketu calculation mode. Default: mean.",
    )
    parser.add_argument(
        "--timezone", default="Asia/Kolkata",
        help="Timezone used to interpret the inclusive input dates. Default: Asia/Kolkata.",
    )
    parser.add_argument(
        "--sample-hours", type=float, default=3.0,
        help="Scanning interval. Use 3 or less hours; default: 3.",
    )
    parser.add_argument(
        "--output", default=None,
        help="Output CSV path. Default: data/transit_events_<ayanamsa>_<node-type>.csv",
    )
    args = parser.parse_args()

    try:
        args.start = date.fromisoformat(args.start_date)
        args.end = date.fromisoformat(args.end_date)
        args.zone = ZoneInfo(args.timezone)
    except ValueError as exc:
        parser.error(f"Invalid date. Use YYYY-MM-DD. {exc}")
    except ZoneInfoNotFoundError:
        parser.error(f"Unknown IANA timezone: {args.timezone}")

    if args.end < args.start:
        parser.error("--end-date must be on or after --start-date")
    if not 0 < args.sample_hours <= 3:
        parser.error("--sample-hours must be greater than 0 and no more than 3")

    args.ayanamsa = args.ayanamsa.strip().upper().replace(" ", "_")
    if not args.output:
        args.output = (
            f"data/transit_events_{args.ayanamsa.lower()}_{args.node_type}.csv"
        )
    return args


def load_pyjhora() -> tuple[Any, Any, Any]:
    """Import PyJHora only when running the calculation (not for --help)."""
    try:
        from jhora import const, utils
        from jhora.panchanga import drik
    except ImportError as exc:
        raise SystemExit(
            "PyJHora could not be imported. Activate SoHam's backend virtual "
            "environment and confirm that the 'PyJHora' package is installed."
        ) from exc
    return const, drik, utils


def configure_pyjhora(const: Any, drik: Any, ayanamsa: str, node_type: str) -> None:
    """Set the global PyJHora calculation settings for this run."""
    available = getattr(const, "available_ayanamsa_modes", None)
    if not available:
        available = getattr(drik, "available_ayanamsa_modes", None)

    if isinstance(available, dict):
        # Accept either the canonical key or a case-insensitive spelling.
        match = next((key for key in available if str(key).upper() == ayanamsa), None)
        if match is None:
            choices = ", ".join(str(key) for key in available.keys())
            raise ValueError(f"Unknown ayanamsa '{ayanamsa}'. Available modes: {choices}")
        ayanamsa = match

    setter = getattr(drik, "set_ayanamsa_mode", None)
    if not callable(setter):
        raise RuntimeError("This PyJHora version does not expose drik.set_ayanamsa_mode().")
    setter(ayanamsa)

    # Newer and older PyJHora builds differ slightly in accepted keyword args.
    try:
        drik.set_planet_list(
            set_rahu_ketu_as_true_nodes=(node_type == "true"),
            include_western_planets=False,
        )
    except TypeError:
        drik.set_planet_list(set_rahu_ketu_as_true_nodes=(node_type == "true"))


def resolve_planets(const: Any, requested: str) -> list[Planet]:
    raw_names = [part.strip() for part in requested.split(",") if part.strip()]
    if not raw_names or any(name.lower() == "all" for name in raw_names):
        if len(raw_names) > 1 and any(name.lower() == "all" for name in raw_names):
            raise ValueError("Use 'all' by itself, or provide a comma-separated planet list.")
        selected_names = list(PLANET_CONSTANT_NAMES.keys())
    else:
        selected_names = []
        for raw_name in raw_names:
            canonical = PLANET_ALIASES.get(raw_name.lower())
            if not canonical:
                raise ValueError(
                    f"Unknown planet '{raw_name}'. Choose from: "
                    + ", ".join(PLANET_CONSTANT_NAMES.keys())
                )
            if canonical not in selected_names:
                selected_names.append(canonical)

    planets: list[Planet] = []
    for name in PLANET_CONSTANT_NAMES:
        if name not in selected_names:
            continue
        planet_id = None
        for attr in PLANET_CONSTANT_NAMES[name]:
            if hasattr(const, attr):
                planet_id = getattr(const, attr)
                break
        if planet_id is None:
            raise RuntimeError(
                f"Could not find the PyJHora constant for {name}. "
                f"Tried {PLANET_CONSTANT_NAMES[name]} in jhora.const."
            )
        planets.append(Planet(name=name, planet_id=int(planet_id)))
    return planets


def julian_day_utc(dt: datetime, drik: Any, utils: Any) -> float:
    """Build the UTC Julian Day expected by drik.sidereal_longitude()."""
    utc = dt.astimezone(timezone.utc)
    jd_date = drik.Date(utc.year, utc.month, utc.day)
    jd_time = (utc.hour, utc.minute, utc.second + utc.microsecond / 1_000_000)
    return float(utils.julian_day_number(jd_date, jd_time))


def sidereal_longitude(planet_id: int, dt: datetime, drik: Any, utils: Any) -> float:
    """Return a planet's Lahiri (or selected mode) sidereal longitude, 0..360."""
    return float(drik.sidereal_longitude(julian_day_utc(dt, drik, utils), planet_id)) % 360.0


def state_from_longitude(longitude: float) -> PlanetState:
    lon = longitude % 360.0
    sign_index = int(math.floor(lon / SIGN_WIDTH)) % 12
    nak_index = int(math.floor(lon / NAKSHATRA_WIDTH)) % 27
    within_nak = lon - (nak_index * NAKSHATRA_WIDTH)
    pada = min(4, int(math.floor(within_nak / PADA_WIDTH)) + 1)
    return PlanetState(sign_index=sign_index, nakshatra_index=nak_index, pada=pada)


def same_transit_bucket(first: PlanetState, second: PlanetState) -> bool:
    """Compare only the sign and Nakshatra; Pada-only changes are not events."""
    return (
        first.sign_index == second.sign_index
        and first.nakshatra_index == second.nakshatra_index
    )


def signed_angular_delta(start: float, end: float) -> float:
    """Shortest signed angular difference from start to end, in degrees."""
    return (end - start + 180.0) % 360.0 - 180.0


def refine_transition_time(
    planet_id: int,
    left_dt: datetime,
    right_dt: datetime,
    left_state: PlanetState,
    drik: Any,
    utils: Any,
) -> datetime:
    """Binary-search the first instant whose Rashi/Nakshatra state has changed."""
    lo, hi = left_dt, right_dt
    while (hi - lo).total_seconds() > 0.25:
        mid = lo + (hi - lo) / 2
        mid_state = state_from_longitude(sidereal_longitude(planet_id, mid, drik, utils))
        if same_transit_bucket(mid_state, left_state):
            lo = mid
        else:
            hi = mid
    return hi


def calculate_speed(
    planet_id: int,
    event_dt: datetime,
    drik: Any,
    utils: Any,
) -> float:
    """Estimate signed sidereal speed in degrees per day around the event."""
    half_window = timedelta(minutes=5)
    before_dt = event_dt - half_window
    after_dt = event_dt + half_window
    before_lon = sidereal_longitude(planet_id, before_dt, drik, utils)
    after_lon = sidereal_longitude(planet_id, after_dt, drik, utils)
    elapsed_days = (after_dt - before_dt).total_seconds() / 86400.0
    return signed_angular_delta(before_lon, after_lon) / elapsed_days


def motion_from_speed(speed: float) -> str:
    if speed > 0.0005:
        return "DIRECT"
    if speed < -0.0005:
        return "RETROGRADE"
    return "STATIONARY"


def detect_planet_events(
    planet: Planet,
    scan_start: datetime,
    scan_end: datetime,
    requested_start: datetime,
    sample_hours: float,
    drik: Any,
    utils: Any,
) -> list[TransitEvent]:
    events: list[TransitEvent] = []
    step = timedelta(hours=sample_hours)
    left_dt = scan_start
    left_lon = sidereal_longitude(planet.planet_id, left_dt, drik, utils)
    left_state = state_from_longitude(left_lon)

    while left_dt < scan_end:
        right_dt = min(left_dt + step, scan_end)
        right_lon = sidereal_longitude(planet.planet_id, right_dt, drik, utils)
        angular_movement = signed_angular_delta(left_lon, right_lon)

        # Fail loudly rather than silently skipping a boundary if the selected
        # interval is unexpectedly coarse or the ephemeris/time conversion is bad.
        if abs(angular_movement) > 3.0:
            raise RuntimeError(
                f"{planet.name} moved {angular_movement:.3f}° in one sample. "
                "Reduce --sample-hours and verify the PyJHora UTC Julian-Day setup."
            )

        right_state = state_from_longitude(right_lon)
        if not same_transit_bucket(right_state, left_state):
            event_dt = refine_transition_time(
                planet.planet_id, left_dt, right_dt, left_state, drik, utils
            )

            # Sample on both sides of the refined boundary. This also correctly
            # handles sign-only changes where Nakshatra remains the same, and
            # Nakshatra-only changes where Rashi remains the same.
            before_state = state_from_longitude(
                sidereal_longitude(planet.planet_id, event_dt - timedelta(seconds=2), drik, utils)
            )
            after_state = state_from_longitude(
                sidereal_longitude(planet.planet_id, event_dt + timedelta(seconds=2), drik, utils)
            )

            if (
                not same_transit_bucket(before_state, after_state)
                and requested_start <= event_dt < scan_end
            ):
                nak_changed = before_state.nakshatra_index != after_state.nakshatra_index
                sign_changed = before_state.sign_index != after_state.sign_index
                event_type = (
                    "BOTH" if nak_changed and sign_changed
                    else "NAKSHATRA" if nak_changed
                    else "SIGN"
                )
                speed = calculate_speed(planet.planet_id, event_dt, drik, utils)
                longitude_at_event = sidereal_longitude(planet.planet_id, event_dt, drik, utils)

                events.append(TransitEvent(
                    datetime_utc=event_dt,
                    planet=planet.name,
                    current_nakshatra=NAKSHATRAS[before_state.nakshatra_index],
                    current_sign=SIGNS[before_state.sign_index],
                    next_nakshatra=NAKSHATRAS[after_state.nakshatra_index],
                    next_sign=SIGNS[after_state.sign_index],
                    current_pada=before_state.pada,
                    next_pada=after_state.pada,
                    motion=motion_from_speed(speed),
                    event_type=event_type,
                    longitude_deg=longitude_at_event,
                    speed_degrees_per_day=speed,
                ))

        left_dt = right_dt
        left_lon = right_lon
        left_state = right_state

    return events


def format_utc(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def write_csv(
    events: list[TransitEvent],
    output_path: Path,
    ayanamsa: str,
    node_type: str,
    timezone_name: str,
) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "datetime_utc",
        "planet",
        "current_nakshatra",
        "current_sign",
        "next_nakshatra",
        "next_sign",
        "current_pada",
        "next_pada",
        "motion",
        "event_type",
        "longitude_deg",
        "speed_degrees_per_day",
        "ayanamsa",
        "node_type",
        "input_timezone",
        "ephemeris_engine",
    ]

    with output_path.open("w", newline="", encoding="utf-8-sig") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
        writer.writeheader()
        for event in sorted(events, key=lambda item: (item.datetime_utc, item.planet)):
            writer.writerow({
                "datetime_utc": format_utc(event.datetime_utc),
                "planet": event.planet,
                "current_nakshatra": event.current_nakshatra,
                "current_sign": event.current_sign,
                "next_nakshatra": event.next_nakshatra,
                "next_sign": event.next_sign,
                "current_pada": event.current_pada,
                "next_pada": event.next_pada,
                "motion": event.motion,
                "event_type": event.event_type,
                "longitude_deg": f"{event.longitude_deg:.8f}",
                "speed_degrees_per_day": f"{event.speed_degrees_per_day:.8f}",
                "ayanamsa": ayanamsa,
                "node_type": node_type.upper(),
                "input_timezone": timezone_name,
                "ephemeris_engine": "PyJHora / Swiss Ephemeris",
            })


def main() -> int:
    args = parse_args()

    try:
        const, drik, utils = load_pyjhora()
        configure_pyjhora(const, drik, args.ayanamsa, args.node_type)
        planets = resolve_planets(const, args.planets)
    except (ImportError, ValueError, RuntimeError, AttributeError) as exc:
        print(f"Configuration error: {exc}", file=sys.stderr)
        return 2

    # Interpret the calendar dates in the requested timezone, then calculate
    # strictly in UTC. End date is inclusive, so scan to next local midnight.
    local_start = datetime.combine(args.start, time.min, tzinfo=args.zone)
    local_end_exclusive = datetime.combine(args.end + timedelta(days=1), time.min, tzinfo=args.zone)
    requested_start_utc = local_start.astimezone(timezone.utc)
    scan_end_utc = local_end_exclusive.astimezone(timezone.utc)
    # A short look-back lets us catch a transition exactly at the requested start.
    scan_start_utc = requested_start_utc - timedelta(minutes=1)

    all_events: list[TransitEvent] = []
    for planet in planets:
        print(f"Calculating {planet.name}…", flush=True)
        try:
            planet_events = detect_planet_events(
                planet=planet,
                scan_start=scan_start_utc,
                scan_end=scan_end_utc,
                requested_start=requested_start_utc,
                sample_hours=args.sample_hours,
                drik=drik,
                utils=utils,
            )
        except Exception as exc:
            print(f"Failed while calculating {planet.name}: {exc}", file=sys.stderr)
            return 1
        all_events.extend(planet_events)
        print(f"  {len(planet_events)} transition event(s)", flush=True)

    output_path = Path(args.output)
    write_csv(
        all_events,
        output_path,
        ayanamsa=args.ayanamsa,
        node_type=args.node_type,
        timezone_name=args.timezone,
    )

    print(f"\nWrote {len(all_events)} events to: {output_path.resolve()}")
    print(f"Ayanamsa: {args.ayanamsa} | Nodes: {args.node_type} | Input timezone: {args.timezone}")
    print("The CSV stores UTC timestamps. 'next_*' contains the value after the event;")
    print("when a value does not change, the corresponding next_* value repeats current_*.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
