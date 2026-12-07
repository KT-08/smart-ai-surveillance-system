
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


VALID_STATUSES = {"active", "in_progress", "resolved"}
VALID_SEVERITIES = {"low", "medium", "high", "critical"}


class IncidentBase(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None
    incident_type: str = Field(min_length=1, max_length=50)
    severity: str = Field(min_length=1, max_length=20)

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, value: str) -> str:
        value = value.lower()
        if value not in VALID_SEVERITIES:
            raise ValueError(
                "Severity must be low, medium, high, or critical"
            )
        return value


class IncidentCreate(IncidentBase):
    camera_id: UUID
    location_id: UUID
    detected_at: datetime


class IncidentUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = None
    incident_type: str | None = Field(default=None, min_length=1, max_length=50)
    severity: str | None = Field(default=None, min_length=1, max_length=20)
    status: str | None = Field(default=None, max_length=30)
    assigned_to: UUID | None = None
    remarks: str | None = Field(default=None, max_length=2000)

    @field_validator("title", "incident_type", "severity")
    @classmethod
    def reject_null_required_fields(cls, value):
        if value is None:
            raise ValueError("This field cannot be null")
        return value

    @field_validator("severity")
    @classmethod
    def validate_update_severity(cls, value):
        if value is not None:
            value = value.lower()
            if value not in VALID_SEVERITIES:
                raise ValueError(
                    "Severity must be low, medium, high, or critical"
                )
        return value

    @field_validator("status")
    @classmethod
    def validate_update_status(cls, value):
        if value is not None and value not in VALID_STATUSES:
            raise ValueError("Invalid incident status")
        return value


class IncidentStatusUpdate(BaseModel):
    status: str = Field(max_length=30)
    remarks: str | None = Field(default=None, max_length=2000)

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):
        if value not in VALID_STATUSES:
            raise ValueError("Invalid incident status")
        return value


class IncidentResponse(IncidentBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    status: str
    camera_id: UUID
    location_id: UUID
    assigned_to: UUID | None
    dedupe_key: str | None
    detected_at: datetime
    created_at: datetime
    updated_at: datetime
