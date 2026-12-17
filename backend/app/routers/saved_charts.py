from typing import Any
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.models import SavedChart, User
from app.db.session import get_db
from app.schemas.saved_chart import SavedChartCreate, SavedChartRead, SavedChartUpdate


router = APIRouter(prefix="/api/saved-charts", tags=["saved-charts"])


def model_to_dict(model: Any) -> dict[str, Any]:
    return model.model_dump(mode="json")


def get_owned_saved_chart(db: Session, chart_id: UUID, user_id: UUID) -> SavedChart:
    chart = db.get(SavedChart, chart_id)
    if chart is None or chart.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Saved chart not found",
        )
    return chart


@router.post(
    "",
    response_model=SavedChartRead,
    status_code=status.HTTP_201_CREATED,
)
def create_saved_chart(
    payload: SavedChartCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedChart:
    chart = SavedChart(
        id=uuid4(),
        user_id=current_user.id,
        title=payload.title,
        person_name=payload.person_name,
        birth_datetime=model_to_dict(payload.birth_datetime),
        location=model_to_dict(payload.location),
        settings=model_to_dict(payload.settings),
        computed_snapshot=payload.computed_snapshot,
        notes=payload.notes,
    )
    db.add(chart)
    db.commit()
    db.refresh(chart)
    return chart


@router.get("", response_model=list[SavedChartRead])
def list_saved_charts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[SavedChart]:
    return list(
        db.execute(
            select(SavedChart)
            .where(SavedChart.user_id == current_user.id)
            .order_by(SavedChart.updated_at.desc())
        )
        .scalars()
        .all()
    )


@router.get("/{chart_id}", response_model=SavedChartRead)
def get_saved_chart(
    chart_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedChart:
    return get_owned_saved_chart(db, chart_id, current_user.id)


@router.patch("/{chart_id}", response_model=SavedChartRead)
def update_saved_chart(
    chart_id: UUID,
    payload: SavedChartUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedChart:
    chart = get_owned_saved_chart(db, chart_id, current_user.id)
    update_data = payload.model_dump(exclude_unset=True)

    for field_name, value in update_data.items():
        if value is not None and hasattr(value, "model_dump"):
            value = value.model_dump(mode="json")
        setattr(chart, field_name, value)

    db.add(chart)
    db.commit()
    db.refresh(chart)
    return chart


@router.delete("/{chart_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_saved_chart(
    chart_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    chart = get_owned_saved_chart(db, chart_id, current_user.id)
    db.delete(chart)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
