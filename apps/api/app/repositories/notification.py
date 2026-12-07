
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.notification import Notification


class NotificationRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        notification: Notification,
    ) -> Notification:

        db.add(notification)
        await db.flush()
        await db.refresh(notification)

        return notification

    @staticmethod
    async def create_many(
        db: AsyncSession,
        notifications: list[Notification],
    ) -> list[Notification]:

        if not notifications:
            return []

        db.add_all(notifications)
        await db.flush()

        return notifications

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        notification_id: UUID,
        recipient_id: UUID,
    ) -> Notification | None:

        result = await db.execute(
            select(Notification).where(
                Notification.id == notification_id,
                Notification.recipient_id == recipient_id,
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def get_for_user(
        db: AsyncSession,
        recipient_id: UUID,
        skip: int = 0,
        limit: int = 50,
        unread_only: bool = False,
    ) -> list[Notification]:

        query = select(Notification).where(
            Notification.recipient_id == recipient_id
        )

        if unread_only:
            query = query.where(
                Notification.is_read.is_(False)
            )

        query = (
            query
            .order_by(Notification.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def count_unread(
        db: AsyncSession,
        recipient_id: UUID,
    ) -> int:

        result = await db.execute(
            select(func.count(Notification.id)).where(
                Notification.recipient_id == recipient_id,
                Notification.is_read.is_(False),
            )
        )

        return result.scalar_one()

    @staticmethod
    async def mark_as_read(
        db: AsyncSession,
        notification: Notification,
    ) -> Notification:

        notification.is_read = True

        await db.flush()
        await db.refresh(notification)

        return notification

    @staticmethod
    async def mark_all_as_read(
        db: AsyncSession,
        recipient_id: UUID,
    ) -> int:

        result = await db.execute(
            select(Notification).where(
                Notification.recipient_id == recipient_id,
                Notification.is_read.is_(False),
            )
        )

        notifications = list(result.scalars().all())

        for notification in notifications:
            notification.is_read = True

        await db.flush()

        return len(notifications)
