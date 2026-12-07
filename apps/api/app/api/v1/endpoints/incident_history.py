
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.db.session import get_db
from apps.api.app.core.dependencies import get_current_user
from apps.api.app.models.user import User
from apps.api.app.repositories.role_repository import get_role_by_id
from apps.api.app.schemas.incident_history import IncidentHistoryResponse
from apps.api.app.services.incident_history import IncidentHistoryService


router = APIRouter(tags=["Incident History"])


@router.get(
    "/incidents/{incident_id}/history",
    response_model=list[IncidentHistoryResponse],
)
async def get_incident_history(
    incident_id: UUID,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_role_by_id(session, current_user.role_id)

    if role is None or role.name not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    history = await IncidentHistoryService.get_history(
        session,
        incident_id,
        current_user_id=current_user.id,
        is_admin=(role.name == "admin"),
    )

    if history is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found or you do not have access",
        )

    return history
