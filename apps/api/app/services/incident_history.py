
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.repositories.incident import IncidentRepository
from apps.api.app.repositories.incident_history import IncidentHistoryRepository


class IncidentHistoryService:

    @staticmethod
    async def get_history(
        db: AsyncSession,
        incident_id: UUID,
        current_user_id: UUID,
        is_admin: bool,
        skip: int = 0,
        limit: int = 50,
    ):

        incident = await IncidentRepository.get_by_id(
            db,
            incident_id,
            assigned_user_id=None if is_admin else current_user_id,
        )

        if incident is None:
            return None

        return await IncidentHistoryRepository.get_by_incident_id(
            db,
            incident_id,
            skip=skip,
            limit=limit,
        )
