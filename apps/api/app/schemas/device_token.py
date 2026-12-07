
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class DeviceTokenCreate(BaseModel):
    fcm_token: str = Field(min_length=1, max_length=512)
    platform: str = Field(min_length=1, max_length=30)


class DeviceTokenResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    platform: str
    is_active: bool
    created_at: datetime
    last_used_at: datetime | None
