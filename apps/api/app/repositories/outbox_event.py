
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.outbox_event import OutboxEvent


class OutboxEventRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        event: OutboxEvent,
    ) -> OutboxEvent:

        db.add(event)
        await db.flush()
        await db.refresh(event)

        return event

    @staticmethod
    async def get_pending(
        db: AsyncSession,
        limit: int = 100,
    ) -> list[OutboxEvent]:

        result = await db.execute(
            select(OutboxEvent)
            .where(OutboxEvent.status == "pending")
            .order_by(OutboxEvent.created_at.asc())
            .limit(limit)
        )

        return list(result.scalars().all())

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        event_id: UUID,
    ) -> OutboxEvent | None:

        result = await db.execute(
            select(OutboxEvent).where(
                OutboxEvent.id == event_id
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def mark_dispatched(
        db: AsyncSession,
        event: OutboxEvent,
    ) -> OutboxEvent:

        event.status = "dispatched"
        event.dispatched_at = datetime.now(timezone.utc)
        event.last_error = None

        await db.flush()
        await db.refresh(event)

        return event

    @staticmethod
    async def mark_failed(
        db: AsyncSession,
        event: OutboxEvent,
        error_message: str,
    ) -> OutboxEvent:

        event.attempt_count += 1
        event.last_error = error_message[:1000]
        event.status = "pending"

        await db.flush()
        await db.refresh(event)

        return event
