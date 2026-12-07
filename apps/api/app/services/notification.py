
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.incident import Incident
from apps.api.app.models.notification import Notification

from apps.api.app.repositories.notification import NotificationRepository
from apps.api.app.repositories.user_repository import get_active_users


class NotificationService:

    @staticmethod
    async def create_for_incident(
        db: AsyncSession,
        incident: Incident,
        commit: bool = True,
    ) -> list[Notification]:

        try:
            active_users = await get_active_users(db)

            notifications = [
                Notification(
                    recipient_id=user.id,
                    incident_id=incident.id,
                    title=f"{incident.severity} severity incident detected",
                    message=(
                        f"{incident.title} was detected. "
                        f"Incident ID: {incident.id}"
                    ),
                    is_read=False,
                )
                for user in active_users
            ]

            created = await NotificationRepository.create_many(
                db, notifications
            )

            if commit:
                await db.commit()

            return created

        except Exception:
            if commit:
                await db.rollback()
            raise

    @staticmethod
    async def get_user_notifications(
        db: AsyncSession,
        recipient_id: UUID,
        skip: int = 0,
        limit: int = 50,
        unread_only: bool = False,
    ):

        return await NotificationRepository.get_for_user(
            db,
            recipient_id,
            skip=skip,
            limit=limit,
            unread_only=unread_only,
        )

    @staticmethod
    async def get_unread_count(
        db: AsyncSession,
        recipient_id: UUID,
    ) -> int:

        return await NotificationRepository.count_unread(
            db, recipient_id
        )

    @staticmethod
    async def mark_as_read(
        db: AsyncSession,
        notification_id: UUID,
        recipient_id: UUID,
    ) -> Notification | None:

        try:
            notification = await NotificationRepository.get_by_id(
                db,
                notification_id,
                recipient_id,
            )

            if notification is None:
                return None

            notification = await NotificationRepository.mark_as_read(
                db, notification
            )

            await db.commit()
            await db.refresh(notification)

            return notification

        except Exception:
            await db.rollback()
            raise

    @staticmethod
    async def mark_all_as_read(
        db: AsyncSession,
        recipient_id: UUID,
    ) -> int:

        try:
            count = await NotificationRepository.mark_all_as_read(
                db, recipient_id
            )

            await db.commit()

            return count

        except Exception:
            await db.rollback()
            raise
