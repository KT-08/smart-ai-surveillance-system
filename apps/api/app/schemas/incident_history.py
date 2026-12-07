
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class IncidentHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    incident_id: UUID
    changed_by: UUID | None
    old_status: str | None
    new_status: str
    remarks: str | None
    created_at: datetime
