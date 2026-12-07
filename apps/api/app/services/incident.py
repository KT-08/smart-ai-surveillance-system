
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.incident import Incident
from apps.api.app.models.incident_history import IncidentHistory
from apps.api.app.schemas.incident import IncidentCreate, IncidentUpdate

from apps.api.app.repositories.incident import IncidentRepository
from apps.api.app.repositories.incident_history import IncidentHistoryRepository
from apps.api.app.repositories.camera import CameraRepository
from apps.api.app.repositories.location import LocationRepository
from apps.api.app.repositories.user_repository import get_user_by_id
from apps.api.app.repositories.role_repository import get_role_by_id

from apps.api.app.services.notification import NotificationService
from apps.api.app.services.outbox_event import OutboxEventService


class IncidentService:

    VALID_STATUSES = {"active", "in_progress", "resolved"}

    ALLOWED_TRANSITIONS = {
        "active": {"in_progress", "resolved"},
        "in_progress": {"resolved"},
        "resolved": set(),
    }

    SECURITY_EDITABLE_FIELDS = {"status", "description"}

    @staticmethod
    async def create_incident(
        db: AsyncSession,
        incident_data: IncidentCreate,
        dedupe_key: str | None = None,
    ) -> Incident:

        try:
            camera = await CameraRepository.get_by_id(
                db, incident_data.camera_id
            )

            if camera is None:
                raise ValueError("Camera not found")

            if not camera.is_active:
                raise ValueError(
                    "Cannot create an incident for an inactive camera"
                )

            location = await LocationRepository.get_by_id(
                db, incident_data.location_id
            )

            if location is None:
                raise ValueError("Location not found")

            if camera.location_id != incident_data.location_id:
                raise ValueError(
                    "Incident location does not match camera location"
                )

            if dedupe_key:
                existing = await IncidentRepository.get_by_dedupe_key(
                    db, dedupe_key
                )
                if existing:
                    return existing

            incident = Incident(
                title=incident_data.title,
                description=incident_data.description,
                incident_type=incident_data.incident_type,
                severity=incident_data.severity,
                camera_id=incident_data.camera_id,
                location_id=incident_data.location_id,
                detected_at=incident_data.detected_at,
                dedupe_key=dedupe_key,
                status="active",
            )

            incident = await IncidentRepository.create(db, incident)

            history = IncidentHistory(
                incident_id=incident.id,
                changed_by=None,
                old_status=None,
                new_status="active",
                remarks="Incident detected by the surveillance system",
            )
            await IncidentHistoryRepository.create(db, history)

            await NotificationService.create_for_incident(
                db=db,
                incident=incident,
                commit=False,
            )

            await OutboxEventService.create_event(
                db=db,
                event_type="incident.created",
                payload={
                    "incident_id": str(incident.id),
                    "title": incident.title,
                    "severity": incident.severity,
                    "location_id": str(incident.location_id),
                },
                commit=False,
            )

            await db.commit()
            await db.refresh(incident)
            return incident

        except Exception:
            await db.rollback()
            raise

    @staticmethod
    async def get_incident(
        db: AsyncSession,
        incident_id: UUID,
        current_user_id: UUID,
        is_admin: bool,
    ) -> Incident | None:

        return await IncidentRepository.get_by_id(
            db,
            incident_id,
            assigned_user_id=None if is_admin else current_user_id,
        )

    @staticmethod
    async def get_incidents(
        db: AsyncSession,
        current_user_id: UUID,
        is_admin: bool,
        skip: int = 0,
        limit: int = 50,
        status: str | None = None,
        severity: str | None = None,
        location_id: UUID | None = None,
        camera_id: UUID | None = None,
    ) -> list[Incident]:

        return await IncidentRepository.get_all(
            db=db,
            skip=skip,
            limit=limit,
            status=status,
            severity=severity,
            location_id=location_id,
            camera_id=camera_id,
            assigned_user_id=None if is_admin else current_user_id,
        )

    @staticmethod
    async def update_incident(
        db: AsyncSession,
        incident_id: UUID,
        update_data: IncidentUpdate,
        current_user_id: UUID,
        is_admin: bool,
    ) -> Incident | None:

        try:
            incident = await IncidentRepository.get_by_id(
                db,
                incident_id,
                assigned_user_id=None if is_admin else current_user_id,
            )

            if incident is None:
                return None

            changes = update_data.model_dump(
                exclude_unset=True,
                exclude={"remarks"},
            )
            remarks = update_data.remarks

            if not changes:
                raise ValueError("No incident fields were provided")

            if not is_admin:
                forbidden_fields = set(changes) - IncidentService.SECURITY_EDITABLE_FIELDS
                if forbidden_fields:
                    raise ValueError(
                        "Security users can only update incident status and description"
                    )

            if "status" in changes:
                new_status = changes["status"]

                if new_status not in IncidentService.VALID_STATUSES:
                    raise ValueError("Invalid incident status")

                if new_status != incident.status:
                    allowed = IncidentService.ALLOWED_TRANSITIONS.get(
                        incident.status, set()
                    )

                    if new_status not in allowed:
                        raise ValueError(
                            f"Status cannot change from {incident.status} to {new_status}"
                        )

                    old_status = incident.status

                    history = IncidentHistory(
                        incident_id=incident.id,
                        changed_by=current_user_id,
                        old_status=old_status,
                        new_status=new_status,
                        remarks=remarks or "Incident status updated",
                    )
                    await IncidentHistoryRepository.create(db, history)

            if "assigned_to" in changes:
                assigned_to = changes["assigned_to"]

                if assigned_to is not None:
                    assigned_user = await get_user_by_id(
                        db, assigned_to
                    )

                    if assigned_user is None or not assigned_user.is_active:
                        raise ValueError(
                            "Assigned user not found or inactive"
                        )

                    assigned_role = await get_role_by_id(
                        db, assigned_user.role_id
                    )

                    if assigned_role is None or assigned_role.name != "security":
                        raise ValueError(
                            "Incidents can only be assigned to active security users"
                        )

            incident = await IncidentRepository.update(
                db,
                incident,
                changes,
            )

            await db.commit()
            await db.refresh(incident)
            return incident

        except Exception:
            await db.rollback()
            raise
