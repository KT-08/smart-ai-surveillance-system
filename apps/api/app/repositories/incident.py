
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.incident import Incident


class IncidentRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        incident: Incident,
    ) -> Incident:
        db.add(incident)
        await db.flush()
        await db.refresh(incident)
        return incident

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        incident_id: UUID,
        assigned_user_id: UUID | None = None,
    ) -> Incident | None:
        query = select(Incident).where(
            Incident.id == incident_id
        )

        if assigned_user_id is not None:
            query = query.where(
                Incident.assigned_to == assigned_user_id
            )

        result = await db.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
        db: AsyncSession,
        skip: int = 0,
        limit: int = 50,
        status: str | None = None,
        severity: str | None = None,
        location_id: UUID | None = None,
        camera_id: UUID | None = None,
        assigned_user_id: UUID | None = None,
    ) -> list[Incident]:

        query = select(Incident)

        if status is not None:
            query = query.where(
                Incident.status == status
            )

        if severity is not None:
            query = query.where(
                Incident.severity == severity
            )

        if location_id is not None:
            query = query.where(
                Incident.location_id == location_id
            )

        if camera_id is not None:
            query = query.where(
                Incident.camera_id == camera_id
            )

        if assigned_user_id is not None:
            query = query.where(
                Incident.assigned_to == assigned_user_id
            )

        query = (
            query
            .order_by(Incident.detected_at.desc())
            .offset(skip)
            .limit(limit)
        )

        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def update(
        db: AsyncSession,
        incident: Incident,
        update_data: dict,
    ) -> Incident:

        for field, value in update_data.items():
            setattr(incident, field, value)

        await db.flush()
        await db.refresh(incident)

        return incident

    @staticmethod
    async def get_by_dedupe_key(
        db: AsyncSession,
        dedupe_key: str,
    ) -> Incident | None:

        result = await db.execute(
            select(Incident).where(
                Incident.dedupe_key == dedupe_key
            )
        )

        return result.scalar_one_or_none()
