
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.db.session import get_db
from apps.api.app.core.dependencies import get_current_user
from apps.api.app.models.user import User
from apps.api.app.schemas.notification import NotificationResponse
from apps.api.app.services.notification import NotificationService


router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/", response_model=list[NotificationResponse])
async def get_my_notifications(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    unread_only: bool = False,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await NotificationService.get_user_notifications(
        session,
        current_user.id,
        skip=skip,
        limit=limit,
        unread_only=unread_only,
    )


@router.get("/unread-count")
async def get_unread_notification_count(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    count = await NotificationService.get_unread_count(
        session,
        current_user.id,
    )

    return {"unread_count": count}


@router.patch("/{notification_id}/read", response_model=NotificationResponse)
async def mark_notification_as_read(
    notification_id: UUID,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notification = await NotificationService.mark_as_read(
        session,
        notification_id,
        current_user.id,
    )

    if notification is None:
        raise HTTPException(
            status_code=404,
            detail="Notification not found",
        )

    return notification


@router.patch("/read-all")
async def mark_all_notifications_as_read(
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    updated_count = await NotificationService.mark_all_as_read(
        session,
        current_user.id,
    )

    return {"message": "Notifications marked as read", "updated_count": updated_count}
