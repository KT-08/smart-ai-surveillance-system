
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.incident_history import IncidentHistory


class IncidentHistoryRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        history: IncidentHistory,
    ) -> IncidentHistory:

        db.add(history)
        await db.flush()
        await db.refresh(history)

        return history

    @staticmethod
    async def get_by_incident_id(
        db: AsyncSession,
        incident_id: UUID,
        skip: int = 0,
        limit: int = 50,
    ) -> list[IncidentHistory]:

        result = await db.execute(
            select(IncidentHistory)
            .where(
                IncidentHistory.incident_id == incident_id
            )
            .order_by(IncidentHistory.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

        return list(result.scalars().all())
