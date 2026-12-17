from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import BirthDateTimeRequest, CalculationSettingsRequest, LocationRequest


def normalize_optional_text(value: str | None) -> str | None:
    if value is None:
        return None
    normalized = value.strip()
    return normalized or None


class SavedChartCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=160)
    person_name: str | None = Field(default=None, max_length=160)
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )
    computed_snapshot: dict[str, Any] | None = None
    notes: str | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("title cannot be blank")
        return normalized

    @field_validator("person_name", "notes")
    @classmethod
    def normalize_nullable_text(cls, value: str | None) -> str | None:
        return normalize_optional_text(value)


class SavedChartUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    person_name: str | None = Field(default=None, max_length=160)
    birth_datetime: BirthDateTimeRequest | None = None
    location: LocationRequest | None = None
    settings: CalculationSettingsRequest | None = None
    computed_snapshot: dict[str, Any] | None = None
    notes: str | None = None

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str | None) -> str | None:
        normalized = normalize_optional_text(value)
        if value is not None and normalized is None:
            raise ValueError("title cannot be blank")
        return normalized

    @field_validator("person_name", "notes")
    @classmethod
    def normalize_nullable_text(cls, value: str | None) -> str | None:
        return normalize_optional_text(value)


class SavedChartRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    title: str
    person_name: str | None
    birth_datetime: dict[str, Any]
    location: dict[str, Any]
    settings: dict[str, Any]
    computed_snapshot: dict[str, Any] | None
    notes: str | None
    created_at: datetime
    updated_at: datetime
