
import uuid
from datetime import datetime

from sqlalchemy import (
    String, Text, DateTime, ForeignKey, Uuid, Index, func, text
)
from sqlalchemy.orm import Mapped, mapped_column

from apps.api.app.db.base import Base


class Incident(Base):
    __tablename__ = "incidents"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )

    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    incident_type: Mapped[str] = mapped_column(String(50), nullable=False)
    severity: Mapped[str] = mapped_column(String(20), nullable=False)

    status: Mapped[str] = mapped_column(
        String(30),
        default="active",
        server_default=text("'active'"),
        nullable=False,
    )

    camera_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("cameras.id"), nullable=False
    )

    location_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("locations.id"), nullable=False
    )

    assigned_to: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("users.id"), nullable=True
    )

    dedupe_key: Mapped[str | None] = mapped_column(
        String(255), unique=True, nullable=True
    )

    detected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_incidents_status_detected_at", "status", "detected_at"),
        Index("ix_incidents_camera_detected_at", "camera_id", "detected_at"),
        Index("ix_incidents_assigned_status", "assigned_to", "status"),
    )
