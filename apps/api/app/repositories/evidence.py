
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.evidence import Evidence


class EvidenceRepository:

    @staticmethod
    async def create(
        db: AsyncSession,
        evidence: Evidence,
    ) -> Evidence:

        db.add(evidence)
        await db.flush()
        await db.refresh(evidence)

        return evidence

    @staticmethod
    async def get_by_id(
        db: AsyncSession,
        evidence_id: UUID,
    ) -> Evidence | None:

        result = await db.execute(
            select(Evidence).where(
                Evidence.id == evidence_id
            )
        )

        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_incident_id(
        db: AsyncSession,
        incident_id: UUID,
        skip: int = 0,
        limit: int = 50,
    ) -> list[Evidence]:

        result = await db.execute(
            select(Evidence)
            .where(
                Evidence.incident_id == incident_id
            )
            .order_by(Evidence.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

        return list(result.scalars().all())

    @staticmethod
    async def update_legal_hold(
        db: AsyncSession,
        evidence: Evidence,
        legal_hold: bool,
    ) -> Evidence:

        evidence.legal_hold = legal_hold

        await db.flush()
        await db.refresh(evidence)

        return evidence
