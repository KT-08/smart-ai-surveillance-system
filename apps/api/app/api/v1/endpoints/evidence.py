
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.db.session import get_db
from apps.api.app.core.dependencies import get_current_user
from apps.api.app.models.user import User
from apps.api.app.repositories.role_repository import get_role_by_id
from apps.api.app.repositories.incident import IncidentRepository
from apps.api.app.schemas.evidence import (
    EvidenceResponse,
    EvidenceLegalHoldUpdate,
)
from apps.api.app.services.evidence import EvidenceService


router = APIRouter(tags=["Evidence"])


class EvidenceMetadataCreate(BaseModel):
    object_key: str = Field(min_length=1, max_length=500)
    media_type: str = Field(min_length=1, max_length=30)
    size_bytes: int | None = Field(default=None, ge=0)


async def check_incident_access(
    session: AsyncSession,
    user: User,
    incident_id: UUID,
) -> bool:
    role = await get_role_by_id(session, user.role_id)

    if role is None or role.name not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    is_admin = role.name == "admin"

    incident = await IncidentRepository.get_by_id(
        session,
        incident_id,
        assigned_user_id=None if is_admin else user.id,
    )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found or you do not have access",
        )

    return is_admin


@router.post(
    "/incidents/{incident_id}/evidence",
    response_model=EvidenceResponse,
    status_code=201,
)
async def create_evidence_metadata(
    incident_id: UUID,
    evidence_data: EvidenceMetadataCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await check_incident_access(session, current_user, incident_id)

    try:
        evidence = await EvidenceService.create_evidence(
            session,
            incident_id=incident_id,
            object_key=evidence_data.object_key,
            media_type=evidence_data.media_type,
            size_bytes=evidence_data.size_bytes,
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    return evidence


@router.get(
    "/incidents/{incident_id}/evidence",
    response_model=list[EvidenceResponse],
)
async def get_incident_evidence(
    incident_id: UUID,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await check_incident_access(session, current_user, incident_id)

    evidence = await EvidenceService.get_incident_evidence(
        session,
        incident_id,
    )

    if evidence is None:
        raise HTTPException(status_code=404, detail="Incident not found")

    return evidence


@router.patch(
    "/evidence/{evidence_id}/legal-hold",
    response_model=EvidenceResponse,
)
async def update_evidence_legal_hold(
    evidence_id: UUID,
    update_data: EvidenceLegalHoldUpdate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_role_by_id(session, current_user.role_id)

    if role is None or role.name != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can update evidence legal hold",
        )

    evidence = await EvidenceService.update_legal_hold(
        session,
        evidence_id,
        update_data.legal_hold,
    )

    if evidence is None:
        raise HTTPException(status_code=404, detail="Evidence not found")

    return evidence
