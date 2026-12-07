
import uuid
from datetime import datetime

from sqlalchemy import (
    String, Integer, Boolean, DateTime, ForeignKey,
    Uuid, func, Index, text
)
from sqlalchemy.orm import Mapped, mapped_column

from apps.api.app.db.base import Base


class Evidence(Base):
    __tablename__ = "evidence"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )

    incident_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("incidents.id", ondelete="CASCADE"),
        nullable=False,
    )

    object_key: Mapped[str] = mapped_column(
        String(500), nullable=False
    )

    media_type: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    size_bytes: Mapped[int | None] = mapped_column(
        Integer, nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    legal_hold: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        server_default=text("false"),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_evidence_incident_created", "incident_id", "created_at"),
        Index("ix_evidence_expires_at", "expires_at"),
    )
