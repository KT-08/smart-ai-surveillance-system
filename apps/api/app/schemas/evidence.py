
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class EvidenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    incident_id: UUID
    object_key: str
    media_type: str
    size_bytes: int | None
    created_at: datetime
    expires_at: datetime | None
    legal_hold: bool


class EvidenceLegalHoldUpdate(BaseModel):
    legal_hold: bool
