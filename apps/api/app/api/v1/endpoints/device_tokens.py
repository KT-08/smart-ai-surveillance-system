
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.db.session import get_db
from apps.api.app.core.dependencies import get_current_user
from apps.api.app.models.user import User
from apps.api.app.schemas.device_token import (
    DeviceTokenCreate,
    DeviceTokenResponse,
)
from apps.api.app.services.device_token import DeviceTokenService


router = APIRouter(prefix="/device-tokens", tags=["Device Tokens"])


@router.post("/", response_model=DeviceTokenResponse, status_code=201)
async def register_device_token(
    token_data: DeviceTokenCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await DeviceTokenService.register_token(
        session,
        current_user.id,
        token_data,
    )


@router.get("/", response_model=list[DeviceTokenResponse])
async def get_my_device_tokens(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await DeviceTokenService.get_user_tokens(
        session,
        current_user.id,
    )


@router.delete("/{token_id}")
async def deactivate_device_token(
    token_id: UUID,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    token = await DeviceTokenService.deactivate_token(
        session,
        token_id,
        current_user.id,
    )

    if token is None:
        raise HTTPException(
            status_code=404,
            detail="Device token not found",
        )

    return {"message": "Device token deactivated"}
