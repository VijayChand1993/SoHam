from datetime import datetime
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.dialects.postgresql import UUID as PostgresUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class SavedChart(Base):
    __tablename__ = "saved_charts"
    __table_args__ = (
        CheckConstraint("length(trim(title)) > 0", name="ck_saved_charts_title_not_blank"),
        CheckConstraint(
            "jsonb_typeof(birth_datetime) = 'object'",
            name="ck_saved_charts_birth_datetime_object",
        ),
        CheckConstraint(
            "jsonb_typeof(location) = 'object'",
            name="ck_saved_charts_location_object",
        ),
        CheckConstraint(
            "jsonb_typeof(settings) = 'object'",
            name="ck_saved_charts_settings_object",
        ),
        Index("ix_saved_charts_user_id_title", "user_id", "title"),
    )

    id: Mapped[UUID] = mapped_column(
        PostgresUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )
    user_id: Mapped[UUID] = mapped_column(
        PostgresUUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    person_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    birth_datetime: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    location: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    settings: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    computed_snapshot: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    user: Mapped["User"] = relationship(back_populates="saved_charts")
