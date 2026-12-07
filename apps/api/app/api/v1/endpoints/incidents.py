
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.db.session import get_db
from apps.api.app.core.dependencies import get_current_user
from apps.api.app.models.user import User
from apps.api.app.repositories.role_repository import get_role_by_id
from apps.api.app.schemas.incident import (
    IncidentCreate,
    IncidentUpdate,
    IncidentResponse,
)
from apps.api.app.services.incident import IncidentService


router = APIRouter(prefix="/incidents", tags=["Incidents"])


async def get_user_role(session: AsyncSession, user: User) -> str:
    role = await get_role_by_id(session, user.role_id)

    if role is None:
        raise HTTPException(status_code=403, detail="User role not found")

    return role.name


@router.post(
    "/",
    response_model=IncidentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_incident(
    incident_data: IncidentCreate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_user_role(session, current_user)

    if role not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        return await IncidentService.create_incident(
            session,
            incident_data,
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except IntegrityError:
        await session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Incident conflicts with an existing database record",
        )


@router.get("/", response_model=list[IncidentResponse])
async def list_incidents(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    incident_status: str | None = Query(default=None, alias="status"),
    severity: str | None = None,
    location_id: UUID | None = None,
    camera_id: UUID | None = None,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_user_role(session, current_user)

    if role not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    return await IncidentService.get_incidents(
        session,
        current_user_id=current_user.id,
        is_admin=(role == "admin"),
        skip=skip,
        limit=limit,
        status=incident_status,
        severity=severity,
        location_id=location_id,
        camera_id=camera_id,
    )


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: UUID,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_user_role(session, current_user)

    if role not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    incident = await IncidentService.get_incident(
        session,
        incident_id,
        current_user_id=current_user.id,
        is_admin=(role == "admin"),
    )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found or you do not have access",
        )

    return incident


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: UUID,
    update_data: IncidentUpdate,
    session: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    role = await get_user_role(session, current_user)

    if role not in ("admin", "security"):
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        incident = await IncidentService.update_incident(
            session,
            incident_id,
            update_data,
            current_user_id=current_user.id,
            is_admin=(role == "admin"),
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except IntegrityError:
        await session.rollback()
        raise HTTPException(
            status_code=409,
            detail="Incident update conflicts with existing data",
        )

    if incident is None:
        raise HTTPException(
            status_code=404,
            detail="Incident not found or you do not have access",
        )

    return incident
