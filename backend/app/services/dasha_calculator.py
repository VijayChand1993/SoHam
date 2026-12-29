import contextlib
import io
from datetime import datetime, timedelta, timezone
from typing import Any

with contextlib.redirect_stdout(io.StringIO()):
    from jhora import const, utils
    from jhora.horoscope.dhasa.graha import vimsottari
    from jhora.panchanga import drik

from app.models import (
    BirthDashaPeriodResponse,
    BirthDateTimeRequest,
    CalculationSettingsRequest,
    LocationRequest,
)

PLANET_NAMES_BY_ID = {
    const.SUN_ID: "Sun",
    const.MOON_ID: "Moon",
    const.MARS_ID: "Mars",
    const.MERCURY_ID: "Mercury",
    const.JUPITER_ID: "Jupiter",
    const.VENUS_ID: "Venus",
    const.SATURN_ID: "Saturn",
    const.RAHU_ID: "Rahu",
    const.KETU_ID: "Ketu",
}


def _apply_settings(settings: CalculationSettingsRequest) -> None:
    drik.set_planet_list(
        set_rahu_ketu_as_true_nodes=settings.use_true_nodes,
        include_western_planets=settings.include_western_planets,
    )
    drik.set_ayanamsa_mode(settings.ayanamsa_mode)


def _current_datetime_for_timezone(timezone_offset: float) -> BirthDateTimeRequest:
    local_datetime = datetime.now(timezone.utc) + timedelta(hours=timezone_offset)
    return BirthDateTimeRequest(
        year=local_datetime.year,
        month=local_datetime.month,
        day=local_datetime.day,
        hour=local_datetime.hour,
        minute=local_datetime.minute,
        second=local_datetime.second,
    )


def _date_time_place(
    birth_datetime: BirthDateTimeRequest,
    location: LocationRequest,
) -> tuple[Any, tuple[int, int, int], Any, float]:
    date = drik.Date(birth_datetime.year, birth_datetime.month, birth_datetime.day)
    time = (birth_datetime.hour, birth_datetime.minute, birth_datetime.second)
    place = drik.Place(
        location.name,
        location.latitude,
        location.longitude,
        location.timezone,
        location.elevation,
    )
    jd = utils.julian_day_number(date, time)
    return date, time, place, jd


def _planet_name(planet_id: int) -> str:
    return PLANET_NAMES_BY_ID.get(planet_id, str(planet_id))


def _format_dasha_tuple(value: tuple[int, int, int, float]) -> str:
    year, month, day, fractional_hour = value
    total_seconds = int(round(float(fractional_hour) * 3600))
    hour, remainder = divmod(total_seconds, 3600)
    minute, second = divmod(remainder, 60)
    base = datetime(int(year), int(month), int(day))
    normalized = base + timedelta(hours=hour, minutes=minute, seconds=second)
    return normalized.isoformat(timespec="seconds")


def calculate_current_vimshottari_dasha(
    birth_datetime: BirthDateTimeRequest,
    location: LocationRequest,
    settings: CalculationSettingsRequest,
    as_of: BirthDateTimeRequest | None = None,
) -> BirthDashaPeriodResponse:
    _apply_settings(settings)
    _, _, place, birth_jd = _date_time_place(birth_datetime, location)
    as_of_datetime = as_of or _current_datetime_for_timezone(location.timezone)
    _, _, _, current_jd = _date_time_place(as_of_datetime, location)

    running_periods = vimsottari.get_running_dhasa_for_given_date(
        current_jd,
        birth_jd,
        place,
        dhasa_level_index=const.MAHA_DHASA_DEPTH.PRATYANTARA,
    )
    if len(running_periods) < 2:
        raise ValueError("PyJHora did not return Mahadasha and Antardasha periods.")

    mahadasha_lord = int(running_periods[0][0][0])
    antardasha_lord = int(running_periods[1][0][1])
    pratyantardasha_lord = (
        int(running_periods[2][0][2]) if len(running_periods) > 2 else None
    )
    pratyantardasha = (
        _planet_name(pratyantardasha_lord)
        if pratyantardasha_lord is not None
        else None
    )
    antardasha_start = _format_dasha_tuple(running_periods[1][1])
    antardasha_end = _format_dasha_tuple(running_periods[1][2])

    summary = (
        "Current Vimshottari period is "
        f"{_planet_name(mahadasha_lord)} Mahadasha and "
        f"{_planet_name(antardasha_lord)} Antardasha."
    )
    if pratyantardasha:
        summary += f" The running Pratyantardasha is {pratyantardasha}."

    return BirthDashaPeriodResponse(
        mahadasha=_planet_name(mahadasha_lord),
        antardasha=_planet_name(antardasha_lord),
        pratyantardasha=pratyantardasha,
        summary=summary,
        start_date=antardasha_start,
        end_date=antardasha_end,
    )
