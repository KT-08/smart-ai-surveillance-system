
from fastapi import APIRouter

from apps.api.app.api.v1.endpoints import (
    auth,
    users,
    locations,
    cameras,
    incidents,
    incident_history,
    evidence,
    notifications,
    device_tokens,
)

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(locations.router)
api_router.include_router(cameras.router)

# Incident Management
api_router.include_router(incidents.router)
api_router.include_router(incident_history.router)
api_router.include_router(evidence.router)

# Notification Management
api_router.include_router(notifications.router)
api_router.include_router(device_tokens.router)
