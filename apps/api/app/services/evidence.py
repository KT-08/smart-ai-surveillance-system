
from datetime import datetime, timezone, timedelta
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.evidence import Evidence
from apps.api.app.repositories.incident import IncidentRepository
from apps.api.app.repositories.evidence import EvidenceRepository


class EvidenceService:

    @staticmethod
    async def create_evidence(
        db: AsyncSession,
        incident_id: UUID,
        object_key: str,
        media_type: str,
        size_bytes: int | None = None,
    ) -> Evidence:

        try:
            incident = await IncidentRepository.get_by_id(
                db, incident_id
            )

            if incident is None:
                raise ValueError("Incident not found")

            evidence = Evidence(
                incident_id=incident_id,
                object_key=object_key,
                media_type=media_type,
                size_bytes=size_bytes,
                expires_at=datetime.now(timezone.utc) + timedelta(days=30),
                legal_hold=False,
            )

            evidence = await EvidenceRepository.create(db, evidence)

            await db.commit()
            await db.refresh(evidence)

            return evidence

        except Exception:
            await db.rollback()
            raise

    @staticmethod
    async def get_evidence(
        db: AsyncSession,
        evidence_id: UUID,
    ) -> Evidence | None:

        return await EvidenceRepository.get_by_id(
            db, evidence_id
        )

    @staticmethod
    async def get_incident_evidence(
        db: AsyncSession,
        incident_id: UUID,
        skip: int = 0,
        limit: int = 50,
    ):

        incident = await IncidentRepository.get_by_id(
            db, incident_id
        )

        if incident is None:
            return None

        return await EvidenceRepository.get_by_incident_id(
            db,
            incident_id,
            skip=skip,
            limit=limit,
        )

    @staticmethod
    async def update_legal_hold(
        db: AsyncSession,
        evidence_id: UUID,
        legal_hold: bool,
    ) -> Evidence | None:

        try:
            evidence = await EvidenceRepository.get_by_id(
                db, evidence_id
            )

            if evidence is None:
                return None

            evidence = await EvidenceRepository.update_legal_hold(
                db,
                evidence,
                legal_hold,
            )

            await db.commit()
            await db.refresh(evidence)

            return evidence

        except Exception:
            await db.rollback()
            raise
