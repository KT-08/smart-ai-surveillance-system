
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.outbox_event import OutboxEvent
from apps.api.app.repositories.outbox_event import OutboxEventRepository


class OutboxEventService:

    @staticmethod
    async def create_event(
        db: AsyncSession,
        event_type: str,
        payload: dict[str, Any],
        commit: bool = True,
    ) -> OutboxEvent:

        try:
            event = OutboxEvent(
                event_type=event_type,
                payload=payload,
                status="pending",
                attempt_count=0,
            )

            event = await OutboxEventRepository.create(db, event)

            if commit:
                await db.commit()

            return event

        except Exception:
            if commit:
                await db.rollback()
            raise

    @staticmethod
    async def get_pending_events(
        db: AsyncSession,
        limit: int = 100,
    ):

        return await OutboxEventRepository.get_pending(
            db, limit=limit
        )

    @staticmethod
    async def mark_dispatched(
        db: AsyncSession,
        event_id: UUID,
    ) -> OutboxEvent | None:

        try:
            event = await OutboxEventRepository.get_by_id(
                db, event_id
            )

            if event is None:
                return None

            event = await OutboxEventRepository.mark_dispatched(
                db, event
            )

            await db.commit()
            await db.refresh(event)

            return event

        except Exception:
            await db.rollback()
            raise

    @staticmethod
    async def mark_failed(
        db: AsyncSession,
        event_id: UUID,
        error_message: str,
    ) -> OutboxEvent | None:

        try:
            event = await OutboxEventRepository.get_by_id(
                db, event_id
            )

            if event is None:
                return None

            event = await OutboxEventRepository.mark_failed(
                db,
                event,
                error_message,
            )

            await db.commit()
            await db.refresh(event)

            return event

        except Exception:
            await db.rollback()
            raise
