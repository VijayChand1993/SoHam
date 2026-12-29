from typing import Any


def test_current_vimshottari_dasha_returns_normalized_period(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import BirthDateTimeRequest, KpChartRequest
    from app.services.dasha_calculator import calculate_current_vimshottari_dasha

    request = KpChartRequest.model_validate(vj_chart_payload)

    period = calculate_current_vimshottari_dasha(
        birth_datetime=request.birth_datetime,
        location=request.location,
        settings=request.settings,
        as_of=BirthDateTimeRequest(
            year=2026,
            month=12,
            day=28,
            hour=12,
            minute=0,
            second=0,
        ),
    )

    assert period.mahadasha == "Rahu"
    assert period.antardasha == "Sun"
    assert period.pratyantardasha == "Rahu"
    assert period.start_date == "2026-10-05T07:39:54"
    assert period.end_date == "2027-08-29T15:34:16"
    assert "Rahu Mahadasha" in period.summary
    assert "Sun Antardasha" in period.summary


def test_current_vimshottari_dasha_accepts_default_current_date(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import KpChartRequest
    from app.services.dasha_calculator import calculate_current_vimshottari_dasha

    request = KpChartRequest.model_validate(vj_chart_payload)

    period = calculate_current_vimshottari_dasha(
        birth_datetime=request.birth_datetime,
        location=request.location,
        settings=request.settings,
    )

    assert period.mahadasha
    assert period.antardasha
    assert period.start_date is not None
    assert period.end_date is not None
    assert not isinstance(period.mahadasha, tuple)
